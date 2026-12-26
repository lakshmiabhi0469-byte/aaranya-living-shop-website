# Aaranya Living — Sample Full-Stack Shop Website

"Things made slowly, for everyday living." A sample e-commerce website for a handmade home-living shop in Bengaluru, built to show small businesses what a complete online shop can look like: a customer storefront plus a private admin panel, with a real backend saving products, orders and stock. This is the GitHub-ready code version of the original Aaranya Living demo website, with the same design, catalogue, prices and features.

**Live demo:** https://aaranya-living-shop.onrender.com

> **Sample/demo notice:** Aaranya Living is a fictional sample shop. Product names, prices and photos are examples. Checkout is a demo — it saves a demo order and updates stock, but no real payment is taken and nothing is delivered.

## Results

![Homepage — hero, search and featured products](results/01-homepage-hero.png)

![Products — shop grid with search, filters and sort](results/02-products.png)

![Cart — quantities, totals and free-shipping progress](results/03-cart.png)

![Checkout — details, delivery, payment method and order summary](results/04-checkout.png)

![Admin — login, products and orders](results/05-admin.png)

## Features

- Storefront: hero with search, featured products, category tiles, bestsellers, new arrivals, about and newsletter sections
- Shop: search, category/price/availability filters, sorting, quick view, wishlist and recently viewed
- Cart drawer with quantity controls, free-shipping progress bar (₹999 threshold) and promo codes (`WELCOME10`, `AARANYA15`)
- Checkout with form validation, delivery options, payment method choice (UPI, card, net banking, COD), order summary, and order confirmation with order number
- Orders saved to the backend and stock reduced automatically; order lookup by order number + phone
- Admin panel (password-protected): login, add/edit/delete products with image URL, view orders, update order status, stats and low-stock list
- Mobile-friendly layout with bottom navigation on small screens, dark-mode-ready design tokens, and accessibility basics (focus states, labels, skip link)

## Tech stack

- **Frontend:** HTML, CSS and vanilla JavaScript (no build step)
- **Backend:** Node.js + Express, serving the frontend and a small JSON API
- **Data:** seed products in `backend/data/seed.json`, loaded on start. Note: orders and product changes are kept in memory while the server runs and reset when it restarts (suitable for a demo; a real shop would use a database).

## Run locally

```bash
git clone https://github.com/lakshmiabhi0469-byte/aaranya-living-shop-website.git
cd aaranya-living-shop-website
npm install
npm start
```

Then open http://localhost:3000

## Project structure

```
aaranya-living-shop-website/
├── frontend/
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   └── images/          # product photos (see frontend/images/CREDITS.md)
├── backend/
│   ├── server.js        # Express server + API
│   └── data/
│       └── seed.json    # seed products
├── results/             # screenshots (01-homepage-hero.png … 05-admin.png)
├── package.json
├── package-lock.json
├── .env.example
├── .gitignore
└── README.md
```

## Notes

- Products are seeded from `backend/data/seed.json` when the server starts. Orders and admin edits are held in memory, so they reset on restart. For a permanent shop, add a database (e.g. PostgreSQL or MongoDB).
- If you add product photos, use your own or properly licensed images (see `frontend/images/CREDITS.md`).

## Admin login details

- Admin password: `aaranya123` (change this before any real use — see `.env.example`)
- Change the admin password with the `ADMIN_PASSWORD` environment variable.

## Deployment

1. Push this repository to GitHub.
2. On Render (or Railway), create a **Web Service** from the repository.
3. Build command: `npm install`  ·  Start command: `npm start`
4. Set environment variables if needed: `PORT` (usually provided by the host) and `ADMIN_PASSWORD`.

Note: free hosting tiers may sleep when idle, so the first load can take a few seconds.
