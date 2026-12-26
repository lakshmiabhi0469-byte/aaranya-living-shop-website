// Aaranya Living sample shop — frontend logic
const $ = (id) => document.getElementById(id);
const money = (n) => '₹' + Number(n).toLocaleString('en-IN');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

let products = [];
let cart = JSON.parse(localStorage.getItem('aaranya-cart') || '[]');
let adminPassword = sessionStorage.getItem('aaranya-admin') || '';
let selectedCategory = 'All';

function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.hidden = false;
  setTimeout(() => { t.hidden = true; }, 2600);
}
async function api(path, options = {}) {
  const res = await fetch(path, { headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }, ...options });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}
function saveCart() { localStorage.setItem('aaranya-cart', JSON.stringify(cart)); renderCart(); if (products.length && !$('shopView').hidden) loadProducts(); }
function cartDetailed() {
  return cart.map(item => ({ ...item, product: products.find(p => p.id === item.id) })).filter(i => i.product);
}
function cartTotals() {
  const subtotal = cartDetailed().reduce((s, i) => s + i.product.price * i.qty, 0);
  const delivery = subtotal === 0 || subtotal >= 999 ? 0 : 49;
  return { subtotal, delivery, total: subtotal + delivery };
}

async function loadProducts() {
  const q = $('searchInput').value.trim();
  const category = selectedCategory;
  const sort = $('sortSelect').value;
  $('shopStatus').textContent = 'Loading products…';
  try {
    const data = await api(`/api/products?q=${encodeURIComponent(q)}&category=${encodeURIComponent(category)}&sort=${encodeURIComponent(sort)}`);
    if (!products.length || q === '' && category === 'All') {
      const all = q === '' && category === 'All' ? data : await api('/api/products');
      products = all.products;
      $('categoryPills').innerHTML = all.categories.map(c => `<button type="button" class="pill ${c === selectedCategory ? 'active' : ''}" data-category="${esc(c)}">${esc(c)}</button>`).join('');
      document.querySelectorAll('[data-category]').forEach(b => b.addEventListener('click', () => { selectedCategory = b.dataset.category; loadProducts(); }));
    }
    renderProducts(data.products);
    $('shopStatus').textContent = data.products.length ? `${data.products.length} product(s) shown` : 'No products match your search.';
    renderCart();
  } catch (e) {
    $('shopStatus').textContent = 'Could not load products. Is the server running?';
  }
}

function renderProducts(list) {
  $('productGrid').innerHTML = list.map(p => `
    <article class="card">
      <div class="card-img" data-detail="${p.id}">
        <img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">
        ${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ''}
      </div>
      <div class="card-body">
        <div class="cat">${esc(p.category)}</div>
        <h3>${esc(p.name)}</h3>
        <p class="desc">${esc(p.description)}</p>
        <div class="price-row"><span><span class="price">${money(p.price)}</span>${p.compareAt ? `<span class="compare">${money(p.compareAt)}</span>` : ''}</span>
        <span class="stock ${p.stock <= 5 ? 'low' : ''}">${p.stock > 0 ? p.stock + ' in stock' : 'Out of stock'}</span></div>
        <div class="price-row">
          <button class="ghost-btn" data-detail="${p.id}" type="button">View</button>
          ${cartQty(p.id) > 0
            ? `<span class="qty"><button data-card-dec="${p.id}" type="button">−</button><span>${cartQty(p.id)}</span><button data-card-inc="${p.id}" type="button">+</button></span>`
            : `<button class="add-btn" data-add="${p.id}" type="button" ${p.stock < 1 ? 'disabled' : ''}>Add to cart</button>`}
        </div>
      </div>
    </article>`).join('');
  document.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', () => addToCart(Number(b.dataset.add))));
  document.querySelectorAll('[data-detail]').forEach(el => el.addEventListener('click', () => showDetail(Number(el.dataset.detail))));
  document.querySelectorAll('[data-card-inc]').forEach(b => b.addEventListener('click', () => addToCart(Number(b.dataset.cardInc))));
  document.querySelectorAll('[data-card-dec]').forEach(b => b.addEventListener('click', () => { const i = cart.find(x => x.id === Number(b.dataset.cardDec)); if (i) setQty(i.id, i.qty - 1); }));
}

