/* ==========================================================================
   Dhenu Fresh – common.js
   Shared core: storage, data access, cart, auth simulation, header/footer,
   toasts, modals, product cards and page bootstrapping.
   Every page sets <body data-page="..." data-root="">; admin pages use data-root="../".
   ========================================================================== */
(function () {
  'use strict';

  var DATA = window.DF_DATA;
  var body = document.body;
  var DF = window.DF = { pages: {}, data: DATA };
  DF.root = body.getAttribute('data-root') || '';
  DF.page = body.getAttribute('data-page') || '';

  /* ------------------------------------------------------------------ STORAGE */
  var memory = {};
  function backend(kind) {
    try { var s = window[kind]; var k = '__df_test'; s.setItem(k, '1'); s.removeItem(k); return s; } catch (e) { return null; }
  }
  var LS = backend('localStorage'), SS = backend('sessionStorage');
  DF.store = {
    get: function (key, fallback, session) {
      var s = session ? SS : LS, raw = s ? s.getItem('df_' + key) : memory[key];
      if (raw == null) return fallback;
      try { return JSON.parse(raw); } catch (e) { return fallback; }
    },
    set: function (key, value, session) {
      var raw = JSON.stringify(value), s = session ? SS : LS;
      if (s) { try { s.setItem('df_' + key, raw); } catch (e) { memory[key] = raw; } } else memory[key] = raw;
    },
    remove: function (key, session) { var s = session ? SS : LS; if (s) s.removeItem('df_' + key); delete memory[key]; }
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  // Seed localStorage once (or when the sample data version changes)
  (function seed() {
    if (DF.store.get('seedVersion') === DATA.version) return;
    DF.store.set('products', clone(DATA.products));
    DF.store.set('orders', clone(DATA.orders));
    DF.store.set('subscriptions', clone(DATA.subscriptions));
    DF.store.set('customers', clone(DATA.customers));
    DF.store.set('deliveries', {});
    DF.store.set('seedVersion', DATA.version);
  })();

  /* --------------------------------------------------------------- DATA ACCESS */
  DF.products = function () { return DF.store.get('products', DATA.products); };
  DF.saveProducts = function (list) { DF.store.set('products', list); };
  DF.product = function (id) { return DF.products().filter(function (p) { return p.id === id; })[0] || null; };
  DF.category = function (id) { return DATA.categories.filter(function (c) { return c.id === id; })[0] || { id: id, name: id, short: id }; };
  DF.orders = function () { return DF.store.get('orders', DATA.orders); };
  DF.saveOrders = function (list) { DF.store.set('orders', list); };
  DF.order = function (id) { return DF.orders().filter(function (o) { return o.id === id; })[0] || null; };
  DF.subscriptions = function () { return DF.store.get('subscriptions', DATA.subscriptions); };
  DF.saveSubscriptions = function (list) { DF.store.set('subscriptions', list); };
  DF.customers = function () { return DF.store.get('customers', DATA.customers); };
  DF.saveCustomers = function (list) { DF.store.set('customers', list); };
  DF.customer = function (id) { return DF.customers().filter(function (c) { return c.id === id; })[0] || null; };
  /* Real photos: put files in assets/images/photos/ named like the drawings
     (e.g. full-cream-milk-1.jpg). The page tries .jpg → .png → .webp and
     falls back to the SVG drawing when no photo exists. */
  DF.PHOTOS = true;
  var PHOTO_EXT = ['.jpg', '.png', '.webp'];
  var NO_PHOTO = /^(placeholder|hero-dairy|favicon)\.svg$/;
  DF.img = function (file) {
    file = file || 'placeholder.svg';
    if (DF.PHOTOS && /\.svg$/.test(file) && !NO_PHOTO.test(file)) return DF.root + 'assets/images/photos/' + file.replace(/\.svg$/, PHOTO_EXT[0]);
    return DF.root + 'assets/images/' + file;
  };
  // When a photo is missing, try the next extension, then the SVG drawing.
  document.addEventListener('error', function (e) {
    var img = e.target;
    if (!img || img.tagName !== 'IMG') return;
    var m = /assets\/images\/photos\/([^\/?#]+)\.(jpg|png|webp)$/.exec(img.getAttribute('src') || '');
    if (!m) return;
    var i = PHOTO_EXT.indexOf('.' + m[2]);
    var base = img.getAttribute('src').slice(0, img.getAttribute('src').indexOf('photos/'));
    img.src = i < PHOTO_EXT.length - 1 ? base + 'photos/' + m[1] + PHOTO_EXT[i + 1] : base + m[1] + '.svg';
  }, true);
  DF.productImg = function (p, n) { return p.image ? DF.img(p.image) : DF.img(p.slug + '-' + (n || 1) + '.svg'); };
  DF.url = function (path) { return DF.root + path; };

  /* ---------------------------------------------------------------- FORMATTERS */
  DF.money = function (n) { return '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 }); };
  DF.date = function (iso, opts) { var d = new Date(iso); return isNaN(d) ? '—' : d.toLocaleDateString('en-IN', opts || { day: 'numeric', month: 'short', year: 'numeric' }); };
  DF.time = function (iso) { return new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }); };
  DF.isoDate = function (d) { d = d || new Date(); var z = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return z.toISOString().slice(0, 10); };
  DF.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  DF.initials = function (name) { return String(name || '?').trim().split(/\s+/).map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase(); };
  DF.slugStatus = function (s) { return String(s || '').toLowerCase().replace(/\s+/g, '-'); };
  DF.statusPill = function (s) { return '<span class="status status-' + DF.slugStatus(s) + '">' + DF.esc(s.charAt(0).toUpperCase() + s.slice(1)) + '</span>'; };
  DF.stars = function (r) {
    var out = '<span class="stars" aria-label="' + r + ' out of 5">';
    for (var i = 1; i <= 5; i++) {
      if (r >= i) out += '<i class="fa-solid fa-star"></i>';
      else if (r >= i - .5) out += '<i class="fa-solid fa-star-half-stroke"></i>';
      else out += '<i class="fa-solid fa-star off"></i>';
    }
    return out + '</span>';
  };
  DF.discount = function (p) { return p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0; };
  DF.param = function (name) { return new URLSearchParams(location.search).get(name); };
  DF.debounce = function (fn, ms) { var t; return function () { var a = arguments, c = this; clearTimeout(t); t = setTimeout(function () { fn.apply(c, a); }, ms || 200); }; };

  /* ---------------------------------------------------------------------- CART */
  DF.cart = {
    items: function () { return DF.store.get('cart', []); },
    save: function (items) { DF.store.set('cart', items); DF.updateCartCount(true); document.dispatchEvent(new CustomEvent('df:cart')); },
    count: function () { return this.items().reduce(function (s, i) { return s + i.qty; }, 0); },
    qtyOf: function (id) { var it = this.items().filter(function (i) { return i.id === id; })[0]; return it ? it.qty : 0; },
    add: function (id, qty) {
      var p = DF.product(id); qty = qty || 1;
      if (!p) return false;
      if (p.stock <= 0) { DF.toast('Out of stock', p.name + ' is currently unavailable.', 'error'); return false; }
      var items = this.items(), it = items.filter(function (i) { return i.id === id; })[0];
      var next = (it ? it.qty : 0) + qty;
      if (next > p.stock) { DF.toast('Stock limit reached', 'Only ' + p.stock + ' units of ' + p.name + ' available.', 'warning'); return false; }
      if (next > 20) { DF.toast('Limit reached', 'You can order up to 20 units per item.', 'warning'); return false; }
      if (it) it.qty = next; else items.push({ id: id, qty: qty, addedAt: Date.now() });
      this.save(items);
      return true;
    },
    setQty: function (id, qty) {
      var p = DF.product(id), items = this.items();
      qty = Math.max(1, Math.min(qty, p ? Math.min(p.stock, 20) : 20));
      items.forEach(function (i) { if (i.id === id) i.qty = qty; });
      this.save(items); return qty;
    },
    remove: function (id) { this.save(this.items().filter(function (i) { return i.id !== id; })); },
    clear: function () { this.save([]); },
    detailed: function () {
      return this.items().map(function (i) { var p = DF.product(i.id); return p ? { product: p, qty: i.qty, line: p.price * i.qty } : null; }).filter(Boolean);
    },
    totals: function () {
      var lines = this.detailed();
      var subtotal = lines.reduce(function (s, l) { return s + l.line; }, 0);
      var mrpTotal = lines.reduce(function (s, l) { return s + l.product.mrp * l.qty; }, 0);
      var coupon = DF.store.get('coupon', null);
      var discount = coupon && subtotal > 0 ? Math.min(Math.round(subtotal * coupon.pct / 100), coupon.max) : 0;
      var delivery = subtotal === 0 || subtotal >= DATA.freeDeliveryAbove ? 0 : DATA.deliveryCharge;
      return { lines: lines, subtotal: subtotal, savings: mrpTotal - subtotal + discount, discount: discount, coupon: coupon, delivery: delivery, total: subtotal - discount + delivery, count: lines.reduce(function (s, l) { return s + l.qty; }, 0) };
    }
  };
  DF.updateCartCount = function (bump) {
    var n = DF.cart.count();
    document.querySelectorAll('[data-cart-count]').forEach(function (el) {
      el.textContent = n > 99 ? '99+' : n; el.setAttribute('data-count', n);
      if (bump) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
    });
  };

  /* ------------------------------------------------------------------ WISHLIST */
  DF.wishlist = {
    all: function () { return DF.store.get('wishlist', []); },
    has: function (id) { return this.all().indexOf(id) > -1; },
    toggle: function (id) {
      var w = this.all(), i = w.indexOf(id);
      if (i > -1) w.splice(i, 1); else w.push(id);
      DF.store.set('wishlist', w); return i === -1;
    }
  };

  /* ---------------------------------------------------------------------- AUTH */
  DF.auth = {
    user: function () {
      var s = DF.store.get('session', null) || DF.store.get('session', null, true);
      return s ? DF.customer(s.id) : null;
    },
    login: function (identifier, password, remember) {
      identifier = String(identifier || '').trim().toLowerCase();
      var c = DF.customers().filter(function (x) { return x.email.toLowerCase() === identifier || x.mobile === identifier.replace(/\D/g, '').slice(-10); })[0];
      if (!c) return { ok: false, field: 'identifier', msg: 'No account found with this email or mobile number.' };
      if (c.password !== password) return { ok: false, field: 'password', msg: 'Incorrect password. Please try again.' };
      var sess = { id: c.id, at: Date.now() };
      DF.store.remove('session'); DF.store.remove('session', true);
      DF.store.set('session', sess, !remember);
      return { ok: true, user: c };
    },
    register: function (data) {
      var list = DF.customers();
      if (list.some(function (c) { return c.email.toLowerCase() === data.email.toLowerCase(); })) return { ok: false, field: 'email', msg: 'An account with this email already exists.' };
      if (list.some(function (c) { return c.mobile === data.mobile; })) return { ok: false, field: 'mobile', msg: 'This mobile number is already registered.' };
      var max = list.reduce(function (m, c) { return Math.max(m, parseInt(c.id.slice(1), 10)); }, 1000);
      var c = { id: 'C' + (max + 1), name: data.name, email: data.email, mobile: data.mobile, password: data.password, joined: new Date().toISOString(), city: 'Pune', dob: '', addresses: [] };
      list.push(c); DF.saveCustomers(list);
      DF.store.set('session', { id: c.id, at: Date.now() });
      return { ok: true, user: c };
    },
    update: function (id, patch) {
      var list = DF.customers();
      list.forEach(function (c) { if (c.id === id) Object.keys(patch).forEach(function (k) { c[k] = patch[k]; }); });
      DF.saveCustomers(list); return DF.customer(id);
    },
    logout: function () {
      DF.store.remove('session'); DF.store.remove('session', true);
      DF.toast('Logged out', 'See you again soon!', 'info');
      setTimeout(function () { location.href = DF.url('index.html'); }, 600);
    },
    require: function () {
      var u = this.user();
      if (!u) {
        var here = location.pathname.split('/').pop() + location.search;
        location.replace(DF.url('login.html?redirect=' + encodeURIComponent(here)));
        return null;
      }
      return u;
    }
  };

  /* ----------------------------------------------------------- HEADER & FOOTER */
  var NAV = [
    { href: 'index.html', label: 'Home', key: 'home', icon: 'fa-house' },
    { href: 'products.html', label: 'Shop All', key: 'products', icon: 'fa-store' },
    { href: 'products.html?category=milk', label: 'Milk', key: 'cat-milk', icon: 'fa-bottle-droplet' },
    { href: 'products.html?category=ghee', label: 'Ghee', key: 'cat-ghee', icon: 'fa-jar' },
    { href: 'milk-subscription.html', label: 'Subscribe', key: 'subscription', icon: 'fa-calendar-check' }
  ];
  function activeKey() {
    if (DF.page === 'products') { var c = DF.param('category'); if (c === 'milk' || c === 'ghee') return 'cat-' + c; }
    return DF.page;
  }
  function navLinks(cls) {
    var k = activeKey();
    return NAV.map(function (n) {
      return '<a href="' + DF.url(n.href) + '" class="' + (n.key === k ? 'active' : '') + '"' + (n.key === k ? ' aria-current="page"' : '') + '>' + (cls ? '<i class="fa-solid ' + n.icon + '"></i>' : '') + n.label + '</a>';
    }).join('');
  }
  function searchForm(id) {
    var q = DF.page === 'products' ? (DF.param('q') || '') : '';
    return '<form class="header-search" role="search" action="' + DF.url('products.html') + '" data-search-form>' +
      '<i class="fa-solid fa-magnifying-glass"></i><label class="sr-only" for="' + id + '">Search products</label>' +
      '<input id="' + id + '" type="search" name="q" placeholder="Search milk, paneer, ghee…" autocomplete="off" value="' + DF.esc(q) + '">' +
      '<button type="submit" aria-label="Search"><i class="fa-solid fa-arrow-right"></i></button><div class="search-suggest" role="listbox"></div></form>';
  }
  function accountLinks() {
    return '<a href="' + DF.url('profile.html') + '"><i class="fa-regular fa-user"></i>My Profile</a>' +
      '<a href="' + DF.url('my-orders.html') + '"><i class="fa-solid fa-box"></i>My Orders</a>' +
      '<a href="' + DF.url('my-subscriptions.html') + '"><i class="fa-solid fa-calendar-check"></i>My Subscriptions</a>' +
      '<a href="' + DF.url('cart.html') + '"><i class="fa-solid fa-bag-shopping"></i>My Cart</a>';
  }

  function renderHeader() {
    var el = document.getElementById('site-header');
    if (!el) return;
    var u = DF.auth.user();
    var userHTML = u
      ? '<div class="user-menu" data-user-menu><button class="user-trigger" aria-haspopup="true" aria-expanded="false"><span class="avatar">' + DF.initials(u.name) + '</span><span class="u-name">' + DF.esc(u.name.split(' ')[0]) + '</span><i class="fa-solid fa-chevron-down"></i></button>' +
        '<div class="dropdown" role="menu"><div class="dd-head"><strong>' + DF.esc(u.name) + '</strong><span>' + DF.esc(u.email) + '</span></div>' + accountLinks() +
        '<div class="dd-sep"></div><a href="' + DF.url('admin/dashboard.html') + '"><i class="fa-solid fa-gauge-high"></i>Admin Panel</a><button class="danger" data-logout><i class="fa-solid fa-arrow-right-from-bracket"></i>Logout</button></div></div>'
      : '<a class="btn btn-primary btn-sm" href="' + DF.url('login.html') + '"><i class="fa-regular fa-user"></i><span>Login</span></a>';

    el.innerHTML =
      '<div class="topbar"><div class="container"><div class="tb-left"><span><i class="fa-solid fa-truck-fast"></i>Free delivery on orders above ' + DF.money(DATA.freeDeliveryAbove) + '</span><span><i class="fa-solid fa-sun"></i>Morning delivery by 7 AM</span></div>' +
      '<div class="tb-right"><a href="' + DF.url('milk-subscription.html') + '">Subscribe &amp; save up to 5% →</a></div></div></div>' +
      '<div class="site-header" data-sticky><div class="container">' +
      '<button class="icon-btn menu-toggle" data-drawer-open aria-label="Open menu"><i class="fa-solid fa-bars"></i></button>' +
      '<a href="' + DF.url('index.html') + '" class="logo" aria-label="Dhenu Fresh home"><span class="logo-mark"><i class="fa-solid fa-cow"></i></span><span>Dhenu<b>Fresh</b><small>Farm fresh dairy</small></span></a>' +
      '<nav class="main-nav" aria-label="Main">' + navLinks(false) + '</nav>' + searchForm('hs-q') +
      '<div class="header-actions"><a href="' + DF.url('cart.html') + '" class="icon-btn" aria-label="Cart"><i class="fa-solid fa-bag-shopping"></i><span class="cart-count" data-cart-count data-count="0">0</span></a>' + userHTML + '</div>' +
      '</div></div>' +
      '<div class="drawer-backdrop" data-drawer-close></div><aside class="mobile-drawer" aria-label="Mobile menu"><div class="md-head"><a href="' + DF.url('index.html') + '" class="logo"><span class="logo-mark"><i class="fa-solid fa-cow"></i></span><span>Dhenu<b>Fresh</b></span></a><button class="icon-btn" data-drawer-close aria-label="Close menu"><i class="fa-solid fa-xmark"></i></button></div>' +
      '<div class="md-body">' + searchForm('md-q') + '<nav>' + navLinks(true) + '<a href="' + DF.url('cart.html') + '"><i class="fa-solid fa-bag-shopping"></i>Cart</a></nav>' +
      '<div class="md-label">Account</div><nav>' + (u ? accountLinks().replace(/fa-regular|fa-solid/g, 'fa-solid') + '<a href="#" data-logout><i class="fa-solid fa-arrow-right-from-bracket"></i>Logout</a>' : '<a href="' + DF.url('login.html') + '"><i class="fa-solid fa-right-to-bracket"></i>Login</a><a href="' + DF.url('register.html') + '"><i class="fa-solid fa-user-plus"></i>Create account</a>') +
      '<a href="' + DF.url('admin/dashboard.html') + '"><i class="fa-solid fa-gauge-high"></i>Admin Panel</a></nav></div></aside>';

    // sticky shadow
    var sticky = el.querySelector('[data-sticky]');
    var onScroll = function () { sticky.classList.toggle('scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    // user dropdown
    var um = el.querySelector('[data-user-menu]');
    if (um) {
      var trig = um.querySelector('.user-trigger');
      trig.addEventListener('click', function (e) { e.stopPropagation(); var o = um.classList.toggle('open'); trig.setAttribute('aria-expanded', o); });
      document.addEventListener('click', function (e) { if (!um.contains(e.target)) { um.classList.remove('open'); trig.setAttribute('aria-expanded', 'false'); } });
    }
    initSearch(el);
  }

  function initSearch(scope) {
    scope.querySelectorAll('[data-search-form]').forEach(function (form) {
      var input = form.querySelector('input'), box = form.querySelector('.search-suggest'), idx = -1;
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var q = input.value.trim();
        location.href = DF.url('products.html') + (q ? '?q=' + encodeURIComponent(q) : '');
      });
      var render = DF.debounce(function () {
        var q = input.value.trim().toLowerCase(); idx = -1;
        if (q.length < 2) { box.classList.remove('open'); return; }
        var res = DF.products().filter(function (p) { return (p.name + ' ' + p.category + ' ' + p.description).toLowerCase().indexOf(q) > -1; }).slice(0, 6);
        box.innerHTML = res.length ? res.map(function (p) {
          return '<a href="' + DF.url('product-details.html?id=' + p.id) + '"><img src="' + DF.productImg(p) + '" alt=""><span><span class="s-name">' + DF.esc(p.name) + '</span><br><span class="xsmall muted">' + DF.esc(p.unit) + '</span></span><span class="s-price">' + DF.money(p.price) + '</span></a>';
        }).join('') + '<a href="' + DF.url('products.html?q=' + encodeURIComponent(input.value.trim())) + '" class="xsmall fw-700" style="justify-content:center;color:var(--primary-700)">See all results for “' + DF.esc(input.value.trim()) + '”</a>'
          : '<div class="s-empty">No products match “' + DF.esc(input.value.trim()) + '”</div>';
        box.classList.add('open');
      }, 150);
      input.addEventListener('input', render);
      input.addEventListener('focus', render);
      input.addEventListener('keydown', function (e) {
        var links = box.querySelectorAll('a'); if (!links.length || !box.classList.contains('open')) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault(); idx = (idx + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
          links.forEach(function (a, i) { a.classList.toggle('hl', i === idx); });
        } else if (e.key === 'Enter' && idx > -1) { e.preventDefault(); links[idx].click(); }
        else if (e.key === 'Escape') box.classList.remove('open');
      });
      document.addEventListener('click', function (e) { if (!form.contains(e.target)) box.classList.remove('open'); });
    });
  }

  function renderFooter() {
    var el = document.getElementById('site-footer');
    if (!el) return;
    var cats = DATA.categories.slice(0, 6).map(function (c) { return '<li><a href="' + DF.url('products.html?category=' + c.id) + '">' + c.name + '</a></li>'; }).join('');
    el.className = 'site-footer';
    el.innerHTML =
      '<div class="container footer-cta"><div class="inner"><div><h3>Get fresh offers in your inbox</h3><p>Weekly deals, seasonal sweets and farm stories. No spam, ever.</p></div>' +
      '<form class="newsletter" data-newsletter novalidate><label class="sr-only" for="nl-email">Email address</label><input id="nl-email" type="email" placeholder="Enter your email address" required><button class="btn btn-dark btn-lg" type="submit">Subscribe</button></form></div></div>' +
      '<div class="container footer-main">' +
      '<div class="footer-brand"><a href="' + DF.url('index.html') + '" class="logo"><span class="logo-mark"><i class="fa-solid fa-cow"></i></span><span>Dhenu<b>Fresh</b><small>Farm fresh dairy</small></span></a><p>Fresh milk and dairy from 120+ partner farms around Pune, delivered to your doorstep every morning in reusable glass bottles.</p>' +
      '<div class="socials"><a href="https://www.instagram.com" target="_blank" rel="noopener" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a><a href="https://www.facebook.com" target="_blank" rel="noopener" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a><a href="https://x.com" target="_blank" rel="noopener" aria-label="X"><i class="fa-brands fa-x-twitter"></i></a><a href="https://www.youtube.com" target="_blank" rel="noopener" aria-label="YouTube"><i class="fa-brands fa-youtube"></i></a></div></div>' +
      '<div><h4>Shop</h4><ul>' + cats + '</ul></div>' +
      '<div><h4>Quick Links</h4><ul><li><a href="' + DF.url('products.html') + '">All Products</a></li><li><a href="' + DF.url('milk-subscription.html') + '">Milk Subscription</a></li><li><a href="' + DF.url('products.html?sort=discount') + '">Today\'s Offers</a></li><li><a href="' + DF.url('cart.html') + '">Cart</a></li><li><a href="' + DF.url('admin/dashboard.html') + '">Admin Panel</a></li></ul></div>' +
      '<div class="f-col-account"><h4>My Account</h4><ul><li><a href="' + DF.url('login.html') + '">Login</a></li><li><a href="' + DF.url('register.html') + '">Register</a></li><li><a href="' + DF.url('my-orders.html') + '">My Orders</a></li><li><a href="' + DF.url('my-subscriptions.html') + '">My Subscriptions</a></li><li><a href="' + DF.url('profile.html') + '">Profile</a></li></ul></div>' +
      '<div><h4>Contact</h4><ul class="contact-list"><li><i class="fa-solid fa-location-dot"></i><span>Plot 18, Dairy Lane, Baner Road, Pune 411045</span></li><li><i class="fa-solid fa-phone"></i><a href="tel:+919800012345">+91 98000 12345</a></li><li><i class="fa-solid fa-envelope"></i><a href="mailto:hello@dhenufresh.in">hello@dhenufresh.in</a></li><li><i class="fa-regular fa-clock"></i><span>Support: 6 AM – 10 PM, all days</span></li></ul></div>' +
      '</div><div class="footer-bottom"><div class="container"><span>© ' + new Date().getFullYear() + ' Dhenu Fresh Dairy Pvt. Ltd. All rights reserved. · Static UI demo</span><span class="pay-icons" aria-label="Payment methods"><i class="fa-brands fa-cc-visa"></i><i class="fa-brands fa-cc-mastercard"></i><i class="fa-brands fa-google-pay"></i><i class="fa-brands fa-cc-amazon-pay"></i></span></div></div>';
    el.querySelector('[data-newsletter]').addEventListener('submit', function (e) {
      e.preventDefault();
      var inp = this.querySelector('input');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value.trim())) { DF.toast('Invalid email', 'Please enter a valid email address.', 'error'); inp.focus(); return; }
      DF.toast('Subscribed!', 'You\'ll receive our next newsletter at ' + inp.value.trim() + '.', 'success'); inp.value = '';
    });
  }

  /* -------------------------------------------------------------------- TOAST */
  DF.toast = function (title, msg, type) {
    type = type || 'success';
    var stack = document.querySelector('.toast-stack');
    if (!stack) { stack = document.createElement('div'); stack.className = 'toast-stack'; stack.setAttribute('aria-live', 'polite'); document.body.appendChild(stack); }
    var icons = { success: 'fa-check', error: 'fa-xmark', warning: 'fa-exclamation', info: 'fa-info' };
    var t = document.createElement('div');
    t.className = 'toast ' + type; t.setAttribute('role', type === 'error' ? 'alert' : 'status');
    t.innerHTML = '<span class="t-icon"><i class="fa-solid ' + icons[type] + '"></i></span><div><div class="t-title">' + DF.esc(title) + '</div>' + (msg ? '<div class="t-msg">' + DF.esc(msg) + '</div>' : '') + '</div><button class="t-close" aria-label="Dismiss"><i class="fa-solid fa-xmark"></i></button>';
    stack.appendChild(t);
    var close = function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 300); };
    t.querySelector('.t-close').addEventListener('click', close);
    setTimeout(close, 3800);
    while (stack.children.length > 4) stack.firstChild.remove();
  };

  /* -------------------------------------------------------------------- MODAL */
  DF.modal = function (opts) {
    var bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.innerHTML = '<div class="modal ' + (opts.size ? 'modal-' + opts.size : '') + '" role="dialog" aria-modal="true" aria-labelledby="mdl-t"><div class="modal-head"><h3 id="mdl-t">' + opts.title + '</h3><button class="modal-close" data-close aria-label="Close"><i class="fa-solid fa-xmark"></i></button></div><div class="modal-body">' + (opts.body || '') + '</div>' + (opts.footer ? '<div class="modal-foot">' + opts.footer + '</div>' : '') + '</div>';
    document.body.appendChild(bd);
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () { bd.classList.add('open'); });
    var prev = document.activeElement;
    var api = {
      el: bd.querySelector('.modal'),
      close: function () { bd.classList.remove('open'); document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); setTimeout(function () { bd.remove(); if (prev && prev.focus) prev.focus(); }, 200); if (opts.onClose) opts.onClose(); }
    };
    function onKey(e) { if (e.key === 'Escape') api.close(); }
    document.addEventListener('keydown', onKey);
    bd.addEventListener('click', function (e) { if (e.target === bd || e.target.closest('[data-close]')) api.close(); });
    var f = bd.querySelector('input, select, textarea, .modal-foot .btn'); if (f) setTimeout(function () { f.focus(); }, 60);
    if (opts.onOpen) opts.onOpen(api);
    return api;
  };
  DF.confirm = function (opts) {
    return new Promise(function (resolve) {
      var done = false;
      var m = DF.modal({
        title: opts.title || 'Are you sure?', size: 'sm',
        body: '<div class="confirm-icon ' + (opts.danger === false ? 'ok' : '') + '"><i class="fa-solid ' + (opts.icon || 'fa-triangle-exclamation') + '"></i></div><p class="mb-0">' + opts.message + '</p>',
        footer: '<button class="btn btn-light" data-close>' + (opts.cancelText || 'Cancel') + '</button><button class="btn ' + (opts.danger === false ? 'btn-primary' : 'btn-danger') + '" data-ok>' + (opts.okText || 'Confirm') + '</button>',
        onClose: function () { if (!done) resolve(false); }
      });
      m.el.querySelector('[data-ok]').addEventListener('click', function () { done = true; resolve(true); m.close(); });
    });
  };

  /* --------------------------------------------------------------- VALIDATION */
  // rules: { fieldName: [ [testFn(value, form), 'message'], ... ] }
  DF.validate = function (form, rules) {
    var ok = true, first = null;
    Object.keys(rules).forEach(function (name) {
      var input = form.elements[name]; if (!input) return;
      var group = input.closest('.form-group'), val = input.type === 'checkbox' ? input.checked : String(input.value).trim(), msg = '';
      for (var i = 0; i < rules[name].length; i++) { if (!rules[name][i][0](val, form)) { msg = rules[name][i][1]; break; } }
      DF.setError(input, msg);
      if (msg) { ok = false; first = first || input; }
    });
    if (first) first.focus();
    return ok;
  };
  DF.setError = function (input, msg) {
    var group = input.closest('.form-group'); if (!group) return;
    var err = group.querySelector('.field-error');
    if (!err) { err = document.createElement('div'); err.className = 'field-error'; group.appendChild(err); }
    err.textContent = msg || ''; group.classList.toggle('has-error', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  };
  DF.rules = {
    required: function (v) { return v !== '' && v !== false; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); },
    mobile: function (v) { return /^[6-9]\d{9}$/.test(v.replace(/\D/g, '')); },
    pincode: function (v) { return /^[1-9]\d{5}$/.test(v); },
    min: function (n) { return function (v) { return v.length >= n; }; }
  };

  /* ------------------------------------------------------------- PRODUCT CARD */
  DF.productCard = function (p) {
    var off = DF.discount(p), wish = DF.wishlist.has(p.id), href = DF.url('product-details.html?id=' + p.id);
    var badges = (p.badge ? '<span class="badge ' + (p.badge === 'Bestseller' ? 'badge-dark' : p.badge === 'New' ? 'badge-info' : 'badge-accent') + '">' + DF.esc(p.badge) + '</span>' : '') + (off >= 5 ? '<span class="badge">' + off + '% OFF</span>' : '');
    return '<article class="product-card" data-id="' + p.id + '">' +
      '<a href="' + href + '" class="pc-media" aria-label="' + DF.esc(p.name) + '"><img src="' + DF.productImg(p) + '" alt="' + DF.esc(p.name) + '" loading="lazy"><span class="pc-badges">' + badges + '</span>' + (p.stock <= 0 ? '<span class="pc-out"><span>Out of stock</span></span>' : '') + '</a>' +
      '<button class="pc-wish ' + (wish ? 'on' : '') + '" data-wish="' + p.id + '" aria-label="Add to wishlist" aria-pressed="' + wish + '"><i class="fa-' + (wish ? 'solid' : 'regular') + ' fa-heart"></i></button>' +
      '<div class="pc-body"><span class="pc-cat">' + DF.esc(DF.category(p.category).short) + '</span><h3 class="pc-title"><a href="' + href + '">' + DF.esc(p.name) + '</a></h3><span class="pc-unit">' + DF.esc(p.unit) + '</span>' +
      '<span class="rating">' + DF.stars(p.rating) + '<strong>' + p.rating.toFixed(1) + '</strong>(' + p.reviews.toLocaleString('en-IN') + ')</span>' +
      '<div class="pc-foot"><span class="price"><span class="now">' + DF.money(p.price) + '</span>' + (p.mrp > p.price ? '<s>' + DF.money(p.mrp) + '</s>' : '') + '</span>' +
      (p.stock > 0 ? '<button class="btn btn-sm btn-primary" data-add="' + p.id + '"><i class="fa-solid fa-plus"></i>Add</button>' : '<button class="btn btn-sm btn-light" data-notify="' + p.id + '"><i class="fa-regular fa-bell"></i>Notify</button>') +
      '</div></div></article>';
  };

  /* -------------------------------------------------------- GLOBAL DELEGATION */
  document.addEventListener('click', function (e) {
    var add = e.target.closest('[data-add]');
    if (add) {
      e.preventDefault();
      var p = DF.product(add.getAttribute('data-add'));
      if (DF.cart.add(p.id, 1)) {
        DF.toast('Added to cart', p.name + ' · ' + p.unit, 'success');
        var html = add.innerHTML; add.classList.add('added'); add.innerHTML = '<i class="fa-solid fa-check"></i>Added';
        setTimeout(function () { add.classList.remove('added'); add.innerHTML = html; }, 1200);
      }
      return;
    }
    var w = e.target.closest('[data-wish]');
    if (w) {
      e.preventDefault();
      var on = DF.wishlist.toggle(w.getAttribute('data-wish')), pr = DF.product(w.getAttribute('data-wish'));
      w.classList.toggle('on', on); w.setAttribute('aria-pressed', on); w.innerHTML = '<i class="fa-' + (on ? 'solid' : 'regular') + ' fa-heart"></i>';
      DF.toast(on ? 'Saved to wishlist' : 'Removed from wishlist', pr ? pr.name : '', on ? 'success' : 'info');
      return;
    }
    var n = e.target.closest('[data-notify]');
    if (n) { e.preventDefault(); DF.toast('We\'ll notify you', 'You\'ll get an SMS when ' + DF.product(n.getAttribute('data-notify')).name + ' is back in stock.', 'info'); n.disabled = true; n.innerHTML = '<i class="fa-solid fa-check"></i>Notified'; return; }
    if (e.target.closest('[data-logout]')) { e.preventDefault(); DF.auth.logout(); return; }
    if (e.target.closest('[data-drawer-open]')) { body.classList.add('drawer-open'); return; }
    if (e.target.closest('[data-drawer-close]')) { body.classList.remove('drawer-open'); return; }
    var tp = e.target.closest('.toggle-pass');
    if (tp) { var inp = tp.parentNode.querySelector('input'); var show = inp.type === 'password'; inp.type = show ? 'text' : 'password'; tp.innerHTML = '<i class="fa-regular fa-eye' + (show ? '-slash' : '') + '"></i>'; tp.setAttribute('aria-label', show ? 'Hide password' : 'Show password'); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') body.classList.remove('drawer-open'); });

  // Simple tabs: <div class="tabs" data-tabs><button class="tab" data-tab="x">…  + <div class="tab-panel" data-panel="x">
  DF.initTabs = function (scope) {
    (scope || document).querySelectorAll('[data-tabs]').forEach(function (tabs) {
      tabs.addEventListener('click', function (e) {
        var t = e.target.closest('[data-tab]'); if (!t) return;
        tabs.querySelectorAll('[data-tab]').forEach(function (x) { x.classList.toggle('active', x === t); x.setAttribute('aria-selected', x === t); });
        var group = tabs.getAttribute('data-tabs');
        document.querySelectorAll('[data-panel-group="' + group + '"] > [data-panel]').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-panel') === t.getAttribute('data-tab')); });
        tabs.dispatchEvent(new CustomEvent('tabchange', { detail: t.getAttribute('data-tab') }));
      });
    });
  };

  DF.reveal = function () {
    var els = document.querySelectorAll('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) { entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { threshold: .12 });
    els.forEach(function (e) { io.observe(e); });
  };

  // Account sidebar used on profile / orders / subscriptions
  DF.accountNav = function (active) {
    var u = DF.auth.user(); if (!u) return '';
    var items = [['profile.html', 'profile', 'fa-regular fa-user', 'My Profile'], ['my-orders.html', 'orders', 'fa-solid fa-box', 'My Orders'], ['my-subscriptions.html', 'subscriptions', 'fa-solid fa-calendar-check', 'My Subscriptions'], ['cart.html', 'cart', 'fa-solid fa-bag-shopping', 'My Cart']];
    return '<div class="acc-user"><span class="avatar avatar-lg">' + DF.initials(u.name) + '</span><div><strong>' + DF.esc(u.name) + '</strong><span>' + DF.esc(u.email) + '</span></div></div><nav class="acc-nav">' +
      items.map(function (i) { return '<a href="' + DF.url(i[0]) + '" class="' + (i[1] === active ? 'active' : '') + '"><i class="' + i[2] + '"></i>' + i[3] + '</a>'; }).join('') +
      '<button data-logout><i class="fa-solid fa-arrow-right-from-bracket"></i>Logout</button></nav>';
  };

  /* -------------------------------------------------------------------- BOOT */
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('img[data-photo]').forEach(function (i) { i.src = DF.img(i.getAttribute('data-photo')); });
    renderHeader();
    renderFooter();
    DF.updateCartCount(false);
    DF.initTabs();
    var fn = DF.pages[DF.page];
    if (typeof fn === 'function') fn();
    DF.reveal();
    var flash = DF.store.get('flash', null, true);
    if (flash) { DF.store.remove('flash', true); DF.toast(flash.title, flash.msg, flash.type); }
  });
  DF.flash = function (title, msg, type) { DF.store.set('flash', { title: title, msg: msg, type: type || 'success' }, true); };
})();
