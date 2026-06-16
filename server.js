// server.js — Backend untuk Feature Store (Stripe Checkout)
// ─────────────────────────────────────────────────────────
// Cara guna:
// 1. npm install
// 2. Buat fail .env (tengok .env.example) dan isi STRIPE_SECRET_KEY anda
// 3. npm start
//
// PENTING: Jangan sekali-kali letak STRIPE_SECRET_KEY dalam frontend (HTML/JS)
// atau push ke GitHub secara terbuka. Ia mesti tinggal di server/.env sahaja.

const express = require('express');
const cors = require('cors');
const Stripe = require('stripe');
require('dotenv').config();

const app = express();
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

app.use(cors()); // untuk production, hadkan kepada domain website anda — tengok nota di bawah
app.use(express.json());

// ───────────────────────────────────────────────────────────
// SENARAI PRODUK (mesti sama dengan index.html — id & nama sahaja,
// HARGA DI SINI YANG DIPAKAI SEBENAR, bukan dari frontend — ini elak
// orang tukar harga melalui browser console)
// ───────────────────────────────────────────────────────────
const PRODUCTS = {
  prod_1:  { name: 'Feature Starter Pack',          price: 4900 },
  prod_2:  { name: 'Feature Pro Boost',              price: 9900 },
  prod_3:  { name: 'Custom Banner Design',           price: 7500 },
  prod_4:  { name: 'Social Media Kit',               price: 5500 },
  prod_5:  { name: 'Analytics Dashboard Add-on',     price: 8800 },
  prod_6:  { name: 'Priority Listing 30 Hari',        price: 12000 },
  prod_7:  { name: 'Logo Design Package',             price: 15000 },
  prod_8:  { name: 'WhatsApp Auto-Reply Setup',       price: 6500 },
  prod_9:  { name: 'Photo Shoot Voucher',             price: 20000 },
  prod_10: { name: 'Feature Merchandise Box',         price: 3900 }
};

// URL website anda (Stripe redirect ke sini selepas bayar berjaya/batal)
// Tukar ini kepada URL sebenar website anda selepas deploy
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5500';

app.post('/create-checkout-session', async (req, res) => {
  try {
    const { items } = req.body; // [{ id, quantity }]

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Troli kosong.' });
    }

    const line_items = items.map(({ id, quantity }) => {
      const product = PRODUCTS[id];
      if (!product) throw new Error(`Produk tidak sah: ${id}`);
      const qty = Math.max(1, Math.min(99, parseInt(quantity) || 1));
      return {
        price_data: {
          currency: 'myr',
          product_data: { name: product.name },
          unit_amount: product.price // dalam sen
        },
        quantity: qty
      };
    });

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card', 'fpx', 'grabpay'], // kaedah popular di Malaysia
      line_items,
      success_url: `${FRONTEND_URL}/success.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${FRONTEND_URL}/index.html`,
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error('Stripe error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.get('/', (req, res) => res.send('Feature Store backend is running ✓'));

const PORT = process.env.PORT || 4242;
app.listen(PORT, () => console.log(`Server jalan di port ${PORT}`));