function cartQty(id) { const i = cart.find(x => x.id === id); return i ? i.qty : 0; }
function addToCart(id) {
  const product = products.find(p => p.id === id);
  const item = cart.find(i => i.id === id);
  const qty = item ? item.qty + 1 : 1;
  if (product && qty > product.stock) return toast(`Only ${product.stock} in stock.`);
  if (item) item.qty = qty; else cart.push({ id, qty: 1 });
  saveCart(); toast('Added to cart ✓');
}
function setQty(id, qty) {
  const product = products.find(p => p.id === id);
  if (qty < 1) cart = cart.filter(i => i.id !== id);
  else if (product && qty > product.stock) return toast(`Only ${product.stock} in stock.`);
  else cart.find(i => i.id === id).qty = qty;
  saveCart();
}
function summaryHtml() {
  const t = cartTotals();
  return `<div>Subtotal <strong>${money(t.subtotal)}</strong></div>
    <div>Delivery <strong>${t.delivery === 0 ? 'FREE' : money(t.delivery)}</strong>${t.subtotal > 0 && t.subtotal < 999 ? ` <span class="muted">(free over ₹999)</span>` : ''}</div>
    <div class="total">Total ${money(t.total)}</div>`;
}
function renderCart() {
  const items = cartDetailed();
  $('cartCount').textContent = items.reduce((s, i) => s + i.qty, 0);
  $('cartItems').innerHTML = items.length ? items.map(i => `
    <div class="cart-item">
      <img src="${esc(i.product.image)}" alt="${esc(i.product.name)}">
      <div><strong>${esc(i.product.name)}</strong><br><span class="muted">${money(i.product.price)} each</span></div>
      <div class="qty"><button data-dec="${i.id}" type="button">−</button><span>${i.qty}</span><button data-inc="${i.id}" type="button">+</button></div>
    </div>`).join('') : '<p class="muted">Your cart is empty. Add something you love.</p>';
  $('cartSummary').innerHTML = summaryHtml();
  $('checkoutSummary').innerHTML = summaryHtml();
  document.querySelectorAll('[data-inc]').forEach(b => b.addEventListener('click', () => { const i = cart.find(x => x.id === Number(b.dataset.inc)); setQty(i.id, i.qty + 1); }));
  document.querySelectorAll('[data-dec]').forEach(b => b.addEventListener('click', () => { const i = cart.find(x => x.id === Number(b.dataset.dec)); setQty(i.id, i.qty - 1); }));
}

function showDetail(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  $('detailContent').innerHTML = `<div class="detail">
    <img src="${esc(p.image)}" alt="${esc(p.name)}">
    <div><div class="cat">${esc(p.category)}</div><h3>${esc(p.name)}</h3>
    <p class="desc">${esc(p.description)}</p>
    <p><span class="price">${money(p.price)}</span>${p.compareAt ? `<span class="compare">${money(p.compareAt)}</span> <span class="save">Save ${Math.round((1 - p.price / p.compareAt) * 100)}%</span>` : ''}</p>
    <p class="stock ${p.stock <= 5 ? 'low' : ''}">${p.stock > 0 ? p.stock + ' in stock' : 'Out of stock'}</p>
    <div class="row"><span class="qty"><button id="detailDec" type="button">−</button><span id="detailQty">1</span><button id="detailInc" type="button">+</button></span>
    <button class="primary-btn" id="detailAdd" type="button" ${p.stock < 1 ? 'disabled' : ''}>Add to cart</button></div></div></div>`;
  openLayer('detailModal');
  let detailQty = 1;
  const qtyEl = $('detailQty');
  $('detailInc').addEventListener('click', () => { detailQty = Math.min(p.stock, detailQty + 1); qtyEl.textContent = detailQty; });
  $('detailDec').addEventListener('click', () => { detailQty = Math.max(1, detailQty - 1); qtyEl.textContent = detailQty; });
  const btn = $('detailAdd');
  if (btn) btn.addEventListener('click', () => {
    const existing = cartQty(id);
    if (existing + detailQty > p.stock) return toast(`Only ${p.stock} in stock.`);
    const item = cart.find(i => i.id === id);
    if (item) item.qty += detailQty; else cart.push({ id, qty: detailQty });
    saveCart(); toast('Added to cart ✓'); closeLayers(); openLayer('cartDrawer');
  });
}

