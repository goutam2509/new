const dishById = Object.fromEntries(W.dishes.map(d => [d.id, d]));
const jumpTo = n => n.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });

/* ---------- open hours ---------- */
const mins = s => +s.slice(0, 2) * 60 + +s.slice(3);
const clock = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
function restaurantNow() { // restaurant ke timezone ka "abhi"
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: W.config.timezone, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, +x.value]));
  return { date: new Date(Date.UTC(p.year, p.month - 1, p.day, 12)), min: p.hour * 60 + p.minute };
}
function openPill() {
  const { date, min } = restaurantNow(), h = W.hours[date.getUTCDay()], pill = $('#openPill');
  const open = h && min >= mins(h[0]) && min < mins(h[1]);
  let text = open ? 'Open now · until ' + clock(mins(h[1])) : 'Closed now';
  if (!open) for (let i = 0; i < 8; i++) {
    const day = (date.getUTCDay() + i) % 7, n = W.hours[day];
    if (n && (i || min < mins(n[0]))) { text = `Closed · opens ${i ? ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][day] + ' ' : ''}${n[0]}`; break; }
  }
  pill.textContent = text; pill.classList.toggle('shut', !open);
}
openPill(); setInterval(openPill, 60000);

/* ---------- hero: rotating table ---------- */
(() => {
  const dishes = W.dishes.filter(d => d.hero), N = dishes.length, step = 360 / N, susan = $('#susan'), wrap = $('#tableWrap');
  let turn = 0, rot = 0, cur = -1;
  const front = () => phone.matches ? -90 : 180; // phone: upar, laptop: baayein
  const plates = dishes.map((d, i) => {
    const p = el('div', 'plate'), img = el('img'); img.src = small(d.img); img.alt = d.name; p.append(img); susan.append(p);
    // pehle chhoti image, phir badi decode hone ke baad
    const big = new Image(); big.src = src(d.img); big.decode().then(() => img.src = big.src).catch(() => {});
    return p;
  });
  function paint() {
    const base = front() + rot;
    susan.style.transform = `rotate(${base}deg)`;
    plates.forEach((p, i) => p.style.transform = `rotate(${i * step}deg) translateX(${wrap.clientWidth * .355}px) rotate(${-i * step - base}deg)`);
  }
  function show() {
    const i = ((turn % N) + N) % N; if (i === cur) return; cur = i;
    const d = dishes[i];
    $('#hCount').textContent = `SIGNATURE ${String(i + 1).padStart(2, '0')} / ${String(N).padStart(2, '0')}`;
    $('#hName').innerHTML = `<span>${d.name}</span>`; $('#hDesc').textContent = d.desc; $('#hPrice').textContent = rupee(d.price);
    for (const n of [$('#hName'), $('#hDesc')]) { n.classList.remove('swap'); void n.offsetWidth; n.classList.add('swap'); }
    plates.forEach((p, k) => p.classList.toggle('on', k === i));
  }
  const goTo = t => { turn = t; rot = -t * step; paint(); show(); };
  $('#hPrev').onclick = () => goTo(turn - 1); $('#hNext').onclick = () => goTo(turn + 1);
  let drag = null;
  const angle = e => { const r = wrap.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
  wrap.onpointerdown = e => { drag = { last: angle(e), x: e.clientX, moved: false }; wrap.setPointerCapture(e.pointerId); susan.classList.add('drag'); };
  wrap.onpointermove = e => {
    if (!drag) return;
    const a = angle(e); let d = a - drag.last; d = ((d + 540) % 360) - 180; drag.last = a;
    if (Math.abs(e.clientX - drag.x) > 6) drag.moved = true;
    rot += d; paint(); turn = Math.round(-rot / step); show();
  };
  wrap.onpointerup = wrap.onpointercancel = () => { if (!drag) return; drag = null; susan.classList.remove('drag'); goTo(Math.round(-rot / step)); };
  measurers.push(paint); goTo(0);

  const viewer = $('#viewer');
  $('#hView').onclick = () => {
    const d = dishes[cur];
    $('#vImg').replaceWith(Object.assign(el('img'), { id: 'vImg', src: src(d.img), alt: d.name }));
    $('#vName').textContent = d.name; $('#vDesc').textContent = d.desc; $('#vPrice').textContent = rupee(d.price);
    const stage = $('#vStage'); stage.querySelectorAll('.fly').forEach(n => n.remove());
    [...d.props, ...d.props].forEach((name, i) => {
      const f = el('img', 'fly'), a = i / 8 * Math.PI * 2 + .4, R = i % 2 ? 330 : 290;
      f.src = src('prop-' + name); f.alt = '';
      f.style.cssText = `--x:${Math.cos(a) * R}%;--y:${Math.sin(a) * R}%;--r:${(i * 97) % 360}deg;animation-delay:${.15 + i * .05}s;width:${i < 4 ? 19 : 13}%`;
      stage.append(f);
    });
    viewer.hidden = false; $('#vClose').focus();
    $('#vAdd').onclick = () => { addDish(d.id); close(); jumpTo($('#table')); };
  };
  const close = () => { viewer.hidden = true; };
  $('#vClose').onclick = close;
  addEventListener('keydown', e => { if (e.key === 'Escape') { close(); $('#seats').hidden = true; } });
})();

/* ---------- set your own table ---------- */
const order = {};
const orderTotal = () => Object.entries(order).reduce((s, [id, q]) => s + dishById[id].price * q, 0);
function addDish(id) { order[id] = (order[id] || 0) + 1; drawOrder(id); }
function drawOrder(fresh) {
  const table = $('#myTable'), ids = Object.keys(order);
  table.querySelectorAll('.placed').forEach(n => { if (!order[n.dataset.id]) n.remove(); });
  ids.forEach(id => {
    let n = table.querySelector(`[data-id="${id}"]`);
    if (!n) {
      const used = [...table.querySelectorAll('.placed')].map(x => +x.dataset.spot);
      let s = 0; while (used.includes(s)) s++;
      n = el('div', 'placed', `<img src="${small(dishById[id].img)}" alt="${dishById[id].name}"><b></b>`);
      n.dataset.id = id; n.dataset.spot = s;
      // 7 jagah bahar ke ghere mein, aathvi beech mein
      const a = -Math.PI / 2 + s * Math.PI * 2 / 7;
      n.style.left = (s < 7 ? 50 + Math.cos(a) * 33.5 : 50) + '%'; n.style.top = (s < 7 ? 50 + Math.sin(a) * 33.5 : 50) + '%';
      table.append(n);
    }
    const b = n.querySelector('b'); b.textContent = '×' + order[id]; b.hidden = order[id] < 2;
    if (id === fresh) { n.classList.remove('new'); void n.offsetWidth; n.classList.add('new'); }
  });
  $('#emptyHint').hidden = ids.length > 0;
  $('#tLines').innerHTML = ids.map(id => `<li><span>${order[id]} × ${dishById[id].name}</span><b>${rupee(dishById[id].price * order[id])}</b><button data-rm="${id}" aria-label="Remove one ${dishById[id].name}">−</button></li>`).join('') || '<li>Your table is empty.</li>';
  $('#tTotal').textContent = rupee(orderTotal()); $('#orderBtn').disabled = !ids.length;
  showPreorder();
}
const orderText = () => Object.entries(order).map(([id, q]) => `${q}× ${dishById[id].name}`).join(', ');
let attached = false;
function showPreorder() {
  const p = $('#preorder'); if (!Object.keys(order).length) attached = false;
  p.hidden = !attached; p.textContent = `Pre-order · ${rupee(orderTotal())} · ${orderText()}`;
}
$('#tLines').onclick = e => { const id = e.target.dataset.rm; if (!id) return; if (!--order[id]) delete order[id]; drawOrder(); };
$('.total').onclick = () => $('.ticket').classList.toggle('more');
$('#orderBtn').onclick = () => { attached = true; showPreorder(); jumpTo($('#book')); };
W.categories.forEach(([key, label], i) => {
  const b = el('button', '', label); b.setAttribute('role', 'tab'); $('#tabs').append(b);
  b.onclick = () => {
    $('#tabs').querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); });
    $('#dlist').innerHTML = W.dishes.filter(d => d.cat === key).map(d => `<li><img src="${small(d.img)}" alt="" loading="lazy"><div><h4>${d.name}</h4><small>${rupee(d.price)}</small></div><button class="add" data-add="${d.id}" aria-label="Add ${d.name}">+</button></li>`).join('');
  };
  if (!i) b.click();
});
$('#dlist').onclick = e => { const id = e.target.dataset.add; if (id) addDish(id); };
drawOrder();

