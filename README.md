# Dhenu Fresh – Dairy E-commerce Static UI

A static front end for an online dairy store with daily milk subscriptions, built with HTML5, CSS3 and Vanilla JavaScript. It has no backend and no framework.

## How to run

Unzip the folder and open `index.html` in any modern browser (Chrome, Edge, Firefox or Safari).
It needs no server, no install and no internet connection: the fonts, icons and images are all included.

The admin panel is at `admin/dashboard.html`. It is also linked from the footer and the profile menu.

## Demo login

| Email                      | Password |
|----------------------------|----------|
| priya.sharma@example.com   | demo123  |

All 12 sample customers use the password `demo123`. On the login page, the **Use demo** button fills the details in for you.
You can also register a new account, which is saved in your browser.

Coupon codes to try in the cart: `FRESH10` (10% off, up to ₹100) and `DAIRY20` (20% off, up to ₹150, on orders of ₹499 or more).

## Pages

**Customer pages (12):** `index.html`, `login.html`, `register.html`, `products.html`, `product-details.html?id=P101`, `cart.html`, `checkout.html`, `order-success.html`, `my-orders.html`, `milk-subscription.html`, `my-subscriptions.html`, `profile.html`

**Admin pages (7):** `admin/dashboard.html`, `products.html`, `orders.html`, `customers.html`, `subscriptions.html`, `deliveries.html`, `reports.html`

## Folder structure

```
dairy-app/
├── *.html                 12 customer pages
├── admin/                 7 admin pages
└── assets/
    ├── css/
    │   ├── style.css      design system: tokens, buttons, forms, cards, tables, header, footer, modals, toasts
    │   ├── customer.css   storefront page styles
    │   └── admin.css      admin layout, stat cards, charts
    ├── js/
    │   ├── data.js        sample JSON data: products, customers, orders, subscriptions, sales figures
    │   ├── common.js      storage, cart, simulated login, shared header and footer, toasts, modals, product card
    │   ├── products.js    home page, product listing (search, filter, sort), product details
    │   ├── cart.js        cart, coupons, checkout, order success, my orders
    │   ├── auth.js        login, registration, profile
    │   ├── subscription.js  subscription builder, pause, resume, cancel, change quantity
    │   └── admin.js       admin sidebar and top bar, SVG charts, CRUD screens, CSV export
    ├── images/            SVG product illustrations (3 views per product)
    └── vendor/            Font Awesome 6 and the Plus Jakarta Sans font (local copies)
```

## Adding real product photos

Put photos in `assets/images/photos/`, named after the product, for example `full-cream-milk-1.jpg` (.jpg, .png and .webp all work).
Each photo replaces that product's drawing across the whole site. Products without a photo keep their drawing.
`assets/images/photos/README.txt` lists all 20 filenames.

## How the demo data works

- On first load, `data.js` is copied into `localStorage` with the `df_` key prefix. After that, every action is saved there: the cart, orders, subscriptions, profile changes and admin edits.
- Changes made in the admin panel appear in the store. For example, a product you add or edit in admin shows up in the product listing.
- To restore the original sample data, click **Reset demo data** at the bottom of the admin sidebar.

## Connecting a real backend later

Each data function in `common.js` (`DF.products()`, `DF.orders()`, `DF.saveOrders()`, `DF.auth.login()` and so on) can be replaced with an API call without changing the pages.
