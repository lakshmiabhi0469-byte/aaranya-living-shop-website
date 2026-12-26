# Aaranya Living — Sample Full-Stack Shop Website

"Things made slowly, for everyday living." A sample e-commerce website for a handmade home-living shop in Bengaluru, built to show small businesses what a complete online shop can look like: a customer storefront plus a private admin panel, with a real backend saving products, orders and stock. This is the GitHub-ready code version of the original Aaranya Living demo website, with the same design, catalogue, prices and features.

**Live demo:** https://aaranya-living-shop.onrender.com

> **Sample/demo notice:** Aaranya Living is a fictional sample shop. Product names, prices and photos are examples. Checkout is a demo — it saves a demo order and updates stock, but no real payment is taken and nothing is delivered.

## Results / Screenshots

![Homepage](results/01-homepage-hero.png)
![Products](results/02-products.png)
![Cart](results/03-cart.png)
![Checkout](results/04-checkout.png)
![Admin panel](results/05-admin.png)

## Features

**Customer storefront**
- Product catalogue with photos, prices, compare-at prices, stock and badges (9 sample products)
- Search, category pills and Featured/price/name sorting
- Product detail view
- Cart with quantity controls (saved in the browser)
- Demo checkout with Cash on delivery / UPI choice and an optional note, order confirmation with order ID
- Free delivery over ₹999, otherwise ₹49 delivery
- Mobile-friendly, animated design

**Backend (Node.js + Express)**
- REST APIs for products and orders
- Orders saved to a JSON-file database; stock reduces automatically
- Input validation on checkout and product forms
- Customer details are only returned through the password-protected admin API

**Admin panel**
- Password login (`ADMIN_PASSWORD` environment variable)
- Add, edit and delete products; update prices, compare-at prices, stock, featured and visibility
- View orders with customer details and change order status (new → confirmed → packed → delivered / cancelled)
- Simple sales dashboard: products, orders, demo revenue, low-stock count

## Tech stack

- Frontend: HTML, CSS, JavaScript (no framework)
- Backend: Node.js + Express
- Database: JSON file (`backend/data/db.json`, created from `backend/data/seed.json` on first run)
- Photos: free-license stock photos — see `frontend/images/CREDITS.md`

## Run locally

You need [Node.js](https://nodejs.org/) 18 or newer.

```bash
git clone <this-repo-url>
cd <repo-folder>
npm install
npm start
```
├── frontend/          # HTML, CSS, JavaScript, images
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   └── images/
├── backend/           # Node.js + Express server and APIs
│   ├── server.js
│   └── data/seed.json
├── results/           # Screenshots of homepage, products, cart, checkout, admin
├── package.json
└── README.md
```bash
ADMIN_PASSWORD=your-strong-password npm start
```

On Windows PowerShell:

```powershell
$env:ADMIN_PASSWORD="your-strong-password"; npm start
```

To reset the demo data back to the clean sample catalogue, stop the server and delete `backend/data/db.json`. It will be recreated from `backend/data/seed.json` on the next start.

## Admin usage

1. Click **Admin** in the top bar and login.
2. Add or edit products with the form (image can be a local `/images/...` path or an https image URL).
3. Place a demo order from the shop, then return to Admin to see it under **Orders** and change its status.

## Deployment notes

This app has a backend, so it needs a host that can run Node.js. **GitHub Pages alone cannot run the backend** — it only serves static files, so the shop APIs, orders and admin panel would not work there.

Free/low-cost options to evaluate (free tiers change often, so check current limits before choosing):

- **Render** — can run a Node web service from a GitHub repo; free instances may sleep when idle and the filesystem is not permanent, so JSON-file data can reset on redeploy/restart.
- **Railway / Fly.io / similar** — Node hosting with usage-based pricing; check whether a free allowance is currently offered.
- **A small VPS** — most control, but usually paid.

Important limits of this sample setup:

- The JSON-file database is fine for a demo or a very small catalogue, but a real shop should move to a proper database (for example PostgreSQL or MongoDB) so orders survive restarts and multiple instances stay in sync.
- Always set a strong `ADMIN_PASSWORD` in the host's environment settings. Never commit a real password or `.env` file to GitHub.
- Real payments need a payment gateway (for example Razorpay or Stripe) with the shop owner's own account and KYC. This demo intentionally takes no real payment.
- A real shop should also add order emails/SMS, delivery rules, returns policy, privacy policy and HTTPS (most hosts provide HTTPS automatically).

## Project structure

```
├── server.js          # Express backend and APIs
├── package.json
├── data/
│   └── seed.json      # Sample catalogue (db.json is created at runtime)
└── public/
    ├── index.html     # Storefront + admin page
    ├── styles.css
    ├── app.js         # Frontend logic
    └── images/        # Product photos + CREDITS.md
```

## Author

Built by **Lakshmi J L**, a Computer Science and Engineering student in Bengaluru interested in web development and data analytics.

- GitHub: https://github.com/lakshmiabhi0469-byte
- LinkedIn: https://www.linkedin.com/in/lakshmi-j-l-jl-772b44369

Want a shop website like this for your business? Connect with me on LinkedIn and send a DM.
