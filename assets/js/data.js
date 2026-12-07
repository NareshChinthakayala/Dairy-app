/* ==========================================================================
   Dhenu Fresh – Sample data (static JSON-style seed data)
   All data is demo-only. It is copied into localStorage on first load so
   the UI can simulate a real store (cart, orders, subscriptions, admin edits).
   ========================================================================== */
window.DF_DATA = (function () {
  'use strict';

  /* ---------- helpers for relative dates (keeps demo data "fresh") ---------- */
  function daysAgo(n, hour) {
    var d = new Date();
    d.setHours(hour == null ? 9 : hour, (n * 17) % 60, 0, 0);
    d.setDate(d.getDate() - n);
    return d.toISOString();
  }
  function dateOnly(n) {
    var d = new Date();
    d.setDate(d.getDate() - n);
    return d.toISOString().slice(0, 10);
  }
  var seed = 7;
  function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }

  /* ---------------------------------- categories ---------------------------------- */
  var categories = [
    { id: 'milk', name: 'Fresh Milk', short: 'Milk', icon: 'fa-bottle-droplet', image: 'full-cream-milk-1.svg', tagline: 'Farm to door by 7 AM' },
    { id: 'curd', name: 'Curd & Yogurt', short: 'Curd', icon: 'fa-bowl-food', image: 'fresh-curd-1.svg', tagline: 'Thick, set overnight' },
    { id: 'butter', name: 'Butter', short: 'Butter', icon: 'fa-cube', image: 'salted-butter-1.svg', tagline: 'Churned in small batches' },
    { id: 'ghee', name: 'Ghee', short: 'Ghee', icon: 'fa-jar', image: 'cow-ghee-1.svg', tagline: 'Slow-cooked bilona style' },
    { id: 'paneer', name: 'Paneer', short: 'Paneer', icon: 'fa-cubes', image: 'fresh-paneer-1.svg', tagline: 'Soft, made every morning' },
    { id: 'buttermilk', name: 'Buttermilk & Lassi', short: 'Buttermilk', icon: 'fa-glass-water', image: 'masala-buttermilk-1.svg', tagline: 'Cool, spiced, refreshing' },
    { id: 'cheese', name: 'Cheese', short: 'Cheese', icon: 'fa-cheese', image: 'cheddar-cheese-1.svg', tagline: 'Aged & processed range' },
    { id: 'others', name: 'Cream & Sweets', short: 'More', icon: 'fa-ice-cream', image: 'mango-shrikhand-1.svg', tagline: 'Khoa, cream, shrikhand' }
  ];

  var categoryInfo = {
    milk: { shelf: 'Keep refrigerated below 4°C. Best consumed within 48 hours of delivery. Boil before use.', nutrition: [['Energy', '62 kcal'], ['Protein', '3.2 g'], ['Fat', '3.5 g'], ['Calcium', '120 mg']] },
    curd: { shelf: 'Refrigerate below 4°C. Consume within 4 days. Do not freeze.', nutrition: [['Energy', '72 kcal'], ['Protein', '3.9 g'], ['Fat', '4.0 g'], ['Calcium', '149 mg']] },
    butter: { shelf: 'Refrigerate below 4°C. Can be frozen for up to 6 months.', nutrition: [['Energy', '722 kcal'], ['Protein', '0.6 g'], ['Fat', '81 g'], ['Sodium', '1.5 g']] },
    ghee: { shelf: 'Store in a cool, dry place away from sunlight. Use a dry spoon. Best before 9 months.', nutrition: [['Energy', '897 kcal'], ['Protein', '0 g'], ['Fat', '99.7 g'], ['Vitamin A', '840 µg']] },
    paneer: { shelf: 'Refrigerate below 4°C. Soak in water before cooking. Consume within 3 days.', nutrition: [['Energy', '265 kcal'], ['Protein', '18.3 g'], ['Fat', '20.8 g'], ['Calcium', '480 mg']] },
    buttermilk: { shelf: 'Refrigerate below 4°C. Shake well before use. Consume within 2 days.', nutrition: [['Energy', '35 kcal'], ['Protein', '1.6 g'], ['Fat', '1.1 g'], ['Calcium', '58 mg']] },
    cheese: { shelf: 'Refrigerate between 2–6°C. Once opened, wrap tightly and use within 10 days.', nutrition: [['Energy', '350 kcal'], ['Protein', '22 g'], ['Fat', '28 g'], ['Calcium', '620 mg']] },
    others: { shelf: 'Refrigerate below 4°C. Check pack for best-before date.', nutrition: [['Energy', '190 kcal'], ['Protein', '4.5 g'], ['Fat', '9 g'], ['Sugar', '14 g']] }
  };

  /* ----------------------------------- products ----------------------------------- */
  var products = [
    { id: 'P101', slug: 'full-cream-milk', name: 'Full Cream Milk', category: 'milk', unit: '1 L bottle', price: 68, mrp: 72, rating: 4.8, reviews: 1284, stock: 140, badge: 'Bestseller', bestseller: true, featured: true,
      description: 'Rich, creamy full cream milk with 6% fat, collected from our partner farms in Maval every morning and delivered chilled within hours. Perfect for chai, kheer and growing kids.',
      highlights: ['6% fat, 9% SNF', 'Chilled within 30 minutes of milking', 'No preservatives or additives', 'Returnable glass bottle'] },
    { id: 'P102', slug: 'toned-milk', name: 'Toned Milk', category: 'milk', unit: '500 ml bottle', price: 28, mrp: 30, rating: 4.6, reviews: 842, stock: 210, badge: '', bestseller: true, featured: false,
      description: 'Light and wholesome toned milk with 3% fat – an everyday choice for coffee, cereals and the health-conscious family.',
      highlights: ['3% fat, 8.5% SNF', 'Pasteurised & homogenised', 'Rich in calcium', 'Ideal for daily use'] },
    { id: 'P103', slug: 'a2-cow-milk', name: 'A2 Gir Cow Milk', category: 'milk', unit: '1 L bottle', price: 95, mrp: 110, rating: 4.9, reviews: 612, stock: 60, badge: 'Premium', bestseller: true, featured: true,
      description: 'Pure A2 milk from free-grazing desi Gir cows. Naturally easier to digest and loved for its mild sweetness.',
      highlights: ['From indigenous Gir cows', 'Contains only A2 beta-casein', 'Grass-fed, hormone free', 'Lab tested every batch'] },
    { id: 'P104', slug: 'buffalo-milk', name: 'Buffalo Milk', category: 'milk', unit: '1 L pack', price: 78, mrp: 82, rating: 4.7, reviews: 530, stock: 90, badge: '', bestseller: false, featured: false,
      description: 'Thick and creamy buffalo milk with 7% fat – makes the best dahi, paneer and malai at home.',
      highlights: ['7% fat, 9% SNF', 'Great for curd setting', 'Farm-sourced from Murrah buffaloes', 'Delivered before 7 AM'] },
    { id: 'P105', slug: 'fresh-curd', name: 'Fresh Set Curd', category: 'curd', unit: '400 g cup', price: 45, mrp: 50, rating: 4.7, reviews: 976, stock: 80, badge: 'Bestseller', bestseller: true, featured: true,
      description: 'Thick, naturally set curd made from full cream milk with live active cultures. Tastes just like homemade dahi.',
      highlights: ['Probiotic live cultures', 'Set overnight in cups', 'No thickeners', 'Mildly sour, creamy texture'] },
    { id: 'P106', slug: 'greek-yogurt', name: 'Greek Yogurt – Plain', category: 'curd', unit: '200 g cup', price: 70, mrp: 80, rating: 4.5, reviews: 318, stock: 45, badge: 'High Protein', bestseller: false, featured: false,
      description: 'Strained Greek-style yogurt with twice the protein of regular curd. Great for smoothie bowls and dips.',
      highlights: ['10 g protein per cup', 'No added sugar', 'Thick & creamy', 'Gluten free'] },
    { id: 'P107', slug: 'salted-butter', name: 'Salted Table Butter', category: 'butter', unit: '100 g pack', price: 58, mrp: 60, rating: 4.6, reviews: 702, stock: 110, badge: '', bestseller: true, featured: false,
      description: 'Smooth, lightly salted table butter made from fresh cream. Spreads easily on toast and parathas.',
      highlights: ['Made from fresh cream', 'Lightly salted', 'Spreads straight from the fridge', 'Butter-paper wrapped'] },
    { id: 'P108', slug: 'white-butter', name: 'White Butter (Makkhan)', category: 'butter', unit: '200 g tub', price: 120, mrp: 135, rating: 4.8, reviews: 284, stock: 30, badge: 'Handmade', bestseller: false, featured: true,
      description: 'Traditional unsalted white butter hand-churned from cultured cream – just like the makkhan at your nani\'s house.',
      highlights: ['Hand-churned', 'Unsalted', 'From cultured cream', 'Perfect with makki roti'] },
    { id: 'P109', slug: 'cow-ghee', name: 'Pure Cow Ghee', category: 'ghee', unit: '500 ml jar', price: 350, mrp: 399, rating: 4.9, reviews: 1530, stock: 75, badge: 'Bestseller', bestseller: true, featured: true,
      description: 'Golden, granular cow ghee slow-cooked using the traditional bilona method. Rich aroma that lifts every dal and sweet.',
      highlights: ['Bilona method', 'Granular texture', 'Rich in Vitamin A & D', 'Glass jar packing'] },
    { id: 'P110', slug: 'buffalo-ghee', name: 'Buffalo Ghee', category: 'ghee', unit: '1 L jar', price: 640, mrp: 720, rating: 4.6, reviews: 402, stock: 22, badge: 'Value Pack', bestseller: false, featured: false,
      description: 'Creamy white-gold buffalo ghee with a nutty aroma. A family-size jar for everyday cooking and festive sweets.',
      highlights: ['Family pack', 'High smoke point', 'Long shelf life', 'Made from fresh cream'] },
    { id: 'P111', slug: 'fresh-paneer', name: 'Fresh Paneer', category: 'paneer', unit: '200 g pack', price: 90, mrp: 95, rating: 4.8, reviews: 1102, stock: 65, badge: 'Bestseller', bestseller: true, featured: true,
      description: 'Soft, spongy paneer made every morning from full cream milk. Stays soft even after frying.',
      highlights: ['Made fresh daily', '18 g protein per 100 g', 'Vacuum packed', 'No starch added'] },
    { id: 'P112', slug: 'malai-paneer', name: 'Malai Paneer', category: 'paneer', unit: '500 g pack', price: 210, mrp: 230, rating: 4.7, reviews: 389, stock: 0, badge: 'Family Pack', bestseller: false, featured: false,
      description: 'Extra-creamy malai paneer for rich gravies like shahi paneer and butter masala.',
      highlights: ['Extra creamy', 'Family pack', 'Melt-in-mouth texture', 'Vacuum packed'] },
    { id: 'P113', slug: 'masala-buttermilk', name: 'Masala Buttermilk', category: 'buttermilk', unit: '200 ml pouch', price: 15, mrp: 15, rating: 4.6, reviews: 860, stock: 300, badge: '', bestseller: true, featured: false,
      description: 'Refreshing chaas spiced with roasted jeera, ginger, green chilli and fresh coriander.',
      highlights: ['Aids digestion', 'Roasted jeera & ginger', 'Low fat', 'Best served chilled'] },
    { id: 'P114', slug: 'sweet-lassi', name: 'Sweet Punjabi Lassi', category: 'buttermilk', unit: '200 ml bottle', price: 25, mrp: 30, rating: 4.7, reviews: 455, stock: 160, badge: 'New', bestseller: false, featured: true,
      description: 'Thick, sweet lassi whisked from fresh curd with a hint of cardamom. A summer favourite.',
      highlights: ['Made from fresh curd', 'Cardamom flavoured', 'Thick & frothy', 'No artificial colour'] },
    { id: 'P115', slug: 'cheddar-cheese', name: 'Cheddar Cheese Block', category: 'cheese', unit: '200 g block', price: 160, mrp: 175, rating: 4.5, reviews: 214, stock: 40, badge: '', bestseller: false, featured: false,
      description: 'Mature cheddar aged for 6 months – sharp, nutty and perfect for sandwiches and pasta bakes.',
      highlights: ['Aged 6 months', 'Vegetarian rennet', 'Grates & melts well', 'Resealable pack'] },
    { id: 'P116', slug: 'cheese-slices', name: 'Cheese Slices', category: 'cheese', unit: '10 slices, 200 g', price: 140, mrp: 150, rating: 4.4, reviews: 520, stock: 55, badge: '', bestseller: false, featured: false,
      description: 'Individually wrapped processed cheese slices that melt perfectly into burgers and toasties.',
      highlights: ['Individually wrapped', 'Kid-friendly', 'Melts evenly', 'Source of calcium'] },
    { id: 'P117', slug: 'fresh-cream', name: 'Fresh Cream', category: 'others', unit: '250 ml pack', price: 65, mrp: 70, rating: 4.5, reviews: 198, stock: 70, badge: '', bestseller: false, featured: false,
      description: 'Low-fat cooking cream with 25% fat to finish curries, soups and desserts with a silky touch.',
      highlights: ['25% milk fat', 'Ready to use', 'Doesn\'t split when heated', 'Tetra pack'] },
    { id: 'P118', slug: 'milk-khoa', name: 'Milk Khoa (Mawa)', category: 'others', unit: '250 g pack', price: 110, mrp: 120, rating: 4.6, reviews: 167, stock: 25, badge: 'Festive', bestseller: false, featured: false,
      description: 'Slow-reduced milk khoa for gulab jamun, barfi and gajar halwa. Made fresh in small batches.',
      highlights: ['Slow-reduced full cream milk', 'Soft, crumbly texture', 'No added sugar', 'Made in small batches'] },
    { id: 'P119', slug: 'mango-shrikhand', name: 'Mango Shrikhand', category: 'others', unit: '250 g tub', price: 85, mrp: 95, rating: 4.8, reviews: 341, stock: 48, badge: 'Seasonal', bestseller: true, featured: true,
      description: 'Creamy hung-curd shrikhand swirled with Alphonso mango pulp. A classic Maharashtrian dessert.',
      highlights: ['Real Alphonso pulp', 'Made from hung curd', 'Saffron & cardamom', 'Serve chilled'] },
    { id: 'P120', slug: 'badam-milk', name: 'Kesar Badam Milk', category: 'others', unit: '200 ml bottle', price: 35, mrp: 40, rating: 4.6, reviews: 289, stock: 120, badge: '', bestseller: false, featured: false,
      description: 'Chilled flavoured milk with crushed almonds and saffron. A wholesome treat for all ages.',
      highlights: ['Real almonds & saffron', 'Ready to drink', 'Source of protein', 'Serve chilled'] }
  ];

  /* ---------------------------------- customers ---------------------------------- */
  var areas = [
    ['Flat 302, Shanti Heights', 'Kothrud', '411038'], ['B-14, Green Valley Society', 'Baner', '411045'],
    ['12, Lotus Apartments', 'Aundh', '411007'], ['A-501, Silver Oak', 'Viman Nagar', '411014'],
    ['House 7, Lane 4', 'Hadapsar', '411028'], ['C-208, Palm Grove', 'Wakad', '411057'],
    ['Flat 9, Sai Krupa', 'Karve Nagar', '411052'], ['D-1103, Skyline Towers', 'Kharadi', '411014'],
    ['24, Rose Villa', 'Pashan', '411021'], ['Flat 6, Ganesh Kunj', 'Erandwane', '411004'],
    ['E-402, Blue Ridge', 'Hinjewadi', '411057'], ['Flat 18, Mangal Murti', 'Sinhagad Road', '411051']
  ];
  var names = [
    ['Priya Sharma', 'priya.sharma@example.com', '9876543210'], ['Rahul Verma', 'rahul.verma@example.com', '9823011452'],
    ['Ananya Iyer', 'ananya.iyer@example.com', '9765432109'], ['Mohammed Irfan', 'irfan.m@example.com', '9881234567'],
    ['Sneha Kulkarni', 'sneha.k@example.com', '9922113344'], ['Arjun Nair', 'arjun.nair@example.com', '9970012345'],
    ['Kavya Menon', 'kavya.menon@example.com', '9860098600'], ['Rohan Mehta', 'rohan.mehta@example.com', '9890011223'],
    ['Neha Gupta', 'neha.gupta@example.com', '9811122233'], ['Vikas Joshi', 'vikas.joshi@example.com', '9850505050'],
    ['Pooja Desai', 'pooja.desai@example.com', '9767676767'], ['Sanjay Rao', 'sanjay.rao@example.com', '9822334455']
  ];
  var joinedAgo = [210, 180, 160, 150, 120, 95, 88, 60, 41, 30, 14, 5];
  var customers = names.map(function (n, i) {
    var a = areas[i];
    return {
      id: 'C' + (1001 + i), name: n[0], email: n[1], mobile: n[2], password: 'demo123',
      joined: daysAgo(joinedAgo[i]), city: 'Pune', dob: i === 0 ? '1992-08-14' : '',
      addresses: [{ id: 'A' + (1 + i * 2), label: 'Home', name: n[0], phone: n[2], line1: a[0], line2: a[1], city: 'Pune', state: 'Maharashtra', pincode: a[2], isDefault: true }]
    };
  });
  // Demo customer gets a second address
  customers[0].addresses.push({ id: 'A99', label: 'Office', name: 'Priya Sharma', phone: '9876543210', line1: 'Tower B, 6th Floor, Panchshil Tech Park', line2: 'Yerwada', city: 'Pune', state: 'Maharashtra', pincode: '411006', isDefault: false });

  /* ------------------------------------ orders ------------------------------------ */
  var slots = ['6:00 – 8:00 AM', '8:00 – 10:00 AM', '5:00 – 7:00 PM', '7:00 – 9:00 PM'];
  var payments = ['UPI', 'Card', 'Cash on Delivery', 'Net Banking', 'UPI', 'UPI'];
  var orderPlan = [
    [0, 0, 'Processing'], [3, 0, 'Placed'], [1, 0, 'Out for Delivery'], [0, 0, 'Placed'], [5, 0, 'Processing'],
    [2, 1, 'Out for Delivery'], [7, 1, 'Delivered'], [0, 2, 'Delivered'], [4, 2, 'Delivered'], [6, 3, 'Delivered'],
    [8, 4, 'Cancelled'], [9, 5, 'Delivered'], [0, 6, 'Delivered'], [10, 7, 'Delivered'], [11, 8, 'Delivered'],
    [1, 10, 'Delivered'], [2, 12, 'Delivered'], [0, 15, 'Delivered'], [3, 17, 'Delivered'], [5, 19, 'Cancelled'],
    [6, 22, 'Delivered'], [7, 25, 'Delivered'], [8, 28, 'Delivered'], [9, 31, 'Delivered'], [0, 36, 'Delivered'],
    [4, 44, 'Delivered']
  ];
  var orders = orderPlan.map(function (p, i) {
    var c = customers[p[0]];
    var count = 1 + Math.floor(rnd() * 4), items = [], used = {};
    while (items.length < count) {
      var pr = products[Math.floor(rnd() * products.length)];
      if (used[pr.id]) continue;
      used[pr.id] = 1;
      items.push({ id: pr.id, name: pr.name, unit: pr.unit, image: pr.slug + '-1.svg', price: pr.price, qty: 1 + Math.floor(rnd() * 3) });
    }
    var subtotal = items.reduce(function (s, it) { return s + it.price * it.qty; }, 0);
    var delivery = subtotal >= 299 ? 0 : 30;
    var placedAgo = p[1];
    var deliverIn = p[2] === 'Delivered' || p[2] === 'Cancelled' ? 0 : (p[2] === 'Out for Delivery' ? 0 : 1);
    var dd = new Date(); dd.setDate(dd.getDate() - placedAgo + deliverIn);
    return {
      id: 'DF' + (10480 - i * 7), customerId: c.id, customerName: c.name, date: daysAgo(placedAgo, 8 + (i % 10)),
      items: items, subtotal: subtotal, delivery: delivery, discount: 0, total: subtotal + delivery, status: p[2],
      payment: payments[i % payments.length], slot: slots[i % slots.length], deliveryDate: dd.toISOString().slice(0, 10),
      address: c.addresses[0]
    };
  });

  /* ---------------------------------- subscriptions ---------------------------------- */
  var milkTypes = [
    { id: 'full-cream', productId: 'P101', name: 'Full Cream Milk', pricePerL: 68, note: '6% fat · rich & creamy', image: 'full-cream-milk-1.svg' },
    { id: 'toned', productId: 'P102', name: 'Toned Milk', pricePerL: 56, note: '3% fat · light & everyday', image: 'toned-milk-1.svg' },
    { id: 'a2', productId: 'P103', name: 'A2 Gir Cow Milk', pricePerL: 95, note: 'A2 protein · easy to digest', image: 'a2-cow-milk-1.svg' },
    { id: 'buffalo', productId: 'P104', name: 'Buffalo Milk', pricePerL: 78, note: '7% fat · best for curd', image: 'buffalo-milk-1.svg' }
  ];
  var quantities = [{ id: '500ml', label: '500 ml', litres: 0.5 }, { id: '1l', label: '1 Litre', litres: 1 }, { id: '2l', label: '2 Litres', litres: 2 }];
  var frequencies = [
    { id: 'daily', label: 'Daily', perMonth: 30, discount: 5, hint: 'Every morning' },
    { id: 'alternate', label: 'Alternate Days', perMonth: 15, discount: 3, hint: 'Every other day' },
    { id: 'weekly', label: 'Weekly', perMonth: 4, discount: 0, hint: 'Once a week' }
  ];
  var deliveryTimes = ['5:30 – 6:30 AM', '6:30 – 7:30 AM', '7:30 – 8:30 AM', '6:00 – 7:00 PM'];

  function sub(id, ci, type, qty, freq, startAgo, time, status, history) {
    var mt = milkTypes.filter(function (m) { return m.id === type; })[0];
    var q = quantities.filter(function (x) { return x.id === qty; })[0];
    var f = frequencies.filter(function (x) { return x.id === freq; })[0];
    var c = customers[ci];
    var per = Math.round(mt.pricePerL * q.litres * (1 - f.discount / 100));
    return {
      id: id, customerId: c.id, customerName: c.name, milkType: type, milkName: mt.name, quantity: qty, quantityLabel: q.label,
      frequency: freq, frequencyLabel: f.label, startDate: dateOnly(startAgo), deliveryTime: time, status: status,
      pricePerDelivery: per, monthlyEstimate: per * f.perMonth, address: c.addresses[0], createdAt: daysAgo(startAgo + 1),
      history: history.map(function (h) { return { date: daysAgo(h[0]), action: h[1], note: h[2] }; })
    };
  }
  var subscriptions = [
    sub('SUB2041', 0, 'a2', '1l', 'daily', 58, deliveryTimes[1], 'active', [[59, 'Created', 'Subscription started'], [30, 'Quantity changed', '500 ml → 1 Litre'], [12, 'Paused', 'Out of town'], [9, 'Resumed', 'Deliveries restarted']]),
    sub('SUB2058', 0, 'full-cream', '500ml', 'alternate', 20, deliveryTimes[0], 'paused', [[21, 'Created', 'Subscription started'], [3, 'Paused', 'Paused by customer']]),
    sub('SUB1985', 0, 'buffalo', '1l', 'weekly', 120, deliveryTimes[2], 'cancelled', [[121, 'Created', 'Subscription started'], [70, 'Cancelled', 'Switched to A2 milk']]),
    sub('SUB2044', 1, 'full-cream', '1l', 'daily', 50, deliveryTimes[0], 'active', [[51, 'Created', 'Subscription started']]),
    sub('SUB2047', 2, 'toned', '500ml', 'daily', 45, deliveryTimes[1], 'active', [[46, 'Created', 'Subscription started']]),
    sub('SUB2050', 3, 'buffalo', '2l', 'daily', 40, deliveryTimes[0], 'active', [[41, 'Created', 'Subscription started']]),
    sub('SUB2052', 4, 'a2', '500ml', 'alternate', 33, deliveryTimes[2], 'active', [[34, 'Created', 'Subscription started']]),
    sub('SUB2053', 5, 'toned', '1l', 'daily', 30, deliveryTimes[1], 'paused', [[31, 'Created', 'Subscription started'], [5, 'Paused', 'Holiday']]),
    sub('SUB2055', 6, 'full-cream', '2l', 'weekly', 26, deliveryTimes[3], 'active', [[27, 'Created', 'Subscription started']]),
    sub('SUB2056', 7, 'a2', '1l', 'daily', 24, deliveryTimes[0], 'active', [[25, 'Created', 'Subscription started']]),
    sub('SUB2060', 8, 'toned', '500ml', 'alternate', 15, deliveryTimes[1], 'cancelled', [[16, 'Created', 'Subscription started'], [4, 'Cancelled', 'Moving out of Pune']]),
    sub('SUB2062', 9, 'full-cream', '1l', 'daily', 10, deliveryTimes[1], 'active', [[11, 'Created', 'Subscription started']]),
    sub('SUB2063', 10, 'buffalo', '500ml', 'daily', 6, deliveryTimes[0], 'active', [[7, 'Created', 'Subscription started']]),
    sub('SUB2065', 11, 'a2', '2l', 'alternate', 2, deliveryTimes[2], 'paused', [[3, 'Created', 'Subscription started'], [1, 'Paused', 'Paused by admin – payment pending']])
  ];

  /* ------------------------------- reports / analytics ------------------------------- */
  var dailySales = [];
  for (var d = 29; d >= 0; d--) {
    var dt = new Date(); dt.setDate(dt.getDate() - d);
    var weekend = dt.getDay() === 0 || dt.getDay() === 6;
    dailySales.push({ date: dt.toISOString().slice(0, 10), revenue: Math.round(21000 + rnd() * 9000 + (weekend ? 6500 : 0)), orders: Math.round(70 + rnd() * 40 + (weekend ? 25 : 0)) });
  }
  var monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var monthlySales = [];
  var base = [452000, 468000, 505000, 548000, 612000, 590000, 571000, 598000, 634000, 702000, 735000, 768000];
  for (var m = 11; m >= 0; m--) {
    var md = new Date(); md.setDate(1); md.setMonth(md.getMonth() - m);
    monthlySales.push({ month: monthNames[md.getMonth()] + ' ' + String(md.getFullYear()).slice(2), revenue: base[11 - m], subscriptions: Math.round(base[11 - m] * 0.46) });
  }
  var productSales = products.map(function (p, i) {
    var units = Math.round((p.bestseller ? 900 : 300) + rnd() * 700);
    return { id: p.id, name: p.name, category: p.category, units: units, revenue: units * p.price };
  }).sort(function (a, b) { return b.revenue - a.revenue; });

  var deliveryStaff = [
    { id: 'D1', name: 'Ramesh Kumar', phone: '9890011001', zone: 'Kothrud · Karve Nagar · Erandwane' },
    { id: 'D2', name: 'Suresh Patil', phone: '9890011002', zone: 'Baner · Aundh · Pashan' },
    { id: 'D3', name: 'Anil Yadav', phone: '9890011003', zone: 'Viman Nagar · Kharadi · Yerwada' },
    { id: 'D4', name: 'Vikram Singh', phone: '9890011004', zone: 'Wakad · Hinjewadi' },
    { id: 'D5', name: 'Ganesh More', phone: '9890011005', zone: 'Hadapsar · Sinhagad Road' }
  ];

  var testimonials = [
    { name: 'Meera Joshi', area: 'Kothrud, Pune', rating: 5, text: 'The A2 milk arrives before 7 every single morning. My kids actually ask for milk now – it tastes like the milk at my village.' },
    { name: 'Aditya Kulkarni', area: 'Baner, Pune', rating: 5, text: 'Pausing the subscription when we travel is one tap. Paneer is super soft and the ghee smells exactly like homemade.' },
    { name: 'Farah Shaikh', area: 'Viman Nagar, Pune', rating: 4, text: 'Great quality curd and buttermilk. Delivery partners are polite and the glass bottles are a nice touch for the environment.' },
    { name: 'Rajesh Nair', area: 'Wakad, Pune', rating: 5, text: 'Switched from packet milk 6 months ago. Billing is transparent and the monthly estimate is always accurate.' }
  ];

  return {
    categories: categories, categoryInfo: categoryInfo, products: products, customers: customers, orders: orders,
    subscriptions: subscriptions, milkTypes: milkTypes, quantities: quantities, frequencies: frequencies,
    deliveryTimes: deliveryTimes, slots: slots, dailySales: dailySales, monthlySales: monthlySales,
    productSales: productSales, deliveryStaff: deliveryStaff, testimonials: testimonials,
    freeDeliveryAbove: 299, deliveryCharge: 30, version: 3
  };
})();