function openLayer(id) { $('overlay').hidden = false; $(id).hidden = false; }
function closeLayers() {
  $('overlay').hidden = true;
  ['cartDrawer', 'detailModal', 'checkoutModal'].forEach(id => { $(id).hidden = true; });
}
$('overlay').addEventListener('click', closeLayers);
document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closeLayers));
$('cartOpenBtn').addEventListener('click', () => openLayer('cartDrawer'));
$('cartCloseBtn').addEventListener('click', closeLayers);
$('checkoutOpenBtn').addEventListener('click', () => {
  if (!cart.length) return toast('Your cart is empty.');
  closeLayers(); $('orderSuccess').hidden = true; $('checkoutForm').hidden = false; openLayer('checkoutModal');
});
['searchInput', 'sortSelect'].forEach(id => $(id).addEventListener('input', loadProducts));

$('checkoutForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('checkoutStatus').textContent = 'Placing demo order…';
  try {
    const data = await api('/api/orders', {
      method: 'POST',
      body: JSON.stringify({
        customer: { name: $('coName').value, phone: $('coPhone').value, address: $('coAddress').value },
        paymentMethod: document.querySelector('input[name="pay"]:checked').value,
        note: $('coNote').value,
        items: cart
      })
    });
    cart = []; saveCart();
    $('checkoutForm').hidden = true;
    $('orderSuccess').hidden = false;
    $('orderSuccess').innerHTML = `<div class="success"><h3>Order placed ✓</h3>
      <p>Order ID: <strong>${esc(data.order.id)}</strong><br>Total: <strong>${money(data.order.total)}</strong><br>
      Payment: ${data.order.paymentMethod === 'upi' ? 'UPI' : 'Cash on delivery'} (demo — no real payment taken)<br>Status: ${esc(data.order.status)}</p></div>`;
    products = [];
    loadProducts();
  } catch (err) {
    $('checkoutStatus').textContent = err.message;
  }
});

// ---------- Admin ----------
function adminHeaders() { return { 'x-admin-password': adminPassword }; }
$('adminOpenBtn').addEventListener('click', () => {
  $('shopView').hidden = true; $('adminView').hidden = false; window.scrollTo(0, 0);
  if (adminPassword) loadAdmin();
});
$('adminCloseBtn').addEventListener('click', () => {
  $('adminView').hidden = true; $('shopView').hidden = false; products = []; loadProducts();
});
$('homeLink').addEventListener('click', (e) => { e.preventDefault(); $('adminView').hidden = true; $('shopView').hidden = false; window.scrollTo(0, 0); });

$('adminLoginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await api('/api/admin/login', { method: 'POST', body: JSON.stringify({ password: $('adminPassword').value }) });
    adminPassword = $('adminPassword').value;
    sessionStorage.setItem('aaranya-admin', adminPassword);
    $('adminLoginStatus').textContent = '';
    loadAdmin();
  } catch (err) { $('adminLoginStatus').textContent = err.message; }
});

