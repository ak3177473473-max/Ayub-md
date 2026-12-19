# AYUB-MD Pairing Website (Vercel)

Ye AYUB-MD ki pairing website hai. Number dalo, pairing code lo, WhatsApp ke
Linked devices mein dal do — bot pair ho jayega.

## Vercel par deploy kaise karein

1. [vercel.com](https://vercel.com) par jao aur login karo.
2. **Add New › Project** dabao.
3. Is folder ko GitHub par upload karke import karo, ya Vercel CLI se:
   `npx vercel` is folder mein chalao aur sawalon ke jawab do.
4. Deploy ho jane par Vercel ek link dega, maslan
   `https://ayub-md-pairing.vercel.app` — wahi tumhari pairing website hai.

Koi setting badalna zaroori nahi. Website khud bot server se code mangti hai
(`api/pair.js` proxy ke zariye, kyunki Vercel ki https website seedha http
server se baat nahi kar sakti).

## Bot server badalna ho to

Vercel project ki **Settings › Environment Variables** mein ye dalo:

- `BOT_SERVER_URL` = `http://51.83.6.7:20028`

Server ka IP ya port badle to bas ye value badal kar dobara deploy kar do.
Bot server par AYUB-MD chal raha hona chahiye aur us ka port bahir se khula
hona chahiye, warna website "Offline" dikhayegi.

## Files

- `index.html` — pairing page (AYUB TECH dark blue/cyan style)
- `api/pair.js` — Vercel serverless proxy jo bot server se code/status lata hai
- `vercel.json` — function ko 60 second tak chalne ki ijazat

powered by AYUB KHAN
