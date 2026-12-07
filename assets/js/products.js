/* ==========================================================================
   Dhenu Fresh – products.js
   Home page, product listing (search / filter / sort) and product details.
   ========================================================================== */
(function () {
  'use strict';
  var DF = window.DF, DATA = DF.data;

  /* ================================================================ HOME */
  DF.pages.home = function () {
    var products = DF.products();

    // categories
    var catEl = document.getElementById('home-categories');
    if (catEl) {
      catEl.innerHTML = DATA.categories.map(function (c, i) {
        var n = products.filter(function (p) { return p.category === c.id; }).length;
        return '<a class="cat-card reveal" style="transition-delay:' + (i * 50) + 'ms" href="products.html?category=' + c.id + '"><span class="cat-img"><img src="' + DF.img(c.image) + '" alt="" loading="lazy"></span><span class="cat-name">' + c.name + '</span><span class="cat-meta">' + n + ' products</span></a>';
      }).join('');
    }

    // featured
    var feat = document.getElementById('featured-grid');
    if (feat) feat.innerHTML = products.filter(function (p) { return p.featured; }).slice(0, 8).map(DF.productCard).join('');

    // bestsellers with category chips
    var best = document.getElementById('bestseller-grid'), chips = document.getElementById('bestseller-chips');
    function renderBest(cat) {
      var list = products.filter(function (p) { return p.bestseller && (cat === 'all' || p.category === cat); });
      if (list.length < 4 && cat !== 'all') list = list.concat(products.filter(function (p) { return p.category === cat && !p.bestseller; }));
      best.innerHTML = list.slice(0, 8).map(DF.productCard).join('') || '<p class="muted">No products in this category yet.</p>';
    }
    if (best && chips) {
      var cats = ['all', 'milk', 'curd', 'ghee', 'paneer', 'buttermilk', 'butter'];
      chips.innerHTML = cats.map(function (c, i) { return '<button class="chip ' + (i === 0 ? 'active' : '') + '" data-cat="' + c + '">' + (c === 'all' ? 'All' : DF.category(c).short) + '</button>'; }).join('');
      chips.addEventListener('click', function (e) {
        var b = e.target.closest('[data-cat]'); if (!b) return;
        chips.querySelectorAll('.chip').forEach(function (x) { x.classList.toggle('active', x === b); });
        renderBest(b.getAttribute('data-cat'));
      });
      renderBest('all');
    }

    // testimonials
    var tEl = document.getElementById('testimonials');
    if (tEl) tEl.innerHTML = DATA.testimonials.map(function (t, i) {
      return '<figure class="testimonial reveal" style="transition-delay:' + (i * 70) + 'ms"><i class="fa-solid fa-quote-left q"></i>' + DF.stars(t.rating) + '<blockquote>' + DF.esc(t.text) + '</blockquote><figcaption><span class="avatar">' + DF.initials(t.name) + '</span><span><strong>' + DF.esc(t.name) + '</strong><small>' + DF.esc(t.area) + '</small></span></figcaption></figure>';
    }).join('');

    // subscription mini calculator in promo
    var from = document.getElementById('sub-from');
    if (from) from.textContent = DF.money(Math.round(DATA.milkTypes[1].pricePerL * 0.5 * 0.95));
  };

  /* ===================================================== PRODUCT LISTING */
  DF.pages.products = function () {
    var all = DF.products();
    var maxPrice = Math.ceil(Math.max.apply(null, all.map(function (p) { return p.price; })) / 50) * 50;
    var state = {
      q: DF.param('q') || '',
      cats: DF.param('category') ? [DF.param('category')] : [],
      max: maxPrice,
      rating: 0,
      inStock: false,
      sort: DF.param('sort') || 'popular'
    };

    var els = {
      grid: document.getElementById('product-grid'), count: document.getElementById('result-count'),
      search: document.getElementById('list-search'), sort: document.getElementById('sort-select'),
      cats: document.getElementById('filter-cats'), range: document.getElementById('price-range'), rangeVal: document.getElementById('price-range-val'),
      chips: document.getElementById('active-filters'), title: document.getElementById('list-title'), crumb: document.getElementById('crumb-current'),
      stock: document.getElementById('in-stock'), filters: document.getElementById('filters')
    };

    // category checkboxes
    els.cats.innerHTML = DATA.categories.map(function (c) {
      var n = all.filter(function (p) { return p.category === c.id; }).length;
      return '<label class="filter-opt"><span class="check"><input type="checkbox" value="' + c.id + '" ' + (state.cats.indexOf(c.id) > -1 ? 'checked' : '') + '>' + c.name + '</span><span class="cnt">' + n + '</span></label>';
    }).join('');
    els.range.max = maxPrice; els.range.value = maxPrice;
    els.search.value = state.q;
    els.sort.value = state.sort;

    function apply() {
      var q = state.q.toLowerCase();
      var list = all.filter(function (p) {
        if (state.cats.length && state.cats.indexOf(p.category) < 0) return false;
        if (p.price > state.max) return false;
        if (p.rating < state.rating) return false;
        if (state.inStock && p.stock <= 0) return false;
        if (q && (p.name + ' ' + DF.category(p.category).name + ' ' + p.description + ' ' + p.unit).toLowerCase().indexOf(q) < 0) return false;
        return true;
      });
      var sorters = {
        popular: function (a, b) { return b.reviews - a.reviews; },
        'price-asc': function (a, b) { return a.price - b.price; },
        'price-desc': function (a, b) { return b.price - a.price; },
        rating: function (a, b) { return b.rating - a.rating; },
        discount: function (a, b) { return DF.discount(b) - DF.discount(a); },
        name: function (a, b) { return a.name.localeCompare(b.name); }
      };
      list.sort(sorters[state.sort] || sorters.popular);

      els.grid.innerHTML = list.length ? list.map(DF.productCard).join('') :
        '<div class="empty-state" style="grid-column:1/-1"><div class="icon"><i class="fa-solid fa-magnifying-glass"></i></div><h3>No products found</h3><p>Try a different search term or remove some filters to see more products.</p><button class="btn btn-primary" data-clear-all>Clear all filters</button></div>';
      els.count.innerHTML = 'Showing <strong>' + list.length + '</strong> of ' + all.length + ' products';

      // heading + breadcrumb
      var title = state.cats.length === 1 ? DF.category(state.cats[0]).name : (state.sort === 'discount' && !state.q ? 'Today\'s Offers' : 'All Dairy Products');
      if (state.q) title = 'Results for “' + state.q + '”';
      els.title.textContent = title; els.crumb.textContent = state.cats.length === 1 ? DF.category(state.cats[0]).name : 'Shop';
      document.title = title + ' | Dhenu Fresh';

      // active chips
      var chips = [];
      if (state.q) chips.push(['q', '', 'Search: ' + state.q]);
      state.cats.forEach(function (c) { chips.push(['cat', c, DF.category(c).name]); });
      if (state.max < maxPrice) chips.push(['max', '', 'Up to ' + DF.money(state.max)]);
      if (state.rating) chips.push(['rating', '', state.rating + '★ & above']);
      if (state.inStock) chips.push(['stock', '', 'In stock']);
      els.chips.innerHTML = chips.map(function (c) { return '<span class="chip">' + DF.esc(c[2]) + '<button class="x" data-remove="' + c[0] + '" data-val="' + c[1] + '" aria-label="Remove filter"><i class="fa-solid fa-xmark"></i></button></span>'; }).join('') +
        (chips.length ? '<button class="link-btn small" data-clear-all>Clear all</button>' : '');

      // sync URL (no reload)
      var params = new URLSearchParams();
      if (state.q) params.set('q', state.q);
      if (state.cats.length === 1) params.set('category', state.cats[0]);
      if (state.sort !== 'popular') params.set('sort', state.sort);
      try { history.replaceState(null, '', location.pathname + (params.toString() ? '?' + params : '')); } catch (e) { /* file:// in some browsers */ }
    }

    function clearAll() {
      state.q = ''; state.cats = []; state.max = maxPrice; state.rating = 0; state.inStock = false;
      els.search.value = ''; els.range.value = maxPrice; els.rangeVal.textContent = DF.money(maxPrice); els.stock.checked = false;
      els.cats.querySelectorAll('input').forEach(function (i) { i.checked = false; });
      document.querySelectorAll('[name="rating"]').forEach(function (r) { r.checked = r.value === '0'; });
      apply();
    }

    els.search.addEventListener('input', DF.debounce(function () { state.q = els.search.value.trim(); apply(); }, 200));
    els.sort.addEventListener('change', function () { state.sort = els.sort.value; apply(); });
    els.cats.addEventListener('change', function () { state.cats = [].slice.call(els.cats.querySelectorAll('input:checked')).map(function (i) { return i.value; }); apply(); });
    els.range.addEventListener('input', function () { state.max = +els.range.value; els.rangeVal.textContent = DF.money(state.max); apply(); });
    els.rangeVal.textContent = DF.money(maxPrice);
    document.getElementById('price-min-label').textContent = DF.money(0);
    els.stock.addEventListener('change', function () { state.inStock = els.stock.checked; apply(); });
    document.querySelectorAll('[name="rating"]').forEach(function (r) { r.addEventListener('change', function () { state.rating = +r.value; apply(); }); });
    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-clear-all]')) { clearAll(); return; }
      var rm = e.target.closest('[data-remove]');
      if (rm) {
        var k = rm.getAttribute('data-remove');
        if (k === 'q') { state.q = ''; els.search.value = ''; }
        if (k === 'cat') { state.cats = state.cats.filter(function (c) { return c !== rm.getAttribute('data-val'); }); els.cats.querySelector('[value="' + rm.getAttribute('data-val') + '"]').checked = false; }
        if (k === 'max') { state.max = maxPrice; els.range.value = maxPrice; els.rangeVal.textContent = DF.money(maxPrice); }
        if (k === 'rating') { state.rating = 0; document.querySelector('[name="rating"][value="0"]').checked = true; }
        if (k === 'stock') { state.inStock = false; els.stock.checked = false; }
        apply();
      }
      if (e.target.closest('[data-filters-open]')) els.filters.classList.add('open'), document.body.classList.add('filters-open');
      if (e.target.closest('[data-filters-close]')) els.filters.classList.remove('open'), document.body.classList.remove('filters-open');
    });
    apply();
  };

  /* ===================================================== PRODUCT DETAILS */
  DF.pages.productDetails = function () {
    var root = document.getElementById('pd-root');
    var p = DF.product(DF.param('id') || '') ;
    if (!p) {
      root.innerHTML = '<div class="empty-state"><div class="icon"><i class="fa-solid fa-box-open"></i></div><h3>Product not found</h3><p>The product you are looking for may have been removed or the link is incorrect.</p><a class="btn btn-primary" href="products.html">Browse all products</a></div>';
      document.getElementById('crumb-name').textContent = 'Not found';
      return;
    }
    var cat = DF.category(p.category), info = DATA.categoryInfo[p.category] || DATA.categoryInfo.others, off = DF.discount(p);
    document.title = p.name + ' | Dhenu Fresh';
    var cc = document.getElementById('crumb-cat'); cc.textContent = cat.name; cc.href = 'products.html?category=' + cat.id;
    document.getElementById('crumb-name').textContent = p.name;

    var imgs = p.image ? [DF.productImg(p)] : [1, 2, 3].map(function (n) { return DF.productImg(p, n); });
    var stockLine = p.stock <= 0 ? '<span class="stock out"><i class="fa-solid fa-circle-xmark"></i>Out of stock</span>'
      : p.stock <= 30 ? '<span class="stock low"><i class="fa-solid fa-fire"></i>Hurry! Only ' + p.stock + ' left in stock</span>'
        : '<span class="stock in"><i class="fa-solid fa-circle-check"></i>In stock · ' + p.stock + ' units available</span>';
    var maxQty = Math.min(p.stock, 20);
    var wish = DF.wishlist.has(p.id);

    var reviews = [
      ['Anjali P.', 5, 'Fresh and tastes exactly like what we used to get from the local dairy. Delivery is always on time.', 3],
      ['Kunal S.', 4, 'Good quality and packaging. Slightly pricey but worth it for the freshness.', 9],
      ['Deepa R.', 5, 'My family loves it. Have been ordering every week for 3 months now.', 18]
    ];

    root.innerHTML =
      '<div class="pd-grid">' +
      '<div class="pd-gallery"><div class="pd-main" id="pd-main"><img src="' + imgs[0] + '" alt="' + DF.esc(p.name) + '" id="pd-main-img">' + (off >= 5 ? '<span class="badge pd-off">' + off + '% OFF</span>' : '') + '<button class="pc-wish ' + (wish ? 'on' : '') + '" data-wish="' + p.id + '" aria-label="Add to wishlist"><i class="fa-' + (wish ? 'solid' : 'regular') + ' fa-heart"></i></button></div>' +
      '<div class="pd-thumbs" role="tablist">' + imgs.map(function (src, i) { return '<button class="pd-thumb ' + (i === 0 ? 'active' : '') + '" data-src="' + src + '" aria-label="View image ' + (i + 1) + '"><img src="' + src + '" alt=""></button>'; }).join('') + '</div></div>' +

      '<div class="pd-info"><div class="flex gap-8 wrap mb-8"><a class="badge" href="products.html?category=' + cat.id + '">' + cat.name + '</a>' + (p.badge ? '<span class="badge badge-accent">' + DF.esc(p.badge) + '</span>' : '') + '</div>' +
      '<h1 class="pd-title">' + DF.esc(p.name) + '</h1><p class="pd-unit">' + DF.esc(p.unit) + '</p>' +
      '<div class="rating pd-rating">' + DF.stars(p.rating) + '<strong>' + p.rating.toFixed(1) + '</strong><a href="#pd-tabs" data-goto-reviews>' + p.reviews.toLocaleString('en-IN') + ' ratings</a></div>' +
      '<div class="pd-price"><span class="price"><span class="now">' + DF.money(p.price) + '</span>' + (p.mrp > p.price ? '<s>MRP ' + DF.money(p.mrp) + '</s><span class="off">Save ' + DF.money(p.mrp - p.price) + '</span>' : '') + '</span><small>Inclusive of all taxes</small></div>' +
      '<p class="pd-desc">' + DF.esc(p.description) + '</p>' + stockLine +
      '<div class="pd-actions"><div class="qty" aria-label="Quantity"><button type="button" data-q="-1" aria-label="Decrease"><i class="fa-solid fa-minus"></i></button><input type="number" id="pd-qty" value="1" min="1" max="' + Math.max(1, maxQty) + '" aria-label="Quantity"><button type="button" data-q="1" aria-label="Increase"><i class="fa-solid fa-plus"></i></button></div>' +
      '<button class="btn btn-primary btn-lg" id="pd-add" ' + (p.stock <= 0 ? 'disabled' : '') + '><i class="fa-solid fa-bag-shopping"></i>Add to Cart</button>' +
      '<button class="btn btn-accent btn-lg" id="pd-buy" ' + (p.stock <= 0 ? 'disabled' : '') + '><i class="fa-solid fa-bolt"></i>Buy Now</button></div>' +
      (p.stock <= 0 ? '<button class="btn btn-outline mb-16" data-notify="' + p.id + '"><i class="fa-regular fa-bell"></i>Notify me when available</button>' : '') +
      '<form class="pd-pin" id="pd-pin" novalidate><i class="fa-solid fa-location-dot"></i><input class="form-control" id="pin-input" inputmode="numeric" maxlength="6" placeholder="Enter pincode to check delivery" aria-label="Pincode"><button class="btn btn-light btn-sm" type="submit">Check</button></form><div id="pin-result" class="pin-result"></div>' +
      '<ul class="pd-perks"><li><i class="fa-solid fa-truck-fast"></i><span><strong>Next-morning delivery</strong>Order before 11 PM</span></li><li><i class="fa-solid fa-shield-halved"></i><span><strong>Quality assured</strong>Lab tested every batch</span></li><li><i class="fa-solid fa-rotate-left"></i><span><strong>Easy returns</strong>No questions asked</span></li></ul>' +
      (p.category === 'milk' ? '<a class="pd-sub-cta" href="milk-subscription.html?type=' + (DATA.milkTypes.filter(function (m) { return m.productId === p.id; })[0] || DATA.milkTypes[0]).id + '"><i class="fa-solid fa-calendar-check"></i><span><strong>Subscribe &amp; save up to 5%</strong>Get this milk delivered daily. Pause anytime.</span><i class="fa-solid fa-arrow-right"></i></a>' : '') +
      '</div></div>' +

      '<section class="pd-tabs card" id="pd-tabs"><div class="tabs" data-tabs="pd" role="tablist"><button class="tab active" data-tab="desc">Description</button><button class="tab" data-tab="nutrition">Nutrition</button><button class="tab" data-tab="storage">Storage &amp; Shelf Life</button><button class="tab" data-tab="reviews">Reviews <span class="count">' + p.reviews.toLocaleString('en-IN') + '</span></button></div>' +
      '<div class="card-body" data-panel-group="pd">' +
      '<div class="tab-panel active" data-panel="desc"><p>' + DF.esc(p.description) + '</p><ul class="check-list">' + p.highlights.map(function (h) { return '<li><i class="fa-solid fa-circle-check"></i>' + DF.esc(h) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="tab-panel" data-panel="nutrition"><p class="muted small">Approximate values per 100 g / 100 ml</p><table class="table nutri"><tbody>' + info.nutrition.map(function (n) { return '<tr><td>' + n[0] + '</td><td class="num strong">' + n[1] + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      '<div class="tab-panel" data-panel="storage"><div class="alert alert-info"><i class="fa-solid fa-snowflake"></i><span>' + info.shelf + '</span></div></div>' +
      '<div class="tab-panel" data-panel="reviews"><div class="review-summary"><div class="big">' + p.rating.toFixed(1) + '</div><div>' + DF.stars(p.rating) + '<p class="muted small mb-0">Based on ' + p.reviews.toLocaleString('en-IN') + ' verified ratings</p></div></div>' +
      reviews.map(function (r) { return '<div class="review"><span class="avatar avatar-sm">' + DF.initials(r[0]) + '</span><div><div class="flex items-center gap-8"><strong class="ink">' + r[0] + '</strong>' + DF.stars(r[1]) + '<span class="xsmall muted">' + r[3] + ' days ago · Verified buyer</span></div><p class="mb-0 small">' + r[2] + '</p></div></div>'; }).join('') + '</div>' +
      '</div></section>';

    DF.initTabs(root);

    // gallery
    var mainImg = document.getElementById('pd-main-img'), main = document.getElementById('pd-main');
    root.querySelector('.pd-thumbs').addEventListener('click', function (e) {
      var t = e.target.closest('.pd-thumb'); if (!t) return;
      root.querySelectorAll('.pd-thumb').forEach(function (x) { x.classList.toggle('active', x === t); });
      mainImg.style.opacity = 0;
      setTimeout(function () { mainImg.src = t.getAttribute('data-src'); mainImg.style.opacity = 1; }, 150);
    });
    main.addEventListener('mousemove', function (e) {
      var r = main.getBoundingClientRect();
      mainImg.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%';
      mainImg.style.transform = 'scale(1.6)';
    });
    main.addEventListener('mouseleave', function () { mainImg.style.transform = ''; });

    // qty
    var qty = document.getElementById('pd-qty');
    function setQ(v) { qty.value = Math.max(1, Math.min(Math.max(1, maxQty), v || 1)); }
    root.querySelector('.pd-actions').addEventListener('click', function (e) { var b = e.target.closest('[data-q]'); if (b) setQ(+qty.value + +b.getAttribute('data-q')); });
    qty.addEventListener('change', function () { setQ(parseInt(qty.value, 10)); });

    document.getElementById('pd-add').addEventListener('click', function () {
      if (DF.cart.add(p.id, +qty.value)) DF.toast('Added to cart', qty.value + ' × ' + p.name, 'success');
    });
    document.getElementById('pd-buy').addEventListener('click', function () {
      var inCart = DF.cart.qtyOf(p.id);
      if (inCart) { DF.cart.setQty(p.id, Math.max(inCart, +qty.value)); location.href = 'checkout.html'; return; }
      if (DF.cart.add(p.id, +qty.value)) location.href = 'checkout.html';
    });
    root.querySelector('[data-goto-reviews]').addEventListener('click', function () { root.querySelector('[data-tab="reviews"]').click(); });

    // pincode check
    document.getElementById('pd-pin').addEventListener('submit', function (e) {
      e.preventDefault();
      var v = document.getElementById('pin-input').value.trim(), out = document.getElementById('pin-result');
      if (!/^[1-9]\d{5}$/.test(v)) { out.className = 'pin-result err'; out.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i>Please enter a valid 6-digit pincode.'; return; }
      var t = new Date(); t.setDate(t.getDate() + 1);
      if (/^41[01]/.test(v)) { out.className = 'pin-result ok'; out.innerHTML = '<i class="fa-solid fa-circle-check"></i>Delivery available! Get it by <strong>7 AM, ' + DF.date(t, { weekday: 'short', day: 'numeric', month: 'short' }) + '</strong>'; }
      else { out.className = 'pin-result err'; out.innerHTML = '<i class="fa-solid fa-circle-xmark"></i>Sorry, we currently deliver only within Pune &amp; PCMC.'; }
    });

    // related
    var rel = DF.products().filter(function (x) { return x.id !== p.id && x.category === p.category; });
    rel = rel.concat(DF.products().filter(function (x) { return x.id !== p.id && x.category !== p.category && x.bestseller; })).slice(0, 4);
    document.getElementById('related-grid').innerHTML = rel.map(DF.productCard).join('');

    // recently viewed
    var rv = DF.store.get('recent', []).filter(function (id) { return id !== p.id; });
    rv.unshift(p.id); DF.store.set('recent', rv.slice(0, 8));
  };
})();