/* ---------- kitchen + fire & steam media ---------- */
mountMedia($('#kMedia'), W.kitchen);
mountMedia($('#fireMedia'), W.fire, 'dish-kungpao');
mountMedia($('#steamMedia'), W.steam, 'dish-xlb');
$('#combos').innerHTML = W.combos.map(c => `<article class="combo">${scene(c, `<span class="tag">${c.tag}</span>`)}<div class="body"><h3>${c.name}</h3><p>${c.rating ? '★ ' + c.rating + ' · ' : ''}${c.items}</p><div class="cost"><b>${rupee(c.price)}</b><s>${rupee(c.was)}</s><span class="save">Save ${rupee(c.was - c.price)}</span></div></div></article>`).join('');

/* ---------- dining strips ---------- */
(() => {
  const box = $('#strips');
  box.innerHTML = W.dining.map(d => `<button class="strip" aria-label="${d.name}">${scene(d)}<span class="v">${d.name}</span><span class="cap"><b>${d.name}</b>${d.note}</span></button>`).join('');
  const strips = [...box.children]; let lockY = null;
  const open = s => strips.forEach(x => { x.classList.toggle('open', x === s); x.setAttribute('aria-expanded', x === s); });
  strips.forEach(s => {
    s.onpointerenter = e => { if (e.pointerType === 'mouse' && !phone.matches) open(s); };
    s.onclick = () => { open(s); lockY = scrollY; };
    s.onfocus = () => { if (s.matches(':focus-visible')) open(s); };
  });
  open(strips[0]);
  let visible = false; onView(box, v => visible = v, '0px');
  addEventListener('scroll', () => {
    if (!phone.matches || !visible) return;
    if (lockY !== null) { if (Math.abs(scrollY - lockY) < innerHeight / 3) return; lockY = null; } // tap jeetta hai
    const line = innerHeight * .55, hit = strips.find(s => { const r = s.getBoundingClientRect(); return r.top <= line && r.bottom + 10 > line; });
    if (hit && !hit.classList.contains('open')) open(hit);
  }, { passive: true });
})();

