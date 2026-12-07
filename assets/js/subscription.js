/* ==========================================================================
   Dhenu Fresh – subscription.js
   Milk subscription builder and My Subscriptions (pause / resume / cancel /
   change quantity), stored in localStorage.
   ========================================================================== */
(function () {
  'use strict';
  var DF = window.DF, DATA = DF.data;

  function find(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
  DF.subPrice = function (typeId, qtyId, freqId) {
    var mt = find(DATA.milkTypes, typeId), q = find(DATA.quantities, qtyId), f = find(DATA.frequencies, freqId);
    var base = mt.pricePerL * q.litres, per = Math.round(base * (1 - f.discount / 100));
    return { mt: mt, q: q, f: f, base: base, per: per, perMonth: f.perMonth, monthly: per * f.perMonth, saved: Math.round((base - per) * f.perMonth) };
  };
  DF.nextDelivery = function (s) {
    if (s.status !== 'active') return null;
    var start = new Date(s.startDate + 'T00:00:00'), d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 1);
    if (start > d) return start;
    var step = s.frequency === 'daily' ? 1 : s.frequency === 'alternate' ? 2 : 7;
    var diff = Math.round((d - start) / 864e5), rem = diff % step;
    if (rem) d.setDate(d.getDate() + (step - rem));
    return d;
  };

  /* ================================================ SUBSCRIPTION BUILDER */
  DF.pages.subscription = function () {
    var f = document.getElementById('sub-form');
    var pre = DF.param('type');
    document.getElementById('milk-types').innerHTML = DATA.milkTypes.map(function (m, i) {
      return '<label class="option-card milk-opt"><input type="radio" name="milkType" value="' + m.id + '" ' + ((pre ? pre === m.id : i === 0) ? 'checked' : '') + '><span class="oc-body"><img src="' + DF.img(m.image) + '" alt=""><span class="oc-title">' + m.name + '</span><span class="oc-sub">' + m.note + '</span><span class="mo-price">' + DF.money(m.pricePerL) + '<small>/litre</small></span></span><span class="oc-check"><i class="fa-solid fa-check"></i></span></label>';
    }).join('');
    document.getElementById('qty-opts').innerHTML = DATA.quantities.map(function (q, i) {
      return '<label class="option-card"><input type="radio" name="quantity" value="' + q.id + '" ' + (i === 1 ? 'checked' : '') + '><span class="oc-body"><span class="oc-title"><i class="fa-solid fa-bottle-droplet"></i>' + q.label + '</span><span class="oc-sub">per delivery</span></span><span class="oc-check"><i class="fa-solid fa-check"></i></span></label>';
    }).join('');
    document.getElementById('freq-opts').innerHTML = DATA.frequencies.map(function (fr, i) {
      return '<label class="option-card"><input type="radio" name="frequency" value="' + fr.id + '" ' + (i === 0 ? 'checked' : '') + '><span class="oc-body"><span class="oc-title">' + fr.label + (fr.discount ? '<span class="badge">' + fr.discount + '% off</span>' : '') + '</span><span class="oc-sub">' + fr.hint + ' · ~' + fr.perMonth + ' deliveries/month</span></span><span class="oc-check"><i class="fa-solid fa-check"></i></span></label>';
    }).join('');
    document.getElementById('time-opts').innerHTML = DATA.deliveryTimes.map(function (t, i) {
      return '<label class="option-card"><input type="radio" name="deliveryTime" value="' + t + '" ' + (i === 1 ? 'checked' : '') + '><span class="oc-body"><span class="oc-title"><i class="fa-regular ' + (i < 3 ? 'fa-sun' : 'fa-moon') + '"></i>' + t + '</span><span class="oc-sub">' + (i < 3 ? 'Morning' : 'Evening') + '</span></span><span class="oc-check"><i class="fa-solid fa-check"></i></span></label>';
    }).join('');
    var start = f.elements.startDate, tm = new Date(); tm.setDate(tm.getDate() + 1);
    var maxD = new Date(); maxD.setDate(maxD.getDate() + 60);
    start.min = DF.isoDate(tm); start.max = DF.isoDate(maxD); start.value = DF.isoDate(tm);

    // address
    var u = DF.auth.user(), addrBox = document.getElementById('sub-address');
    if (u && u.addresses && u.addresses.length) {
      addrBox.innerHTML = '<select class="form-control" name="address" id="sub-addr">' + u.addresses.map(function (a) { return '<option value="' + a.id + '" ' + (a.isDefault ? 'selected' : '') + '>' + DF.esc(a.label + ' – ' + a.line1 + ', ' + a.line2) + '</option>'; }).join('') + '</select><p class="xsmall muted mt-8">Manage addresses in <a href="profile.html">My Profile</a>.</p>';
    } else if (u) {
      addrBox.innerHTML = '<div class="alert alert-warning"><i class="fa-solid fa-location-dot"></i><span>You have no saved address. <a href="profile.html">Add one in My Profile</a> before subscribing.</span></div>';
    } else {
      addrBox.innerHTML = '<div class="alert alert-info"><i class="fa-solid fa-circle-info"></i><span>You\'ll be asked to <a href="login.html?redirect=milk-subscription.html">log in</a> when you subscribe. Your selections stay as they are.</span></div>';
    }

    // restore draft (e.g. after login redirect)
    var draft = DF.store.get('subDraft', null, true);
    if (draft) { ['milkType', 'quantity', 'frequency', 'deliveryTime'].forEach(function (k) { var r = f.querySelector('[name="' + k + '"][value="' + draft[k] + '"]'); if (r) r.checked = true; }); if (draft.startDate >= start.min) start.value = draft.startDate; }

    function calc() {
      var v = { milkType: f.elements.milkType.value, quantity: f.elements.quantity.value, frequency: f.elements.frequency.value, deliveryTime: f.elements.deliveryTime.value, startDate: start.value };
      var c = DF.subPrice(v.milkType, v.quantity, v.frequency);
      document.getElementById('sum-img').src = DF.img(c.mt.image);
      document.getElementById('sum-name').textContent = c.mt.name;
      document.getElementById('sum-plan').textContent = c.q.label + ' · ' + c.f.label;
      document.getElementById('sum-rows').innerHTML =
        '<div class="kv"><span>Start date</span><span>' + (v.startDate ? DF.date(v.startDate, { weekday: 'short', day: 'numeric', month: 'short' }) : '—') + '</span></div>' +
        '<div class="kv"><span>Delivery time</span><span>' + v.deliveryTime + '</span></div>' +
        '<div class="kv"><span>Price per delivery</span><span>' + (c.per < c.base ? '<s class="muted xsmall">' + DF.money(c.base) + '</s> ' : '') + DF.money(c.per) + '</span></div>' +
        '<div class="kv"><span>Deliveries / month</span><span>~' + c.perMonth + '</span></div>' +
        (c.saved ? '<div class="kv"><span>Subscription discount</span><span class="text-success">' + c.f.discount + '% · save ' + DF.money(c.saved) + '/mo</span></div>' : '') +
        '<div class="kv total"><span>Est. monthly bill</span><span>' + DF.money(c.monthly) + '</span></div>';
      document.getElementById('sum-per').textContent = DF.money(c.per);
      return { v: v, c: c };
    }
    f.addEventListener('change', calc);
    calc();

    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var r = calc();
      if (!DF.validate(f, { startDate: [[DF.rules.required, 'Choose a start date.'], [function (v) { return v >= start.min && v <= start.max; }, 'Start date must be between tomorrow and the next 60 days.']] })) return;
      var user = DF.auth.user();
      if (!user) { DF.store.set('subDraft', r.v, true); DF.flash('Please log in', 'Log in to confirm your milk subscription.', 'info'); location.href = 'login.html?redirect=milk-subscription.html'; return; }
      if (!user.addresses || !user.addresses.length) { DF.toast('Add a delivery address', 'Please add an address in My Profile first.', 'error'); return; }
      var addrId = f.elements.address ? f.elements.address.value : user.addresses[0].id;
      var addr = find(user.addresses, addrId);
      var list = DF.subscriptions();
      var dup = list.filter(function (s) { return s.customerId === user.id && s.milkType === r.v.milkType && s.status !== 'cancelled'; })[0];
      var go = function () {
        var max = list.reduce(function (m, s) { return Math.max(m, parseInt(s.id.slice(3), 10)); }, 2000);
        var sub = {
          id: 'SUB' + (max + 1), customerId: user.id, customerName: user.name, milkType: r.v.milkType, milkName: r.c.mt.name,
          quantity: r.v.quantity, quantityLabel: r.c.q.label, frequency: r.v.frequency, frequencyLabel: r.c.f.label,
          startDate: r.v.startDate, deliveryTime: r.v.deliveryTime, status: 'active', pricePerDelivery: r.c.per, monthlyEstimate: r.c.monthly,
          address: addr, createdAt: new Date().toISOString(), history: [{ date: new Date().toISOString(), action: 'Created', note: 'Subscription started from ' + DF.date(r.v.startDate) }]
        };
        list.unshift(sub); DF.saveSubscriptions(list); DF.store.remove('subDraft', true);
        DF.flash('Subscription confirmed!', r.c.mt.name + ' · ' + r.c.q.label + ' ' + r.c.f.label.toLowerCase() + ' from ' + DF.date(r.v.startDate) + '.', 'success');
        location.href = 'my-subscriptions.html';
      };
      if (dup) DF.confirm({ title: 'You already subscribe to ' + r.c.mt.name, message: 'You have an existing ' + dup.status + ' subscription (' + dup.id + ') for this milk. Create another one anyway?', okText: 'Create new', danger: false, icon: 'fa-circle-info' }).then(function (ok) { if (ok) go(); });
      else go();
    });

    // FAQ accordion: only one open at a time
    document.querySelectorAll('.faq details').forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) document.querySelectorAll('.faq details').forEach(function (o) { if (o !== d) o.open = false; }); }); });
  };

  /* ==================================================== MY SUBSCRIPTIONS */
  DF.pages.mySubscriptions = function () {
    var user = DF.auth.require(); if (!user) return;
    document.getElementById('account-nav').innerHTML = DF.accountNav('subscriptions');
    var tab = 'active';

    function mine() { return DF.subscriptions().filter(function (s) { return s.customerId === user.id; }); }
    function update(id, fn, action, note) {
      var list = DF.subscriptions();
      list.forEach(function (s) { if (s.id === id) { fn(s); s.history.push({ date: new Date().toISOString(), action: action, note: note }); } });
      DF.saveSubscriptions(list); render();
    }

    function card(s) {
      var mt = find(DATA.milkTypes, s.milkType) || DATA.milkTypes[0], nd = DF.nextDelivery(s), a = s.address || {};
      var actions = s.status === 'active'
        ? '<button class="btn btn-sm btn-light" data-act="qty" data-id="' + s.id + '"><i class="fa-solid fa-sliders"></i>Change quantity</button><button class="btn btn-sm btn-outline" data-act="pause" data-id="' + s.id + '"><i class="fa-solid fa-pause"></i>Pause</button><button class="btn btn-sm btn-danger-outline" data-act="cancel" data-id="' + s.id + '"><i class="fa-solid fa-xmark"></i>Cancel</button>'
        : s.status === 'paused'
          ? '<button class="btn btn-sm btn-primary" data-act="resume" data-id="' + s.id + '"><i class="fa-solid fa-play"></i>Resume</button><button class="btn btn-sm btn-light" data-act="qty" data-id="' + s.id + '"><i class="fa-solid fa-sliders"></i>Change quantity</button><button class="btn btn-sm btn-danger-outline" data-act="cancel" data-id="' + s.id + '"><i class="fa-solid fa-xmark"></i>Cancel</button>'
          : '<a class="btn btn-sm btn-primary" href="milk-subscription.html?type=' + s.milkType + '"><i class="fa-solid fa-rotate-right"></i>Subscribe again</a>';
      return '<article class="sub-card status-' + s.status + '-card"><div class="sc-head"><img src="' + DF.img(mt.image) + '" alt=""><div class="sc-title"><div class="flex items-center gap-8 wrap"><h3 class="mb-0">' + DF.esc(s.milkName) + '</h3>' + DF.statusPill(s.status) + '</div><span class="muted small">' + s.id + ' · Since ' + DF.date(s.startDate) + '</span></div><div class="sc-price"><strong>' + DF.money(s.pricePerDelivery) + '</strong><span>per delivery</span></div></div>' +
        '<div class="sc-grid"><div><span>Quantity</span><strong>' + s.quantityLabel + '</strong></div><div><span>Frequency</span><strong>' + s.frequencyLabel + '</strong></div><div><span>Delivery time</span><strong>' + s.deliveryTime + '</strong></div><div><span>' + (s.status === 'cancelled' ? 'Status' : 'Next delivery') + '</span><strong>' + (nd ? DF.date(nd, { weekday: 'short', day: 'numeric', month: 'short' }) : s.status === 'paused' ? 'Paused' : 'Ended') + '</strong></div><div><span>Est. monthly</span><strong>' + DF.money(s.monthlyEstimate) + '</strong></div></div>' +
        '<div class="sc-addr"><i class="fa-solid fa-location-dot"></i>' + DF.esc((a.label ? a.label + ': ' : '') + a.line1 + ', ' + a.line2 + ', ' + a.city) + '</div>' +
        '<details class="sc-history"><summary><i class="fa-solid fa-clock-rotate-left"></i>Activity (' + s.history.length + ')</summary><ol class="timeline">' + s.history.slice().reverse().map(function (h) { return '<li><strong>' + DF.esc(h.action) + '</strong><span>' + DF.esc(h.note) + '</span><time>' + DF.date(h.date) + '</time></li>'; }).join('') + '</ol></details>' +
        '<div class="sc-actions">' + actions + '</div></article>';
    }

    function render() {
      var list = mine();
      ['active', 'paused', 'cancelled'].forEach(function (k) { document.querySelector('[data-tab="' + k + '"] .count').textContent = list.filter(function (s) { return s.status === k; }).length; });
      var shown = list.filter(function (s) { return s.status === tab; });
      var monthly = list.filter(function (s) { return s.status === 'active'; }).reduce(function (t, s) { return t + s.monthlyEstimate; }, 0);
      document.getElementById('sub-overview').innerHTML = '<div class="pstat"><i class="fa-solid fa-circle-play"></i><strong>' + list.filter(function (s) { return s.status === 'active'; }).length + '</strong><span>Active</span></div><div class="pstat"><i class="fa-solid fa-circle-pause"></i><strong>' + list.filter(function (s) { return s.status === 'paused'; }).length + '</strong><span>Paused</span></div><div class="pstat"><i class="fa-solid fa-indian-rupee-sign"></i><strong>' + DF.money(monthly) + '</strong><span>Est. monthly bill</span></div>';
      document.getElementById('sub-list').innerHTML = shown.length ? shown.map(card).join('') :
        '<div class="card empty-state"><div class="icon"><i class="fa-solid fa-calendar-xmark"></i></div><h3>No ' + tab + ' subscriptions</h3><p>' + (tab === 'active' ? 'Start a daily milk subscription and get fresh milk at your door every morning.' : 'Nothing to show here.') + '</p><a class="btn btn-primary" href="milk-subscription.html"><i class="fa-solid fa-plus"></i>New subscription</a></div>';

      // combined history table
      var events = [];
      list.forEach(function (s) { s.history.forEach(function (h) { events.push({ date: h.date, sub: s, h: h }); }); });
      events.sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
      document.getElementById('sub-history').innerHTML = events.length ? events.slice(0, 15).map(function (e) {
        return '<tr><td>' + DF.date(e.date) + '</td><td class="strong">' + e.sub.id + '</td><td>' + DF.esc(e.sub.milkName) + '</td><td><span class="badge ' + ({ Created: '', Paused: 'badge-accent', Resumed: 'badge-info', Cancelled: 'badge-danger' }[e.h.action] || 'badge-violet') + '">' + DF.esc(e.h.action) + '</span></td><td class="muted">' + DF.esc(e.h.note) + '</td></tr>';
      }).join('') : '<tr><td colspan="5" class="text-center muted">No activity yet.</td></tr>';
    }

    document.querySelector('[data-tabs="subs"]').addEventListener('tabchange', function (e) { tab = e.detail; render(); });
    document.getElementById('sub-list').addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b) return;
      var id = b.getAttribute('data-id'), s = find(mine(), id), act = b.getAttribute('data-act');
      if (act === 'pause') {
        var m = DF.modal({
          title: 'Pause ' + s.milkName, size: 'sm',
          body: '<p class="small muted">Deliveries will stop until you resume. You won\'t be charged while paused.</p><form id="pause-form"><div class="form-group"><label for="pause-reason">Reason (optional)</label><select id="pause-reason" class="form-control"><option>Going out of town</option><option>Have extra stock</option><option>Budget reasons</option><option>Other</option></select></div></form>',
          footer: '<button class="btn btn-light" data-close>Keep active</button><button class="btn btn-primary" form="pause-form" type="submit"><i class="fa-solid fa-pause"></i>Pause subscription</button>'
        });
        m.el.querySelector('#pause-form').addEventListener('submit', function (ev) { ev.preventDefault(); var reason = m.el.querySelector('#pause-reason').value; m.close(); update(id, function (x) { x.status = 'paused'; }, 'Paused', reason); DF.toast('Subscription paused', s.milkName + ' deliveries are on hold.', 'warning'); });
      }
      if (act === 'resume') { update(id, function (x) { x.status = 'active'; }, 'Resumed', 'Deliveries restarted'); DF.toast('Subscription resumed', 'Deliveries restart from tomorrow morning.', 'success'); }
      if (act === 'cancel') DF.confirm({ title: 'Cancel subscription?', message: 'Your <strong>' + DF.esc(s.milkName) + '</strong> subscription (' + s.id + ') will be cancelled. This cannot be undone, but you can always subscribe again.', okText: 'Cancel subscription', cancelText: 'Keep it' }).then(function (ok) {
        if (ok) { update(id, function (x) { x.status = 'cancelled'; }, 'Cancelled', 'Cancelled by customer'); DF.toast('Subscription cancelled', s.id + ' has been cancelled.', 'info'); }
      });
      if (act === 'qty') {
        var mm = DF.modal({
          title: 'Change quantity', size: 'sm',
          body: '<form id="qty-form"><p class="small muted">' + DF.esc(s.milkName) + ' · ' + s.frequencyLabel + '</p><div class="option-grid" style="grid-template-columns:repeat(3,1fr)">' + DATA.quantities.map(function (q) { return '<label class="option-card"><input type="radio" name="q" value="' + q.id + '" ' + (q.id === s.quantity ? 'checked' : '') + '><span class="oc-body" style="text-align:center"><span class="oc-title" style="justify-content:center">' + q.label + '</span><span class="oc-sub">' + DF.money(DF.subPrice(s.milkType, q.id, s.frequency).per) + '</span></span></label>'; }).join('') + '</div><p class="small mt-16 mb-0" id="qty-est"></p></form>',
          footer: '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="qty-form">Save change</button>'
        });
        var qf = mm.el.querySelector('#qty-form');
        var est = function () { var c = DF.subPrice(s.milkType, qf.elements.q.value, s.frequency); mm.el.querySelector('#qty-est').innerHTML = 'New estimated monthly bill: <strong class="ink">' + DF.money(c.monthly) + '</strong>'; };
        qf.addEventListener('change', est); est();
        qf.addEventListener('submit', function (ev) {
          ev.preventDefault(); var nq = qf.elements.q.value; mm.close();
          if (nq === s.quantity) return;
          var c = DF.subPrice(s.milkType, nq, s.frequency);
          update(id, function (x) { x.quantity = nq; x.quantityLabel = c.q.label; x.pricePerDelivery = c.per; x.monthlyEstimate = c.monthly; }, 'Quantity changed', s.quantityLabel + ' → ' + c.q.label);
          DF.toast('Quantity updated', 'From the next delivery you\'ll receive ' + c.q.label + '.', 'success');
        });
      }
    });
    render();
  };
})();
