/* ============================================================
   THE WOK — SAARA CONTENT SIRF ISI FILE MEIN HAI
   Price, dish, cocktail, night, timing, offer yahin badlein.
   NOTE: abhi ke naam/price/offer SAMPLE hain. Live karne se pehle badlein.
   PHOTO / VIDEO: file assets/ mein daalein aur path yahan likhein.
   Khali ('') chhodne par built-in artwork / animation dikhega.
   ============================================================ */
const IMG = 'assets/img/';
window.WOK = {
  config: {
    whatsapp: '',            // jaise '919800000000' — booking WhatsApp par jayegi. Khali = demo (kahin nahi jaati)
    phone: '', address: 'Apna address yahan likhein',
    timezone: 'Asia/Kolkata', bookingDays: 10, slotMinutes: 30, lastSeatingBefore: 60
  },
  // 0 = Sunday ... 6 = Saturday.  null = band. Close time open se badi honi chahiye (max 24:00).
  hours: { 0:['12:00','23:30'], 1:null, 2:['12:00','23:30'], 3:['12:00','23:30'], 4:['12:00','23:30'], 5:['12:00','24:00'], 6:['12:00','24:00'] },

  // cat: start | wok | roast | noodle | sweet.  hero:true = ghoomne wali table (8 dishes)
  dishes: [
    {id:'xlb', cat:'start', hero:true, veg:false, name:'Black Truffle Xiao Long Bao', zh:'黑松露小籠包', price:620, img:'dish-xlb', desc:'Six hand-folded soup dumplings, hot broth inside, a shaving of black truffle on each.', props:['onion','ginger','garlic','coriander']},
    {id:'wontons', cat:'start', hero:true, veg:false, name:'Red Oil Wontons', zh:'紅油抄手', price:540, img:'dish-wontons', desc:'Silky wontons in Sichuan chilli oil and black vinegar, crushed peanuts and spring onion.', props:['chilli','pepper','garlic','onion']},
    {id:'kungpao', cat:'wok', hero:true, veg:false, name:'Kung Pao Prawns', zh:'宮保蝦球', price:890, img:'dish-kungpao', desc:'Tiger prawns, dried chillies and roasted cashews, tossed over a roaring flame.', props:['chilli','cashew','pepper','redchilli']},
    {id:'greens', cat:'wok', hero:true, veg:true, name:'Fire-Tossed Pak Choi', zh:'蒜蓉小白菜', price:420, img:'dish-greens', desc:'Baby pak choi with wok-charred edges and golden fried garlic.', props:['bokchoy','garlic','chilli','ginger']},
    {id:'duck', cat:'roast', hero:true, veg:false, name:'Cantonese Roast Duck', zh:'廣式燒鴨', price:1450, img:'dish-duck', desc:'Lacquered mahogany skin, plum sauce, cucumber and spring-onion batons.', props:['anise','onion','ginger','lychee']},
    {id:'dandan', cat:'noodle', hero:true, veg:false, name:'Dan Dan Noodles', zh:'擔擔麵', price:580, img:'dish-dandan', desc:'Chilli-sesame sauce, crispy minced chicken and peanuts. Mix it at the table.', props:['pepper','chilli','onion','bokchoy']},
    {id:'friedrice', cat:'noodle', hero:true, veg:false, name:'XO Prawn Fried Rice', zh:'XO醬蝦仁炒飯', price:640, img:'dish-friedrice', desc:'Smoky jasmine rice, egg and prawns with a spoon of XO sauce on top.', props:['onion','redchilli','garlic','lime']},
    {id:'mango', cat:'sweet', hero:true, veg:true, name:'Mango Pomelo Sago', zh:'楊枝甘露', price:380, img:'dish-mango', desc:'Chilled mango cream, sago pearls, fresh mango and pomelo.', props:['mango','mint','lime','lychee']}
  ],
  categories: [['start','To start'],['wok','From the wok'],['roast','From the roast'],['noodle','Noodles & rice'],['sweet','Something sweet']],

  kitchen: { video:'', videoPhone:'', poster:'' },
  combos: [  // rating khali rakhein jab tak asli rating na ho
    {tag:"Chef's pick", name:'Wok Party Box', items:'Wontons, kung pao prawns, XO fried rice, mango sago', price:2190, was:2430, rating:'', img:'dish-kungpao', photo:'', colors:['#7a0f1c','#2b0408']},
    {tag:'Signature', name:'Roast Duck Feast', items:'Roast duck, pak choi, dan dan noodles', price:2150, was:2450, rating:'', img:'dish-duck', photo:'', colors:['#8a4a0c','#2d1503']},
    {tag:'Date night', name:'Wok & Spritz for Two', items:'Xiao long bao, fried rice, two spritzes', price:1990, was:2300, rating:'', img:'dish-xlb', photo:'', colors:['#0d4f55','#031d21']},
    {tag:'Group', name:'Sunset Table for Six', items:'A full spread from every station', price:6900, was:7800, rating:'', img:'dish-friedrice', photo:'', colors:['#b4471a','#3a1004']}
  ],
  dining: [
    {name:'Roast Duck', note:'Lacquered and hung daily', img:'dish-duck', photo:'', colors:['#b2571a','#35120a']},
    {name:'Dim Sum', note:'Folded by hand', img:'dish-xlb', photo:'', colors:['#c99a52','#4a2c0c']},
    {name:'Wok Station', note:'Flame, toss, serve', img:'dish-kungpao', photo:'', colors:['#c8280f','#2a0602']},
    {name:'Hand-Pulled Noodles', note:'Pulled to order', img:'dish-dandan', photo:'', colors:['#8e1b22','#250408']},
    {name:'Oolong Service', note:'Poured at your table', img:'prop-mint', photo:'', colors:['#3f6b4a','#0e2216']},
    {name:'Sichuan Pantry', note:'Chilli, pepper, anise', img:'prop-anise', photo:'', colors:['#7c2a10','#1f0903']},
    {name:'Dumpling Bar', note:'Pull up a stool', img:'dish-wontons', photo:'', colors:['#a8323a','#320a10']},
    {name:'The Bar', note:'Cocktails by the sea', img:'prop-lime', photo:'', colors:['#12617a','#041f2b']},
    {name:'Long Tables', note:'Bring everyone', img:'dish-greens', photo:'', colors:['#5c4a8a','#171030']}
  ],
  // glass: coupe | highball | rocks | martini
  cocktails: [
    {name:'Lychee Dragon', desc:'Gin, lychee, lime, rose', price:650, glass:'coupe', color:'#ff7d93', garnish:'lychee'},
    {name:'Szechuan Margarita', desc:'Tequila, lime, peppercorn salt', price:690, glass:'rocks', color:'#c9e44a', garnish:'lime'},
    {name:'Mango Typhoon', desc:'White rum, mango, ginger', price:620, glass:'highball', color:'#ffae1f', garnish:'mango'},
    {name:'Ginger Junk', desc:'Whisky, ginger, honey, soda', price:670, glass:'highball', color:'#e08a2c', garnish:'ginger'},
    {name:'Plum Blossom', desc:'Plum wine, vodka, citrus', price:640, glass:'martini', color:'#b0306a', garnish:'mint'},
    {name:'Five Spice Old Fashioned', desc:'Bourbon, five spice, orange', price:740, glass:'rocks', color:'#a8480e', garnish:'anise'},
    {name:'Sea Breeze Oolong', desc:'Oolong, gin, yuzu, tonic', price:610, glass:'highball', color:'#6fd0bd', garnish:'mint'},
    {name:'Red Lantern', desc:'Campari, chilli, pomelo', price:680, glass:'coupe', color:'#e8341c', garnish:'redchilli'}
  ],
  offers: [
    {kicker:'Saturday & Sunday', title:'Hand-folded dim sum brunch feast', save:'Save 30%', img:'dish-xlb', bg:'#8e0f22'},
    {kicker:'Tuesday to Friday, 5 to 7 pm', title:'Happy hour on the sunset deck', save:'2 for 1', img:'dish-wontons', bg:'#0f4c56'},
    {kicker:'Thursday night', title:'Roast duck for two', save:'Free dessert', img:'dish-duck', bg:'#7a3806'}
  ],
  // Menu book ke chapters. dishes ke id = upar wale dishes; items = extra lines
  menu: [
    {chip:'Dim Sum', zh:'點心', img:'dish-xlb', dishes:['xlb','wontons'], items:[['Crystal Prawn Har Gow','水晶蝦餃',560,0],['Chive & Chestnut Dumplings','韭菜馬蹄餃',460,1],['Chicken Siu Mai','雞肉燒賣',490,0]]},
    {chip:'From the Wok', zh:'小炒', img:'dish-kungpao', dishes:['kungpao','greens'], items:[['Black Bean Chicken','豉汁雞',650,0],['Mapo Tofu','麻婆豆腐',520,1],['Ginger Spring Onion Fish','薑蔥魚片',820,0]]},
    {chip:'Roast', zh:'燒味', img:'dish-duck', dishes:['duck'], items:[['Honey Char Siu Chicken','蜜汁叉燒雞',780,0],['Soy Poached Chicken','豉油雞',720,0],['Crisp Roast Mushrooms','燒冬菇',480,1]]},
    {chip:'Noodles & Rice', zh:'麵飯', img:'dish-friedrice', dishes:['dandan','friedrice'], items:[['Vegetable Hakka Noodles','素客家麵',440,1],['Chicken Chow Fun','雞肉炒河粉',560,0],['Steamed Jasmine Rice','絲苗白飯',220,1]]},
    {chip:'Bar & Tea', zh:'茶酒', img:'dish-mango', dishes:['mango'], items:[['Aged Oolong, pot','陳年烏龍',320,1],['Jasmine Pearl, pot','茉莉龍珠',300,1],['Lychee Dragon','荔枝龍',650,1],['Red Lantern','紅燈籠',680,1]]},
    {chip:'Tasting', zh:'品嚐', img:'dish-dandan', dishes:[], items:[['Five-course Sea Table, per guest','五道菜',1850,0],['Five-course Garden Table, per guest','素菜五道',1550,1],['Cocktail pairing, per guest','配酒',1200,1]]}
  ],
  fire: { video:'', videoPhone:'', poster:'' },
  steam: { video:'', videoPhone:'', poster:'' },
  nights: [
    {day:'Wed', title:'Sunset Sessions', text:'Slow grooves and spritzes while the sun goes down over the water.', colors:['#ff9a3c','#7a1b4a'], photo:''},
    {day:'Thu', title:'Ladies Night', text:'Selected cocktails on the house for ladies, 8 to 10 pm.', colors:['#ff5f8a','#3b0b45'], photo:''},
    {day:'Fri', title:'Neon Fridays', text:'DJ on the deck, neon lights and late wok bites.', colors:['#21d4c6','#25105e'], photo:''},
    {day:'Sat', title:'Live Sets', text:'A live band by the bar from 9 pm.', colors:['#ffc531','#8c1220'], photo:''},
    {day:'Daily', title:'Golden Hour', text:'Best seats on the deck, first come, first served.', colors:['#ffb347','#a8321a'], photo:''},
    {day:'Daily', title:'Tea & Dim Sum', text:'A quiet pot of oolong with a steamer to share.', colors:['#6fae7a','#10382b'], photo:''}
  ],
  zones: [
    {name:'Bar counter', colors:['#12617a','#041f2b'], photo:''},
    {name:'Terrace', colors:['#3f7a54','#0e2a1a'], photo:''},
    {name:'Lounge', colors:['#8e1b22','#250408'], photo:''},
    {name:'Sunset deck', colors:['#ff9a3c','#7a1b4a'], photo:''}
  ]
};