/* ---------- cocktail reel + jelly ribbon ---------- */
(() => {
  const track = $('#track'), reel = $('#cocktails'), pin = $('#reelPin'), N = W.cocktails.length, pad = n => String(n).padStart(2, '0');
  const shapes = { // [bowl, liquid, stem]
    coupe: ['M30 50H170Q165 120 100 124Q35 120 30 50Z', 'M37 68H163Q152 116 100 118Q48 116 37 68Z', 'M100 124V200M62 202H138'],
    martini: ['M28 42H172L100 128Z', 'M48 66H152L100 128Z', 'M100 128V200M62 202H138'],
    rocks: ['M48 78H152L142 200H58Z', 'M52 116H148L141 195H59Z', ''],
    highball: ['M62 30H138L132 204H68Z', 'M64 62H136L131 199H69Z', ''] };
  W.cocktails.forEach((c, i) => {
    const [bowl, liquid, stem] = shapes[c.glass], tall = c.glass === 'highball' || c.glass === 'rocks';
    track.append(el('article', 'ct', `<span class="no">${pad(i + 1)}</span>
    <svg viewBox="0 0 200 225" aria-hidden="true"><defs><linearGradient id="lq${i}" x1="0" x2="0" y1="0" y2="1"><stop stop-color="${c.color}" stop-opacity=".75"/><stop offset="1" stop-color="${c.color}"/></linearGradient></defs>
    <ellipse cx="100" cy="208" rx="62" ry="7" fill="#5a2a00" opacity=".16"/>${tall ? '<path d="M112 14L92 160" stroke="#22100c" stroke-width="5" stroke-linecap="round"/>' : ''}
    <path d="${liquid}" fill="url(#lq${i})"/>${tall ? '<g fill="#fff" opacity=".35"><rect x="74" y="122" width="30" height="30" rx="7" transform="rotate(-12 89 137)"/><rect x="99" y="146" width="28" height="28" rx="7" transform="rotate(16 113 160)"/></g>' : ''}
    <path d="${bowl}" fill="#fff" fill-opacity=".18" stroke="#6b4a30" stroke-opacity=".55" stroke-width="2.5"/><path d="${stem}" fill="none" stroke="#6b4a30" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/>
    <path d="${tall ? 'M74 62L78 180' : 'M52 66Q60 96 80 108'}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>
    <image href="${src('prop-' + c.garnish)}" x="${tall ? 122 : 136}" y="${c.glass === 'rocks' ? 52 : c.glass === 'highball' ? 8 : 18}" width="52" height="52"/></svg>
    <h3>${c.name}</h3><p>${c.desc}</p><strong>${rupee(c.price)}</strong>`));
  });
  const cards = [...track.querySelectorAll('.ct')];
  let top = 0, span = 0, maxX = 0, x = 0, shown = -1, tilt = 0; const hold = 120;
  measurers.push(() => {
    maxX = Math.max(0, track.scrollWidth - pin.clientWidth);
    const h = pin.offsetHeight + maxX + hold * 2 + 'px'; if (reel.style.height !== h) reel.style.height = h;
    top = pageTop(reel); span = maxX; shown = -1;
  });
  whileVisible(reel, () => {
    const p = clamp((scrollY - top - hold) / (span || 1)), target = -p * maxX, gap = target - x;
    if (Math.abs(gap) < .3 && shown === p) return;
    x = calm || Math.abs(gap) < .3 ? target : x + gap * .1;
    track.style.transform = `translate3d(${x}px,0,0)`;
    const t = calm ? 0 : clamp(gap * .02, -6, 6);
    if (Math.abs(t - tilt) > .02) { tilt = t; cards.forEach(c => c.style.setProperty('--tilt', t + 'deg')); }
    if (shown !== p) { $('#rBar').style.transform = `scaleX(${p})`; $('#rNum').textContent = `${pad(Math.min(N, 1 + Math.round(p * (N - 1))))} / ${pad(N)}`; }
    shown = Math.abs(gap) < .3 ? p : -1;
  });

  const words = ['Wildly', 'Seriously', 'Deliciously']; let w = 0, n = words[0].length, dir = -1, wait = 14;
  let typing = false; onView(reel, v => typing = v);
  if (!calm) setInterval(() => {
    if (!typing || wait-- > 0) return;
    n += dir; $('#typed').textContent = words[w].slice(0, n) || '​';
    if (!n) { w = (w + 1) % words.length; dir = 1; }
    else if (n === words[w].length) { dir = -1; wait = 14; }
  }, 110);

  const svg = $('#ribbon'), path = $('#rPath'), back = $('#rBack'), text = $('#rText');
  text.textContent = (W.cocktails.map(c => c.name).join('  ✦  ') + '  ✦  ').repeat(4);
  let mouse = null, offset = 0, loopLen = 1000;
  pin.addEventListener('pointermove', e => { const r = svg.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
  pin.addEventListener('pointerleave', () => mouse = null);
  const pts = []; 
  const wave = t => {
    const wd = pin.clientWidth, count = 28; let d = '';
    for (let i = 0; i <= count; i++) {
      const px = -60 + (wd + 120) * i / count; let y = 45 + Math.sin(i * .55 + t / 700) * 14, push = 0;
      if (mouse) { const near = Math.exp(-((px - mouse.x) ** 2) / 9000) * Math.exp(-((45 - mouse.y) ** 2) / 8000); push = clamp(45 - mouse.y, -40, 40) * near * .9; }
      pts[i] = (pts[i] || 0) + (push - (pts[i] || 0)) * .15;
      y += pts[i];
      d += (i ? 'L' : 'M') + px.toFixed(1) + ' ' + y.toFixed(1);
    }
    path.setAttribute('d', d); back.setAttribute('d', d);
  };
  measurers.push(() => { loopLen = (text.getComputedTextLength() / 4) || 1000; wave(0); });
  wave(0);
  if (!calm) whileVisible(reel, t => { offset = (offset + .7) % loopLen; text.setAttribute('startOffset', -offset); wave(t); });
})();

/* ---------- offers ---------- */
(() => {
  const slides = $('#slides'), dots = $('#dots'); let i = 0, paused = false;
  slides.innerHTML = W.offers.map(o => `<div class="slide" style="background:radial-gradient(circle at 75% 40%,rgba(255,255,255,.16),transparent 55%),${o.bg}"><div><p class="eyebrow">${o.kicker}</p><h3>${o.title}</h3><span class="badge">${o.save}</span><a class="btn btn-o" style="color:#fff;box-shadow:inset 0 0 0 2px #fff" href="#book">Book</a></div><img src="${small(o.img)}" alt="" loading="lazy"></div>`).join('');
  const go = k => {
    i = (k + W.offers.length) % W.offers.length; slides.style.transform = `translateX(${-100 * i}%)`;
    [...dots.children].forEach((d, n) => d.classList.toggle('on', n === i));
    [...slides.children].forEach((s, n) => s.inert = n !== i);
  };
  W.offers.forEach((_, k) => { const b = el('button'); b.setAttribute('aria-label', 'Offer ' + (k + 1)); b.onclick = () => go(k); dots.append(b); });
  $('#oPrev').onclick = () => go(i - 1); $('#oNext').onclick = () => go(i + 1);
  const promo = $('#promo'); let startX = null;
  promo.onpointerdown = e => startX = e.clientX;
  promo.onpointerup = e => { if (startX !== null && Math.abs(e.clientX - startX) > 50) go(i + (e.clientX < startX ? 1 : -1)); startX = null; };
  promo.onpointerenter = () => paused = true; promo.onpointerleave = () => paused = false;
  if (!calm) setInterval(() => { if (!paused) go(i + 1); }, 6000);
  go(0);
})();

/* ---------- menu book ---------- */
(() => {
  const sec = $('#menu'), book = $('#book'), chips = $('#chips');
  const mark = veg => `<i class="mark ${veg ? '' : 'nv'}" role="img" aria-label="${veg ? 'Veg' : 'Non-veg'}"></i>`;
  const line = ([name, zh, price, veg]) => `<li><div class="row">${mark(veg)}<span>${name}</span><em></em><span>${rupee(price)}</span></div><small lang="zh-Hant">${zh}</small></li>`;
  const cover = ['coverface', '<i>鑊</i><b>The Wok</b><small>Chinese kitchen<br>by the sea</small><small>Scroll to open</small>'];
  const photo = c => ['photo', `<span lang="zh-Hant">${c.zh}</span><img src="${small(c.img)}" alt=""><h3>${c.chip}</h3>`];
  const list = c => ['list', `<h4>${c.chip}</h4><ul>${[...c.dishes.map(id => { const d = dishById[id]; return [d.name, d.zh, d.price, d.veg]; }), ...c.items].map(line).join('')}</ul>`];
  const face = (side, [cls, html]) => `<div class="face ${side} ${cls}">${html}</div>`;
  let leaves = [], turns = 0, one = false, pw = 0, top = 0, room = 1, p = 0, last = -1, peek = 0, peekT = 0;

  function build() {
    one = phone.matches;
    const pairs = [];
    if (one) { // ek page chaudai
      const pages = [cover, ...W.menu.flatMap(c => [photo(c), list(c)])];
      pages.forEach(pg => pairs.push([pg, ['list', '']]));
    } else {
      let front = cover;
      W.menu.forEach(c => { pairs.push([front, photo(c)]); front = list(c); });
      pairs.push([front, ['list', '']]);
    }
    turns = pairs.length - 1;
    book.innerHTML = pairs.map(([f, b]) => `<div class="leaf">${face('front', f)}${face('back', b)}</div>`).join('');
    leaves = [...book.children]; last = -1;
  }
  const stops = () => W.menu.map((_, i) => one ? i * 2 + 2 : i + 1); // chapter kis turn par khulta hai
  function size() {
    const area = book.parentElement, aw = area.clientWidth - 4, ah = area.clientHeight - 6;
    let h = ah, w;
    if (one) { w = Math.min(aw, ah * .74, 460); h = Math.min(ah, w / .56); pw = Math.floor(w); }
    else { h = Math.min(ah, aw / 2 / .74, 720); pw = Math.floor(h * .74); }
    book.style.setProperty('--pw', pw + 'px');
    book.style.setProperty('--w', (one ? pw : pw * 2) + 'px');
    book.style.setProperty('--h', Math.floor(h) + 'px');
    book.style.setProperty('--hinge', (one ? 0 : pw) + 'px');
    const secH = Math.round($('#bookPin').offsetHeight + turns * innerHeight * (one ? .45 : .75)) + 'px';
    if (sec.style.height !== secH) sec.style.height = secH;
    top = pageTop(sec) - 64; room = Math.max(1, sec.offsetHeight - $('#bookPin').offsetHeight); last = -1;
  }
  const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  function render() {
    const target = clamp((scrollY - top) / room) * turns;
    p += (target - p) * (calm ? 1 : .09); if (Math.abs(target - p) < .002) p = target;
    peek += (peekT - peek) * .12; if (Math.abs(peekT - peek) < .002) peek = peekT;
    const key = p + peek * 100; if (key === last) return; last = key;
    const ts = leaves.map((_, i) => i < turns ? ease(clamp((p - i - .1) / .8)) : 0);
    const turned = ts.lastIndexOf(1), waiting = ts.indexOf(0);
    leaves.forEach((l, i) => {
      let t = ts[i];
      if (i === waiting && peek > 0 && !one) t = peek * .045;
      const flat = t === 0 || t === 1;
      l.classList.toggle('flatL', t === 1); l.classList.toggle('flatR', t === 0);
      if (flat) { // bilkul flat = text sharp; sirf pile ka upar wala page
        l.style.visibility = (t === 1 ? i === turned && !one : i === waiting) ? 'visible' : 'hidden';
        l.style.transform = t === 1 ? 'translateX(-100%)' : 'none';
        l.style.zIndex = 1; l.style.setProperty('--dark', 0);
      } else {
        const lift = Math.sin(Math.PI * t);
        l.style.visibility = 'visible'; l.style.zIndex = 5;
        l.style.transform = `translateZ(${(lift * 40).toFixed(1)}px) rotateY(${(-180 * t).toFixed(2)}deg) skewY(${(-lift * 1.6).toFixed(2)}deg)`;
        l.style.setProperty('--dark', (lift * .22).toFixed(3));
      }
    });
    // band cover beech mein, khuli kitaab beech mein (poore pixel)
    book.style.transform = one ? 'none' : `translateX(${Math.round(-pw / 2 * (1 - clamp(ts[0] || 0)))}px)`;
    let active = -1; stops().forEach((s, i) => { if (p > s - (one ? 1.5 : .5)) active = i; });
    [...chips.children].forEach((c, i) => c.classList.toggle('on', i === active + 1));
  }
  ['Cover', ...W.menu.map(c => c.chip)].forEach((label, i) => {
    const b = el('button', '', label); chips.append(b);
    b.onclick = () => scrollTo({ top: top + (i ? stops()[i - 1] : 0) / turns * room + (i ? 1 : 0), behavior: calm ? 'auto' : 'smooth' });
  });
  book.onpointerenter = e => { if (e.pointerType === 'mouse') peekT = 1; }; book.onpointerleave = () => peekT = 0;
  build(); phone.addEventListener('change', () => { build(); size(); });
  measurers.push(size); size(); render();
  whileVisible(sec, render);
})();

/* ---------- fire & steam wipe ---------- */
(() => {
  const wipe = $('#wipe'), handle = $('#handle'); let touched = calm, down = false, v = 50;
  const set = n => { v = clamp(n, 4, 96); wipe.style.setProperty('--p', v + '%'); handle.setAttribute('aria-valuenow', Math.round(v)); };
  const from = e => { const r = wipe.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); };
  wipe.onpointerdown = e => { touched = down = true; wipe.setPointerCapture(e.pointerId); from(e); };
  wipe.onpointermove = e => { if (down) from(e); };
  wipe.onpointerup = wipe.onpointercancel = () => down = false;
  handle.onkeydown = e => { const d = { ArrowLeft: -5, ArrowRight: 5 }[e.key]; if (d) { touched = true; set(v + d); e.preventDefault(); } };
  set(50);
  whileVisible(wipe, t => { if (!touched) set(50 + Math.sin(t / 1600) * 22); });
})();

/* ---------- every night has a mood ---------- */
(() => {
  const marq = $('#marq'), track = $('#nTrack'), arts = ['prop-lime', 'prop-lychee', 'prop-mint', 'prop-mango', 'prop-redchilli', 'dish-xlb'];
  const card = (n, i, copy) => `<button class="night" style="--rot:${[-3, 2.5, -1.5, 3][i % 4]}deg" aria-expanded="false" ${copy ? 'tabindex="-1" aria-hidden="true"' : ''}>${scene({ ...n, img: arts[i % arts.length] }, `<span class="day">${n.day}</span>`)}<span class="bar">${n.title}<i>→</i></span><span class="details"><span><span class="in"><b><span>When</span><span>${n.day}</span></b>${n.text}</span></span></span></button>`;
  track.innerHTML = [0, 1].map(c => W.nights.map((n, i) => card(n, i, c)).join('')).join('');
  const cards = [...track.children]; let openCard = null, hover = false, pos = 0, holdUntil = 0;
  const open = c => { openCard = c; cards.forEach(x => { x.classList.toggle('open', x === c); x.setAttribute('aria-expanded', x === c); }); };
  cards.forEach(c => {
    c.onpointerenter = e => { if (e.pointerType === 'mouse') open(c); };
    c.onclick = e => open(openCard === c && e.pointerType !== 'mouse' ? null : c);
    c.onfocus = () => { if (c.matches(':focus-visible')) open(c); };
  });
  marq.onpointerenter = e => { if (e.pointerType === 'mouse') hover = true; };
  marq.onpointerleave = e => { if (e.pointerType === 'mouse') { hover = false; open(null); } };
  marq.addEventListener('touchstart', () => holdUntil = Infinity, { passive: true });
  marq.addEventListener('touchend', () => holdUntil = performance.now() + 2500, { passive: true });
  // scroll-based loop: ungli se swipe bhi chalta hai
  if (!calm) whileVisible(marq, t => {
    if (hover || openCard || t < holdUntil) { pos = marq.scrollLeft; return; }
    if (Math.abs(marq.scrollLeft - pos) > 2) pos = marq.scrollLeft;
    const half = track.scrollWidth / 2; pos = (pos + .6) % half; marq.scrollLeft = pos;
  });
})();

/* ---------- booking ---------- */
(() => {
  const state = { date: null, time: null, zone: null, guests: 2 };
  const fmt = (d, o) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...o }).format(d);
  const slots = d => {
    const h = W.hours[d.getUTCDay()]; if (!h) return [];
    const now = restaurantNow(), today = +d === +now.date, out = [];
    for (let m = mins(h[0]); m <= mins(h[1]) - W.config.lastSeatingBefore; m += W.config.slotMinutes) if (!today || m > now.min + 30) out.push(clock(m));
    return out;
  };
  const days = Array.from({ length: W.config.bookingDays }, (_, i) => new Date(+restaurantNow().date + i * 864e5));
  const mark = (box, node) => box.querySelectorAll('button').forEach(b => { b.classList.toggle('on', b === node); b.setAttribute('aria-pressed', b === node); });
  function live() {
    $('#lDate').textContent = state.date ? fmt(state.date, { weekday: 'short', day: 'numeric', month: 'short' }) : '–';
    $('#lTime').textContent = state.time || '–'; $('#lGuests').textContent = state.guests; $('#guests').textContent = state.guests;
    $('#lSeat').textContent = state.zone || '–';
  }
  const changed = () => { $('#stamp').classList.remove('on'); $('#msg').textContent = ''; live(); };
  function drawTimes() {
    const box = $('#times'), list = slots(state.date); box.innerHTML = '';
    if (!list.includes(state.time)) state.time = null;
    list.forEach(t => { const b = el('button', 'chip', t); b.type = 'button'; box.append(b); b.onclick = () => { state.time = t; mark(box, b); changed(); }; if (t === state.time) mark(box, b); });
  }
  days.forEach((d, i) => {
    const b = el('button', 'chip', `${i ? fmt(d, { weekday: 'short' }) : 'Today'}<b>${fmt(d, { day: 'numeric' })}</b>`);
    b.type = 'button'; b.disabled = !slots(d).length; $('#dates').append(b);
    b.onclick = () => { state.date = d; mark($('#dates'), b); drawTimes(); changed(); };
  });
  const photos = $('#bPhoto');
  W.zones.forEach((z, i) => {
    photos.append(el('div', i ? '' : 'on', scene({ ...z, img: ['prop-lime', 'prop-bokchoy', 'prop-anise', 'prop-lychee'][i % 4] })));
    photos.lastChild.firstChild.style.cssText += ';position:absolute;inset:0';
    const b = el('button', 'zone', `${z.photo ? `<img src="${z.photo}" alt="">` : ''}<span>${z.name}</span>`);
    b.type = 'button'; b.dataset.zone = z.name; b.style.cssText = `position:relative;overflow:hidden;background:linear-gradient(150deg,${z.colors})`;
    b.onclick = () => { pickZone(z.name); }; $('#zones').append(b);
  });
  let shot = 0;
  const showShot = i => { shot = i; [...photos.children].forEach((c, k) => c.classList.toggle('on', k === i)); };
  function pickZone(name) { state.zone = name; mark($('#zones'), $(`[data-zone="${name}"]`)); showShot(W.zones.findIndex(z => z.name === name)); changed(); }
  if (!calm) setInterval(() => { if (!state.zone) showShot((shot + 1) % W.zones.length); }, 4000);
  $('#gMinus').onclick = () => { state.guests = Math.max(1, state.guests - 1); changed(); };
  $('#gPlus').onclick = () => { state.guests = Math.min(20, state.guests + 1); changed(); };
  [...$('#dates').children].find(b => !b.disabled)?.click();
  ['name', 'phone'].forEach(id => $('#' + id).oninput = e => { e.target.classList.remove('bad'); changed(); });

  $('#bform').onsubmit = e => {
    e.preventDefault();
    const name = $('#name').value.trim(), tel = $('#phone').value.trim(), msg = $('#msg');
    const badTel = tel.replace(/\D/g, '').length < 10;
    $('#name').classList.toggle('bad', !name); $('#phone').classList.toggle('bad', badTel);
    const missing = !state.date ? 'a date' : !state.time ? 'a time' : !state.zone ? 'a seat' : !name ? 'your name' : badTel ? 'a 10-digit phone number' : '';
    if (missing) { msg.textContent = `Please add ${missing}.`; return; }
    if (!slots(state.date).includes(state.time)) { drawTimes(); live(); msg.textContent = 'That time has passed. Please pick another.'; return; }
    const text = `Table request – The Wok\nName: ${name}\nPhone: ${tel}\nDate: ${$('#lDate').textContent}\nTime: ${state.time}\nGuests: ${state.guests}\nSeat: ${state.zone}` + (attached ? `\n${$('#preorder').textContent}` : '');
    if (W.config.whatsapp) {
      window.open(`https://wa.me/${W.config.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
      msg.textContent = 'WhatsApp is opening. Press send there to complete your request.';
    } else {
      $('#stamp').classList.add('on'); msg.textContent = 'Demo only: this request was not sent. Add a WhatsApp number in js/data.js.';
    }
  };

  /* 3D seat picker */
  W.zones.forEach(z => {
    const b = el('button', '', `<span>${z.name}</span>`); b.style.cssText = `--a:${z.colors[0]};--b:${z.colors[1]}`; $('#floor').append(b);
    b.onclick = () => { pickZone(z.name); $('#seats').hidden = true; jumpTo($('#book')); };
  });
  document.querySelectorAll('[data-seats]').forEach(b => b.onclick = () => { $('#seats').hidden = false; $('#sClose').focus(); });
  $('#sClose').onclick = () => $('#seats').hidden = true;
  $('#seats').onclick = e => { if (e.target.id === 'seats') e.target.hidden = true; };
  live();
})();

/* ---------- nav, ticker, footer ---------- */
const nav = $('#nav'), onScroll = () => nav.classList.toggle('solid', scrollY > 40);
addEventListener('scroll', onScroll, { passive: true }); onScroll();
$('#tickText').textContent = (W.offers.map(o => `${o.title} · ${o.save}`).join('  ✦  ') + '  ✦  ').repeat(2);
$('#foot').textContent = [W.config.address, W.config.phone].filter(Boolean).join(' · ');
