/* ==========================================================================
   Dhenu Fresh – auth.js
   Simulated login, registration and the My Profile page (UI demo only).
   ========================================================================== */
(function () {
  'use strict';
  var DF = window.DF;

  function safeRedirect() {
    var r = DF.param('redirect') || '';
    return /^[\w\-]+\.html(\?.*)?$/.test(r) ? r : 'index.html';
  }

  /* =============================================================== LOGIN */
  DF.pages.login = function () {
    if (DF.auth.user()) { location.replace(safeRedirect()); return; }
    var f = document.getElementById('login-form');
    if (DF.param('redirect')) document.getElementById('login-note').classList.remove('hidden');
    document.getElementById('to-register').href = 'register.html' + (DF.param('redirect') ? '?redirect=' + encodeURIComponent(DF.param('redirect')) : '');

    document.getElementById('demo-fill').addEventListener('click', function () {
      f.elements.identifier.value = 'priya.sharma@example.com'; f.elements.password.value = 'demo123';
      DF.toast('Demo credentials filled', 'Click Login to continue.', 'info');
    });

    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = DF.validate(f, {
        identifier: [[DF.rules.required, 'Enter your email or mobile number.'], [function (v) { return DF.rules.email(v) || DF.rules.mobile(v); }, 'Enter a valid email or 10-digit mobile number.']],
        password: [[DF.rules.required, 'Enter your password.']]
      });
      if (!ok) return;
      var btn = f.querySelector('[type="submit"]'); btn.classList.add('is-loading');
      setTimeout(function () {
        var res = DF.auth.login(f.elements.identifier.value, f.elements.password.value, f.elements.remember.checked);
        btn.classList.remove('is-loading');
        if (!res.ok) { DF.setError(f.elements[res.field], res.msg); f.elements[res.field].focus(); DF.toast('Login failed', res.msg, 'error'); return; }
        DF.flash('Welcome back, ' + res.user.name.split(' ')[0] + '!', 'You are now logged in.', 'success');
        location.href = safeRedirect();
      }, 600);
    });

    document.getElementById('forgot-link').addEventListener('click', function (e) {
      e.preventDefault();
      var m = DF.modal({
        title: 'Reset your password', size: 'sm',
        body: '<p class="small muted">Enter your registered email and we\'ll send you a link to reset your password.</p><form id="forgot-form" novalidate><div class="form-group mb-0"><label for="fp-email">Email address</label><div class="input-icon"><i class="fa-regular fa-envelope"></i><input id="fp-email" name="email" type="email" class="form-control" placeholder="you@example.com" value="' + DF.esc(f.elements.identifier.value.indexOf('@') > -1 ? f.elements.identifier.value : '') + '"></div></div></form>',
        footer: '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-primary" type="submit" form="forgot-form">Send reset link</button>'
      });
      m.el.querySelector('#forgot-form').addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (!DF.validate(this, { email: [[DF.rules.required, 'Enter your email.'], [DF.rules.email, 'Enter a valid email address.']] })) return;
        var em = this.elements.email.value.trim(); m.close();
        DF.toast('Reset link sent', 'If ' + em + ' is registered, you\'ll receive an email shortly.', 'success');
      });
    });
  };

  /* ============================================================ REGISTER */
  DF.pages.register = function () {
    if (DF.auth.user()) { location.replace('profile.html'); return; }
    var f = document.getElementById('register-form'), meter = document.getElementById('pw-meter');
    document.getElementById('to-login').href = 'login.html' + (DF.param('redirect') ? '?redirect=' + encodeURIComponent(DF.param('redirect')) : '');

    function strength(v) { var s = 0; if (v.length >= 8) s++; if (/[A-Z]/.test(v) && /[a-z]/.test(v)) s++; if (/\d/.test(v)) s++; if (/[^\w]/.test(v)) s++; return s; }
    f.elements.password.addEventListener('input', function () {
      var s = strength(this.value), labels = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];
      meter.setAttribute('data-score', this.value ? s : 0);
      meter.querySelector('.pw-label').textContent = this.value ? labels[s] : 'Use 8+ characters with letters & numbers';
    });
    f.elements.mobile.addEventListener('input', function () { this.value = this.value.replace(/\D/g, '').slice(0, 10); });

    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = DF.validate(f, {
        name: [[DF.rules.required, 'Enter your full name.'], [function (v) { return /^[a-zA-Z .']{3,}$/.test(v); }, 'Name should have at least 3 letters.']],
        email: [[DF.rules.required, 'Enter your email.'], [DF.rules.email, 'Enter a valid email address.']],
        mobile: [[DF.rules.required, 'Enter your mobile number.'], [DF.rules.mobile, 'Enter a valid 10-digit Indian mobile number.']],
        password: [[DF.rules.min(8), 'Password must be at least 8 characters.'], [function (v) { return /\d/.test(v) && /[a-z]/i.test(v); }, 'Use both letters and numbers.']],
        confirm: [[DF.rules.required, 'Please confirm your password.'], [function (v, form) { return v === form.elements.password.value; }, 'Passwords do not match.']],
        terms: [[function (v) { return v === true; }, 'Please accept the terms to continue.']]
      });
      if (!ok) return;
      var btn = f.querySelector('[type="submit"]'); btn.classList.add('is-loading');
      setTimeout(function () {
        var res = DF.auth.register({ name: f.elements.name.value.trim(), email: f.elements.email.value.trim(), mobile: f.elements.mobile.value.trim(), password: f.elements.password.value });
        btn.classList.remove('is-loading');
        if (!res.ok) { DF.setError(f.elements[res.field], res.msg); f.elements[res.field].focus(); DF.toast('Registration failed', res.msg, 'error'); return; }
        DF.flash('Account created!', 'Welcome to Dhenu Fresh, ' + res.user.name.split(' ')[0] + '.', 'success');
        location.href = DF.param('redirect') ? safeRedirect() : 'profile.html';
      }, 700);
    });
  };

  /* ============================================================= PROFILE */
  DF.pages.profile = function () {
    var user = DF.auth.require(); if (!user) return;
    document.getElementById('account-nav').innerHTML = DF.accountNav('profile');

    function stats() {
      var u = DF.auth.user();
      var orders = DF.orders().filter(function (o) { return o.customerId === u.id; });
      var subs = DF.subscriptions().filter(function (s) { return s.customerId === u.id && s.status === 'active'; });
      document.getElementById('profile-stats').innerHTML =
        '<a class="pstat" href="my-orders.html"><i class="fa-solid fa-box"></i><strong>' + orders.length + '</strong><span>Total orders</span></a>' +
        '<a class="pstat" href="my-subscriptions.html"><i class="fa-solid fa-calendar-check"></i><strong>' + subs.length + '</strong><span>Active subscriptions</span></a>' +
        '<div class="pstat"><i class="fa-solid fa-indian-rupee-sign"></i><strong>' + DF.money(orders.filter(function (o) { return o.status !== 'Cancelled'; }).reduce(function (s, o) { return s + o.total; }, 0)) + '</strong><span>Total spent</span></div>' +
        '<div class="pstat"><i class="fa-regular fa-heart"></i><strong>' + DF.wishlist.all().length + '</strong><span>Wishlist items</span></div>';
    }

    function renderInfo() {
      var u = DF.auth.user();
      document.getElementById('profile-info').innerHTML =
        '<div class="profile-hero"><span class="avatar avatar-lg">' + DF.initials(u.name) + '</span><div><h2 class="mb-0">' + DF.esc(u.name) + '</h2><p class="muted small mb-0">Member since ' + DF.date(u.joined, { month: 'long', year: 'numeric' }) + ' · Customer ID ' + u.id + '</p></div></div>' +
        '<dl class="info-grid"><div><dt>Full name</dt><dd>' + DF.esc(u.name) + '</dd></div><div><dt>Mobile number</dt><dd>+91 ' + DF.esc(u.mobile.replace(/(\d{5})(\d{5})/, '$1 $2')) + ' <span class="badge"><i class="fa-solid fa-check"></i>Verified</span></dd></div>' +
        '<div><dt>Email</dt><dd>' + DF.esc(u.email) + '</dd></div><div><dt>Date of birth</dt><dd>' + (u.dob ? DF.date(u.dob) : '<span class="muted">Not added</span>') + '</dd></div></dl>';
    }

    function renderAddresses() {
      var u = DF.auth.user(), list = u.addresses || [];
      document.getElementById('address-grid').innerHTML = list.map(function (a) {
        return '<div class="addr-tile ' + (a.isDefault ? 'is-default' : '') + '"><div class="flex items-center justify-between mb-8"><span class="addr-label"><i class="fa-solid ' + (a.label === 'Office' ? 'fa-building' : a.label === 'Home' ? 'fa-house' : 'fa-location-dot') + '"></i>' + DF.esc(a.label) + '</span>' + (a.isDefault ? '<span class="badge">Default</span>' : '') + '</div>' +
          '<p class="ink fw-700 mb-0">' + DF.esc(a.name) + '</p><p class="small muted">' + DF.esc(a.line1) + ', ' + DF.esc(a.line2) + '<br>' + DF.esc(a.city) + ', ' + DF.esc(a.state) + ' – ' + DF.esc(a.pincode) + '<br>Phone: ' + DF.esc(a.phone) + '</p>' +
          '<div class="addr-actions"><button class="link-btn" data-edit-addr="' + a.id + '"><i class="fa-regular fa-pen-to-square"></i> Edit</button>' + (!a.isDefault ? '<button class="link-btn" data-default-addr="' + a.id + '">Set as default</button><button class="link-btn danger" data-del-addr="' + a.id + '"><i class="fa-regular fa-trash-can"></i> Delete</button>' : '') + '</div></div>';
      }).join('') + '<button class="addr-tile addr-new" data-new-addr><i class="fa-solid fa-plus"></i><span>Add new address</span></button>';
    }

    // edit profile
    var editForm = document.getElementById('profile-form'), info = document.getElementById('profile-info');
    document.getElementById('edit-profile').addEventListener('click', function () {
      var u = DF.auth.user();
      editForm.elements.name.value = u.name; editForm.elements.email.value = u.email; editForm.elements.mobile.value = u.mobile; editForm.elements.dob.value = u.dob || '';
      editForm.classList.remove('hidden'); info.classList.add('hidden'); this.classList.add('hidden'); editForm.elements.name.focus();
    });
    function closeEdit() { editForm.classList.add('hidden'); info.classList.remove('hidden'); document.getElementById('edit-profile').classList.remove('hidden'); }
    document.getElementById('cancel-edit').addEventListener('click', closeEdit);
    editForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var me = DF.auth.user(), others = DF.customers().filter(function (c) { return c.id !== me.id; });
      var ok = DF.validate(editForm, {
        name: [[DF.rules.required, 'Enter your full name.']],
        email: [[DF.rules.email, 'Enter a valid email address.'], [function (v) { return !others.some(function (c) { return c.email.toLowerCase() === v.toLowerCase(); }); }, 'This email is used by another account.']],
        mobile: [[DF.rules.mobile, 'Enter a valid 10-digit mobile number.'], [function (v) { return !others.some(function (c) { return c.mobile === v; }); }, 'This mobile is used by another account.']]
      });
      if (!ok) return;
      DF.auth.update(me.id, { name: editForm.elements.name.value.trim(), email: editForm.elements.email.value.trim(), mobile: editForm.elements.mobile.value.trim(), dob: editForm.elements.dob.value });
      closeEdit(); renderInfo();
      document.getElementById('account-nav').innerHTML = DF.accountNav('profile');
      DF.toast('Profile updated', 'Your changes have been saved.', 'success');
    });

    // password change
    document.getElementById('password-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = this, me = DF.auth.user();
      var ok = DF.validate(f, {
        current: [[function (v) { return v === me.password; }, 'Current password is incorrect.']],
        next: [[DF.rules.min(8), 'Use at least 8 characters.'], [function (v) { return /\d/.test(v) && /[a-z]/i.test(v); }, 'Use both letters and numbers.']],
        confirm: [[function (v, form) { return v === form.elements.next.value; }, 'Passwords do not match.']]
      });
      if (!ok) return;
      DF.auth.update(me.id, { password: f.elements.next.value }); f.reset();
      DF.toast('Password changed', 'Use your new password next time you log in.', 'success');
    });

    // addresses
    document.getElementById('address-grid').addEventListener('click', function (e) {
      var u = DF.auth.user(), list = u.addresses || [];
      var ed = e.target.closest('[data-edit-addr]'), df = e.target.closest('[data-default-addr]'), dl = e.target.closest('[data-del-addr]');
      if (e.target.closest('[data-new-addr]')) DF.addressModal(null, function () { renderAddresses(); DF.toast('Address added', '', 'success'); });
      if (ed) DF.addressModal(list.filter(function (a) { return a.id === ed.getAttribute('data-edit-addr'); })[0], function () { renderAddresses(); DF.toast('Address updated', '', 'success'); });
      if (df) { list.forEach(function (a) { a.isDefault = a.id === df.getAttribute('data-default-addr'); }); DF.auth.update(u.id, { addresses: list }); renderAddresses(); DF.toast('Default address updated', '', 'success'); }
      if (dl) DF.confirm({ title: 'Delete address?', message: 'This address will be removed from your account.', okText: 'Delete' }).then(function (ok) {
        if (!ok) return; DF.auth.update(u.id, { addresses: list.filter(function (a) { return a.id !== dl.getAttribute('data-del-addr'); }) }); renderAddresses(); DF.toast('Address deleted', '', 'info');
      });
    });

    // notification preferences
    document.querySelectorAll('[data-pref]').forEach(function (cb) {
      var prefs = DF.store.get('prefs', { sms: true, email: true, whatsapp: false });
      cb.checked = !!prefs[cb.getAttribute('data-pref')];
      cb.addEventListener('change', function () { var p = DF.store.get('prefs', {}); p[cb.getAttribute('data-pref')] = cb.checked; DF.store.set('prefs', p); DF.toast('Preferences saved', '', 'success'); });
    });

    renderInfo(); renderAddresses(); stats();
  };
})();
