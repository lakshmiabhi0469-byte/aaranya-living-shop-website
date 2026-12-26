// Aaranya Living — sample full-stack shop
// Frontend: HTML/CSS/JavaScript in /frontend
// Backend: Node.js + Express, JSON-file database in /backend/data
const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'change-me';
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const SEED_FILE = path.join(DATA_DIR, 'seed.json');

app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, '..', 'frontend')));

function loadDb() {
  if (!fs.existsSync(DB_FILE)) {
    fs.copyFileSync(SEED_FILE, DB_FILE);
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}
function saveDb(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}
function cleanText(value, max = 200) {
  return String(value == null ? '' : value).trim().slice(0, max);
}
function isAdmin(req) {
  const given = String(req.get('x-admin-password') || '');
  const a = Buffer.from(given);
  const b = Buffer.from(ADMIN_PASSWORD);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function requireAdmin(req, res, next) {
  if (!isAdmin(req)) return res.status(401).json({ error: 'Admin login required.' });
  next();
}
function publicProduct(p) {
  return { id: p.id, name: p.name, category: p.category, price: p.price, compareAt: p.compareAt || null, stock: p.stock, image: p.image, description: p.description, badge: p.badge || '', featured: !!p.featured, active: p.active !== false };
}

// ---------- Public shop APIs ----------
app.get('/api/products', (req, res) => {
  const db = loadDb();
  let items = db.products.filter(p => p.active !== false).map(publicProduct);
  const q = cleanText(req.query.q, 80).toLowerCase();
  const category = cleanText(req.query.category, 40);
  const sort = cleanText(req.query.sort, 20);
  if (q) items = items.filter(p => (p.name + ' ' + p.category + ' ' + p.description).toLowerCase().includes(q));
  if (category && category !== 'All') items = items.filter(p => p.category === category);
  if (sort === 'price-low') items.sort((a, b) => a.price - b.price);
  if (sort === 'price-high') items.sort((a, b) => b.price - a.price);
  if (sort === 'name') items.sort((a, b) => a.name.localeCompare(b.name));
  if (!sort || sort === 'featured') items.sort((a, b) => Number(b.featured) - Number(a.featured) || a.id - b.id);
  res.json({ products: items, categories: ['All', ...new Set(db.products.filter(p => p.active !== false).map(p => p.category))] });
});

app.get('/api/products/:id', (req, res) => {
  const db = loadDb();
  const product = db.products.find(p => p.id === Number(req.params.id) && p.active !== false);
  if (!product) return res.status(404).json({ error: 'Product not found.' });
  res.json({ product: publicProduct(product) });
});

app.post('/api/orders', (req, res) => {
  const db = loadDb();
  const name = cleanText(req.body?.customer?.name, 80);
  const phone = cleanText(req.body?.customer?.phone, 20);
  const address = cleanText(req.body?.customer?.address, 300);
  const paymentMethod = cleanText(req.body?.paymentMethod, 10).toLowerCase();
  const note = cleanText(req.body?.note, 300);
  const items = Array.isArray(req.body?.items) ? req.body.items : [];

  if (name.length < 2) return res.status(400).json({ error: 'Please enter your name.' });
  if (!/^[0-9+\-\s]{8,20}$/.test(phone)) return res.status(400).json({ error: 'Please enter a valid phone number.' });
  if (address.length < 10) return res.status(400).json({ error: 'Please enter your full delivery address.' });
  if (!['cod', 'upi'].includes(paymentMethod)) return res.status(400).json({ error: 'Choose cash on delivery or UPI.' });
  if (!items.length || items.length > 50) return res.status(400).json({ error: 'Your cart is empty.' });

  const orderItems = [];
  let subtotal = 0;
  for (const item of items) {
    const product = db.products.find(p => p.id === Number(item.id) && p.active !== false);
    const qty = Number(item.qty);
    if (!product) return res.status(400).json({ error: 'One product in your cart no longer exists.' });
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) return res.status(400).json({ error: 'Invalid quantity.' });
    if (product.stock < qty) return res.status(400).json({ error: `Only ${product.stock} left of ${product.name}.` });
    subtotal += product.price * qty;
    orderItems.push({ productId: product.id, name: product.name, price: product.price, qty });
  }
  // All checks passed — now reduce stock and save the order.
  for (const item of orderItems) {
    db.products.find(p => p.id === item.productId).stock -= item.qty;
  }
  const delivery = subtotal >= 999 ? 0 : 49;
  const order = {
    id: 'ORD-' + db.nextOrderNumber++,
    createdAt: new Date().toISOString(),
    status: 'new',
    customer: { name, phone, address }, note,
    paymentMethod,
    items: orderItems,
    subtotal,
    delivery,
    total: subtotal + delivery
  };
  db.orders.unshift(order);
  saveDb(db);
  res.status(201).json({ order: { id: order.id, total: order.total, paymentMethod: order.paymentMethod, status: order.status } });
});

// ---------- Admin APIs (password required) ----------
app.post('/api/admin/login', (req, res) => {
  req.headers['x-admin-password'] = String(req.body?.password || '');
  if (!isAdmin(req)) return res.status(401).json({ error: 'Wrong admin password.' });
  res.json({ ok: true });
});

app.get('/api/admin/stats', requireAdmin, (req, res) => {
  const db = loadDb();
  const active = db.orders.filter(o => o.status !== 'cancelled');
  res.json({
    products: db.products.length,
    orders: db.orders.length,
    revenue: active.reduce((sum, o) => sum + o.total, 0),
    lowStock: db.products.filter(p => p.stock <= 5).length
  });
});

app.get('/api/admin/products', requireAdmin, (req, res) => {
  res.json({ products: loadDb().products.map(publicProduct) });
});

app.get('/api/admin/orders', requireAdmin, (req, res) => {
  res.json({ orders: loadDb().orders });
});

app.patch('/api/admin/orders/:id/status', requireAdmin, (req, res) => {
  const status = cleanText(req.body?.status, 20);
  if (!['new', 'confirmed', 'packed', 'delivered', 'cancelled'].includes(status)) {
    return res.status(400).json({ error: 'Invalid order status.' });
  }
  const db = loadDb();
  const order = db.orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  order.status = status;
  saveDb(db);
  res.json({ order });
});

function readProductInput(body) {
  const name = cleanText(body?.name, 100);
  const category = cleanText(body?.category, 40);
  const description = cleanText(body?.description, 400);
  const image = cleanText(body?.image, 300) || '/images/mug.jpg';
  const badge = cleanText(body?.badge, 20);
  const price = Number(body?.price);
  const compareAt = body?.compareAt === '' || body?.compareAt == null ? null : Number(body.compareAt);
  const featured = !!body?.featured;
  const active = body?.active !== false && body?.active !== 'false';
  const stock = Number(body?.stock);
  if (name.length < 2) return { error: 'Product name is required.' };
  if (!category) return { error: 'Category is required.' };
  if (!Number.isFinite(price) || price < 1 || price > 1000000) return { error: 'Enter a valid price.' };
  if (compareAt !== null && (!Number.isFinite(compareAt) || compareAt < 1 || compareAt > 1000000)) return { error: 'Enter a valid compare-at price.' };
  if (!Number.isInteger(stock) || stock < 0 || stock > 100000) return { error: 'Enter a valid stock quantity.' };
  if (!/^(\/images\/[a-z0-9._-]+|https:\/\/[^\s]+)$/i.test(image)) return { error: 'Image must be a local /images/ path or an https URL.' };
  return { value: { name, category, description, image, badge, price: Math.round(price), compareAt: compareAt === null ? null : Math.round(compareAt), featured, active, stock } };
}

app.post('/api/admin/products', requireAdmin, (req, res) => {
  const { value, error } = readProductInput(req.body);
  if (error) return res.status(400).json({ error });
  const db = loadDb();
  const product = { id: db.nextProductId++, ...value };
  db.products.push(product);
  saveDb(db);
  res.status(201).json({ product: publicProduct(product) });
});

app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
  const { value, error } = readProductInput(req.body);
  if (error) return res.status(400).json({ error });
  const db = loadDb();
  const product = db.products.find(p => p.id === Number(req.params.id) && p.active !== false);
  if (!product) return res.status(404).json({ error: 'Product not found.' });
  Object.assign(product, value);
  saveDb(db);
  res.json({ product: publicProduct(product) });
});

app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
  const db = loadDb();
  const before = db.products.length;
  db.products = db.products.filter(p => p.id !== Number(req.params.id));
  if (db.products.length === before) return res.status(404).json({ error: 'Product not found.' });
  saveDb(db);
  res.json({ ok: true });
});

app.use('/api', (req, res) => res.status(404).json({ error: 'API route not found.' }));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html')));

app.listen(PORT, () => console.log(`Aaranya Living sample shop running at http://localhost:${PORT}`));
