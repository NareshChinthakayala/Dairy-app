/* ==========================================================================
   Dhenu Fresh – cart.js
   Shopping cart, checkout, order success and My Orders.
   ========================================================================== */
(function () {
  'use strict';
  var DF = window.DF, DATA = DF.data;

  var COUPONS = {
    FRESH10: { code: 'FRESH10', pct: 10, max: 100, label: '10% off up to ₹100' },
    DAIRY20: { code: 'DAIRY20', pct: 20, max: 150, min: 499, label: '20% off up to ₹150 on ₹499+' }
  };

  function summaryRows(t) {
    return '<div class="kv"><span>Subtotal (' + t.count + ' item' + (t.count === 1 ? '' : 's') + ')</span><span>' + DF.money(t.subtotal) + '</span></div>' +
      (t.discount ? '<div class="kv"><span>Coupon (' + t.coupon.code + ')</span><span class="text-success">− ' + DF.money(t.discount) + '</span></div>' : '') +
      '<div class="kv"><span>Delivery charges</span><span>' + (t.delivery ? DF.money(t.delivery) : '<span class="text-success">FREE</span>') + '</span></div>' +
      '<div class="kv total"><span>Total amount</span><span>' + DF.money(t.total) + '</span></div>' +
      (t.savings > 0 ? '<div class="savings-note"><i class="fa-solid fa-tag"></i>You save ' + DF.money(t.savings) + ' on this order</div>' : '');
  }

  /* ================================================================ CART */
  DF.pages.cart = function () {
    var listEl = document.getElementById('cart-items'), sumEl = document.getElementById('cart-summary'), layout = document.getElementById('cart-layout'), head = document.getElementById('cart-heading');

    function render() {
      var t = DF.cart.totals();
      // revalidate coupon minimum
      if (t.coupon && t.coupon.min && t.subtotal < t.coupon.min) { DF.store.remove('coupon'); DF.toast('Coupon removed', t.coupon.code + ' needs a minimum order of ' + DF.money(t.coupon.min) + '.', 'warning'); return render(); }
      head.innerHTML = 'Shopping Cart <span class="muted">(' + t.count + ' item' + (t.count === 1 ? '' : 's') + ')</span>';
      if (!t.lines.length) {
        layout.innerHTML = '<div class="card empty-state" style="grid-column:1/-1"><div class="icon"><i class="fa-solid fa-bag-shopping"></i></div><h3>Your cart is empty</h3><p>Looks like you haven\'t added anything yet. Fresh milk, paneer and ghee are just a tap away.</p><div class="flex gap-12 wrap" style="justify-content:center"><a class="btn btn-primary" href="products.html"><i class="fa-solid fa-store"></i>Start shopping</a><a class="btn btn-outline" href="milk-subscription.html">Subscribe to milk</a></div></div>';
        return;
      }
      listEl.innerHTML = t.lines.map(function (l) {
        var p = l.product, max = Math.min(p.stock, 20);
        return '<div class="cart-item" data-id="' + p.id + '"><a href="product-details.html?id=' + p.id + '" class="ci-img"><img src="' + DF.productImg(p) + '" alt="' + DF.esc(p.name) + '"></a>' +
          '<div class="ci-info"><a href="product-details.html?id=' + p.id + '" class="ci-name">' + DF.esc(p.name) + '</a><span class="ci-unit">' + DF.esc(p.unit) + ' · ' + DF.money(p.price) + ' each</span>' +
          (p.stock <= 30 ? '<span class="ci-warn"><i class="fa-solid fa-fire"></i>Only ' + p.stock + ' left</span>' : '<span class="ci-ok"><i class="fa-solid fa-circle-check"></i>In stock</span>') + '</div>' +
          '<div class="qty qty-sm"><button data-dec aria-label="Decrease" ' + (l.qty <= 1 ? 'disabled' : '') + '><i class="fa-solid fa-minus"></i></button><output>' + l.qty + '</output><button data-inc aria-label="Increase" ' + (l.qty >= max ? 'disabled' : '') + '><i class="fa-solid fa-plus"></i></button></div>' +
          '<div class="ci-total"><strong>' + DF.money(l.line) + '</strong>' + (p.mrp > p.price ? '<s>' + DF.money(p.mrp * l.qty) + '</s>' : '') + '</div>' +
          '<button class="btn btn-icon btn-sm btn-ghost ci-remove" data-remove-item aria-label="Remove ' + DF.esc(p.name) + '"><i class="fa-regular fa-trash-can"></i></button></div>';
      }).join('');

      var need = DATA.freeDeliveryAbove - t.subtotal, pct = Math.min(100, t.subtotal / DATA.freeDeliveryAbove * 100);
      sumEl.innerHTML = '<div class="card-head"><h3>Order Summary</h3></div><div class="card-body">' +
        '<div class="free-ship"><div class="fs-text">' + (need > 0 ? 'Add <strong>' + DF.money(need) + '</strong> more for <strong>FREE delivery</strong>' : '<i class="fa-solid fa-circle-check"></i> You\'ve unlocked <strong>FREE delivery!</strong>') + '</div><div class="progress"><span style="width:' + pct + '%"></span></div></div>' +
        '<form class="coupon" id="coupon-form" novalidate>' + (t.coupon ? '<div class="coupon-applied"><i class="fa-solid fa-ticket"></i><span><strong>' + t.coupon.code + '</strong> applied<br><small>' + t.coupon.label + '</small></span><button type="button" class="link-btn danger" data-remove-coupon>Remove</button></div>' :
          '<div class="form-group mb-0"><label for="coupon-code">Have a coupon?</label><div class="flex gap-8"><input id="coupon-code" class="form-control" placeholder="Try FRESH10 or DAIRY20" autocomplete="off"><button class="btn btn-outline" type="submit">Apply</button></div></div>') + '</form>' +
        summaryRows(t) +
        '<a href="checkout.html" class="btn btn-primary btn-lg btn-block mt-16" id="to-checkout">Proceed to Checkout<i class="fa-solid fa-arrow-right"></i></a>' +
        '<p class="secure-note"><i class="fa-solid fa-lock"></i>Safe &amp; secure payments · Easy returns</p></div>';
    }

    document.addEventListener('click', function (e) {
      var row = e.target.closest('.cart-item');
      if (row) {
        var id = row.getAttribute('data-id');
        if (e.target.closest('[data-inc]')) { DF.cart.setQty(id, DF.cart.qtyOf(id) + 1); render(); return; }
        if (e.target.closest('[data-dec]')) { DF.cart.setQty(id, DF.cart.qtyOf(id) - 1); render(); return; }
        if (e.target.closest('[data-remove-item]')) {
          var p = DF.product(id); row.classList.add('removing');
          setTimeout(function () { DF.cart.remove(id); render(); DF.toast('Removed from cart', p.name, 'info'); }, 250); return;
        }
      }
      if (e.target.closest('[data-clear-cart]')) {
        DF.confirm({ title: 'Clear cart?', message: 'All items will be removed from your cart.', okText: 'Clear cart' }).then(function (ok) { if (ok) { DF.cart.clear(); DF.store.remove('coupon'); render(); DF.toast('Cart cleared', '', 'info'); } });
      }
      if (e.target.closest('[data-remove-coupon]')) { DF.store.remove('coupon'); render(); DF.toast('Coupon removed', '', 'info'); }
    });
    document.addEventListener('submit', function (e) {
      if (e.target.id !== 'coupon-form') return;
      e.preventDefault();
      var inp = document.getElementById('coupon-code'), code = inp.value.trim().toUpperCase(), c = COUPONS[code], t = DF.cart.totals();
      if (!code) { DF.setError(inp, 'Enter a coupon code.'); return; }
      if (!c) { DF.setError(inp, 'Invalid coupon code. Try FRESH10.'); return; }
      if (c.min && t.subtotal < c.min) { DF.setError(inp, 'Add ' + DF.money(c.min - t.subtotal) + ' more to use ' + code + '.'); return; }
      DF.store.set('coupon', c); render(); DF.toast('Coupon applied', c.label, 'success');
    });

    render();
    var sug = document.getElementById('cart-suggest');
    if (sug) sug.innerHTML = DF.products().filter(function (p) { return p.bestseller && p.stock > 0; }).slice(0, 4).map(DF.productCard).join('');
  };

  /* ============================================================ CHECKOUT */
  DF.pages.checkout = function () {
    var user = DF.auth.require(); if (!user) return;
    var t = DF.cart.totals();
    if (!t.lines.length) { DF.flash('Your cart is empty', 'Add some products before checking out.', 'warning'); location.replace('cart.html'); return; }

    // addresses
    var addrEl = document.getElementById('address-list');
    function renderAddresses(selectedId) {
      var u = DF.auth.user(), list = u.addresses || [];
      if (!selectedId) { var d = list.filter(function (a) { return a.isDefault; })[0] || list[0]; selectedId = d && d.id; }
      addrEl.innerHTML = list.map(function (a) {
        return '<label class="option-card addr-card"><input type="radio" name="address" value="' + a.id + '" ' + (a.id === selectedId ? 'checked' : '') + '><span class="oc-body"><span class="oc-title"><i class="fa-solid ' + (a.label === 'Office' ? 'fa-building' : 'fa-house') + '"></i>' + DF.esc(a.label) + (a.isDefault ? '<span class="badge">Default</span>' : '') + '</span><span class="small">' + DF.esc(a.name) + ' · ' + DF.esc(a.phone) + '</span><span class="oc-sub">' + DF.esc(a.line1) + ', ' + DF.esc(a.line2) + ', ' + DF.esc(a.city) + ' – ' + DF.esc(a.pincode) + '</span></span><span class="oc-check"><i class="fa-solid fa-check"></i></span></label>';
      }).join('') + '<button type="button" class="addr-add" data-add-address><i class="fa-solid fa-plus"></i>Add new address</button>';
    }
    renderAddresses();
    addrEl.addEventListener('click', function (e) {
      if (!e.target.closest('[data-add-address]')) return;
      DF.addressModal(null, function (a) { renderAddresses(a.id); DF.toast('Address saved', a.label + ' address added.', 'success'); });
    });

    // delivery dates (next 7 days from tomorrow)
    var dateEl = document.getElementById('date-list'), days = [];
    for (var i = 1; i <= 7; i++) { var d = new Date(); d.setDate(d.getDate() + i); days.push(d); }
    dateEl.innerHTML = days.map(function (d, i) {
      return '<label class="option-card date-card"><input type="radio" name="deliveryDate" value="' + DF.isoDate(d) + '" ' + (i === 0 ? 'checked' : '') + '><span class="oc-body"><span class="dc-day">' + (i === 0 ? 'Tomorrow' : d.toLocaleDateString('en-IN', { weekday: 'short' })) + '</span><span class="dc-date">' + d.getDate() + '</span><span class="dc-mon">' + d.toLocaleDateString('en-IN', { month: 'short' }) + '</span></span></label>';
    }).join('');
    document.getElementById('slot-list').innerHTML = DATA.slots.map(function (s, i) {
      var full = i === 1;
      return '<label class="option-card ' + (full ? 'is-full' : '') + '"><input type="radio" name="slot" value="' + s + '" ' + (i === 0 ? 'checked' : '') + (full ? ' disabled' : '') + '><span class="oc-body"><span class="oc-title"><i class="fa-regular ' + (i < 2 ? 'fa-sun' : 'fa-moon') + '"></i>' + s + '</span><span class="oc-sub">' + (full ? 'Slot full' : i < 2 ? 'Morning delivery' : 'Evening delivery') + '</span></span><span class="oc-check"><i class="fa-solid fa-check"></i></span></label>';
    }).join('');

    // payment toggles
    var payForm = document.getElementById('checkout-form');
    function syncPay() {
      var m = payForm.elements.payment.value;
      document.querySelectorAll('[data-pay-panel]').forEach(function (p) { p.classList.toggle('hidden', p.getAttribute('data-pay-panel') !== m); });
    }
    payForm.querySelectorAll('[name="payment"]').forEach(function (r) { r.addEventListener('change', syncPay); });
    syncPay();
    // card number formatting
    var cn = payForm.elements.cardNumber;
    cn.addEventListener('input', function () { cn.value = cn.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim(); });
    var ce = payForm.elements.cardExpiry;
    ce.addEventListener('input', function () { var v = ce.value.replace(/\D/g, '').slice(0, 4); ce.value = v.length > 2 ? v.slice(0, 2) + '/' + v.slice(2) : v; });

    // summary
    document.getElementById('checkout-summary').innerHTML = '<div class="card-head"><h3>Order Summary</h3><a href="cart.html" class="small fw-700">Edit cart</a></div><div class="card-body"><ul class="mini-items">' +
      t.lines.map(function (l) { return '<li><span class="mi-img"><img src="' + DF.productImg(l.product) + '" alt=""><b>' + l.qty + '</b></span><span class="mi-name">' + DF.esc(l.product.name) + '<small>' + DF.esc(l.product.unit) + '</small></span><span class="mi-price">' + DF.money(l.line) + '</span></li>'; }).join('') +
      '</ul>' + summaryRows(t) + '<button type="submit" form="checkout-form" class="btn btn-primary btn-lg btn-block mt-16" id="place-order"><i class="fa-solid fa-lock"></i>Place Order · ' + DF.money(t.total) + '</button><p class="secure-note"><i class="fa-solid fa-shield-halved"></i>This is a demo – no real payment is taken.</p></div>';

    payForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = payForm, m = f.elements.payment.value;
      if (!f.elements.address || !f.querySelector('[name="address"]:checked')) { DF.toast('Select an address', 'Please add or choose a delivery address.', 'error'); return; }
      var rules = {};
      if (m === 'UPI') rules.upiId = [[DF.rules.required, 'Enter your UPI ID.'], [function (v) { return /^[\w.\-]{2,}@[a-z]{2,}$/i.test(v); }, 'Enter a valid UPI ID, e.g. name@okaxis']];
      if (m === 'Card') {
        rules.cardNumber = [[function (v) { return v.replace(/\s/g, '').length === 16; }, 'Enter a valid 16-digit card number.']];
        rules.cardName = [[DF.rules.required, 'Enter the name on card.']];
        rules.cardExpiry = [[function (v) { var m2 = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(v); if (!m2) return false; var exp = new Date(2000 + +m2[2], +m2[1], 0); return exp >= new Date(); }, 'Enter a valid future expiry (MM/YY).']];
        rules.cardCvv = [[function (v) { return /^\d{3}$/.test(v); }, '3-digit CVV.']];
      }
      if (m === 'Net Banking') rules.bank = [[DF.rules.required, 'Please choose your bank.']];
      if (!DF.validate(f, rules)) { DF.toast('Check payment details', 'Some fields need your attention.', 'error'); return; }

      var btn = document.getElementById('place-order'); btn.classList.add('is-loading'); btn.innerHTML = 'Placing order';
      var u = DF.auth.user(), tt = DF.cart.totals();
      var addr = u.addresses.filter(function (a) { return a.id === f.querySelector('[name="address"]:checked').value; })[0];
      var orders = DF.orders();
      var maxId = orders.reduce(function (mx, o) { return Math.max(mx, parseInt(o.id.slice(2), 10)); }, 10480);
      var order = {
        id: 'DF' + (maxId + 1), customerId: u.id, customerName: u.name, date: new Date().toISOString(),
        items: tt.lines.map(function (l) { return { id: l.product.id, name: l.product.name, unit: l.product.unit, image: l.product.image || (l.product.slug + '-1.svg'), price: l.product.price, qty: l.qty }; }),
        subtotal: tt.subtotal, delivery: tt.delivery, discount: tt.discount, coupon: tt.coupon ? tt.coupon.code : '', total: tt.total, status: 'Placed',
        payment: m, slot: f.querySelector('[name="slot"]:checked').value, deliveryDate: f.querySelector('[name="deliveryDate"]:checked').value,
        address: addr, notes: f.elements.notes.value.trim()
      };
      // reduce stock
      var prods = DF.products();
      order.items.forEach(function (it) { prods.forEach(function (p) { if (p.id === it.id) p.stock = Math.max(0, p.stock - it.qty); }); });
      setTimeout(function () {
        DF.saveProducts(prods);
        orders.unshift(order); DF.saveOrders(orders);
        DF.store.set('lastOrder', order.id);
        DF.cart.clear(); DF.store.remove('coupon');
        location.href = 'order-success.html?id=' + order.id;
      }, 900);
    });
  };

  /* ====================================================== ADDRESS MODAL */
  // Shared by checkout & profile. a = existing address or null
  DF.addressModal = function (a, onSave) {
    var u = DF.auth.user(); a = a || {};
    var m = DF.modal({
      title: a.id ? 'Edit address' : 'Add new address',
      body: '<form id="addr-form" novalidate><div class="form-group"><span class="label">Save as</span><div class="flex gap-8 wrap" id="addr-label">' + ['Home', 'Office', 'Other'].map(function (l) { return '<label class="option-card"><input type="radio" name="label" value="' + l + '" ' + ((a.label || 'Home') === l ? 'checked' : '') + '><span class="oc-body" style="padding:8px 16px"><span class="oc-title">' + l + '</span></span></label>'; }).join('') + '</div></div>' +
        '<div class="form-row"><div class="form-group"><label for="a-name">Full name</label><input id="a-name" name="name" class="form-control" value="' + DF.esc(a.name || u.name) + '"></div><div class="form-group"><label for="a-phone">Mobile number</label><input id="a-phone" name="phone" class="form-control" inputmode="numeric" maxlength="10" value="' + DF.esc(a.phone || u.mobile) + '"></div></div>' +
        '<div class="form-group"><label for="a-line1">Flat / House no., Building</label><input id="a-line1" name="line1" class="form-control" value="' + DF.esc(a.line1 || '') + '" placeholder="e.g. Flat 302, Shanti Heights"></div>' +
        '<div class="form-group"><label for="a-line2">Area / Locality</label><input id="a-line2" name="line2" class="form-control" value="' + DF.esc(a.line2 || '') + '" placeholder="e.g. Kothrud"></div>' +
        '<div class="form-row-3"><div class="form-group"><label for="a-city">City</label><input id="a-city" name="city" class="form-control" value="' + DF.esc(a.city || 'Pune') + '"></div><div class="form-group"><label for="a-state">State</label><input id="a-state" name="state" class="form-control" value="' + DF.esc(a.state || 'Maharashtra') + '"></div><div class="form-group"><label for="a-pin">Pincode</label><input id="a-pin" name="pincode" class="form-control" inputmode="numeric" maxlength="6" value="' + DF.esc(a.pincode || '') + '"></div></div>' +
        '<label class="check"><input type="checkbox" name="isDefault" ' + (a.isDefault || !(u.addresses || []).length ? 'checked' : '') + '>Make this my default address</label></form>',
      footer: '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="addr-form">Save address</button>'
    });
    var f = m.el.querySelector('#addr-form');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = DF.validate(f, {
        name: [[DF.rules.required, 'Enter full name.']], phone: [[DF.rules.mobile, 'Enter a valid 10-digit mobile number.']],
        line1: [[DF.rules.required, 'Enter house / flat details.']], line2: [[DF.rules.required, 'Enter area or locality.']],
        city: [[DF.rules.required, 'Enter city.']], state: [[DF.rules.required, 'Enter state.']], pincode: [[DF.rules.pincode, 'Enter a valid 6-digit pincode.']]
      });
      if (!ok) return;
      var cur = DF.auth.user(), list = (cur.addresses || []).slice();
      var rec = { id: a.id || 'A' + Date.now().toString().slice(-6), label: f.elements.label.value, name: f.elements.name.value.trim(), phone: f.elements.phone.value.trim(), line1: f.elements.line1.value.trim(), line2: f.elements.line2.value.trim(), city: f.elements.city.value.trim(), state: f.elements.state.value.trim(), pincode: f.elements.pincode.value.trim(), isDefault: f.elements.isDefault.checked };
      if (rec.isDefault) list.forEach(function (x) { x.isDefault = false; });
      var idx = list.map(function (x) { return x.id; }).indexOf(rec.id);
      if (idx > -1) list[idx] = rec; else list.push(rec);
      if (!list.some(function (x) { return x.isDefault; })) list[0].isDefault = true;
      DF.auth.update(cur.id, { addresses: list });
      m.close(); if (onSave) onSave(rec);
    });
  };

  /* ======================================================= ORDER SUCCESS */
  DF.pages.orderSuccess = function () {
    var id = DF.param('id') || DF.store.get('lastOrder', ''), o = DF.order(id), root = document.getElementById('success-root');
    if (!o) {
      root.innerHTML = '<div class="card empty-state"><div class="icon"><i class="fa-solid fa-receipt"></i></div><h3>No recent order found</h3><p>We couldn\'t find that order. You can check all your orders in My Orders.</p><div class="flex gap-12 wrap" style="justify-content:center"><a class="btn btn-primary" href="products.html">Continue Shopping</a><a class="btn btn-outline" href="my-orders.html">My Orders</a></div></div>';
      return;
    }
    var a = o.address || {};
    root.innerHTML = '<div class="success-hero card"><div class="success-check"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-15"/></svg></div>' +
      '<h1>Order placed successfully!</h1><p class="muted">Thank you, ' + DF.esc(o.customerName.split(' ')[0]) + '. We\'ve received your order and sent a confirmation SMS to your registered mobile.</p>' +
      '<div class="order-id-box"><span>Order ID</span><strong id="order-id">' + o.id + '</strong><button class="btn btn-xs btn-light" data-copy="' + o.id + '"><i class="fa-regular fa-copy"></i>Copy</button></div>' +
      '<div class="success-meta"><div><i class="fa-regular fa-calendar"></i><span>Delivery date</span><strong>' + DF.date(o.deliveryDate, { weekday: 'short', day: 'numeric', month: 'short' }) + '</strong></div><div><i class="fa-regular fa-clock"></i><span>Time slot</span><strong>' + o.slot + '</strong></div><div><i class="fa-solid fa-wallet"></i><span>Payment</span><strong>' + o.payment + '</strong></div><div><i class="fa-solid fa-indian-rupee-sign"></i><span>Amount</span><strong>' + DF.money(o.total) + '</strong></div></div>' +
      '<div class="flex gap-12 wrap" style="justify-content:center"><a class="btn btn-primary btn-lg" href="products.html"><i class="fa-solid fa-store"></i>Continue Shopping</a><a class="btn btn-outline btn-lg" href="my-orders.html"><i class="fa-solid fa-box"></i>View My Orders</a></div></div>' +
      '<div class="success-grid"><section class="card"><div class="card-head"><h3>Order Summary</h3><span class="status status-placed">' + o.status + '</span></div><div class="card-body"><ul class="mini-items">' +
      o.items.map(function (it) { return '<li><span class="mi-img"><img src="' + DF.img(it.image) + '" alt=""><b>' + it.qty + '</b></span><span class="mi-name">' + DF.esc(it.name) + '<small>' + DF.esc(it.unit) + ' · ' + DF.money(it.price) + ' each</small></span><span class="mi-price">' + DF.money(it.price * it.qty) + '</span></li>'; }).join('') + '</ul>' +
      '<div class="kv"><span>Subtotal</span><span>' + DF.money(o.subtotal) + '</span></div>' + (o.discount ? '<div class="kv"><span>Coupon ' + (o.coupon || '') + '</span><span class="text-success">− ' + DF.money(o.discount) + '</span></div>' : '') + '<div class="kv"><span>Delivery</span><span>' + (o.delivery ? DF.money(o.delivery) : 'FREE') + '</span></div><div class="kv total"><span>Total paid</span><span>' + DF.money(o.total) + '</span></div></div></section>' +
      '<section class="card"><div class="card-head"><h3>Delivering to</h3></div><div class="card-body"><p class="ink fw-700 mb-0">' + DF.esc(a.name) + ' <span class="badge">' + DF.esc(a.label || 'Home') + '</span></p><p class="small muted">' + DF.esc(a.line1) + ', ' + DF.esc(a.line2) + '<br>' + DF.esc(a.city) + ', ' + DF.esc(a.state) + ' – ' + DF.esc(a.pincode) + '<br>Phone: ' + DF.esc(a.phone) + '</p>' +
      '<ol class="track mini">' + ['Order placed', 'Packed at farm', 'Out for delivery', 'Delivered'].map(function (s, i) { return '<li class="' + (i === 0 ? 'done' : '') + '"><span></span>' + s + '</li>'; }).join('') + '</ol></div></section></div>';
    root.querySelector('[data-copy]').addEventListener('click', function () {
      var txt = this.getAttribute('data-copy');
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { DF.toast('Copied', 'Order ID ' + txt + ' copied.', 'success'); }, function () { DF.toast('Order ID', txt, 'info'); });
    });
  };

  /* ========================================================== MY ORDERS */
  DF.orderTimeline = function (o) {
    var steps = ['Placed', 'Processing', 'Out for Delivery', 'Delivered'];
    if (o.status === 'Cancelled') return '<ol class="track"><li class="done"><span></span>Placed</li><li class="cancel"><span></span>Cancelled</li></ol>';
    var idx = steps.indexOf(o.status);
    return '<ol class="track">' + steps.map(function (s, i) { return '<li class="' + (i <= idx ? 'done' : '') + (i === idx ? ' current' : '') + '"><span></span>' + s + '</li>'; }).join('') + '</ol>';
  };
  DF.orderDetailsHTML = function (o) {
    var a = o.address || {};
    return '<div class="od-head"><div><span class="muted small">Placed on ' + DF.date(o.date) + ', ' + DF.time(o.date) + '</span></div>' + DF.statusPill(o.status) + '</div>' + DF.orderTimeline(o) +
      '<ul class="mini-items">' + o.items.map(function (it) { return '<li><span class="mi-img"><img src="' + DF.img(it.image) + '" alt=""><b>' + it.qty + '</b></span><span class="mi-name">' + DF.esc(it.name) + '<small>' + DF.esc(it.unit) + ' · ' + DF.money(it.price) + ' each</small></span><span class="mi-price">' + DF.money(it.price * it.qty) + '</span></li>'; }).join('') + '</ul>' +
      '<div class="od-grid"><div><h4>Delivery</h4><p class="small mb-0"><strong class="ink">' + DF.esc(a.name) + '</strong><br>' + DF.esc(a.line1) + ', ' + DF.esc(a.line2) + ', ' + DF.esc(a.city) + ' – ' + DF.esc(a.pincode) + '<br>' + DF.date(o.deliveryDate) + ' · ' + o.slot + '</p></div>' +
      '<div><h4>Payment</h4><div class="kv"><span>Method</span><span>' + o.payment + '</span></div><div class="kv"><span>Subtotal</span><span>' + DF.money(o.subtotal) + '</span></div>' + (o.discount ? '<div class="kv"><span>Discount</span><span class="text-success">− ' + DF.money(o.discount) + '</span></div>' : '') + '<div class="kv"><span>Delivery</span><span>' + (o.delivery ? DF.money(o.delivery) : 'FREE') + '</span></div><div class="kv total"><span>Total</span><span>' + DF.money(o.total) + '</span></div></div></div>';
  };

  DF.pages.myOrders = function () {
    var user = DF.auth.require(); if (!user) return;
    document.getElementById('account-nav').innerHTML = DF.accountNav('orders');
    var listEl = document.getElementById('orders-list'), filter = 'all', q = '';
    var groups = { all: function () { return true; }, active: function (o) { return ['Placed', 'Processing', 'Out for Delivery'].indexOf(o.status) > -1; }, delivered: function (o) { return o.status === 'Delivered'; }, cancelled: function (o) { return o.status === 'Cancelled'; } };

    function mine() { return DF.orders().filter(function (o) { return o.customerId === user.id; }); }
    function render() {
      var all = mine();
      Object.keys(groups).forEach(function (k) { var c = document.querySelector('[data-tab="' + k + '"] .count'); if (c) c.textContent = all.filter(groups[k]).length; });
      var list = all.filter(groups[filter]).filter(function (o) { return !q || (o.id + ' ' + o.items.map(function (i) { return i.name; }).join(' ')).toLowerCase().indexOf(q) > -1; });
      document.getElementById('orders-stat').innerHTML = '<strong>' + all.length + '</strong> orders · <strong>' + DF.money(all.filter(function (o) { return o.status !== 'Cancelled'; }).reduce(function (s, o) { return s + o.total; }, 0)) + '</strong> spent';
      listEl.innerHTML = list.length ? list.map(function (o) {
        var n = o.items.reduce(function (s, i) { return s + i.qty; }, 0);
        return '<article class="order-card"><div class="oc-top"><div class="oc-col"><span>Order ID</span><strong>' + o.id + '</strong></div><div class="oc-col"><span>Order date</span><strong>' + DF.date(o.date) + '</strong></div><div class="oc-col"><span>Amount</span><strong>' + DF.money(o.total) + '</strong></div><div class="oc-col"><span>Status</span>' + DF.statusPill(o.status) + '</div></div>' +
          '<div class="oc-mid"><div class="oc-thumbs">' + o.items.slice(0, 4).map(function (i) { return '<img src="' + DF.img(i.image) + '" alt="' + DF.esc(i.name) + '" title="' + DF.esc(i.name) + '">'; }).join('') + (o.items.length > 4 ? '<span>+' + (o.items.length - 4) + '</span>' : '') + '</div>' +
          '<div class="oc-desc"><strong>' + DF.esc(o.items[0].name) + (o.items.length > 1 ? ' + ' + (o.items.length - 1) + ' more' : '') + '</strong><span>' + n + ' item' + (n > 1 ? 's' : '') + ' · ' + (o.status === 'Delivered' ? 'Delivered on ' + DF.date(o.deliveryDate) : o.status === 'Cancelled' ? 'Order cancelled' : 'Arriving ' + DF.date(o.deliveryDate, { weekday: 'short', day: 'numeric', month: 'short' }) + ', ' + o.slot) + '</span></div>' +
          '<div class="oc-actions">' + (['Placed', 'Processing'].indexOf(o.status) > -1 ? '<button class="btn btn-sm btn-danger-outline" data-cancel="' + o.id + '">Cancel</button>' : '') + '<button class="btn btn-sm btn-light" data-reorder="' + o.id + '"><i class="fa-solid fa-rotate-right"></i>Reorder</button><button class="btn btn-sm btn-primary" data-view="' + o.id + '">View Details</button></div></div></article>';
      }).join('') : '<div class="card empty-state"><div class="icon"><i class="fa-solid fa-box-open"></i></div><h3>No orders here</h3><p>' + (q ? 'No orders match your search.' : 'You don\'t have any orders in this category yet.') + '</p><a class="btn btn-primary" href="products.html">Start shopping</a></div>';
    }

    document.querySelector('[data-tabs="orders"]').addEventListener('tabchange', function (e) { filter = e.detail; render(); });
    document.getElementById('orders-search').addEventListener('input', DF.debounce(function (e) { q = e.target.value.trim().toLowerCase(); render(); }, 200));
    listEl.addEventListener('click', function (e) {
      var v = e.target.closest('[data-view]'), r = e.target.closest('[data-reorder]'), c = e.target.closest('[data-cancel]');
      if (v) {
        var o = DF.order(v.getAttribute('data-view'));
        DF.modal({ title: 'Order ' + o.id, size: 'lg', body: DF.orderDetailsHTML(o), footer: '<button class="btn btn-light" data-close>Close</button><button class="btn btn-primary" data-close data-reorder="' + o.id + '"><i class="fa-solid fa-rotate-right"></i>Reorder</button>' });
      }
      if (c) {
        DF.confirm({ title: 'Cancel order ' + c.getAttribute('data-cancel') + '?', message: 'Your order will be cancelled and any prepaid amount refunded to the original payment method within 3–5 days.', okText: 'Yes, cancel order', cancelText: 'Keep order' }).then(function (ok) {
          if (!ok) return;
          var list = DF.orders(); list.forEach(function (o) { if (o.id === c.getAttribute('data-cancel')) o.status = 'Cancelled'; }); DF.saveOrders(list);
          render(); DF.toast('Order cancelled', c.getAttribute('data-cancel') + ' has been cancelled.', 'info');
        });
      }
    });
    // reorder works from list and modal
    document.addEventListener('click', function (e) {
      var r = e.target.closest('[data-reorder]'); if (!r) return;
      var o = DF.order(r.getAttribute('data-reorder')), added = 0;
      o.items.forEach(function (it) { var p = DF.product(it.id); if (p && p.stock > 0) { var have = DF.cart.qtyOf(it.id); if (have) DF.cart.setQty(it.id, have + it.qty); else if (DF.cart.add(it.id, Math.min(it.qty, p.stock))) {} added++; } });
      if (added) { DF.flash('Items added to cart', added + ' product' + (added > 1 ? 's' : '') + ' from ' + o.id + ' added.', 'success'); location.href = 'cart.html'; }
      else DF.toast('Unavailable', 'Items from this order are currently out of stock.', 'error');
    });
    render();
  };
})();
