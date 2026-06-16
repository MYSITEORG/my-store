# Feature Store — Guide Lengkap (Stripe Checkout)

## Apa yang ada dalam pek ini
- `index.html` — Frontend kedai (10 produk, troli, butang checkout)
- `success.html` — Halaman selepas bayaran berjaya
- `server.js` — Backend yang cipta Stripe Checkout session
- `package.json` — Senarai library yang backend perlukan
- `.env.example` — Templat untuk Stripe secret key anda

**Kenapa perlu backend?** Stripe secret key (`sk_test_...` / `sk_live_...`) tidak boleh
letak terus dalam fail HTML/JS kerana sesiapa boleh tengok source code browser dan curi
key tersebut, lalu charge kad orang lain atau curi duit anda. Backend simpan key itu
selamat di server, dan frontend hanya hantar "apa nak beli" — backend yang cakap dengan Stripe.

---

## LANGKAH 1 — Dapatkan Stripe API Keys

1. Log masuk ke [dashboard.stripe.com](https://dashboard.stripe.com)
2. Pergi ke **Developers → API keys**
3. Salin **Secret key** (mula dengan `sk_test_...` untuk testing, `sk_live_...` untuk sebenar)
4. Jangan kongsi key ini dengan sesiapa atau push ke GitHub awam

---

## LANGKAH 2 — Deploy Backend (server.js) ke Render.com (PERCUMA)

1. Pergi ke [render.com](https://render.com) → daftar akaun (boleh guna GitHub login)
2. Upload folder ini ke GitHub repo baru (boleh guna GitHub Desktop kalau tak biasa command line)
3. Di Render dashboard: **New + → Web Service**
4. Pilih repo GitHub anda
5. Setkan:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
6. Bahagian **Environment Variables**, tambah:
   - `STRIPE_SECRET_KEY` = (secret key dari Langkah 1)
   - `FRONTEND_URL` = (URL website anda — boleh isi sementara, update lepas Langkah 3)
7. Klik **Create Web Service** — tunggu 2-3 minit sampai status "Live"
8. Render akan bagi URL macam: `https://feature-store-xxxx.onrender.com` — **simpan URL ini**

---

## LANGKAH 3 — Deploy Frontend (index.html + success.html)

Pilihan paling senang: **Netlify Drop**
1. Pergi ke [app.netlify.com/drop](https://app.netlify.com/drop)
2. Drag & drop `index.html` dan `success.html` terus ke browser
3. Netlify bagi URL macam: `https://feature-store-xxxx.netlify.app`

Atau guna Vercel, GitHub Pages — mana-mana static hosting pun boleh.

---

## LANGKAH 4 — Sambung Frontend ↔ Backend

1. Buka `index.html`, cari baris ini (dekat bawah, dalam `<script>`):
   ```js
   const BACKEND_URL = 'https://your-backend-url.onrender.com';
   ```
   Tukar dengan URL backend sebenar dari Langkah 2.

2. Di Render dashboard, pergi balik ke Environment Variables backend, update:
   ```
   FRONTEND_URL = https://feature-store-xxxx.netlify.app
   ```
   (URL frontend sebenar dari Langkah 3) — ini untuk Stripe tahu ke mana redirect lepas bayar.

3. Re-deploy frontend (upload semula index.html yang sudah ditukar) dan backend akan auto-restart bila env variable disave.

---

## LANGKAH 5 — Test

1. Buka website frontend anda
2. Tambah produk ke troli → klik **Checkout dengan Stripe**
3. Anda akan dibawa ke halaman Stripe Checkout — guna kad test ini (mod test sahaja):
   ```
   Nombor kad: 4242 4242 4242 4242
   Tarikh: mana-mana tarikh akan datang (cth: 12/30)
   CVC: mana-mana 3 digit (cth: 123)
   ```
4. Selepas "bayar", anda akan redirect ke `success.html`

---

## LANGKAH 6 — Pergi Live (terima bayaran sebenar)

1. Dalam Stripe Dashboard, toggle dari **Test mode** ke **Live mode** (kanan atas)
2. Salin **Live secret key** baru (`sk_live_...`)
3. Update `STRIPE_SECRET_KEY` di Render Environment Variables dengan live key
4. Stripe mungkin perlukan anda lengkapkan maklumat perniagaan/bank dulu sebelum boleh terima bayaran sebenar — ikut arahan dalam dashboard Stripe

---

## Edit Produk

Untuk tambah/tukar produk, edit **DUA tempat** (mesti sama):
1. `index.html` — cari `const PRODUCTS = [...]` (untuk paparan)
2. `server.js` — cari `const PRODUCTS = {...}` (untuk harga sebenar yang dicaj)

Harga ditulis dalam **sen** (RM x 100). Contoh: RM49.00 = `4900`.

---

## Soalan Lazim

**Kad pelanggan ditolak / error masa checkout?**
Pastikan anda di mod betul (test key + test card, atau live key + kad sebenar).

**CORS error dalam console browser?**
Pastikan `BACKEND_URL` dalam index.html tepat (tanpa `/` di hujung) dan backend sudah "Live" di Render.

**Nak terima FPX / GrabPay (popular di Malaysia)?**
Sudah ditambah dalam server.js (`payment_method_types: ['card', 'fpx', 'grabpay']`). Pastikan Stripe akaun anda sudah enable kaedah tersebut di Dashboard → Settings → Payment methods.
