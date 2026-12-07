/* ==========================================================================
   Dhenu Fresh – admin.js
   Admin shell (sidebar + topbar), lightweight SVG charts, tables with
   pagination, CSV export and all 7 admin pages.
   ========================================================================== */
(function () {
  'use strict';
  var DF = window.DF, DATA = DF.data;
  var A = DF.admin = {};
  var ORDER_STATUSES = ['Placed', 'Processing', 'Out for Delivery', 'Delivered', 'Cancelled'];
  var DELIVERY_STATUSES = ['Pending', 'Assigned', 'Out for Delivery', 'Delivered', 'Failed'];

  /* ------------------------------------------------------------- SHELL */
  var NAV = [
    { href: 'dashboard.html', key: 'adminDashboard', icon: 'fa-gauge-high', label: 'Dashboard' },
    { href: 'products.html', key: 'adminProducts', icon: 'fa-box-open', label: 'Products' },
    { href: 'orders.html', key: 'adminOrders', icon: 'fa-receipt', label: 'Orders', badge: function () { return DF.orders().filter(function (o) { return o.status === 'Placed' || o.status === 'Processing'; }).length; } },
    { href: 'customers.html', key: 'adminCustomers', icon: 'fa-users', label: 'Customers' },
    { href: 'subscriptions.html', key: 'adminSubscriptions', icon: 'fa-calendar-check', label: 'Subscriptions' },
    { href: 'deliveries.html', key: 'adminDeliveries', icon: 'fa-truck-fast', label: 'Deliveries' },
    { href: 'reports.html', key: 'adminReports', icon: 'fa-chart-line', label: 'Reports' }
  ];

  function renderShell() {
    var side = document.getElementById('admin-sidebar'), top = document.getElementById('admin-topbar');
    if (!side || !top) return;
    var current = NAV.filter(function (n) { return n.key === DF.page; })[0] || NAV[0];
    side.innerHTML = '<div class="as-brand"><a href="dashboard.html" class="logo light"><span class="logo-mark"><i class="fa-solid fa-cow"></i></span><span>Dhenu<b>Fresh</b><small>Admin console</small></span></a></div>' +
      '<nav class="as-nav" aria-label="Admin"><span class="as-label">Main menu</span>' + NAV.map(function (n) {
        var b = n.badge ? n.badge() : 0;
        return '<a href="' + n.href + '" class="' + (n.key === DF.page ? 'active' : '') + '"' + (n.key === DF.page ? ' aria-current="page"' : '') + '><i class="fa-solid ' + n.icon + '"></i><span>' + n.label + '</span>' + (b ? '<em>' + b + '</em>' : '') + '</a>';
      }).join('') +
      '<span class="as-label">Store</span><a href="../index.html"><i class="fa-solid fa-store"></i><span>View storefront</span></a><a href="../products.html"><i class="fa-solid fa-tags"></i><span>Product catalogue</span></a></nav>' +
      '<div class="as-foot"><div class="as-help"><i class="fa-solid fa-headset"></i><div><strong>Need help?</strong><span>ops@dhenufresh.in</span></div></div><button class="btn btn-sm btn-block as-reset" data-reset-demo><i class="fa-solid fa-rotate"></i>Reset demo data</button></div>';

    var pending = DF.orders().filter(function (o) { return o.status === 'Placed'; }).slice(0, 5);
    top.innerHTML = '<button class="icon-btn at-menu" data-admin-menu aria-label="Toggle menu"><i class="fa-solid fa-bars"></i></button>' +
      '<div class="at-title"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="dashboard.html">Admin</a><i class="fa-solid fa-chevron-right sep"></i><span aria-current="page">' + current.label + '</span></nav><h1>' + (document.body.getAttribute('data-title') || current.label) + '</h1></div>' +
      '<div class="at-actions"><span class="at-date"><i class="fa-regular fa-calendar"></i>' + DF.date(new Date(), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) + '</span>' +
      '<div class="user-menu at-notify" data-dd><button class="icon-btn" aria-label="Notifications" aria-haspopup="true"><i class="fa-regular fa-bell"></i>' + (pending.length ? '<span class="cart-count" data-count="' + pending.length + '">' + pending.length + '</span>' : '') + '</button>' +
      '<div class="dropdown notif-dd"><div class="dd-head"><strong>New orders</strong><span>' + pending.length + ' awaiting processing</span></div>' + (pending.length ? pending.map(function (o) { return '<a href="orders.html?view=' + o.id + '"><i class="fa-solid fa-receipt"></i><span><strong class="ink">' + o.id + '</strong> · ' + DF.esc(o.customerName) + '<br><small class="muted">' + DF.money(o.total) + ' · ' + DF.time(o.date) + '</small></span></a>'; }).join('') : '<p class="small muted" style="padding:10px 12px">You\'re all caught up!</p>') + '<div class="dd-sep"></div><a href="orders.html"><i class="fa-solid fa-arrow-right"></i>View all orders</a></div></div>' +
      '<a href="../index.html" class="btn btn-light btn-sm at-store"><i class="fa-solid fa-store"></i>View store</a>' +
      '<div class="user-menu" data-dd><button class="user-trigger" aria-haspopup="true"><span class="avatar">AK</span><span class="u-name">Amit Kale</span><i class="fa-solid fa-chevron-down"></i></button><div class="dropdown"><div class="dd-head"><strong>Amit Kale</strong><span>Store manager · admin@dhenufresh.in</span></div><a href="dashboard.html"><i class="fa-solid fa-gauge-high"></i>Dashboard</a><a href="reports.html"><i class="fa-solid fa-chart-line"></i>Reports</a><a href="../index.html"><i class="fa-solid fa-store"></i>Back to store</a><div class="dd-sep"></div><a href="../index.html" class="danger"><i class="fa-solid fa-arrow-right-from-bracket"></i>Exit admin</a></div></div></div>';

    top.querySelectorAll('[data-dd]').forEach(function (um) {
      var trig = um.querySelector('button');
      trig.addEventListener('click', function (e) { e.stopPropagation(); document.querySelectorAll('[data-dd].open').forEach(function (o) { if (o !== um) o.classList.remove('open'); }); um.classList.toggle('open'); });
    });
  }
  function shellOnce() {
    document.addEventListener('click', function (e) { document.querySelectorAll('[data-dd].open').forEach(function (o) { if (!o.contains(e.target)) o.classList.remove('open'); }); });
    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-admin-menu]')) document.body.classList.toggle('sidebar-open');
      if (e.target.closest('.admin-backdrop')) document.body.classList.remove('sidebar-open');
      if (e.target.closest('[data-reset-demo]')) DF.confirm({ title: 'Reset demo data?', message: 'All products, orders, customers and subscriptions will be restored to the original sample data. Your cart is kept.', okText: 'Reset data' }).then(function (ok) {
        if (!ok) return; DF.store.remove('seedVersion'); DF.flash('Demo data reset', 'Sample data has been restored.', 'success'); location.reload();
      });
    });
    }
  document.addEventListener('DOMContentLoaded', function () { renderShell(); shellOnce(); });

  /* ----------------------------------------------------------- HELPERS */
  A.csv = function (filename, rows) {
    var csv = rows.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\n');
    var blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    DF.toast('Export ready', filename + ' downloaded (' + (rows.length - 1) + ' rows).', 'success');
  };
  A.pager = function (el, total, page, per, onGo) {
    var pages = Math.max(1, Math.ceil(total / per));
    if (total <= per) { el.innerHTML = '<span class="muted small">Showing ' + total + ' of ' + total + '</span>'; return; }
    var from = (page - 1) * per + 1, to = Math.min(total, page * per), btns = '';
    for (var i = 1; i <= pages; i++) btns += '<button class="pg ' + (i === page ? 'active' : '') + '" data-pg="' + i + '">' + i + '</button>';
    el.innerHTML = '<span class="muted small">Showing ' + from + '–' + to + ' of ' + total + '</span><div class="pager"><button class="pg" data-pg="' + (page - 1) + '" ' + (page === 1 ? 'disabled' : '') + ' aria-label="Previous"><i class="fa-solid fa-chevron-left"></i></button>' + btns + '<button class="pg" data-pg="' + (page + 1) + '" ' + (page === pages ? 'disabled' : '') + ' aria-label="Next"><i class="fa-solid fa-chevron-right"></i></button></div>';
    el.onclick = function (e) { var b = e.target.closest('[data-pg]'); if (b && !b.disabled) onGo(+b.getAttribute('data-pg')); };
  };
  A.stat = function (icon, label, value, trend, tone, sub) {
    return '<div class="stat-card tone-' + (tone || 'green') + '"><div class="sc-top"><span class="sc-icon"><i class="fa-solid ' + icon + '"></i></span>' + (trend != null ? '<span class="trend ' + (trend >= 0 ? 'up' : 'down') + '"><i class="fa-solid fa-arrow-' + (trend >= 0 ? 'up' : 'down') + '"></i>' + Math.abs(trend) + '%</span>' : '') + '</div><span class="sc-label">' + label + '</span><strong class="sc-value">' + value + '</strong>' + (sub ? '<span class="sc-sub">' + sub + '</span>' : '') + '</div>';
  };
  A.short = function (n) { return n >= 1e7 ? '₹' + (n / 1e7).toFixed(2) + ' Cr' : n >= 1e5 ? '₹' + (n / 1e5).toFixed(2) + ' L' : n >= 1e3 ? '₹' + (n / 1e3).toFixed(1) + 'k' : '₹' + n; };
  function area(addr) { return addr ? addr.line2 : '—'; }

  /* ------------------------------------------------------------ CHARTS */
  function niceMax(v) { var p = Math.pow(10, Math.floor(Math.log10(v || 1))), m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; }
  function tooltip(wrap) {
    var tip = wrap.querySelector('.chart-tip');
    if (!tip) { tip = document.createElement('div'); tip.className = 'chart-tip'; wrap.appendChild(tip); }
    wrap.onmousemove = function (e) {
      var t = e.target.closest('[data-tip]');
      if (!t) { tip.style.opacity = 0; return; }
      var r = wrap.getBoundingClientRect();
      tip.innerHTML = t.getAttribute('data-tip'); tip.style.opacity = 1;
      var x = e.clientX - r.left + 14, y = e.clientY - r.top - 10;
      if (x + tip.offsetWidth > r.width) x = e.clientX - r.left - tip.offsetWidth - 14;
      tip.style.left = x + 'px'; tip.style.top = y + 'px';
    };
    wrap.onmouseleave = function () { tip.style.opacity = 0; };
  }
  // series: [{name, color, values}], type: 'bar' | 'area'
  A.chart = function (el, labels, series, opts) {
    opts = opts || {};
    var draw = function () {
      var W = Math.max(280, el.clientWidth), H = opts.height || 280, pl = 56, pr = 12, pt = 16, pb = 34;
      var iw = W - pl - pr, ih = H - pt - pb;
      var max = niceMax(Math.max.apply(null, series.reduce(function (a, s) { return a.concat(s.values); }, [])) * 1.05);
      var fmt = opts.fmt || A.short, n = labels.length, step = iw / n;
      var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="' + H + '" role="img" aria-label="' + (opts.label || 'Chart') + '">';
      for (var i = 0; i <= 4; i++) { var y = pt + ih - ih * i / 4; svg += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y + '" y2="' + y + '" class="grid-line"/><text x="' + (pl - 10) + '" y="' + (y + 4) + '" class="axis" text-anchor="end">' + fmt(max * i / 4) + '</text>'; }
      var every = Math.ceil(n / Math.floor(iw / 56));
      labels.forEach(function (l, i) { if (i % every === 0) svg += '<text x="' + (pl + step * i + step / 2) + '" y="' + (H - 10) + '" class="axis" text-anchor="middle">' + l + '</text>'; });
      if (opts.type === 'area') {
        series.forEach(function (s, si) {
          var pts = s.values.map(function (v, i) { return [pl + step * i + step / 2, pt + ih - ih * v / max]; });
          var line = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
          svg += '<defs><linearGradient id="g' + si + el.id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + s.color + '" stop-opacity=".28"/><stop offset="1" stop-color="' + s.color + '" stop-opacity="0"/></linearGradient></defs>';
          svg += '<path d="' + line + ' L' + pts[pts.length - 1][0] + ' ' + (pt + ih) + ' L' + pts[0][0] + ' ' + (pt + ih) + 'Z" fill="url(#g' + si + el.id + ')"/>';
          svg += '<path d="' + line + '" fill="none" stroke="' + s.color + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" class="draw-line"/>';
          pts.forEach(function (p, i) { svg += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="#fff" stroke="' + s.color + '" stroke-width="2" class="dot"/>'; });
        });
        labels.forEach(function (l, i) {
          var tip = '<strong>' + l + '</strong>' + series.map(function (s) { return '<span><i style="background:' + s.color + '"></i>' + s.name + ': ' + DF.money(s.values[i]) + '</span>'; }).join('');
          svg += '<rect x="' + (pl + step * i) + '" y="' + pt + '" width="' + step + '" height="' + ih + '" fill="transparent" data-tip="' + DF.esc(tip) + '"/>';
        });
      } else {
        var groupW = step * .66, bw = groupW / series.length;
        labels.forEach(function (l, i) {
          series.forEach(function (s, si) {
            var v = s.values[i], h = Math.max(2, ih * v / max), x = pl + step * i + (step - groupW) / 2 + bw * si, y = pt + ih - h;
            var tip = '<strong>' + l + '</strong><span><i style="background:' + s.color + '"></i>' + s.name + ': ' + (opts.money === false ? v.toLocaleString('en-IN') : DF.money(v)) + '</span>';
            svg += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + Math.max(2, bw - 3).toFixed(1) + '" height="' + h.toFixed(1) + '" rx="' + Math.min(6, bw / 3) + '" fill="' + (opts.highlightLast && i === n - 1 ? s.color : s.color) + '" opacity="' + (opts.highlightLast && i !== n - 1 ? .55 : 1) + '" class="bar" style="animation-delay:' + (i * 18) + 'ms" data-tip="' + DF.esc(tip) + '"/>';
          });
        });
      }
      svg += '</svg>';
      var legend = series.length > 1 ? '<div class="chart-legend">' + series.map(function (s) { return '<span><i style="background:' + s.color + '"></i>' + s.name + '</span>'; }).join('') + '</div>' : '';
      el.innerHTML = legend + svg;
      tooltip(el);
    };
    draw();
    var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(draw, 150); });
  };
  A.donut = function (el, parts, centerLabel) {
    var total = parts.reduce(function (s, p) { return s + p.value; }, 0) || 1, R = 70, C = 2 * Math.PI * R, off = 0;
    var svg = '<svg viewBox="0 0 200 200" class="donut" role="img" aria-label="' + centerLabel + '"><circle cx="100" cy="100" r="' + R + '" fill="none" stroke="#eef3f0" stroke-width="26"/>';
    parts.forEach(function (p) {
      var len = C * p.value / total;
      svg += '<circle cx="100" cy="100" r="' + R + '" fill="none" stroke="' + p.color + '" stroke-width="26" stroke-dasharray="' + len + ' ' + (C - len) + '" stroke-dashoffset="' + (-off) + '" transform="rotate(-90 100 100)" data-tip="' + DF.esc('<strong>' + p.label + '</strong><span>' + p.value.toLocaleString('en-IN') + ' (' + Math.round(p.value / total * 100) + '%)</span>') + '"/>';
      off += len;
    });
    svg += '<text x="100" y="96" text-anchor="middle" class="donut-num">' + total.toLocaleString('en-IN') + '</text><text x="100" y="118" text-anchor="middle" class="donut-lbl">' + centerLabel + '</text></svg>';
    el.innerHTML = '<div class="donut-wrap">' + svg + '<ul class="donut-legend">' + parts.map(function (p) { return '<li><i style="background:' + p.color + '"></i><span>' + p.label + '</span><strong>' + p.value.toLocaleString('en-IN') + '</strong></li>'; }).join('') + '</ul></div>';
    tooltip(el);
  };
  var C = { green: '#16a34a', mint: '#86efac', amber: '#f59e0b', sky: '#0ea5e9', violet: '#8b5cf6', red: '#ef4444', slate: '#94a3b8' };

  /* ============================================================ DASHBOARD */
  DF.pages.adminDashboard = function () {
    var orders = DF.orders(), customers = DF.customers(), subs = DF.subscriptions(), products = DF.products();
    var today = DF.isoDate(), todays = orders.filter(function (o) { return DF.isoDate(new Date(o.date)) === today && o.status !== 'Cancelled'; });
    var todayRev = todays.reduce(function (s, o) { return s + o.total; }, 0);
    var activeSubs = subs.filter(function (s) { return s.status === 'active'; });
    var subToday = activeSubs.reduce(function (s, x) { return s + (x.frequency === 'daily' ? x.pricePerDelivery : 0); }, 0);
    document.getElementById('stats').innerHTML =
      A.stat('fa-users', 'Total customers', customers.length.toLocaleString('en-IN'), 12.4, 'green', '+' + customers.filter(function (c) { return (Date.now() - new Date(c.joined)) / 864e5 <= 30; }).length + ' new this month') +
      A.stat('fa-receipt', 'Total orders', orders.length.toLocaleString('en-IN'), 8.1, 'sky', orders.filter(function (o) { return o.status === 'Placed' || o.status === 'Processing'; }).length + ' pending fulfilment') +
      A.stat('fa-indian-rupee-sign', 'Today\'s revenue', DF.money(todayRev + subToday), 5.6, 'amber', DF.money(todayRev) + ' orders · ' + DF.money(subToday) + ' subscriptions') +
      A.stat('fa-calendar-check', 'Active subscriptions', activeSubs.length, 3.2, 'violet', DF.money(activeSubs.reduce(function (s, x) { return s + x.monthlyEstimate; }, 0)) + ' monthly recurring');

    var range = 14;
    function drawSales() {
      var ds = DATA.dailySales.slice(-range);
      A.chart(document.getElementById('sales-chart'), ds.map(function (d) { return DF.date(d.date, { day: 'numeric', month: 'short' }); }), [{ name: 'Revenue', color: C.green, values: ds.map(function (d) { return d.revenue; }) }], { type: 'area', height: 290, label: 'Sales overview' });
      var tot = ds.reduce(function (s, d) { return s + d.revenue; }, 0);
      document.getElementById('sales-total').innerHTML = '<strong>' + DF.money(tot) + '</strong><span>Revenue in last ' + range + ' days · avg ' + DF.money(Math.round(tot / range)) + '/day</span>';
    }
    document.getElementById('sales-range').addEventListener('click', function (e) {
      var b = e.target.closest('[data-range]'); if (!b) return;
      this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('active', x === b); });
      range = +b.getAttribute('data-range'); drawSales();
    });
    drawSales();

    A.donut(document.getElementById('sub-donut'), [
      { label: 'Active', value: subs.filter(function (s) { return s.status === 'active'; }).length, color: C.green },
      { label: 'Paused', value: subs.filter(function (s) { return s.status === 'paused'; }).length, color: C.amber },
      { label: 'Cancelled', value: subs.filter(function (s) { return s.status === 'cancelled'; }).length, color: C.slate }
    ], 'subscriptions');

    document.getElementById('recent-orders').innerHTML = orders.slice().sort(function (a, b) { return new Date(b.date) - new Date(a.date); }).slice(0, 7).map(function (o) {
      return '<tr><td><a class="strong" href="orders.html?view=' + o.id + '">' + o.id + '</a></td><td><div class="cell-user"><span class="avatar avatar-sm">' + DF.initials(o.customerName) + '</span>' + DF.esc(o.customerName) + '</div></td><td>' + DF.date(o.date, { day: 'numeric', month: 'short' }) + ', ' + DF.time(o.date) + '</td><td class="num strong">' + DF.money(o.total) + '</td><td>' + DF.statusPill(o.status) + '</td></tr>';
    }).join('');

    document.getElementById('top-products').innerHTML = DATA.productSales.slice(0, 5).map(function (ps, i) {
      var p = DF.product(ps.id) || {}, pct = Math.round(ps.revenue / DATA.productSales[0].revenue * 100);
      return '<li><img src="' + DF.productImg(p) + '" alt=""><div class="tp-info"><div class="flex justify-between"><strong>' + DF.esc(ps.name) + '</strong><span class="strong">' + A.short(ps.revenue) + '</span></div><div class="mini-bar"><span style="width:' + pct + '%"></span></div><small>' + ps.units.toLocaleString('en-IN') + ' units sold</small></div></li>';
    }).join('');

    var low = products.filter(function (p) { return p.stock <= 30; }).sort(function (a, b) { return a.stock - b.stock; });
    document.getElementById('low-stock').innerHTML = low.length ? low.map(function (p) {
      return '<li><img src="' + DF.productImg(p) + '" alt=""><div><strong>' + DF.esc(p.name) + '</strong><small>' + DF.esc(p.unit) + '</small></div>' + (p.stock <= 0 ? '<span class="badge badge-danger">Out of stock</span>' : '<span class="badge badge-accent">' + p.stock + ' left</span>') + '</li>';
    }).join('') : '<li class="muted small">All products are well stocked.</li>';
  };

  /* ============================================================= PRODUCTS */
  DF.pages.adminProducts = function () {
    var state = { q: '', cat: '', stock: '', page: 1 }, PER = 8;
    var catSel = document.getElementById('f-cat');
    catSel.innerHTML = '<option value="">All categories</option>' + DATA.categories.map(function (c) { return '<option value="' + c.id + '">' + c.name + '</option>'; }).join('');

    function stockBadge(p) { return p.stock <= 0 ? '<span class="status status-cancelled">Out of stock</span>' : p.stock <= 30 ? '<span class="status status-paused">Low · ' + p.stock + '</span>' : '<span class="status status-active">In stock · ' + p.stock + '</span>'; }
    function render() {
      var all = DF.products();
      document.getElementById('p-stats').innerHTML = A.stat('fa-box-open', 'Total products', all.length, null, 'green') + A.stat('fa-layer-group', 'Categories', DATA.categories.length, null, 'sky') + A.stat('fa-triangle-exclamation', 'Low stock', all.filter(function (p) { return p.stock > 0 && p.stock <= 30; }).length, null, 'amber') + A.stat('fa-ban', 'Out of stock', all.filter(function (p) { return p.stock <= 0; }).length, null, 'red');
      var list = all.filter(function (p) {
        if (state.q && (p.name + ' ' + p.id).toLowerCase().indexOf(state.q) < 0) return false;
        if (state.cat && p.category !== state.cat) return false;
        if (state.stock === 'in' && p.stock <= 30) return false;
        if (state.stock === 'low' && !(p.stock > 0 && p.stock <= 30)) return false;
        if (state.stock === 'out' && p.stock > 0) return false;
        return true;
      });
      var pages = Math.max(1, Math.ceil(list.length / PER)); if (state.page > pages) state.page = pages;
      var rows = list.slice((state.page - 1) * PER, state.page * PER);
      document.getElementById('p-rows').innerHTML = rows.length ? rows.map(function (p) {
        return '<tr><td><div class="cell-product"><img src="' + DF.productImg(p) + '" alt=""><div><div class="t">' + DF.esc(p.name) + (p.featured ? ' <i class="fa-solid fa-star" title="Featured" style="color:#f5b400;font-size:11px"></i>' : '') + '</div><div class="s">' + p.id + ' · ' + DF.esc(p.unit) + '</div></div></div></td><td>' + DF.category(p.category).name + '</td><td class="num"><span class="strong">' + DF.money(p.price) + '</span>' + (p.mrp > p.price ? '<br><s class="xsmall muted">' + DF.money(p.mrp) + '</s>' : '') + '</td>' +
          '<td><div class="stock-cell">' + stockBadge(p) + '<div class="stock-adj"><button class="btn btn-xs btn-light" data-stock="-10" data-id="' + p.id + '" aria-label="Reduce stock by 10">−10</button><button class="btn btn-xs btn-light" data-stock="10" data-id="' + p.id + '" aria-label="Add 10 stock">+10</button></div></div></td>' +
          '<td><i class="fa-solid fa-star" style="color:#f5b400"></i> ' + p.rating.toFixed(1) + '</td><td class="actions"><a class="btn btn-icon btn-sm btn-ghost" href="../product-details.html?id=' + p.id + '" target="_blank" rel="noopener" aria-label="View in store" title="View in store"><i class="fa-regular fa-eye"></i></a><button class="btn btn-icon btn-sm btn-ghost" data-edit="' + p.id + '" aria-label="Edit" title="Edit"><i class="fa-regular fa-pen-to-square"></i></button><button class="btn btn-icon btn-sm btn-ghost danger" data-del="' + p.id + '" aria-label="Delete" title="Delete"><i class="fa-regular fa-trash-can"></i></button></td></tr>';
      }).join('') : '<tr><td colspan="6"><div class="empty-state"><div class="icon"><i class="fa-solid fa-box-open"></i></div><h3>No products found</h3><p>Try changing the filters or add a new product.</p></div></td></tr>';
      A.pager(document.getElementById('p-pager'), list.length, state.page, PER, function (pg) { state.page = pg; render(); });
    }

    function form(p) {
      p = p || { category: 'milk', stock: 50, rating: 4.5, reviews: 0, highlights: [] };
      var imgs = ['placeholder.svg'].concat(DATA.products.map(function (x) { return x.slug + '-1.svg'; }));
      var curImg = p.image || (p.slug ? p.slug + '-1.svg' : 'placeholder.svg');
      var m = DF.modal({
        title: p.id ? 'Edit product · ' + p.id : 'Add new product', size: 'lg',
        body: '<form id="prod-form" novalidate><div class="pf-grid"><div class="pf-img"><img id="pf-preview" src="' + DF.img(curImg) + '" alt="Preview"><label for="pf-image" class="mt-8">Product image</label><select id="pf-image" name="image" class="form-control">' + imgs.map(function (i) { return '<option value="' + i + '" ' + (i === curImg ? 'selected' : '') + '>' + i.replace('-1.svg', '').replace('.svg', '') + '</option>'; }).join('') + '</select></div><div>' +
          '<div class="form-group"><label for="pf-name">Product name</label><input id="pf-name" name="name" class="form-control" value="' + DF.esc(p.name || '') + '" placeholder="e.g. Organic Cow Milk"></div>' +
          '<div class="form-row"><div class="form-group"><label for="pf-cat">Category</label><select id="pf-cat" name="category" class="form-control">' + DATA.categories.map(function (c) { return '<option value="' + c.id + '" ' + (c.id === p.category ? 'selected' : '') + '>' + c.name + '</option>'; }).join('') + '</select></div><div class="form-group"><label for="pf-unit">Pack size / unit</label><input id="pf-unit" name="unit" class="form-control" value="' + DF.esc(p.unit || '') + '" placeholder="e.g. 1 L bottle"></div></div>' +
          '<div class="form-row-3"><div class="form-group"><label for="pf-price">Selling price (₹)</label><input id="pf-price" name="price" type="number" min="1" class="form-control" value="' + (p.price || '') + '"></div><div class="form-group"><label for="pf-mrp">MRP (₹)</label><input id="pf-mrp" name="mrp" type="number" min="1" class="form-control" value="' + (p.mrp || '') + '"></div><div class="form-group"><label for="pf-stock">Stock (units)</label><input id="pf-stock" name="stock" type="number" min="0" class="form-control" value="' + (p.stock != null ? p.stock : '') + '"></div></div>' +
          '<div class="form-row"><div class="form-group"><label for="pf-badge">Badge <span class="label-hint">(optional)</span></label><select id="pf-badge" name="badge" class="form-control">' + ['', 'Bestseller', 'New', 'Premium', 'Seasonal', 'Festive', 'Value Pack', 'Handmade'].map(function (b) { return '<option value="' + b + '" ' + (b === (p.badge || '') ? 'selected' : '') + '>' + (b || 'None') + '</option>'; }).join('') + '</select></div><div class="form-group"><span class="label">Visibility</span><div class="flex gap-16" style="height:46px;align-items:center"><label class="check"><input type="checkbox" name="featured" ' + (p.featured ? 'checked' : '') + '>Featured</label><label class="check"><input type="checkbox" name="bestseller" ' + (p.bestseller ? 'checked' : '') + '>Bestseller</label></div></div></div>' +
          '<div class="form-group mb-0"><label for="pf-desc">Description</label><textarea id="pf-desc" name="description" class="form-control" rows="3" placeholder="Short product description shown on the details page">' + DF.esc(p.description || '') + '</textarea></div></div></div></form>',
        footer: '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="prod-form"><i class="fa-solid fa-check"></i>' + (p.id ? 'Save changes' : 'Add product') + '</button>'
      });
      var f = m.el.querySelector('#prod-form');
      f.elements.image.addEventListener('change', function () { m.el.querySelector('#pf-preview').src = DF.img(this.value); });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = DF.validate(f, {
          name: [[DF.rules.required, 'Product name is required.'], [function (v) { return !DF.products().some(function (x) { return x.id !== p.id && x.name.toLowerCase() === v.toLowerCase(); }); }, 'A product with this name already exists.']],
          unit: [[DF.rules.required, 'Enter pack size, e.g. 500 ml.']],
          price: [[function (v) { return +v > 0; }, 'Enter a valid price.']],
          mrp: [[function (v) { return +v > 0; }, 'Enter a valid MRP.'], [function (v, fm) { return +v >= +fm.elements.price.value; }, 'MRP must be ≥ selling price.']],
          stock: [[function (v) { return v !== '' && +v >= 0 && Number.isInteger(+v); }, 'Enter stock as a whole number.']],
          description: [[DF.rules.min(10), 'Add a short description (10+ characters).']]
        });
        if (!ok) return;
        var list = DF.products(), img = f.elements.image.value;
        var rec = {
          name: f.elements.name.value.trim(), category: f.elements.category.value, unit: f.elements.unit.value.trim(), price: +f.elements.price.value, mrp: +f.elements.mrp.value, stock: +f.elements.stock.value,
          badge: f.elements.badge.value, featured: f.elements.featured.checked, bestseller: f.elements.bestseller.checked, description: f.elements.description.value.trim()
        };
        var seedSlug = img.replace('-1.svg', '');
        if (img === 'placeholder.svg') rec.image = 'placeholder.svg';
        else if (p.slug === seedSlug) delete rec.image;
        else rec.image = img;
        if (p.id) {
          list.forEach(function (x) { if (x.id === p.id) { Object.keys(rec).forEach(function (k) { x[k] = rec[k]; }); if (!rec.image) delete x.image; } });
          DF.toast('Product updated', rec.name + ' saved.', 'success');
        } else {
          var max = list.reduce(function (mx, x) { return Math.max(mx, parseInt(x.id.slice(1), 10)); }, 100);
          rec.id = 'P' + (max + 1); rec.slug = rec.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'); rec.rating = 0; rec.reviews = 0; rec.highlights = ['Freshly sourced', 'Quality tested'];
          if (!rec.image) rec.image = img;
          list.unshift(rec); DF.toast('Product added', rec.name + ' is now live in the store.', 'success');
        }
        DF.saveProducts(list); m.close(); render();
      });
    }

    document.getElementById('add-product').addEventListener('click', function () { form(null); });
    document.getElementById('p-search').addEventListener('input', DF.debounce(function (e) { state.q = e.target.value.trim().toLowerCase(); state.page = 1; render(); }, 200));
    catSel.addEventListener('change', function () { state.cat = this.value; state.page = 1; render(); });
    document.getElementById('f-stock').addEventListener('change', function () { state.stock = this.value; state.page = 1; render(); });
    document.getElementById('p-export').addEventListener('click', function () {
      A.csv('dhenu-products.csv', [['ID', 'Name', 'Category', 'Unit', 'Price', 'MRP', 'Stock', 'Rating']].concat(DF.products().map(function (p) { return [p.id, p.name, DF.category(p.category).name, p.unit, p.price, p.mrp, p.stock, p.rating]; })));
    });
    document.getElementById('p-rows').addEventListener('click', function (e) {
      var ed = e.target.closest('[data-edit]'), dl = e.target.closest('[data-del]'), st = e.target.closest('[data-stock]');
      if (ed) form(DF.product(ed.getAttribute('data-edit')));
      if (st) {
        var list = DF.products(), id = st.getAttribute('data-id'), d = +st.getAttribute('data-stock');
        list.forEach(function (x) { if (x.id === id) x.stock = Math.max(0, x.stock + d); }); DF.saveProducts(list); render();
        DF.toast('Stock updated', DF.product(id).name + ': ' + DF.product(id).stock + ' units', 'success');
      }
      if (dl) {
        var p = DF.product(dl.getAttribute('data-del'));
        DF.confirm({ title: 'Delete product?', message: '<strong>' + DF.esc(p.name) + '</strong> will be removed from the store. This cannot be undone.', okText: 'Delete product' }).then(function (ok) {
          if (!ok) return; DF.saveProducts(DF.products().filter(function (x) { return x.id !== p.id; }));
          DF.cart.remove(p.id); render(); DF.toast('Product deleted', p.name, 'info');
        });
      }
    });
    render();
  };

  /* =============================================================== ORDERS */
  DF.pages.adminOrders = function () {
    var state = { q: '', status: '', from: '', to: '', page: 1 }, PER = 10;
    var stSel = document.getElementById('o-status');
    stSel.innerHTML = '<option value="">All statuses</option>' + ORDER_STATUSES.map(function (s) { return '<option>' + s + '</option>'; }).join('');

    function setStatus(id, status) {
      var list = DF.orders(); list.forEach(function (o) { if (o.id === id) o.status = status; }); DF.saveOrders(list);
      DF.toast('Order updated', id + ' marked as ' + status + '.', 'success'); render(); renderShell();
    }
    function filtered() {
      return DF.orders().filter(function (o) {
        var d = DF.isoDate(new Date(o.date));
        if (state.status && o.status !== state.status) return false;
        if (state.from && d < state.from) return false;
        if (state.to && d > state.to) return false;
        if (state.q && (o.id + ' ' + o.customerName + ' ' + area(o.address)).toLowerCase().indexOf(state.q) < 0) return false;
        return true;
      }).sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
    }
    function render() {
      var all = DF.orders();
      document.getElementById('o-chips').innerHTML = ['', 'Placed', 'Processing', 'Out for Delivery', 'Delivered', 'Cancelled'].map(function (s) {
        var n = s ? all.filter(function (o) { return o.status === s; }).length : all.length;
        return '<button class="chip ' + (state.status === s ? 'active' : '') + '" data-chip="' + s + '">' + (s || 'All orders') + ' <b>' + n + '</b></button>';
      }).join('');
      var list = filtered(), pages = Math.max(1, Math.ceil(list.length / PER)); if (state.page > pages) state.page = pages;
      document.getElementById('o-rows').innerHTML = list.length ? list.slice((state.page - 1) * PER, state.page * PER).map(function (o) {
        var n = o.items.reduce(function (s, i) { return s + i.qty; }, 0);
        return '<tr><td><button class="link-btn strong" data-view="' + o.id + '">' + o.id + '</button></td><td><div class="cell-user"><span class="avatar avatar-sm">' + DF.initials(o.customerName) + '</span><div>' + DF.esc(o.customerName) + '<br><small class="muted">' + DF.esc(area(o.address)) + '</small></div></div></td><td>' + DF.date(o.date, { day: 'numeric', month: 'short', year: 'numeric' }) + '<br><small class="muted">' + DF.time(o.date) + '</small></td><td>' + n + ' item' + (n > 1 ? 's' : '') + '</td><td class="num strong">' + DF.money(o.total) + '</td><td>' + o.payment + '</td>' +
          '<td><select class="status-select s-' + DF.slugStatus(o.status) + '" data-status="' + o.id + '" aria-label="Update status for ' + o.id + '">' + ORDER_STATUSES.map(function (s) { return '<option ' + (s === o.status ? 'selected' : '') + '>' + s + '</option>'; }).join('') + '</select></td><td class="actions"><button class="btn btn-sm btn-light" data-view="' + o.id + '">View</button></td></tr>';
      }).join('') : '<tr><td colspan="8"><div class="empty-state"><div class="icon"><i class="fa-solid fa-receipt"></i></div><h3>No orders match</h3><p>Try a different status or date range.</p></div></td></tr>';
      A.pager(document.getElementById('o-pager'), list.length, state.page, PER, function (pg) { state.page = pg; render(); });
      document.getElementById('o-sum').textContent = list.length + ' orders · ' + DF.money(list.filter(function (o) { return o.status !== 'Cancelled'; }).reduce(function (s, o) { return s + o.total; }, 0));
    }
    function view(id) {
      var o = DF.order(id); if (!o) return;
      var c = DF.customer(o.customerId) || {};
      var m = DF.modal({
        title: 'Order ' + o.id, size: 'lg',
        body: '<div class="od-customer"><span class="avatar">' + DF.initials(o.customerName) + '</span><div><strong class="ink">' + DF.esc(o.customerName) + '</strong><br><small class="muted">' + DF.esc(c.email || '') + ' · ' + DF.esc(c.mobile || o.address.phone) + '</small></div><a class="btn btn-sm btn-light" href="customers.html?view=' + o.customerId + '">Customer profile</a></div>' + DF.orderDetailsHTML(o),
        footer: '<label for="od-status" class="small muted" style="margin:0 auto 0 0;align-self:center">Update status</label><select id="od-status" class="form-control" style="width:200px">' + ORDER_STATUSES.map(function (s) { return '<option ' + (s === o.status ? 'selected' : '') + '>' + s + '</option>'; }).join('') + '</select><button class="btn btn-primary" id="od-save">Save</button>'
      });
      m.el.querySelector('#od-save').addEventListener('click', function () { var s = m.el.querySelector('#od-status').value; m.close(); if (s !== o.status) setStatus(o.id, s); });
    }

    document.getElementById('o-search').addEventListener('input', DF.debounce(function (e) { state.q = e.target.value.trim().toLowerCase(); state.page = 1; render(); }, 200));
    stSel.addEventListener('change', function () { state.status = this.value; state.page = 1; render(); });
    ['from', 'to'].forEach(function (k) { document.getElementById('o-' + k).addEventListener('change', function () { state[k] = this.value; state.page = 1; render(); }); });
    document.getElementById('o-reset').addEventListener('click', function () { state = { q: '', status: '', from: '', to: '', page: 1 }; ['o-search', 'o-from', 'o-to'].forEach(function (i) { document.getElementById(i).value = ''; }); stSel.value = ''; render(); });
    document.getElementById('o-chips').addEventListener('click', function (e) { var b = e.target.closest('[data-chip]'); if (!b) return; state.status = b.getAttribute('data-chip'); stSel.value = state.status; state.page = 1; render(); });
    document.getElementById('o-export').addEventListener('click', function () {
      A.csv('dhenu-orders.csv', [['Order ID', 'Customer', 'Date', 'Items', 'Subtotal', 'Delivery', 'Discount', 'Total', 'Payment', 'Status', 'Area']].concat(filtered().map(function (o) { return [o.id, o.customerName, DF.date(o.date), o.items.map(function (i) { return i.qty + 'x ' + i.name; }).join('; '), o.subtotal, o.delivery, o.discount || 0, o.total, o.payment, o.status, area(o.address)]; })));
    });
    var tb = document.getElementById('o-rows');
    tb.addEventListener('click', function (e) { var v = e.target.closest('[data-view]'); if (v) view(v.getAttribute('data-view')); });
    tb.addEventListener('change', function (e) { var s = e.target.closest('[data-status]'); if (s) setStatus(s.getAttribute('data-status'), s.value); });
    render();
    if (DF.param('view')) view(DF.param('view'));
  };

  /* ============================================================ CUSTOMERS */
  DF.pages.adminCustomers = function () {
    var state = { q: '', sort: 'recent', page: 1 }, PER = 10;
    function enrich() {
      var orders = DF.orders(), subs = DF.subscriptions();
      return DF.customers().map(function (c) {
        var os = orders.filter(function (o) { return o.customerId === c.id; });
        return { c: c, orders: os, spent: os.filter(function (o) { return o.status !== 'Cancelled'; }).reduce(function (s, o) { return s + o.total; }, 0), subs: subs.filter(function (s) { return s.customerId === c.id; }) };
      });
    }
    function render() {
      var all = enrich();
      document.getElementById('c-stats').innerHTML = A.stat('fa-users', 'Total customers', all.length, 12.4, 'green') + A.stat('fa-user-plus', 'New (30 days)', all.filter(function (x) { return (Date.now() - new Date(x.c.joined)) / 864e5 <= 30; }).length, 9.1, 'sky') + A.stat('fa-calendar-check', 'With active subscription', all.filter(function (x) { return x.subs.some(function (s) { return s.status === 'active'; }); }).length, null, 'violet') + A.stat('fa-indian-rupee-sign', 'Avg. lifetime value', DF.money(Math.round(all.reduce(function (s, x) { return s + x.spent; }, 0) / (all.length || 1))), 4.3, 'amber');
      var list = all.filter(function (x) { return !state.q || (x.c.name + ' ' + x.c.email + ' ' + x.c.mobile + ' ' + x.c.id + ' ' + area(x.c.addresses[0])).toLowerCase().indexOf(state.q) > -1; });
      var sorters = { recent: function (a, b) { return new Date(b.c.joined) - new Date(a.c.joined); }, spent: function (a, b) { return b.spent - a.spent; }, orders: function (a, b) { return b.orders.length - a.orders.length; }, name: function (a, b) { return a.c.name.localeCompare(b.c.name); } };
      list.sort(sorters[state.sort]);
      var pages = Math.max(1, Math.ceil(list.length / PER)); if (state.page > pages) state.page = pages;
      document.getElementById('c-rows').innerHTML = list.length ? list.slice((state.page - 1) * PER, state.page * PER).map(function (x) {
        var active = x.subs.filter(function (s) { return s.status === 'active'; }).length;
        return '<tr><td><div class="cell-user"><span class="avatar">' + DF.initials(x.c.name) + '</span><div><strong class="ink">' + DF.esc(x.c.name) + '</strong><br><small class="muted">' + DF.esc(x.c.email) + '</small></div></div></td><td>+91 ' + DF.esc(x.c.mobile) + '</td><td>' + DF.esc(area(x.c.addresses[0])) + '</td><td>' + DF.date(x.c.joined) + '</td><td class="num">' + x.orders.length + '</td><td class="num strong">' + DF.money(x.spent) + '</td><td>' + (active ? '<span class="status status-active">' + active + ' active</span>' : '<span class="muted small">—</span>') + '</td><td class="actions"><button class="btn btn-sm btn-light" data-view="' + x.c.id + '">View</button></td></tr>';
      }).join('') : '<tr><td colspan="8"><div class="empty-state"><div class="icon"><i class="fa-solid fa-users"></i></div><h3>No customers found</h3><p>Try another name, email or mobile number.</p></div></td></tr>';
      A.pager(document.getElementById('c-pager'), list.length, state.page, PER, function (pg) { state.page = pg; render(); });
    }
    function view(id) {
      var x = enrich().filter(function (e) { return e.c.id === id; })[0]; if (!x) return;
      var c = x.c;
      DF.modal({
        title: 'Customer details', size: 'lg',
        body: '<div class="cust-head"><span class="avatar avatar-lg">' + DF.initials(c.name) + '</span><div><h3 class="mb-0">' + DF.esc(c.name) + '</h3><p class="small muted mb-0">' + c.id + ' · Customer since ' + DF.date(c.joined) + '</p></div></div>' +
          '<div class="cust-stats"><div><span>Orders</span><strong>' + x.orders.length + '</strong></div><div><span>Total spent</span><strong>' + DF.money(x.spent) + '</strong></div><div><span>Subscriptions</span><strong>' + x.subs.length + '</strong></div><div><span>Avg. order</span><strong>' + DF.money(x.orders.length ? Math.round(x.spent / x.orders.length) : 0) + '</strong></div></div>' +
          '<div class="od-grid mb-16"><div><h4>Contact</h4><p class="small mb-0"><i class="fa-regular fa-envelope muted"></i> ' + DF.esc(c.email) + '<br><i class="fa-solid fa-phone muted"></i> +91 ' + DF.esc(c.mobile) + '</p></div><div><h4>Addresses</h4>' + (c.addresses.length ? c.addresses.map(function (a) { return '<p class="small mb-8"><strong class="ink">' + DF.esc(a.label) + (a.isDefault ? ' (default)' : '') + ':</strong> ' + DF.esc(a.line1 + ', ' + a.line2 + ', ' + a.city + ' – ' + a.pincode) + '</p>'; }).join('') : '<p class="small muted">No saved address</p>') + '</div></div>' +
          '<h4 class="sub-h">Order history</h4><div class="table-wrap"><table class="table"><thead><tr><th>Order</th><th>Date</th><th>Items</th><th class="num">Amount</th><th>Status</th></tr></thead><tbody>' + (x.orders.length ? x.orders.map(function (o) { return '<tr><td><a class="strong" href="orders.html?view=' + o.id + '">' + o.id + '</a></td><td>' + DF.date(o.date) + '</td><td class="small">' + o.items.map(function (i) { return i.qty + '× ' + DF.esc(i.name); }).join(', ') + '</td><td class="num strong">' + DF.money(o.total) + '</td><td>' + DF.statusPill(o.status) + '</td></tr>'; }).join('') : '<tr><td colspan="5" class="muted text-center">No orders yet</td></tr>') + '</tbody></table></div>' +
          (x.subs.length ? '<h4 class="sub-h mt-16">Subscriptions</h4><div class="table-wrap"><table class="table"><thead><tr><th>ID</th><th>Milk</th><th>Plan</th><th class="num">Monthly</th><th>Status</th></tr></thead><tbody>' + x.subs.map(function (s) { return '<tr><td class="strong">' + s.id + '</td><td>' + DF.esc(s.milkName) + '</td><td>' + s.quantityLabel + ' · ' + s.frequencyLabel + '</td><td class="num">' + DF.money(s.monthlyEstimate) + '</td><td>' + DF.statusPill(s.status) + '</td></tr>'; }).join('') + '</tbody></table></div>' : ''),
        footer: '<a class="btn btn-light" href="mailto:' + DF.esc(c.email) + '"><i class="fa-regular fa-envelope"></i>Email</a><a class="btn btn-light" href="tel:+91' + DF.esc(c.mobile) + '"><i class="fa-solid fa-phone"></i>Call</a><button class="btn btn-primary" data-close>Close</button>'
      });
    }
    document.getElementById('c-search').addEventListener('input', DF.debounce(function (e) { state.q = e.target.value.trim().toLowerCase(); state.page = 1; render(); }, 200));
    document.getElementById('c-sort').addEventListener('change', function () { state.sort = this.value; render(); });
    document.getElementById('c-rows').addEventListener('click', function (e) { var v = e.target.closest('[data-view]'); if (v) view(v.getAttribute('data-view')); });
    document.getElementById('c-export').addEventListener('click', function () {
      A.csv('dhenu-customers.csv', [['ID', 'Name', 'Email', 'Mobile', 'Area', 'Joined', 'Orders', 'Total spent']].concat(enrich().map(function (x) { return [x.c.id, x.c.name, x.c.email, x.c.mobile, area(x.c.addresses[0]), DF.date(x.c.joined), x.orders.length, x.spent]; })));
    });
    render();
    if (DF.param('view')) view(DF.param('view'));
  };

  /* ======================================================== SUBSCRIPTIONS */
  DF.pages.adminSubscriptions = function () {
    var state = { tab: 'active', q: '', milk: '' };
    document.getElementById('s-milk').innerHTML = '<option value="">All milk types</option>' + DATA.milkTypes.map(function (m) { return '<option value="' + m.id + '">' + m.name + '</option>'; }).join('');
    function update(id, status, note) {
      var list = DF.subscriptions();
      list.forEach(function (s) { if (s.id === id) { s.status = status; s.history.push({ date: new Date().toISOString(), action: status === 'active' ? 'Resumed' : status === 'paused' ? 'Paused' : 'Cancelled', note: note }); } });
      DF.saveSubscriptions(list); render();
    }
    function render() {
      var all = DF.subscriptions();
      var act = all.filter(function (s) { return s.status === 'active'; });
      document.getElementById('s-stats').innerHTML = A.stat('fa-circle-play', 'Active', act.length, 3.2, 'green') + A.stat('fa-circle-pause', 'Paused', all.filter(function (s) { return s.status === 'paused'; }).length, null, 'amber') + A.stat('fa-circle-xmark', 'Cancelled', all.filter(function (s) { return s.status === 'cancelled'; }).length, null, 'red') + A.stat('fa-indian-rupee-sign', 'Monthly recurring revenue', DF.money(act.reduce(function (t, s) { return t + s.monthlyEstimate; }, 0)), 6.8, 'violet') +
        A.stat('fa-bottle-droplet', 'Litres / day (daily plans)', act.filter(function (s) { return s.frequency === 'daily'; }).reduce(function (t, s) { return t + (DATA.quantities.filter(function (q) { return q.id === s.quantity; })[0] || { litres: 0 }).litres; }, 0).toFixed(1) + ' L', null, 'sky');
      ['active', 'paused', 'cancelled'].forEach(function (k) { document.querySelector('[data-tab="' + k + '"] .count').textContent = all.filter(function (s) { return s.status === k; }).length; });
      var list = all.filter(function (s) { return s.status === state.tab && (!state.milk || s.milkType === state.milk) && (!state.q || (s.id + ' ' + s.customerName + ' ' + area(s.address)).toLowerCase().indexOf(state.q) > -1); });
      document.getElementById('s-rows').innerHTML = list.length ? list.map(function (s) {
        var last = s.history[s.history.length - 1];
        var actions = s.status === 'active' ? '<button class="btn btn-xs btn-outline" data-act="pause" data-id="' + s.id + '"><i class="fa-solid fa-pause"></i>Pause</button><button class="btn btn-xs btn-danger-outline" data-act="cancel" data-id="' + s.id + '">Cancel</button>'
          : s.status === 'paused' ? '<button class="btn btn-xs btn-primary" data-act="resume" data-id="' + s.id + '"><i class="fa-solid fa-play"></i>Resume</button><button class="btn btn-xs btn-danger-outline" data-act="cancel" data-id="' + s.id + '">Cancel</button>'
            : '<span class="muted xsmall">' + DF.date(last.date) + '</span>';
        return '<tr><td class="strong">' + s.id + '</td><td><div class="cell-user"><span class="avatar avatar-sm">' + DF.initials(s.customerName) + '</span><div><a href="customers.html?view=' + s.customerId + '">' + DF.esc(s.customerName) + '</a><br><small class="muted">' + DF.esc(area(s.address)) + '</small></div></div></td><td>' + DF.esc(s.milkName) + '</td><td>' + s.quantityLabel + '<br><small class="muted">' + s.frequencyLabel + '</small></td><td>' + s.deliveryTime + '</td><td>' + DF.date(s.startDate) + '</td><td class="num strong">' + DF.money(s.monthlyEstimate) + '</td><td class="small muted">' + DF.esc(last.action + (last.note ? ' – ' + last.note : '')) + '</td><td class="actions">' + actions + '</td></tr>';
      }).join('') : '<tr><td colspan="9"><div class="empty-state"><div class="icon"><i class="fa-solid fa-calendar-xmark"></i></div><h3>No ' + state.tab + ' subscriptions</h3><p>Nothing matches the current filters.</p></div></td></tr>';
    }
    document.querySelector('[data-tabs="admin-subs"]').addEventListener('tabchange', function (e) { state.tab = e.detail; render(); });
    document.getElementById('s-search').addEventListener('input', DF.debounce(function (e) { state.q = e.target.value.trim().toLowerCase(); render(); }, 200));
    document.getElementById('s-milk').addEventListener('change', function () { state.milk = this.value; render(); });
    document.getElementById('s-rows').addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b) return;
      var id = b.getAttribute('data-id'), a = b.getAttribute('data-act');
      if (a === 'pause') { update(id, 'paused', 'Paused by admin'); DF.toast('Subscription paused', id, 'warning'); }
      if (a === 'resume') { update(id, 'active', 'Resumed by admin'); DF.toast('Subscription resumed', id, 'success'); }
      if (a === 'cancel') DF.confirm({ title: 'Cancel ' + id + '?', message: 'The customer will stop receiving deliveries. They will be notified by SMS.', okText: 'Cancel subscription', cancelText: 'Keep' }).then(function (ok) { if (ok) { update(id, 'cancelled', 'Cancelled by admin'); DF.toast('Subscription cancelled', id, 'info'); } });
    });
    document.getElementById('s-export').addEventListener('click', function () {
      A.csv('dhenu-subscriptions.csv', [['ID', 'Customer', 'Milk', 'Quantity', 'Frequency', 'Time', 'Start', 'Status', 'Monthly']].concat(DF.subscriptions().map(function (s) { return [s.id, s.customerName, s.milkName, s.quantityLabel, s.frequencyLabel, s.deliveryTime, s.startDate, s.status, s.monthlyEstimate]; })));
    });
    render();
  };

  /* =========================================================== DELIVERIES */
  function staffForArea(areaName) {
    return DATA.deliveryStaff.filter(function (d) { return d.zone.indexOf(areaName) > -1; })[0] || DATA.deliveryStaff[0];
  }
  A.deliveriesFor = function (date) {
    var over = DF.store.get('deliveries', {}), runs = [];
    var day = new Date(date + 'T00:00:00');
    DF.subscriptions().forEach(function (s) {
      if (s.status !== 'active' || s.startDate > date) return;
      var diff = Math.round((day - new Date(s.startDate + 'T00:00:00')) / 864e5);
      var step = s.frequency === 'daily' ? 1 : s.frequency === 'alternate' ? 2 : 7;
      if (diff % step) return;
      runs.push({ key: 'S-' + s.id, type: 'Subscription', ref: s.id, customer: s.customerName, address: s.address, items: s.milkName + ' · ' + s.quantityLabel, slot: s.deliveryTime, amount: s.pricePerDelivery });
    });
    DF.orders().forEach(function (o) {
      if (o.deliveryDate !== date || o.status === 'Cancelled') return;
      runs.push({ key: 'O-' + o.id, type: 'Order', ref: o.id, customer: o.customerName, address: o.address, items: o.items.map(function (i) { return i.qty + '× ' + i.name; }).join(', '), slot: o.slot, amount: o.total, orderStatus: o.status });
    });
    runs.forEach(function (r) {
      var o = over[date + '|' + r.key] || {};
      r.person = o.person || '';
      r.status = o.status || (r.orderStatus === 'Delivered' ? 'Delivered' : r.orderStatus === 'Out for Delivery' ? 'Out for Delivery' : r.person ? 'Assigned' : 'Pending');
    });
    return runs.sort(function (a, b) { return a.slot.localeCompare(b.slot); });
  };
  DF.pages.adminDeliveries = function () {
    var dateIn = document.getElementById('d-date'), state = { person: '', status: '' };
    dateIn.value = DF.isoDate();
    document.getElementById('d-person').innerHTML = '<option value="">All delivery staff</option><option value="none">Unassigned</option>' + DATA.deliveryStaff.map(function (d) { return '<option value="' + d.id + '">' + d.name + '</option>'; }).join('');
    document.getElementById('d-status').innerHTML = '<option value="">All statuses</option>' + DELIVERY_STATUSES.map(function (s) { return '<option>' + s + '</option>'; }).join('');

    function save(date, key, patch) {
      var over = DF.store.get('deliveries', {}), k = date + '|' + key;
      over[k] = Object.assign({}, over[k] || {}, patch); DF.store.set('deliveries', over);
      // keep orders in sync with delivery status
      if (key.indexOf('O-') === 0 && patch.status && (patch.status === 'Delivered' || patch.status === 'Out for Delivery')) {
        var list = DF.orders(); list.forEach(function (o) { if (o.id === key.slice(2)) o.status = patch.status; }); DF.saveOrders(list);
      }
    }
    function render() {
      var date = dateIn.value, runs = A.deliveriesFor(date);
      document.getElementById('d-stats').innerHTML = A.stat('fa-route', 'Total drops', runs.length, null, 'green', runs.filter(function (r) { return r.type === 'Subscription'; }).length + ' subscription · ' + runs.filter(function (r) { return r.type === 'Order'; }).length + ' orders') +
        A.stat('fa-user-clock', 'Unassigned', runs.filter(function (r) { return !r.person; }).length, null, 'amber') + A.stat('fa-truck-fast', 'Out for delivery', runs.filter(function (r) { return r.status === 'Out for Delivery'; }).length, null, 'sky') + A.stat('fa-circle-check', 'Delivered', runs.filter(function (r) { return r.status === 'Delivered'; }).length, null, 'violet');
      document.getElementById('d-staff').innerHTML = DATA.deliveryStaff.map(function (d) {
        var mine = runs.filter(function (r) { return r.person === d.id; }), done = mine.filter(function (r) { return r.status === 'Delivered'; }).length;
        return '<div class="staff-card"><span class="avatar">' + DF.initials(d.name) + '</span><div class="st-info"><strong>' + d.name + '</strong><small>' + d.zone + '</small><div class="mini-bar"><span style="width:' + (mine.length ? done / mine.length * 100 : 0) + '%"></span></div><small>' + done + '/' + mine.length + ' delivered</small></div><a href="tel:+91' + d.phone + '" class="btn btn-icon btn-sm btn-light" aria-label="Call ' + d.name + '"><i class="fa-solid fa-phone"></i></a></div>';
      }).join('');
      var list = runs.filter(function (r) { return (!state.person || (state.person === 'none' ? !r.person : r.person === state.person)) && (!state.status || r.status === state.status); });
      document.getElementById('d-rows').innerHTML = list.length ? list.map(function (r) {
        return '<tr><td><span class="badge ' + (r.type === 'Order' ? 'badge-info' : '') + '">' + r.type + '</span><br><small class="strong">' + r.ref + '</small></td><td><strong class="ink">' + DF.esc(r.customer) + '</strong><br><small class="muted">' + DF.esc(r.address.line1 + ', ' + r.address.line2) + '</small></td><td class="small">' + DF.esc(r.items) + '</td><td>' + r.slot + '</td>' +
          '<td><select class="form-control form-sm" data-person="' + r.key + '" aria-label="Assign delivery person"><option value="">— Assign —</option>' + DATA.deliveryStaff.map(function (d) { return '<option value="' + d.id + '" ' + (d.id === r.person ? 'selected' : '') + '>' + d.name + '</option>'; }).join('') + '</select></td>' +
          '<td><select class="status-select s-' + DF.slugStatus(r.status) + '" data-dstatus="' + r.key + '" aria-label="Delivery status">' + DELIVERY_STATUSES.map(function (s) { return '<option ' + (s === r.status ? 'selected' : '') + '>' + s + '</option>'; }).join('') + '</select></td></tr>';
      }).join('') : '<tr><td colspan="6"><div class="empty-state"><div class="icon"><i class="fa-solid fa-truck"></i></div><h3>No deliveries</h3><p>There are no deliveries scheduled for this date / filter.</p></div></td></tr>';
    }
    dateIn.addEventListener('change', render);
    document.getElementById('d-person').addEventListener('change', function () { state.person = this.value; render(); });
    document.getElementById('d-status').addEventListener('change', function () { state.status = this.value; render(); });
    document.getElementById('d-prev').addEventListener('click', function () { var d = new Date(dateIn.value + 'T00:00:00'); d.setDate(d.getDate() - 1); dateIn.value = DF.isoDate(d); render(); });
    document.getElementById('d-next').addEventListener('click', function () { var d = new Date(dateIn.value + 'T00:00:00'); d.setDate(d.getDate() + 1); dateIn.value = DF.isoDate(d); render(); });
    document.getElementById('d-rows').addEventListener('change', function (e) {
      var p = e.target.closest('[data-person]'), s = e.target.closest('[data-dstatus]'), date = dateIn.value;
      if (p) { var key = p.getAttribute('data-person'), cur = A.deliveriesFor(date).filter(function (r) { return r.key === key; })[0]; save(date, key, { person: p.value, status: p.value && cur.status === 'Pending' ? 'Assigned' : (!p.value && cur.status === 'Assigned' ? 'Pending' : cur.status) }); DF.toast(p.value ? 'Delivery assigned' : 'Assignment removed', p.value ? DATA.deliveryStaff.filter(function (d) { return d.id === p.value; })[0].name + ' · ' + key.slice(2) : key.slice(2), 'success'); render(); }
      if (s) { save(date, s.getAttribute('data-dstatus'), { status: s.value }); DF.toast('Status updated', s.getAttribute('data-dstatus').slice(2) + ' → ' + s.value, 'success'); render(); }
    });
    document.getElementById('d-auto').addEventListener('click', function () {
      var date = dateIn.value, n = 0;
      A.deliveriesFor(date).forEach(function (r) { if (!r.person) { save(date, r.key, { person: staffForArea(r.address.line2).id, status: r.status === 'Pending' ? 'Assigned' : r.status }); n++; } });
      render(); DF.toast(n ? 'Auto-assigned ' + n + ' deliveries' : 'Nothing to assign', n ? 'Assigned by delivery zone.' : 'All deliveries already have a delivery person.', n ? 'success' : 'info');
    });
    document.getElementById('d-export').addEventListener('click', function () {
      A.csv('dhenu-deliveries-' + dateIn.value + '.csv', [['Type', 'Ref', 'Customer', 'Address', 'Items', 'Slot', 'Delivery person', 'Status']].concat(A.deliveriesFor(dateIn.value).map(function (r) { var d = DATA.deliveryStaff.filter(function (x) { return x.id === r.person; })[0]; return [r.type, r.ref, r.customer, r.address.line1 + ', ' + r.address.line2, r.items, r.slot, d ? d.name : '', r.status]; })));
    });
    render();
  };

  /* ============================================================== REPORTS */
  DF.pages.adminReports = function () {
    var daily = DATA.dailySales, monthly = DATA.monthlySales, ps = DATA.productSales;
    var last7 = daily.slice(-7), prev7 = daily.slice(-14, -7);
    var sum = function (a, k) { return a.reduce(function (s, x) { return s + x[k]; }, 0); };
    var wk = sum(last7, 'revenue'), pwk = sum(prev7, 'revenue');
    var month = monthly[monthly.length - 1], pmonth = monthly[monthly.length - 2];
    document.getElementById('r-stats').innerHTML =
      A.stat('fa-calendar-day', 'Today', DF.money(daily[daily.length - 1].revenue), Math.round((daily[daily.length - 1].revenue / daily[daily.length - 8].revenue - 1) * 1000) / 10, 'green', daily[daily.length - 1].orders + ' orders') +
      A.stat('fa-calendar-week', 'Last 7 days', DF.money(wk), Math.round((wk / pwk - 1) * 1000) / 10, 'sky', 'vs previous 7 days') +
      A.stat('fa-calendar', 'This month (' + month.month + ')', A.short(month.revenue), Math.round((month.revenue / pmonth.revenue - 1) * 1000) / 10, 'amber', 'vs ' + pmonth.month) +
      A.stat('fa-chart-pie', 'Avg. order value', DF.money(Math.round(sum(daily, 'revenue') / sum(daily, 'orders'))), 2.1, 'violet', 'last 30 days');

    A.chart(document.getElementById('daily-chart'), daily.map(function (d) { return DF.date(d.date, { day: 'numeric', month: 'short' }); }), [{ name: 'Revenue', color: C.green, values: daily.map(function (d) { return d.revenue; }) }], { type: 'bar', height: 280, highlightLast: true, label: 'Daily sales' });
    A.chart(document.getElementById('monthly-chart'), monthly.map(function (m) { return m.month; }), [{ name: 'Total revenue', color: C.green, values: monthly.map(function (m) { return m.revenue; }) }, { name: 'Subscription revenue', color: C.amber, values: monthly.map(function (m) { return m.subscriptions; }) }], { type: 'area', height: 280, label: 'Monthly sales' });

    var totalRev = sum(ps, 'revenue');
    document.getElementById('product-rows').innerHTML = ps.map(function (x, i) {
      var p = DF.product(x.id) || { slug: '' }, share = x.revenue / totalRev * 100;
      return '<tr><td class="muted">' + (i + 1) + '</td><td><div class="cell-product"><img src="' + DF.productImg(p) + '" alt=""><div><div class="t">' + DF.esc(x.name) + '</div><div class="s">' + DF.category(x.category).name + '</div></div></div></td><td class="num">' + x.units.toLocaleString('en-IN') + '</td><td class="num strong">' + DF.money(x.revenue) + '</td><td style="min-width:160px"><div class="flex items-center gap-8"><div class="mini-bar" style="flex:1"><span style="width:' + (share / (ps[0].revenue / totalRev * 100) * 100) + '%"></span></div><span class="xsmall muted" style="width:42px;text-align:right">' + share.toFixed(1) + '%</span></div></td></tr>';
    }).join('');

    var byCat = DATA.categories.map(function (c, i) { return { label: c.short, value: ps.filter(function (x) { return x.category === c.id; }).reduce(function (s, x) { return s + x.units; }, 0), color: [C.green, C.sky, C.amber, '#ca8a04', C.violet, C.mint, '#fb923c', C.slate][i] }; }).filter(function (x) { return x.value; });
    A.donut(document.getElementById('cat-donut'), byCat, 'units sold');

    var subs = DF.subscriptions(), act = subs.filter(function (s) { return s.status === 'active'; });
    A.chart(document.getElementById('sub-chart'), DATA.milkTypes.map(function (m) { return m.name.replace(' Milk', ''); }), [
      { name: 'Active', color: C.green, values: DATA.milkTypes.map(function (m) { return act.filter(function (s) { return s.milkType === m.id; }).length; }) },
      { name: 'Paused', color: C.amber, values: DATA.milkTypes.map(function (m) { return subs.filter(function (s) { return s.milkType === m.id && s.status === 'paused'; }).length; }) },
      { name: 'Cancelled', color: C.slate, values: DATA.milkTypes.map(function (m) { return subs.filter(function (s) { return s.milkType === m.id && s.status === 'cancelled'; }).length; }) }
    ], { type: 'bar', height: 240, money: false, fmt: function (v) { return Math.round(v); }, label: 'Subscriptions by milk type' });
    document.getElementById('sub-report').innerHTML = DATA.frequencies.map(function (f) {
      var l = act.filter(function (s) { return s.frequency === f.id; });
      return '<tr><td class="strong">' + f.label + '</td><td class="num">' + l.length + '</td><td class="num">' + DF.money(l.reduce(function (t, s) { return t + s.monthlyEstimate; }, 0)) + '</td><td class="num">' + (f.discount ? f.discount + '%' : '—') + '</td></tr>';
    }).join('') + '<tr class="total-row"><td class="strong">Total active</td><td class="num strong">' + act.length + '</td><td class="num strong">' + DF.money(act.reduce(function (t, s) { return t + s.monthlyEstimate; }, 0)) + '</td><td></td></tr>';

    document.querySelectorAll('[data-export]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-export');
        if (k === 'daily') A.csv('daily-sales.csv', [['Date', 'Orders', 'Revenue']].concat(daily.map(function (d) { return [d.date, d.orders, d.revenue]; })));
        if (k === 'monthly') A.csv('monthly-sales.csv', [['Month', 'Revenue', 'Subscription revenue']].concat(monthly.map(function (m) { return [m.month, m.revenue, m.subscriptions]; })));
        if (k === 'products') A.csv('product-sales.csv', [['Product', 'Category', 'Units', 'Revenue']].concat(ps.map(function (x) { return [x.name, DF.category(x.category).name, x.units, x.revenue]; })));
        if (k === 'subs') A.csv('subscription-report.csv', [['ID', 'Customer', 'Milk', 'Quantity', 'Frequency', 'Status', 'Monthly']].concat(subs.map(function (s) { return [s.id, s.customerName, s.milkName, s.quantityLabel, s.frequencyLabel, s.status, s.monthlyEstimate]; })));
      });
    });
    document.getElementById('print-report').addEventListener('click', function () { window.print(); });
  };
})();
