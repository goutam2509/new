# The Wok — website

Plain HTML, CSS aur JavaScript. Koi framework ya build step nahi.

## Chalane ka tareeka
Zip extract karein aur `index.html` ko browser mein kholein.
Online karne ke liye poora folder kisi bhi static hosting (Netlify, Vercel, GitHub Pages, cPanel) par upload karein.

## Files
- `index.html` : page ka structure
- `css/style.css` : design (laptop + phone)
- `js/data.js` : **saara content** (dishes, price, cocktails, nights, timing, offers, menu)
- `js/core.js` : helpers, lazy video, fire/steam animation
- `js/sections.js` : har section ka logic
- `assets/img/`, `fonts/` : artwork aur fonts (site ke andar hi, internet ki zaroorat nahi)

## Live karne se pehle (zaroori)
1. `js/data.js` ke dish naam, price, cocktails, offers, "was" price, nights aur timing **sample** hain. Asli daalein. Veg/non-veg marks bhi jaanch lein.
2. `config.address` aur `config.phone` bharein.
3. `config.whatsapp` mein number daalein (country code ke saath, bina + ke). **Jab tak khali hai, booking kahin nahi jaati.**
   Number daalne par WhatsApp khulta hai aur customer ko Send dabana hota hai. Isse table apne aap confirm nahi hoti.
4. Combo `rating` sirf asli rating se bharein.

## Asli photos aur videos lagana
File `assets/` mein daalein aur `js/data.js` mein path likhein.
- Dish: `assets/img/dish-xlb.webp` (1024px) aur `dish-xlb-sm.webp` (420px) ko usi naam se replace karein (transparent background).
- Venue / combo / zone / night photo: `photo: 'assets/dining/duck.webp'`
- Video: `video: 'assets/video/wok.mp4', videoPhone: 'assets/video/wok-540.mp4', poster: 'assets/video/wok.webp'`
  (`kitchen`, `fire`, `steam` teeno ke liye)

Abhi ki dish images code se bani illustrations hain, photographs nahi. Behtar realism ke liye PROMPTS.md ke image prompts se photos banakar replace karein.
Video ki jagah fire/steam animation chalta hai. "3D seat view" ek simple tilted zone map hai, restaurant ka asli floor plan nahi.