async function loadAdmin() {
  try {
    const [stats, prod, ord] = await Promise.all([
      api('/api/admin/stats', { headers: adminHeaders() }),
      api('/api/admin/products', { headers: adminHeaders() }),
      api('/api/admin/orders', { headers: adminHeaders() })
    ]);
    products = prod.products;
    $('adminLoginForm').hidden = true;
    $('adminPanel').hidden = false;
    $('statsGrid').innerHTML = [
      ['Products', stats.products], ['Orders', stats.orders],
      ['Demo revenue', money(stats.revenue)], ['Low stock items', stats.lowStock]
    ].map(([label, value]) => `<div class="stat"><strong>${value}</strong>${label}</div>`).join('');

    $('adminProductList').innerHTML = products.map(p => `
      <div class="admin-row"><div><strong>${esc(p.name)}</strong><br>
      <span class="muted">${esc(p.category)} · ${money(p.price)}${p.compareAt ? ' (was ' + money(p.compareAt) + ')' : ''} · stock ${p.stock}${p.featured ? ' · featured' : ''}${p.active === false ? ' · hidden' : ''}</span></div>
      <div class="row"><button class="small-btn" data-edit="${p.id}" type="button">Edit</button>
      <button class="small-btn danger" data-delete="${p.id}" type="button">Delete</button></div></div>`).join('') || '<p class="muted">No products yet.</p>';
    document.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => fillProductForm(Number(b.dataset.edit))));
    document.querySelectorAll('[data-delete]').forEach(b => b.addEventListener('click', () => deleteProduct(Number(b.dataset.delete))));

    $('adminOrderList').innerHTML = ord.orders.length ? ord.orders.map(o => `
      <div class="admin-row"><div><strong>${esc(o.id)}</strong> · ${money(o.total)} · ${esc(o.paymentMethod)}<br>
      <span class="muted">${esc(o.customer.name)} · ${esc(o.customer.phone)}<br>${esc(o.customer.address)}<br>
      ${o.items.map(i => `${esc(i.name)} × ${i.qty}`).join(', ')}${o.note ? '<br>Note: ' + esc(o.note) : ''}</span></div>
      <select data-order-status="${esc(o.id)}">
        ${['new', 'confirmed', 'packed', 'delivered', 'cancelled'].map(s => `<option ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}
      </select></div>`).join('') : '<p class="muted">No orders yet. Place a demo order from the shop to see it here.</p>';
    document.querySelectorAll('[data-order-status]').forEach(sel => sel.addEventListener('change', async () => {
      try {
        await api(`/api/admin/orders/${sel.dataset.orderStatus}/status`, { method: 'PATCH', headers: adminHeaders(), body: JSON.stringify({ status: sel.value }) });
        toast('Order status updated ✓'); loadAdmin();
      } catch (err) { toast(err.message); }
    }));
  } catch (err) {
    $('adminLoginForm').hidden = false;
    $('adminPanel').hidden = true;
    $('adminLoginStatus').textContent = 'Please login again.';
  }
}

function fillProductForm(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  $('pfId').value = p.id; $('pfName').value = p.name; $('pfCategory').value = p.category;
  $('pfPrice').value = p.price; $('pfCompareAt').value = p.compareAt || ''; $('pfStock').value = p.stock; $('pfImage').value = p.image;
  $('pfBadge').value = p.badge || ''; $('pfDescription').value = p.description;
  $('pfFeatured').checked = !!p.featured; $('pfActive').checked = p.active !== false;
  $('productFormTitle').textContent = 'Edit product';
  window.scrollTo(0, 0);
}
function resetProductForm() {
  $('productForm').reset(); $('pfId').value = ''; $('pfActive').checked = true;
  $('productFormTitle').textContent = 'Add product';
}
$('productFormReset').addEventListener('click', resetProductForm);

$('productForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = $('pfId').value;
  const payload = {
    name: $('pfName').value, category: $('pfCategory').value, price: $('pfPrice').value,
    compareAt: $('pfCompareAt').value, stock: $('pfStock').value, image: $('pfImage').value, badge: $('pfBadge').value,
    description: $('pfDescription').value, featured: $('pfFeatured').checked, active: $('pfActive').checked
  };
  try {
    await api(id ? `/api/admin/products/${id}` : '/api/admin/products', {
      method: id ? 'PUT' : 'POST', headers: adminHeaders(), body: JSON.stringify(payload)
    });
    $('productFormStatus').textContent = 'Saved ✓';
    resetProductForm(); loadAdmin();
  } catch (err) { $('productFormStatus').textContent = err.message; }
});

async function deleteProduct(id) {
  if (!confirm('Delete this product?')) return;
  try {
    await api(`/api/admin/products/${id}`, { method: 'DELETE', headers: adminHeaders() });
    toast('Product deleted'); loadAdmin();
  } catch (err) { toast(err.message); }
}

loadProducts();
