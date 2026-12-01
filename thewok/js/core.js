/* Chhote helpers jo dono script files use karti hain */
const $ = s => document.querySelector(s);
const W = window.WOK, rupee = n => '₹' + n.toLocaleString('en-IN');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const src = n => IMG + n + '.webp';
const small = n => src(n.startsWith('dish-') ? n + '-sm' : n);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = matchMedia('(max-width: 820px)');
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

/* photo ho to photo, warna gradient + artwork */
const scene = (o, extra = '') => `<span class="scene" style="--a:${o.colors[0]};--b:${o.colors[1]};display:block">${
  o.photo ? `<img class="ph" src="${o.photo}" alt="" loading="lazy">` : o.img ? `<img class="art" src="${small(o.img)}" alt="" loading="lazy">` : ''}${extra}</span>`;

/* element screen ke paas hai ya nahi */
function onView(node, cb, margin = '100px') {
  new IntersectionObserver(es => es.forEach(e => cb(e.isIntersecting)), { rootMargin: margin }).observe(node);
}
/* page ka size badle to dobara naapo (har frame nahi) */
const measurers = [];
let queued = 0;
const remeasure = () => { cancelAnimationFrame(queued); queued = requestAnimationFrame(() => measurers.forEach(f => f())); };
new ResizeObserver(remeasure).observe(document.body);
addEventListener('resize', remeasure);
const pageTop = n => n.getBoundingClientRect().top + scrollY;

/* ek hi animation loop; sirf wahi kaam jo screen par hai */
const loops = new Set();
(function tick(t) { loops.forEach(f => f(t || 0)); requestAnimationFrame(tick); })();
const whileVisible = (node, fn) => onView(node, v => v ? loops.add(fn) : loops.delete(fn));

/* ---- fire / steam animation (video na ho tab) ---- */
const sprite = (r, g, b) => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), q = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  q.addColorStop(0, `rgba(${r},${g},${b},1)`); q.addColorStop(.4, `rgba(${r},${g},${b},.45)`); q.addColorStop(1, `rgba(${r},${g},${b},0)`); x.fillStyle = q; x.fillRect(0, 0, 64, 64); return c; };
const SPR = { flame: [sprite(255, 214, 90), sprite(255, 112, 12), sprite(190, 25, 5)], ember: sprite(255, 185, 70), steam: sprite(225, 240, 240) };

function liveScene(box, kind, dish) {
  const c = el('canvas'), x = c.getContext('2d'), W0 = 480, H0 = 360; box.append(c);
  if (dish) { const i = el('img', 'hero-dish'); i.src = small(dish); i.alt = ''; i.loading = 'lazy'; box.append(i); }
  const make = (p, first) => {
    const fire = kind === 'fire', ember = fire && Math.random() < .3;
    return Object.assign(p, { ember, x: c.width * (.5 + (Math.random() - .5) * (ember ? .9 : fire ? .62 : .5)), y: c.height * (fire ? 1.02 : .82),
      vx: (Math.random() - .5) * 1.2, vy: -(ember ? 1.5 + Math.random() * 3 : fire ? 1.6 + Math.random() * 3 : .5 + Math.random()),
      r: ember ? 2 + Math.random() * 4 : fire ? 25 + Math.random() * 50 : 20 + Math.random() * 35, life: first ? Math.random() : 0, step: fire ? .012 + Math.random() * .014 : .004 + Math.random() * .004 });
  };
  c.width = W0; c.height = H0;
  const ps = Array.from({ length: kind === 'fire' ? 90 : 46 }, () => make({}, true));
  let last = 0;
  const draw = t => {
    if (t - last < 30) return; last = t;
    const w = box.clientWidth, h = box.clientHeight, cw = Math.round(clamp(w / 2, 200, 640)), ch = Math.round(cw * h / (w || 1));
    if (ch && (c.width !== cw || c.height !== ch)) { c.width = cw; c.height = ch; ps.forEach(p => make(p, true)); }
    x.clearRect(0, 0, c.width, c.height);
    x.globalCompositeOperation = kind === 'fire' ? 'lighter' : 'source-over';
    const k = c.height / 360;
    for (const p of ps) {
      p.life += p.step; if (p.life >= 1) make(p);
      const age = p.life * (kind === 'fire' ? 75 : 220), px = p.x + p.vx * age + Math.sin(p.life * 7 + p.x) * 9, py = p.y + p.vy * age * k;
      const r = p.ember ? p.r : p.r * k * (kind === 'fire' ? 1.2 - p.life * .8 : .6 + p.life * 1.8);
      x.globalAlpha = kind === 'fire' ? (1 - p.life) * (p.ember ? 1 : .55) : Math.sin(p.life * Math.PI) * .2;
      const s = kind === 'steam' ? SPR.steam : p.ember ? SPR.ember : SPR.flame[Math.min(2, p.life * 3 | 0)];
      x.drawImage(s, px - r, py - r, r * 2, r * 2);
    }
    x.globalAlpha = 1;
  };
  draw(100);
  if (!calm) whileVisible(box, draw);
}

/* video: paas aane par load, dikhe tab play, bahar jaaye to pause */
function mountMedia(box, m, dish) {
  if (!m.video) {
    if (m.poster) { const i = el('img'); i.src = m.poster; i.alt = ''; box.append(i); }
    else liveScene(box, box.dataset.scene, dish);
    return;
  }
  const v = el('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none' }); if (m.poster) v.poster = m.poster; box.append(v);
  onView(v, near => { if (near && !v.src) { const lite = phone.matches || navigator.connection?.saveData; v.src = lite && m.videoPhone ? m.videoPhone : m.video; } }, '600px');
  new IntersectionObserver(([e]) => e.intersectionRatio >= .15 ? v.play().catch(() => {}) : v.pause(), { threshold: [0, .15] }).observe(v);
}
