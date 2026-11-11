/* ТЭК — interactive prototype of the mobile app (iOS Liquid Glass + Android Material 3).
   Vanilla JS, no build step. Hash routing so it works on GitHub Pages. */
(function () {
  'use strict';

  var D = window.TEK_DATA;
  var ICONS = window.TEK_ICONS;

  /* =========================================================
     Utils
     ========================================================= */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var F2 = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var F1 = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });
  function money(v) { return F2.format(v) + ' с.'; }
  function num(v) { return F1.format(v); }
  function plural(n, one, few, many) {
    var a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return many;
    if (b > 1 && b < 5) return few;
    if (b === 1) return one;
    return many;
  }
  function P(id) { return D.byId[id]; }
  function fmtDate(ts) { return new Date(ts).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }); }
  function fmtTime(ts) { return new Date(ts).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }); }
  function fmtSec(s) { return String(s).replace('.', ','); }
  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =========================================================
     Platform + persistent state
     ========================================================= */
  function detectOS() {
    var q = new URLSearchParams(location.search).get('os');
    if (q === 'ios' || q === 'android') return q;
    try {
      var s = localStorage.getItem('tek-proto-os');
      if (s === 'ios' || s === 'android') return s;
    } catch (e) { /* storage blocked */ }
    return /android/i.test(navigator.userAgent) ? 'android' : 'ios';
  }
  var OS = detectOS();
  function ios() { return OS === 'ios'; }
  function ic(name, opt) { return ICONS.render(OS, name, opt); }

  var KEY = 'tek-proto-v2';
  function defaults() {
    return {
      cart: [{ id: '101011', qty: 6 }, { id: '200054', qty: 50 }],
      favs: ['200013', '200170'],
      orders: [JSON.parse(JSON.stringify(D.seedOrder))],
      estimates: [],
      calcs: [],
      leads: 0,
      notif: true,
      city: 'Душанбе',
      recent: []
    };
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = Object.assign(defaults(), JSON.parse(raw));
        o.cart = o.cart.filter(function (l) { return P(l.id); });
        o.favs = o.favs.filter(function (id) { return P(id); });
        return o;
      }
    } catch (e) { /* ignore */ }
    return defaults();
  }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }

  /* Ephemeral UI state */
  var ui = {
    cat: {},
    pqty: {},
    acc: 'cover',
    q: '',
    calcTab: 'cable',
    calc: {
      cable: { phase: 1, mat: 'cu', power: 5, len: 25 },
      tray: { kind: 'perf', n: 8, d: 16, len: 30 },
      brk: { phase: 1, power: 3.5 }
    },
    co: { who: 'person', name: '', phone: '', company: '', inn: '', how: 'delivery', address: '', slot: 'today', pay: 'card', comment: '', err: {} }
  };
  function catState(id) {
    return ui.cat[id] || (ui.cat[id] = { sub: 'all', f: { stock: false, hit: false, 'new': false, sale: false }, sort: 'pop' });
  }

  /* =========================================================
     Cart
     ========================================================= */
  function stepOf(p) { return p.step || 1; }
  function inCart(id) {
    for (var i = 0; i < S.cart.length; i++) if (S.cart[i].id === id) return S.cart[i].qty;
    return 0;
  }
  function setCart(id, qty) {
    qty = Math.max(0, Math.round(qty));
    var i = S.cart.findIndex(function (l) { return l.id === id; });
    if (qty === 0) { if (i >= 0) S.cart.splice(i, 1); }
    else if (i >= 0) S.cart[i].qty = qty;
    else S.cart.push({ id: id, qty: qty });
    save();
    afterCart(id);
  }
  function cartSum() { return S.cart.reduce(function (s, l) { return s + P(l.id).price * l.qty; }, 0); }
  function haptic() { if (!ios() && navigator.vibrate) { try { navigator.vibrate(8); } catch (e) { /* ignore */ } } }

  /* =========================================================
     Small components
     ========================================================= */
  function unitLabel(p) { return p.unit === 'м' ? 'за метр' : 'за шт.'; }
  function unitShort(p) { return p.unit === 'м' ? '/ м' : '/ шт.'; }
  function stockText(p) { return p.stock > 0 ? 'В наличии ' + num(p.stock) + ' ' + p.unit : 'Нет в наличии'; }
  function salePct(p) { return p.old ? Math.round((1 - p.price / p.old) * 100) : 0; }
  function deliveryWhen() { return S.city === 'Душанбе' ? 'в течение 24 часов' : 'за 48 часов'; }

  function tagHTML(p) {
    if (p.tags.indexOf('sale') >= 0 && p.old) return '<span class="tag tag-sale">−' + salePct(p) + '%</span>';
    if (p.tags.indexOf('new') >= 0) return '<span class="tag tag-new">Новинка</span>';
    if (p.tags.indexOf('hit') >= 0) return '<span class="tag tag-hit">Хит</span>';
    return '';
  }
  function thumb(p, cls) {
    cls = cls || '';
    if (!p.img) return '<span class="thumb glyph ' + cls + '">' + ic('box') + '</span>';
    var im = D.img[p.img];
    return '<span class="thumb ' + im.mode + ' ' + cls + '"><img src="' + im.thumb + '" alt="" loading="lazy" decoding="async"></span>';
  }
  function stepper(id, q, unit, cls) {
    var p = P(id);
    var atMin = q <= stepOf(p);
    return '<span class="stepper ' + (cls || '') + '">' +
      '<button type="button" data-act="dec" data-id="' + id + '" aria-label="' + (atMin ? 'Удалить' : 'Уменьшить') + '">' + ic(atMin ? 'trash' : 'minus', { w: 2.2 }) + '</button>' +
      '<span class="stepper-v">' + num(q) + ' ' + unit + '</span>' +
      '<button type="button" data-act="inc" data-id="' + id + '" aria-label="Увеличить">' + ic('plus', { w: 2.2 }) + '</button></span>';
  }
  function ctl(p, wide) {
    var q = inCart(p.id);
    var inner;
    if (p.stock <= 0) {
      inner = '<button type="button" class="add-btn is-off" data-act="notify" data-id="' + p.id + '" aria-label="Сообщить о поступлении">' + ic('bell') + (wide ? '<span>Сообщить</span>' : '') + '</button>';
    } else if (!q) {
      inner = '<button type="button" class="add-btn" data-act="add" data-id="' + p.id + '" aria-label="В корзину: ' + esc(p.name) + '">' + ic('plus', { w: 2.2 }) + (wide ? '<span>В корзину</span>' : '') + '</button>';
    } else inner = stepper(p.id, q, p.unit);
    return '<span class="ctl" data-ctl="' + p.id + '"' + (wide ? ' data-wide="1"' : '') + '>' + inner + '</span>';
  }
  function productRow(p) {
    return '<article class="prow">' +
      '<a class="prow-media" href="#/p/' + p.id + '" aria-label="' + esc(p.name) + '">' + thumb(p) + tagHTML(p) + '</a>' +
      '<div class="prow-body">' +
        '<a class="prow-name" href="#/p/' + p.id + '">' + esc(p.name) + '</a>' +
        '<span class="prow-meta"><span class="' + (p.stock > 0 ? 'ok' : 'bad') + '">' + stockText(p) + '</span> · ' + p.id + '</span>' +
        '<span class="price"><b>' + money(p.price) + '</b><span class="u">' + unitShort(p) + '</span>' + (p.old ? '<s>' + money(p.old) + '</s>' : '') + '</span>' +
      '</div>' + ctl(p) + '</article>';
  }
  function tile(p) {
    return '<article class="ptile">' +
      '<a class="ptile-media" href="#/p/' + p.id + '" aria-label="' + esc(p.name) + '">' + thumb(p) + tagHTML(p) + '</a>' +
      '<div class="ptile-body">' +
        '<a class="ptile-name" href="#/p/' + p.id + '">' + esc(p.name) + '</a>' +
        '<span class="ptile-stock ' + (p.stock > 0 ? 'ok' : 'bad') + '">' + stockText(p) + '</span>' +
        '<span class="price"><b>' + money(p.price) + '</b><span class="u">' + unitShort(p) + '</span></span>' +
      '</div>' + ctl(p, true) + '</article>';
  }
  function secHead(title, link, href) {
    return '<div class="sec-h"><h2>' + title + '</h2>' + (link ? '<a href="' + href + '" class="sec-link">' + link + '</a>' : '') + '</div>';
  }
  function seg(name, opts, val, cls) {
    var i = Math.max(0, opts.findIndex(function (o) { return String(o[0]) === String(val); }));
    var btns = opts.map(function (o, k) {
      var on = k === i;
      return '<button type="button" role="radio" aria-checked="' + on + '" data-act="seg" data-name="' + name + '" data-v="' + o[0] + '" data-k="' + k + '">' +
        (!ios() && on ? ic('check') : '') + '<span>' + o[1] + '</span></button>';
    }).join('');
    return '<div class="seg ' + (cls || '') + '" role="radiogroup" style="--n:' + opts.length + ';--i:' + i + '">' + btns +
      (ios() ? '<span class="seg-thumb" aria-hidden="true"></span>' : '') + '</div>';
  }
  function chip(label, on, act, data, icon) {
    return '<button type="button" class="chip' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-act="' + act + '" ' + (data || '') + '>' +
      (!ios() && on ? ic('check') : (icon ? ic(icon) : '')) + '<span>' + label + '</span></button>';
  }
  function switchCtl(on, act, label) {
    return '<button type="button" class="switch" role="switch" aria-checked="' + on + '" aria-label="' + label + '" data-act="' + act + '">' +
      '<span class="switch-thumb">' + (!ios() && on ? ic('check') : '') + '</span></button>';
  }
  function cell(o) {
    var tag = o.href ? 'a' : (o.act ? 'button' : 'div');
    var attrs = o.href ? 'href="' + o.href + '"' + (/^https?:/.test(o.href) ? ' target="_blank" rel="noopener"' : '') :
      (o.act ? 'type="button" data-act="' + o.act + '" ' + (o.data || '') : '');
    var chev = o.chevron !== false && (o.href || o.act);
    return '<' + tag + ' class="cell ' + (o.cls || '') + '" ' + attrs + '>' +
      (o.icon ? '<span class="cell-ic">' + ic(o.icon) + '</span>' : '') +
      '<span class="cell-t"><span class="cell-title">' + o.title + '</span>' + (o.sub ? '<span class="cell-sub">' + o.sub + '</span>' : '') + '</span>' +
      (o.right ? '<span class="cell-r">' + o.right + '</span>' : '') +
      (chev ? '<span class="cell-chev">' + ic('chevR') + '</span>' : '') + '</' + tag + '>';
  }
  function nav(o) {
    o = o || {};
    if (ios()) {
      return '<header class="nav' + (o.large ? ' has-large' : '') + (o.media ? ' over-media' : '') + '">' +
        '<div class="nav-l">' + (o.back ? '<button type="button" class="glass-btn" data-act="back" aria-label="Назад">' + ic('back', { w: 2.2 }) + '</button>' : (o.left || '')) + '</div>' +
        '<div class="nav-title">' + (o.title ? esc(o.title) : '') + '</div>' +
        '<div class="nav-r">' + (o.actions || '') + '</div></header>';
    }
    return '<header class="appbar' + (o.media ? ' over-media' : '') + '">' +
      (o.back ? '<button type="button" class="icon-btn" data-act="back" aria-label="Назад">' + ic('back') + '</button>' : (o.left || '')) +
      '<h1 class="appbar-title">' + (o.title ? esc(o.title) : '') + '</h1>' +
      '<div class="appbar-r">' + (o.actions || '') + '</div></header>';
  }
  function navBtns(list) {
    function b(x) {
      return '<button type="button" class="' + (ios() ? 'glass-btn' : 'icon-btn') + ' ' + (x[4] || '') + '" data-act="' + x[2] + '" ' + (x[3] || '') +
        ' aria-label="' + x[1] + '">' + ic(x[0], x[5]) + '</button>';
    }
    if (!list.length) return '';
    if (ios() && list.length > 1) return '<div class="glass-group">' + list.map(b).join('') + '</div>';
    return list.map(b).join('');
  }
  function largeTitle(t, sub) {
    if (ios()) return '<div class="lt"><h1 class="large-title">' + esc(t) + '</h1>' + (sub ? '<p class="lt-sub">' + sub + '</p>' : '') + '</div>';
    return sub ? '<p class="lt-sub">' + sub + '</p>' : '';
  }
  function empty(icon, title, text, btn) {
    return '<div class="empty">' + (icon ? '<span class="empty-ic">' + ic(icon) + '</span>' : '') +
      '<h2>' + title + '</h2><p>' + text + '</p>' + (btn || '') + '</div>';
  }
  function searchEntry() {
    return '<div class="search-entry"><a class="search-hit" href="#/search">' + ic('search') +
      '<span>Кабель, лоток или артикул</span></a>' +
      '<button type="button" class="search-scan" data-act="scan" aria-label="Сканировать штрихкод">' + ic('scan') + '</button></div>';
  }

  /* =========================================================
     Screens
     ========================================================= */

  /* ---------- Home ---------- */
  var SHY = {
    lotki: 'Кабеле&shy;несущие системы',
    nizkovolt: 'Низко&shy;вольтное оборудование',
    rozetki: 'Электро&shy;установочные изделия',
    montazh: 'Электро&shy;монтажная продукция',
    molniya: 'Молние&shy;защита и&nbsp;заземление'
  };
  function banners() {
    var slides = [
      '<a class="banner b-dark" href="#/c/gen"><img class="b-photo" src="assets/img/hero-service.jpg" alt="">' +
        '<span class="b-shade"></span><span class="b-txt"><span class="b-eyebrow">Сервис-центр ДГУ</span>' +
        '<span class="b-title">Установка, обслуживание и&nbsp;ремонт генераторов</span><span class="b-btn">Генераторы AKSA</span></span></a>',
      '<a class="banner b-full" href="#/catalog"><img class="b-photo" src="assets/img/nurek.jpg" alt="">' +
        '<span class="b-shade"></span><span class="b-txt"><span class="b-eyebrow">ТЭК · Точикэлектрокомплект</span>' +
        '<span class="b-title">Электротехника для объектов Таджикистана</span><span class="b-btn">Открыть каталог</span></span></a>',
      '<a class="banner b-yellow" href="#/c/lotki?sub=perf"><img class="b-photo" src="assets/img/tray.jpg" alt="">' +
        '<span class="b-txt"><span class="b-eyebrow">Кабельные лотки ДКС</span>' +
        '<span class="b-title">Перфорированные лотки с&nbsp;гарантией 5&nbsp;лет</span><span class="b-btn">Смотреть</span></span></a>'
    ];
    return '<div class="banners-wrap"><div class="banners" data-sx="banners">' + slides.join('') + '</div>' +
      '<div class="dots" aria-hidden="true">' + slides.map(function (_, i) { return '<span' + (i ? '' : ' class="on"') + '></span>'; }).join('') + '</div></div>';
  }
  function homeHTML() {
    var hits = D.products.filter(function (p) { return p.tags.indexOf('hit') >= 0 && !p.acc; });
    var news = D.products.filter(function (p) { return p.tags.indexOf('new') >= 0 && !p.acc; });
    var top = ios()
      ? '<div class="home-top"><img class="home-logo" src="assets/img/logo.png" alt="ТЭК — Точикэлектрокомплект">' +
        '<div class="home-top-r"><button type="button" class="glass-pill" data-act="city">' + ic('pin') + '<span>' + esc(S.city) + '</span></button>' +
        '<button type="button" class="glass-btn" data-act="notifs" aria-label="Уведомления">' + ic('bell') + '<span class="dot"></span></button></div></div>'
      : '<div class="home-top"><img class="home-logo" src="assets/img/logo.png" alt="ТЭК — Точикэлектрокомплект">' +
        '<button type="button" class="city-btn" data-act="city">' + esc(S.city) + ic('chevD') + '</button>' +
        '<button type="button" class="icon-btn" data-act="notifs" aria-label="Уведомления">' + ic('bell') + '<span class="dot"></span></button></div>';
    var calcs = [['cable', 'cable', 'Сечение кабеля'], ['tray', 'tray', 'Подбор лотка'], ['brk', 'breaker', 'Номинал автомата']];
    return (ios() ? '<header class="nav nav-blank"></header>' : '<header class="appbar appbar-blank"></header>') +
      '<div class="scroll">' + top + searchEntry() + banners() +
      secHead('Категории', 'Все', '#/catalog') +
      '<div class="hscroll cats-strip" data-sx="cats">' + D.cats.map(function (c) {
        return '<a class="cat-tile" href="#/c/' + c.id + '"><span class="cat-tile-name">' + (SHY[c.id] || esc(c.name)) + '</span><img src="' + c.img + '" alt="" loading="lazy"></a>';
      }).join('') + '</div>' +
      secHead('Калькуляторы', 'Все', '#/calc') +
      '<div class="calc-quick">' + calcs.map(function (c) {
        return '<a class="cq" href="#/calc?t=' + c[0] + '" data-anim="tab"><span class="cq-ic">' + ic(c[1]) + '</span><span class="cq-t">' + c[2] + '</span></a>';
      }).join('') + '</div>' +
      secHead('Хиты продаж', 'Все', '#/c/lotki') +
      '<div class="hscroll tiles" data-sx="hits">' + hits.map(tile).join('') + '</div>' +
      secHead('Новинки') +
      '<div class="hscroll tiles" data-sx="new">' + news.map(tile).join('') + '</div>' +
      secHead('Почему ТЭК') +
      '<div class="usp">' + D.usp.map(function (u) { return '<div class="usp-i"><span class="usp-ic">' + ic(u[0]) + '</span><span>' + u[1] + '</span></div>'; }).join('') + '</div>' +
      secHead('Новости') +
      '<div class="hscroll news" data-sx="news">' + D.news.map(function (n, i) {
        return '<button type="button" class="news-card" data-act="news" data-i="' + i + '"><span class="news-tag">' + n.tag + ' · ' + n.date + '</span><span class="news-t">' + esc(n.title) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="group contacts">' +
        cell({ icon: 'phone', title: D.contacts.phone, sub: D.contacts.hours, href: 'tel:' + D.contacts.tel }) +
        cell({ icon: 'store', title: 'Магазин ТЭК', sub: D.contacts.shop, chevron: false }) +
      '</div></div>';
  }
  function homeMount(el) {
    var b = $('.banners', el), dots = $$('.dots span', el);
    if (!b || !dots.length) return;
    function stepW() { var s = b.firstElementChild; return s ? s.offsetWidth + 10 : b.clientWidth; }
    function idx() { return Math.round(b.scrollLeft / stepW()); }
    b.addEventListener('scroll', function () {
      var i = idx();
      dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
    }, { passive: true });
    var paused = false;
    b.addEventListener('pointerdown', function () { paused = true; });
    var t = setInterval(function () {
      if (paused || document.hidden || !b.isConnected) return;
      var i = (idx() + 1) % dots.length;
      b.scrollTo({ left: i * stepW(), behavior: reduceMotion ? 'auto' : 'smooth' });
    }, 5000);
    el._unmount = function () { clearInterval(t); };
  }

  /* ---------- Catalogue ---------- */
  function catalogHTML() {
    return nav({ title: 'Каталог', large: true }) +
      '<div class="scroll">' + largeTitle('Каталог') + searchEntry() +
      '<div class="group cats-list">' + D.cats.map(function (c) {
        var n = D.products.filter(function (p) { return p.cat === c.id && !p.acc; }).length;
        return '<a class="cell cat-cell" href="#/c/' + c.id + '"><span class="cat-cell-img"><img src="' + c.img + '" alt="" loading="lazy"></span>' +
          '<span class="cell-t"><span class="cell-title">' + esc(c.name) + '</span><span class="cell-sub">' +
          (n ? n + ' ' + plural(n, 'товар', 'товара', 'товаров') : 'Подключится из 1С') + '</span></span>' +
          '<span class="cell-chev">' + ic('chevR') + '</span></a>';
      }).join('') + '</div>' +
      secHead('Бренды') +
      '<div class="chips wrap">' + ['ДКС', 'AKSA', 'Prysmian', 'Hasçelik Kablo', 'HES Kablo'].map(function (b) {
        return '<a class="chip" href="#/search?q=' + encodeURIComponent(b) + '"><span>' + b + '</span></a>';
      }).join('') + '</div></div>';
  }

  var SORTS = [['pop', 'По популярности'], ['cheap', 'Сначала дешевле'], ['exp', 'Сначала дороже'], ['stock', 'Больше в наличии']];
  function filtered(catId) {
    var st = catState(catId);
    var list = D.products.filter(function (p) { return p.cat === catId && !p.acc && (st.sub === 'all' || p.sub === st.sub); });
    if (st.f.stock) list = list.filter(function (p) { return p.stock > 0; });
    ['hit', 'new', 'sale'].forEach(function (k) { if (st.f[k]) list = list.filter(function (p) { return p.tags.indexOf(k) >= 0; }); });
    var s = st.sort;
    return list.slice().sort(function (a, b) {
      if (s === 'cheap') return a.price - b.price;
      if (s === 'exp') return b.price - a.price;
      if (s === 'stock') return b.stock - a.stock;
      return a.rank - b.rank;
    });
  }
  function categoryList(catId) {
    var list = filtered(catId), st = catState(catId);
    var sortName = SORTS.filter(function (x) { return x[0] === st.sort; })[0][1];
    if (!list.length) {
      return empty('search', 'Ничего не найдено', 'Попробуйте убрать часть фильтров.',
        '<button type="button" class="btn btn-secondary" data-act="flt-reset" data-cat="' + catId + '">Сбросить фильтры</button>');
    }
    return '<div class="list-meta"><span>' + list.length + ' ' + plural(list.length, 'товар', 'товара', 'товаров') + '</span>' +
      '<button type="button" class="link-btn" data-act="sort" data-cat="' + catId + '">' + ic('sort') + '<span>' + sortName + '</span></button></div>' +
      '<div class="plist">' + list.map(productRow).join('') + '</div>';
  }
  function categoryHTML(r) {
    var c = D.cats.filter(function (x) { return x.id === r.params.cat; })[0] || D.cats[0];
    var st = catState(c.id);
    var all = D.products.filter(function (p) { return p.cat === c.id && !p.acc; });
    if (!all.length) {
      return nav({ back: true, title: c.name, large: true }) +
        '<div class="scroll">' + largeTitle(c.name) +
        '<div class="cat-empty"><img src="' + c.img + '" alt=""><h2>Раздел появится после подключения к 1С</h2>' +
        '<p>В прототипе наполнены разделы, где у товаров есть реальные фотографии:</p><div class="chips wrap center">' +
        ['kabeli', 'lotki', 'gen'].map(function (id) {
          return '<a class="chip" href="#/c/' + id + '"><span>' + D.cats.filter(function (x) { return x.id === id; })[0].name + '</span></a>';
        }).join('') + '</div></div></div>';
    }
    var actions = navBtns([['search', 'Поиск', 'go-search'], ['sort', 'Сортировка', 'sort', 'data-cat="' + c.id + '"']]);
    var subs = D.subs[c.id];
    var f = st.f;
    return nav({ back: true, title: c.name, large: true, actions: actions }) +
      '<div class="scroll">' + largeTitle(c.name) +
      (subs ? '<div class="chips" data-sx="subs">' + subs.map(function (s) {
        return chip(s.name, st.sub === s.id, 'sub', 'data-v="' + s.id + '" data-cat="' + c.id + '"');
      }).join('') + '</div>' : '') +
      '<div class="chips chips-f" data-sx="flt">' +
        chip('В наличии', f.stock, 'flt', 'data-v="stock" data-cat="' + c.id + '"') +
        chip('Хит продаж', f.hit, 'flt', 'data-v="hit" data-cat="' + c.id + '"') +
        chip('Новинка', f['new'], 'flt', 'data-v="new" data-cat="' + c.id + '"') +
        chip('Распродажа', f.sale, 'flt', 'data-v="sale" data-cat="' + c.id + '"') +
      '</div><div data-region="list">' + categoryList(c.id) + '</div></div>';
  }

  /* ---------- Product ---------- */
  function buyBar(p) {
    if (p.stock <= 0) {
      return '<button type="button" class="btn btn-primary btn-wide" data-act="notify" data-id="' + p.id + '">' + ic('bell') + '<span>Сообщить о поступлении</span></button>';
    }
    var q = ui.pqty[p.id] || stepOf(p);
    var have = inCart(p.id);
    return '<span class="qty-box">' +
        '<button type="button" data-act="pq-dec" data-id="' + p.id + '" aria-label="Уменьшить">' + ic('minus', { w: 2.2 }) + '</button>' +
        '<label class="qty-in"><input type="text" inputmode="numeric" value="' + q + '" data-in="pq" data-id="' + p.id + '" aria-label="Количество, ' + p.unit + '"><span>' + p.unit + '</span></label>' +
        '<button type="button" data-act="pq-inc" data-id="' + p.id + '" aria-label="Увеличить">' + ic('plus', { w: 2.2 }) + '</button>' +
      '</span>' +
      '<button type="button" class="btn btn-primary buy-btn" data-act="buy" data-id="' + p.id + '">' +
        '<span class="buy-l1">' + (have ? 'Ещё в корзину' : 'В корзину') + '</span>' +
        '<span class="buy-l2" data-region="buy-sum">' + money(p.price * q) + '</span></button>';
  }
  function accBlock() {
    var items = D.products.filter(function (p) { return p.acc === ui.acc; });
    var kinds = D.accKinds.map(function (k) { return [k.id, k.name]; });
    return '<h2 class="pd-h">Комплектующие</h2>' +
      (ios() ? '<div class="pd-seg">' + seg('acc', kinds, ui.acc, 'seg-acc') + '</div>'
        : '<div class="chips flush">' + kinds.map(function (k) { return chip(k[1], ui.acc === k[0], 'acc', 'data-v="' + k[0] + '"'); }).join('') + '</div>') +
      '<div class="group acc-list">' + items.map(function (a) {
        return '<div class="cell acc-cell"><span class="cell-t"><span class="cell-title">' + esc(a.name) + '</span>' +
          '<span class="cell-sub">' + money(a.price) + ' ' + unitShort(a) + ' · ' + stockText(a) + '</span></span>' + ctl(a) + '</div>';
      }).join('') + '</div>';
  }
  function productHTML(r) {
    var p = P(r.params.id);
    if (!p) return notFoundHTML();
    var im = p.img ? D.img[p.img] : null;
    var fav = S.favs.indexOf(p.id) >= 0;
    var fam = p.fam ? D.fam[p.fam] : null;
    var actions = navBtns([
      ['share', 'Поделиться', 'share', 'data-id="' + p.id + '"'],
      ['heart', fav ? 'Убрать из избранного' : 'В избранное', 'fav', 'data-id="' + p.id + '"', fav ? 'is-fav' : '', { fill: fav }]
    ]);
    return nav({ back: true, title: p.name, large: true, media: true, actions: actions }) +
      '<div class="scroll" data-title-at="260">' +
      '<div class="pd-media ' + (im ? im.mode : 'glyph') + '">' + (im ? '<img src="' + im.big + '" alt="' + esc(p.name) + '">' : ic('box')) + '</div>' +
      '<div class="pd-body">' +
        '<p class="pd-brand">' + esc(p.brand) + ' · Код ' + p.id + '</p>' +
        '<h1 class="pd-title">' + esc(p.name) + '</h1>' +
        '<div class="pd-price"><b>' + money(p.price) + '</b><span>' + unitLabel(p) + '</span>' +
          (p.old ? '<s>' + money(p.old) + '</s><span class="tag tag-sale inline">−' + salePct(p) + '%</span>' : '') + '</div>' +
        '<p class="pd-stock ' + (p.stock > 0 ? 'ok' : 'bad') + '">' + ic(p.stock > 0 ? 'check' : 'info', { w: 2.2 }) +
          '<span>' + (p.stock > 0 ? 'В Душанбе ' + num(p.stock) + ' ' + p.unit + ' · доставка ' + deliveryWhen() : 'Нет в наличии — сообщим о поступлении') + '</span></p>' +
        (fam && fam.length > 1 ? '<h2 class="pd-h">' + D.famLabel[p.fam] + '</h2><div class="chips flush var-chips" data-sx="var">' + fam.map(function (id) {
          var v = P(id);
          return chip(v.v, v.id === p.id, 'variant', 'data-id="' + v.id + '"');
        }).join('') + '</div>' : '') +
        '<div class="group pd-delivery">' +
          cell({ icon: 'truck', title: 'Доставка', sub: S.city + ': ' + deliveryWhen() + ' с момента заказа', chevron: false }) +
          cell({ icon: 'store', title: 'Самовывоз из магазина', sub: 'Рынок Кушониён, магазин #327 · ' + D.contacts.hours, chevron: false }) +
        '</div>' +
        '<h2 class="pd-h">Характеристики</h2>' +
        '<dl class="specs">' + p.specs.map(function (s) { return '<div><dt>' + s[0] + '</dt><dd>' + esc(s[1]) + '</dd></div>'; }).join('') + '</dl>' +
        (p.desc ? '<p class="pd-desc">' + esc(p.desc) + '</p>' : '') +
        (p.cat === 'lotki' && !p.acc ? '<div data-region="acc">' + accBlock() + '</div>' : '') +
      '</div></div>' +
      '<div class="buybar" data-region="buy">' + buyBar(p) + '</div>';
  }

  /* ---------- Search ---------- */
  function norm(s) {
    return String(s).toLowerCase().replace(/ё/g, 'е').replace(/[х×]/g, 'x').replace(/[(),.\-]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function searchResults(q) {
    var nq = norm(q || '');
    if (!nq) {
      var pop = ['лоток перфорированный', 'ВВГнг 3x6', 'AKSA', 'лоток лестничный', 'Prysmian'];
      return (S.recent.length ? '<h2 class="form-h">Недавние</h2><div class="chips wrap">' + S.recent.map(function (x) {
          return chip(esc(x), false, 'search-pick', 'data-v="' + esc(x) + '"', 'history');
        }).join('') + '</div>' : '') +
        '<h2 class="form-h">Часто ищут</h2><div class="chips wrap">' + pop.map(function (x) {
          return chip(esc(x), false, 'search-pick', 'data-v="' + esc(x) + '"', 'search');
        }).join('') + '</div>';
    }
    var words = nq.split(' ');
    var res = D.products.filter(function (p) {
      if (p.acc) return false;
      var hay = norm(p.name + ' ' + p.brand + ' ' + p.id);
      return words.every(function (w) { return hay.indexOf(w) >= 0; });
    });
    if (!res.length) return empty('search', 'Ничего не нашли', 'Проверьте написание или поищите по артикулу.', '');
    return '<div class="list-meta"><span>Найдено: ' + res.length + '</span></div><div class="plist">' + res.map(productRow).join('') + '</div>';
  }
  function searchHTML() {
    var q = ui.q;
    var field = '<label class="sfield">' + ic('search') +
      '<input type="search" placeholder="Кабель, лоток или артикул" value="' + esc(q) + '" data-in="search" enterkeyhint="search" aria-label="Поиск по каталогу" autocomplete="off">' +
      '<button type="button" class="sfield-clear' + (q ? '' : ' hide') + '" data-act="search-clear" aria-label="Очистить">' + ic('close', { w: 2.2 }) + '</button></label>';
    var head = ios()
      ? '<header class="nav nav-search"><div class="nav-l"><button type="button" class="glass-btn" data-act="back" aria-label="Назад">' + ic('back', { w: 2.2 }) + '</button></div>' + field + '</header>'
      : '<header class="appbar appbar-search"><div class="sbar-md"><button type="button" class="icon-btn" data-act="back" aria-label="Назад">' + ic('back') + '</button>' + field + '</div></header>';
    return head + '<div class="scroll"><div data-region="results">' + searchResults(q) + '</div></div>';
  }

  /* ---------- Calculators ---------- */
  var CU = [[1.5, 19], [2.5, 25], [4, 35], [6, 42], [10, 55], [16, 75], [25, 95], [35, 120], [50, 145]];
  var AL = [[2.5, 19], [4, 27], [6, 32], [10, 42], [16, 60], [25, 75], [35, 90], [50, 110]];
  var BRK = [6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125];
  function current(kw, phase) { return phase === 1 ? kw * 1000 / (220 * 0.95) : kw * 1000 / (Math.sqrt(3) * 380 * 0.95); }
  function cableCalc(c) {
    var I = current(c.power, c.phase);
    var br = BRK.filter(function (b) { return b >= I; })[0] || null;
    var tbl = c.mat === 'cu' ? CU : AL, rho = c.mat === 'cu' ? 0.0175 : 0.028;
    var U = c.phase === 1 ? 220 : 380, k = c.phase === 1 ? 2 : Math.sqrt(3);
    for (var i = 0; i < tbl.length; i++) {
      var s = tbl[i][0], drop = k * rho * c.len * I / s / U * 100;
      if (br && tbl[i][1] >= br && drop <= 5) return { I: I, br: br, s: s, drop: drop };
    }
    return { I: I, br: br, s: null, drop: null };
  }
  function rangeRow(name, label, v, min, max, step, unit, hint) {
    var pc = (v - min) / (max - min) * 100;
    return '<div class="frow frow-range"><div class="frange-head"><label for="r-' + name + '" class="flabel">' + label + '</label>' +
      '<span class="fval" data-val="' + name + '">' + num(v) + ' ' + unit + '</span></div>' +
      '<input id="r-' + name + '" type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + v + '" data-in="range" data-name="' + name + '" data-unit="' + unit + '" style="--p:' + pc + '%">' +
      (hint ? '<span class="fhint">' + hint + '</span>' : '') + '</div>';
  }
  function recoCard(p, qty, note) {
    return '<article class="reco"><a class="reco-media" href="#/p/' + p.id + '" aria-label="' + esc(p.name) + '">' + thumb(p) + '</a>' +
      '<div class="reco-body"><span class="reco-eyebrow">Подходит из каталога</span>' +
      '<a class="reco-name" href="#/p/' + p.id + '">' + esc(p.name) + '</a><span class="reco-note">' + note + '</span>' +
      '<span class="reco-price">' + num(qty) + ' ' + p.unit + ' × ' + money(p.price) + ' = <b>' + money(qty * p.price) + '</b></span></div></article>' +
      '<div class="pad"><button type="button" class="btn btn-primary btn-wide" data-act="calc-add" data-id="' + p.id + '" data-q="' + qty + '">' + ic('cart') +
      '<span>Добавить ' + num(qty) + ' ' + p.unit + ' в корзину</span></button></div>';
  }
  function leadCard(what, note) {
    return '<article class="reco lead"><span class="reco-ic">' + ic('chat') + '</span><div class="reco-body"><span class="reco-eyebrow">Подбор менеджером</span>' +
      '<span class="reco-name">' + esc(what) + '</span><span class="reco-note">' + (note || 'Менеджер подберёт товар и пришлёт счёт — заявка уйдёт в CRM.') + '</span></div></article>' +
      '<div class="pad"><button type="button" class="btn btn-primary btn-wide" data-act="lead" data-what="' + esc(what) + '">' + ic('chat') + '<span>Запросить подбор</span></button></div>';
  }
  function saveBtn(kind) {
    return '<div class="pad"><button type="button" class="btn btn-secondary btn-wide" data-act="calc-save" data-kind="' + kind + '">' + ic('save') + '<span>Сохранить расчёт</span></button></div>';
  }
  function cableSummary() {
    var c = ui.calc.cable, r = cableCalc(c);
    return (c.phase === 1 ? '220 В' : '380 В') + ', ' + num(c.power) + ' кВт, ' + c.len + ' м → ' +
      (r.s ? (c.mat === 'cu' ? 'Cu ' : 'Al ') + fmtSec(r.s) + ' мм², автомат C' + r.br : 'нужен расчёт инженера');
  }
  function cableResult() {
    var c = ui.calc.cable, r = cableCalc(c), ok = r.s != null;
    var cores = c.phase === 1 ? 3 : 5;
    var qty = Math.ceil(c.len * 1.1 / 10) * 10;
    var prod = null;
    if (ok && c.mat === 'cu') {
      prod = D.products.filter(function (p) { return p.fam === 'vvg' && p.cores === cores && p.sec >= r.s; })
        .sort(function (a, b) { return a.sec - b.sec; })[0] || null;
    }
    var html = '<section class="result" aria-live="polite">' +
      '<div class="res-main"><span class="res-label">Рекомендуемое сечение</span><span class="res-big">' + (ok ? fmtSec(r.s) : '—') + '<small> мм²</small></span></div>' +
      '<div class="res-grid"><div><span>Ток</span><b>' + num(r.I) + ' А</b></div><div><span>Автомат</span><b>' + (r.br ? 'C' + r.br : '—') + '</b></div>' +
      '<div><span>Падение U</span><b>' + (ok ? num(r.drop) + ' %' : '—') + '</b></div></div>' +
      (!ok ? '<p class="res-note">Нагрузка выше типовых сечений — нужен расчёт инженера.</p>' : '') + '</section>';
    if (prod) {
      html += recoCard(prod, qty, prod.sec > r.s
        ? 'Ближайший в наличии: ' + cores + '×' + fmtSec(prod.sec) + ' мм² (расчёт — ' + fmtSec(r.s) + ' мм²), запас 10%'
        : 'В наличии · длина с запасом 10% на монтаж');
    } else {
      html += leadCard(ok ? (c.mat === 'cu' ? 'Кабель ВВГнг(А)-LS ' : 'Кабель АВВГ ') + cores + '×' + fmtSec(r.s) + ' мм², ' + qty + ' м'
        : 'Кабель под нагрузку ' + num(c.power) + ' кВт, ' + c.len + ' м');
    }
    return html + saveBtn('cable');
  }
  function calcCable() {
    var c = ui.calc.cable;
    return '<div class="group form">' +
      '<div class="frow"><span class="flabel">Сеть</span>' + seg('c-phase', [[1, '1ф · 220 В'], [3, '3ф · 380 В']], c.phase, 'seg-sm') + '</div>' +
      '<div class="frow"><span class="flabel">Жилы</span>' + seg('c-mat', [['cu', 'Медь'], ['al', 'Алюминий']], c.mat, 'seg-sm') + '</div>' +
      rangeRow('c-power', 'Мощность нагрузки', c.power, 0.5, 30, 0.5, 'кВт') +
      rangeRow('c-len', 'Длина линии', c.len, 5, 200, 5, 'м') +
      '</div><div data-region="calc-res">' + cableResult() + '</div>';
  }

  var TRAY_KINDS = [['perf', 'Перфорированный'], ['ladder', 'Лестничный'], ['wire', 'Проволочный'], ['solid', 'Неперфорированный']];
  function trayCalc(t) {
    var area = t.n * Math.PI * t.d * t.d / 4;
    var need = area / 0.4;
    var fam = D.fam['tray-' + t.kind].map(P).slice().sort(function (a, b) { return a.w * a.h - b.w * b.h; });
    var pick = fam.filter(function (p) { return p.w * p.h >= need; })[0] || null;
    var pieces = Math.ceil(t.len / 3);
    return { area: area, need: need, pick: pick, largest: fam[fam.length - 1], pieces: pieces, metres: pieces * 3,
      fill: pick ? area / (pick.w * pick.h) * 100 : null };
  }
  function traySVG(t, tr) {
    var p = tr.pick || tr.largest;
    var W = p.w, H = p.h, sc = Math.min(300 / W, 110 / Math.max(H, t.d * 1.2));
    var w = W * sc, h = H * sc, x0 = (320 - w) / 2, y0 = 132 - h;
    var cols = Math.max(1, Math.floor(W / t.d)), r = t.d * sc / 2;
    var circles = '';
    for (var i = 0; i < Math.min(t.n, 120); i++) {
      var row = Math.floor(i / cols), col = i % cols;
      var cx = x0 + r + col * 2 * r + (W - cols * t.d) * sc / 2;
      var cy = y0 + h - r - row * 2 * r;
      circles += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + Math.max(1.5, r - 0.6).toFixed(1) + '"/>';
    }
    return '<svg class="tray-svg' + (tr.pick ? '' : ' over') + '" viewBox="0 0 320 144" role="img" aria-label="Сечение лотка ' + W + '×' + H + ' мм с ' + t.n + ' кабелями">' +
      '<g class="cables">' + circles + '</g>' +
      '<path class="tray-u" d="M' + x0 + ' ' + y0 + 'V' + (y0 + h) + 'H' + (x0 + w) + 'V' + y0 + '"/>' +
      '<text x="160" y="142" text-anchor="middle">' + W + ' × ' + H + ' мм</text></svg>';
  }
  function trayResult() {
    var t = ui.calc.tray, r = trayCalc(t);
    var html = '<section class="result" aria-live="polite">' + traySVG(t, r) +
      '<div class="res-grid"><div><span>Заполнение</span><b>' + (r.fill ? num(r.fill) + ' %' : '> 40 %') + '</b></div>' +
      '<div><span>Лотков по 3 м</span><b>' + r.pieces + ' шт.</b></div><div><span>Всего</span><b>' + r.metres + ' м</b></div></div>' +
      '<p class="res-note">Подбор по коэффициенту заполнения 40% сечения лотка.</p></section>';
    if (r.pick) {
      html += recoCard(r.pick, r.metres, r.pick.w + '×' + r.pick.h + ' мм · ' + r.pieces + ' лотков по 3 м');
    } else {
      html += leadCard(t.n + ' кабелей Ø' + t.d + ' мм — нужен лоток шире или несколько трасс', 'Менеджер предложит конфигурацию трассы и пришлёт счёт — заявка уйдёт в CRM.');
    }
    return html + saveBtn('tray');
  }
  function calcTray() {
    var t = ui.calc.tray;
    return '<div class="chips flush-pad" data-sx="tray-kind">' + TRAY_KINDS.map(function (k) {
        return chip(k[1], t.kind === k[0], 'tray-kind', 'data-v="' + k[0] + '"');
      }).join('') + '</div>' +
      '<div class="group form">' +
        rangeRow('t-n', 'Количество кабелей', t.n, 1, 60, 1, 'шт.') +
        rangeRow('t-d', 'Наружный диаметр кабеля', t.d, 6, 40, 1, 'мм', 'Указан в паспорте кабеля') +
        rangeRow('t-len', 'Длина трассы', t.len, 3, 300, 3, 'м') +
      '</div><div data-region="calc-res">' + trayResult() + '</div>';
  }
  function brkCalc(b) {
    var I = current(b.power, b.phase);
    var nom = BRK.filter(function (x) { return x >= I; })[0] || null;
    var sec = nom ? (CU.filter(function (x) { return x[1] >= nom; })[0] || [null])[0] : null;
    return { I: I, nom: nom, sec: sec, poles: b.phase === 1 ? '1P' : '3P' };
  }
  function brkResult() {
    var b = ui.calc.brk, r = brkCalc(b);
    var html = '<section class="result" aria-live="polite">' +
      '<div class="res-main"><span class="res-label">Номинал автомата</span><span class="res-big">' + (r.nom ? 'C' + r.nom : '—') + '<small> ' + r.poles + '</small></span></div>' +
      '<div class="res-grid"><div><span>Расчётный ток</span><b>' + num(r.I) + ' А</b></div><div><span>Кабель Cu от</span><b>' + (r.sec ? fmtSec(r.sec) + ' мм²' : '—') + '</b></div>' +
      '<div><span>Характеристика</span><b>C</b></div></div>' +
      '<p class="res-note">Для двигателей и насосов с большим пусковым током — характеристика D.</p></section>';
    html += leadCard(r.nom ? 'Автоматический выключатель ' + r.poles + ' C' + r.nom + ' А' : 'Вводной автомат под ' + num(b.power) + ' кВт',
      'Автоматы IEK, ABB и Schneider Electric есть на складе — менеджер подберёт серию и пришлёт счёт.');
    return html + saveBtn('brk');
  }
  function calcBrk() {
    var b = ui.calc.brk;
    return '<div class="group form">' +
      '<div class="frow"><span class="flabel">Сеть</span>' + seg('b-phase', [[1, '1ф · 220 В'], [3, '3ф · 380 В']], b.phase, 'seg-sm') + '</div>' +
      rangeRow('b-power', 'Мощность нагрузки', b.power, 0.5, 60, 0.5, 'кВт') +
      '</div><div data-region="calc-res">' + brkResult() + '</div>';
  }
  function calcHTML() {
    var t = ui.calcTab;
    var body = t === 'tray' ? calcTray() : (t === 'brk' ? calcBrk() : calcCable());
    return nav({ title: 'Калькуляторы', large: true, actions: navBtns([['history', 'Мои расчёты', 'go-calcs']]) }) +
      '<div class="scroll">' + largeTitle('Калькуляторы', 'Расчёт по ПУЭ и подбор товара из каталога') +
      '<div class="pad">' + seg('calc', [['cable', 'Кабель'], ['tray', 'Лоток'], ['brk', 'Автомат']], t, 'seg-calc') + '</div>' +
      body + '</div>';
  }

  /* ---------- Cart ---------- */
  function cartRow(l) {
    var p = P(l.id);
    var row = '<div class="crow"><a class="crow-media" href="#/p/' + p.id + '" aria-label="' + esc(p.name) + '">' + thumb(p) + '</a>' +
      '<div class="crow-body"><a class="crow-name" href="#/p/' + p.id + '">' + esc(p.name) + '</a>' +
      '<span class="crow-meta">' + money(p.price) + ' ' + unitShort(p) + '</span>' +
      '<div class="crow-foot"><b class="crow-sum">' + money(p.price * l.qty) + '</b>' + stepper(p.id, l.qty, p.unit, 'stepper-sm') + '</div></div>' +
      (!ios() ? '<button type="button" class="icon-btn crow-del" data-act="cart-del" data-id="' + p.id + '" aria-label="Удалить ' + esc(p.name) + '">' + ic('close') + '</button>' : '') +
      '</div>';
    if (!ios()) return row;
    return '<div class="swipe" data-swipe="' + p.id + '"><button type="button" class="swipe-del" data-act="cart-del" data-id="' + p.id + '">' +
      ic('trash') + '<span>Удалить</span></button><div class="swipe-c">' + row + '</div></div>';
  }
  function cartHTML() {
    var n = S.cart.length;
    if (!n) {
      return nav({ title: 'Корзина', large: true }) + '<div class="scroll">' + largeTitle('Корзина') +
        empty('cart', 'Корзина пуста', 'Добавьте товары из каталога или подберите их калькулятором.',
          '<a class="btn btn-primary" href="#/catalog" data-anim="tab">Перейти в каталог</a>') + '</div>';
    }
    var sum = cartSum();
    var actions = navBtns([['doc', 'Сохранить как смету', 'estimate'], ['trash', 'Очистить корзину', 'cart-clear']]);
    return nav({ title: 'Корзина', large: true, actions: actions }) +
      '<div class="scroll">' + largeTitle('Корзина', n + ' ' + plural(n, 'товар', 'товара', 'товаров') + ' · ' + money(sum)) +
      '<div class="group cart-list">' + S.cart.map(cartRow).join('') + '</div>' +
      (ios() ? '<p class="hint">Смахните товар влево, чтобы удалить</p>' : '') +
      '<div class="group summary">' +
        cell({ title: 'Товары (' + n + ')', right: money(sum), chevron: false }) +
        cell({ title: 'Доставка', right: deliveryWhen(), chevron: false }) +
        cell({ title: '<b>Итого</b>', right: '<b>' + money(sum) + '</b>', chevron: false }) +
      '</div><p class="hint">Стоимость доставки подтвердит менеджер. Юрлицам — оплата по счёту из 1С.</p></div>' +
      '<div class="paybar"><div class="paybar-sum"><span>Итого</span><b>' + money(sum) + '</b></div>' +
      '<a class="btn btn-primary" href="#/checkout">Оформить</a></div>';
  }

  /* ---------- Checkout ---------- */
  var PAY = { card: 'Картой онлайн', invoice: 'По счёту', cash: 'При получении' };
  function field(name, label, val, type, ac, err, ph, im) {
    return '<label class="field' + (err ? ' has-err' : '') + '"><span class="field-l">' + label + '</span>' +
      '<input type="' + type + '" name="' + name + '" value="' + esc(val) + '" data-in="co" data-name="' + name + '" autocomplete="' + ac + '"' +
      (ph ? ' placeholder="' + ph + '"' : '') + (im ? ' inputmode="' + im + '"' : '') + '>' +
      (err ? '<span class="field-err">' + err + '</span>' : '') + '</label>';
  }
  function radioCell(name, v, on, title, sub, icon) {
    return '<label class="cell radio-cell"><span class="cell-ic">' + ic(icon) + '</span>' +
      '<span class="cell-t"><span class="cell-title">' + title + '</span><span class="cell-sub">' + sub + '</span></span>' +
      '<input type="radio" name="' + name + '" value="' + v + '"' + (on ? ' checked' : '') + ' data-ch="' + name + '">' +
      '<span class="radio-ui" aria-hidden="true">' + (ios() ? ic('check', { w: 2.4 }) : '') + '</span></label>';
  }
  function checkoutHTML() {
    if (!S.cart.length) {
      return nav({ back: true, title: 'Оформление', large: true }) + '<div class="scroll">' + largeTitle('Оформление') +
        empty('cart', 'Корзина пуста', 'Добавьте товары, чтобы оформить заказ.', '<a class="btn btn-primary" href="#/catalog">В каталог</a>') + '</div>';
    }
    var c = ui.co, e = c.err, sum = cartSum();
    var slots = [['today', 'Сегодня до 18:00'], ['tm', 'Завтра 9:00–13:00'], ['ta', 'Завтра 13:00–17:00']];
    if (S.city !== 'Душанбе') slots = [['d2', 'Через 2 дня'], ['d3', 'Через 3 дня']];
    if (!slots.some(function (s) { return s[0] === c.slot; })) c.slot = slots[0][0];
    return nav({ back: true, title: 'Оформление', large: true }) +
      '<div class="scroll">' + largeTitle('Оформление заказа') +
      '<h2 class="form-h">Покупатель</h2>' +
      '<div class="pad">' + seg('co-who', [['person', 'Физлицо'], ['company', 'Юрлицо']], c.who) + '</div>' +
      '<div class="group form fields">' +
        field('name', 'Имя и фамилия', c.name, 'text', 'name', e.name, 'Как к вам обращаться') +
        field('phone', 'Телефон', c.phone, 'tel', 'tel', e.phone, '+992 __ ___ __ __', 'tel') +
        (c.who === 'company' ? field('company', 'Компания', c.company, 'text', 'organization', e.company, 'ООО «…»') +
          field('inn', 'ИНН', c.inn, 'text', 'off', e.inn, '9 цифр', 'numeric') : '') +
      '</div>' +
      '<div class="pad"><button type="button" class="link-btn" data-act="co-demo">' + ic('edit') + '<span>Заполнить демо-данными</span></button></div>' +
      '<h2 class="form-h">Получение</h2>' +
      '<div class="pad">' + seg('co-how', [['delivery', 'Доставка'], ['pickup', 'Самовывоз']], c.how) + '</div>' +
      (c.how === 'delivery'
        ? '<div class="group form fields">' + field('address', 'Адрес доставки', c.address, 'text', 'street-address', e.address, S.city + ', улица, дом') + '</div>' +
          '<div class="chips" data-sx="slots">' + slots.map(function (s) { return chip(s[1], c.slot === s[0], 'co-slot', 'data-v="' + s[0] + '"'); }).join('') + '</div>'
        : '<div class="group">' + cell({ icon: 'store', title: 'Магазин ТЭК', sub: D.contacts.shop + ' · ' + D.contacts.hours, chevron: false }) + '</div>' +
          '<p class="hint">Пришлём уведомление, когда заказ будет собран.</p>') +
      '<h2 class="form-h">Оплата</h2>' +
      '<div class="group radios">' +
        radioCell('pay', 'card', c.pay === 'card', 'Картой онлайн', 'Visa, Mastercard, Корти Милли', 'card') +
        radioCell('pay', 'invoice', c.pay === 'invoice', 'По счёту', 'Счёт сформируется в 1С' + (c.who === 'company' ? '' : ' · для юрлиц'), 'invoice') +
        radioCell('pay', 'cash', c.pay === 'cash', 'При получении', 'Наличными или картой', 'cash') +
      '</div>' +
      '<h2 class="form-h">Комментарий</h2>' +
      '<div class="group form fields"><label class="field"><span class="field-l">Для менеджера</span><textarea rows="3" data-in="co" data-name="comment" placeholder="Например: нужна резка, разгрузка на объекте">' + esc(c.comment) + '</textarea></label></div>' +
      '<h2 class="form-h">Ваш заказ</h2>' +
      '<div class="group summary">' + S.cart.map(function (l) {
        var p = P(l.id);
        return cell({ title: esc(p.name), sub: num(l.qty) + ' ' + p.unit + ' × ' + money(p.price), right: money(p.price * l.qty), chevron: false, cls: 'cell-wrap' });
      }).join('') + cell({ title: '<b>Итого</b>', right: '<b>' + money(sum) + '</b>', chevron: false }) + '</div>' +
      '<p class="hint">Это прототип: оплата и передача заказа в 1С и CRM имитируются, деньги не списываются.</p></div>' +
      '<div class="paybar paybar-solo"><div class="paybar-sum"><span>К оплате</span><b>' + money(sum) + '</b></div>' +
      '<button type="button" class="btn btn-primary" data-act="submit-order">' + (c.pay === 'card' ? 'Оплатить' : 'Подтвердить') + '</button></div>';
  }

  /* ---------- Orders ---------- */
  var STEPS = {
    delivery: ['Заказ принят', 'Собран на складе', 'Передан курьеру', 'Доставлен'],
    pickup: ['Заказ принят', 'Собран на складе', 'Готов к выдаче', 'Выдан']
  };
  var STEP_MS = 15000;
  function orderStep(o) { return o.done ? 3 : Math.min(3, Math.floor((Date.now() - o.created) / STEP_MS)); }
  function orderTotal(o) { return o.items.reduce(function (s, i) { return s + i.price * i.qty; }, 0); }
  function payStatus(o) {
    if (o.pay === 'card') return 'Оплачено картой';
    if (o.pay === 'invoice') return 'Счёт выставлен из 1С';
    return 'Оплата при получении';
  }
  function trackHTML(o) {
    var st = STEPS[o.how], k = orderStep(o);
    return '<ol class="track">' + st.map(function (s, i) {
      return '<li class="' + (i < k ? 'done' : (i === k ? 'cur' : '')) + '"><span class="track-dot">' + (i <= k ? ic('check', { w: 2.8 }) : '') + '</span>' +
        '<span class="track-t">' + s + '</span><span class="track-time">' + (i <= k ? (o.seed || o.id === D.seedOrder.id ? fmtDate(o.created) : fmtTime(o.created + i * STEP_MS)) : '') + '</span></li>';
    }).join('') + '</ol>' + (k < 3 ? '<p class="hint">В прототипе статус меняется каждые 15 секунд.</p>' : '');
  }
  function orderCard(o) {
    var k = orderStep(o), n = o.items.length;
    return '<a class="order-card" href="#/order/' + o.id + '"><span class="oc-top"><b>Заказ №' + o.id + '</b><span class="status ' + (k >= 3 ? 'st-done' : 'st-live') + '">' + STEPS[o.how][k] + '</span></span>' +
      '<span class="oc-sub">' + fmtDate(o.created) + ' · ' + n + ' ' + plural(n, 'товар', 'товара', 'товаров') + ' · ' + money(orderTotal(o)) + '</span>' +
      '<span class="oc-bar" style="--k:' + k + '"><span></span></span></a>';
  }
  function orderHTML(r) {
    var o = S.orders.filter(function (x) { return x.id === r.params.id; })[0];
    if (!o) return notFoundHTML();
    var isNew = r.q.get('new') === '1';
    var k = orderStep(o);
    return nav({ back: true, title: 'Заказ №' + o.id, large: true }) +
      '<div class="scroll">' +
      (isNew
        ? '<div class="success"><span class="success-ic">' + ic('check', { w: 2.6 }) + '</span><h1>Заказ №' + o.id + ' оформлен</h1>' +
          '<p>Менеджер свяжется с вами для подтверждения.</p><div class="sys-chips">' +
          '<span class="sys">' + ic('check', { w: 2.4 }) + 'CRM: сделка создана</span>' +
          '<span class="sys">' + ic('check', { w: 2.4 }) + '1С: товар зарезервирован</span>' +
          '<span class="sys">' + ic('check', { w: 2.4 }) + payStatus(o) + '</span></div></div>'
        : largeTitle('Заказ №' + o.id, fmtDate(o.created))) +
      '<div data-region="track">' + trackHTML(o) + '</div>' +
      '<h2 class="form-h">Получение и оплата</h2>' +
      '<div class="group">' +
        cell({ icon: o.how === 'delivery' ? 'truck' : 'store', title: o.how === 'delivery' ? 'Доставка' : 'Самовывоз', sub: esc(o.address), chevron: false }) +
        cell({ icon: o.pay === 'card' ? 'card' : (o.pay === 'invoice' ? 'invoice' : 'cash'), title: PAY[o.pay], sub: payStatus(o), chevron: false }) +
      '</div>' +
      '<h2 class="form-h">Товары</h2>' +
      '<div class="group">' + o.items.map(function (i) {
        var p = P(i.id);
        return '<a class="cell cell-prod" href="#/p/' + p.id + '">' + thumb(p, 'sm') + '<span class="cell-t"><span class="cell-title">' + esc(p.name) + '</span>' +
          '<span class="cell-sub">' + num(i.qty) + ' ' + p.unit + ' × ' + money(i.price) + '</span></span><span class="cell-r">' + money(i.qty * i.price) + '</span></a>';
      }).join('') + cell({ title: '<b>Итого</b>', right: '<b>' + money(orderTotal(o)) + '</b>', chevron: false }) + '</div>' +
      '<h2 class="form-h">Документы из 1С</h2>' +
      '<div class="group">' +
        cell({ icon: 'invoice', title: 'Счёт на оплату №' + o.id, sub: 'PDF', act: 'doc', data: 'data-doc="Счёт на оплату №' + o.id + '"' }) +
        cell({ icon: 'doc', title: 'Расходная накладная', sub: k >= 2 ? 'PDF' : 'Появится после отгрузки', act: k >= 2 ? 'doc' : '', data: 'data-doc="Расходная накладная №' + o.id + '"' }) +
      '</div>' +
      '<div class="pad btn-stack">' +
        '<a class="btn btn-secondary btn-wide" href="tel:' + D.contacts.tel + '">' + ic('phone') + '<span>Позвонить менеджеру</span></a>' +
        '<button type="button" class="btn btn-secondary btn-wide" data-act="repeat" data-id="' + o.id + '">' + ic('refresh') + '<span>Повторить заказ</span></button>' +
        (isNew ? '<a class="btn btn-primary btn-wide" href="#/home" data-anim="tab">На главную</a>' : '') +
      '</div></div>';
  }
  function ordersHTML() {
    return nav({ back: true, title: 'Заказы', large: true }) + '<div class="scroll">' + largeTitle('Заказы') +
      (S.orders.length ? '<div class="olist">' + S.orders.map(orderCard).join('') + '</div>'
        : empty('box', 'Заказов пока нет', 'Оформленные заказы появятся здесь.', '')) + '</div>';
  }

  /* ---------- Profile & lists ---------- */
  function profileHTML() {
    var active = S.orders.filter(function (o) { return orderStep(o) < 3; })[0];
    var no = S.orders.length, nf = S.favs.length, ne = S.estimates.length;
    function tileL(href, icon, title, sub) {
      return '<a class="ptl" href="' + href + '"><span class="ptl-ic">' + ic(icon) + '</span><span class="ptl-t">' + title + '</span><span class="ptl-s">' + sub + '</span></a>';
    }
    return nav({ title: 'Профиль', large: true }) +
      '<div class="scroll">' + largeTitle('Профиль') +
      '<div class="me"><span class="avatar">ФР</span><div><h2>Фируз Рахимов</h2><p>Персональные цены · ' + esc(S.city) + '</p></div></div>' +
      (active ? '<h2 class="form-h">Активный заказ</h2><div class="olist">' + orderCard(active) + '</div>' : '') +
      '<div class="ptiles">' +
        tileL('#/orders', 'box', 'Заказы', no + ' ' + plural(no, 'заказ', 'заказа', 'заказов')) +
        tileL('#/estimates', 'doc', 'Сметы', ne ? ne + ' ' + plural(ne, 'смета', 'сметы', 'смет') : 'Из корзины') +
        '<button type="button" class="ptl" data-act="docs"><span class="ptl-ic">' + ic('invoice') + '</span><span class="ptl-t">Документы</span><span class="ptl-s">Счета и накладные</span></button>' +
        tileL('#/favorites', 'heart', 'Избранное', nf + ' ' + plural(nf, 'товар', 'товара', 'товаров')) +
      '</div>' +
      '<div class="group">' + cell({ icon: 'history', title: 'Мои расчёты', sub: S.calcs.length ? S.calcs.length + ' сохранено' : 'Результаты калькуляторов', href: '#/calcs' }) + '</div>' +
      '<h2 class="form-h">Связь с ТЭК</h2>' +
      '<div class="group">' +
        cell({ icon: 'phone', title: 'Позвонить менеджеру', sub: D.contacts.phone + ' · ' + D.contacts.hours, href: 'tel:' + D.contacts.tel }) +
        cell({ icon: 'mail', title: 'Написать на почту', sub: D.contacts.email, href: 'mailto:' + D.contacts.email }) +
        cell({ icon: 'store', title: 'Магазин', sub: D.contacts.shop, chevron: false }) +
        cell({ icon: 'building', title: 'Офис', sub: D.contacts.office, chevron: false }) +
      '</div>' +
      '<h2 class="form-h">Настройки</h2>' +
      '<div class="group">' +
        '<div class="cell"><span class="cell-ic">' + ic('bell') + '</span><span class="cell-t"><span class="cell-title">Уведомления о заказах</span><span class="cell-sub">Статусы, счета, поступление товара</span></span>' +
          '<span class="cell-r" data-region="notif">' + switchCtl(S.notif, 'notif', 'Уведомления о заказах') + '</span></div>' +
        '<div class="cell cell-col"><span class="cell-t"><span class="cell-title">Вид приложения</span><span class="cell-sub">Сравните дизайн для iOS и Android</span></span>' +
          seg('os', [['ios', 'iOS'], ['android', 'Android']], OS, 'seg-sm') + '</div>' +
        cell({ icon: 'pin', title: 'Город', right: esc(S.city), act: 'city' }) +
        cell({ icon: 'refresh', title: 'Сбросить демо-данные', act: 'reset', cls: 'danger', chevron: false }) +
      '</div>' +
      '<p class="foot-note">Прототип мобильного приложения ТЭК. Каталог, цены и контакты — с сайта ТЭК; оплата, 1С и CRM имитируются.</p></div>';
  }
  function favsHTML() {
    var list = S.favs.map(P).filter(Boolean);
    return nav({ back: true, title: 'Избранное', large: true }) + '<div class="scroll">' + largeTitle('Избранное') +
      (list.length ? '<div class="plist">' + list.map(productRow).join('') + '</div>'
        : empty('heart', 'Здесь пока пусто', 'Нажмите на сердечко в карточке товара, чтобы сохранить его.', '<a class="btn btn-primary" href="#/catalog" data-anim="tab">В каталог</a>')) + '</div>';
  }
  function estimatesHTML() {
    return nav({ back: true, title: 'Сметы', large: true }) + '<div class="scroll">' + largeTitle('Сметы') +
      (S.estimates.length ? '<div class="group">' + S.estimates.map(function (e, i) {
        return cell({ icon: 'doc', title: 'Смета от ' + fmtDate(e.at) + ', ' + fmtTime(e.at), sub: e.items.length + ' ' + plural(e.items.length, 'позиция', 'позиции', 'позиций') + ' · ' + money(e.total), act: 'est-open', data: 'data-i="' + i + '"' });
      }).join('') + '</div>'
        : empty('doc', 'Смет пока нет', 'Соберите корзину и нажмите «Сохранить как смету» — смету можно отправить заказчику или вернуть в корзину позже.', '<a class="btn btn-primary" href="#/cart" data-anim="tab">Открыть корзину</a>')) + '</div>';
  }
  var CALC_NAMES = { cable: 'Сечение кабеля', tray: 'Подбор лотка', brk: 'Номинал автомата' };
  function calcsHTML() {
    return nav({ back: true, title: 'Мои расчёты', large: true }) + '<div class="scroll">' + largeTitle('Мои расчёты') +
      (S.calcs.length ? '<div class="group">' + S.calcs.map(function (c) {
        return cell({ icon: c.kind === 'cable' ? 'cable' : (c.kind === 'tray' ? 'tray' : 'breaker'), title: CALC_NAMES[c.kind], sub: esc(c.summary) + ' · ' + fmtDate(c.at), href: '#/calc?t=' + c.kind });
      }).join('') + '</div>'
        : empty('calc', 'Сохранённых расчётов нет', 'В калькуляторе нажмите «Сохранить расчёт» — он появится здесь.', '<a class="btn btn-primary" href="#/calc" data-anim="tab">Открыть калькуляторы</a>')) + '</div>';
  }
  function notFoundHTML() {
    return nav({ back: true, title: '' }) + '<div class="scroll">' + empty('info', 'Страница не найдена', 'Возможно, товар сняли с продажи.', '<a class="btn btn-primary" href="#/home">На главную</a>') + '</div>';
  }

  /* =========================================================
     Screen registry
     ========================================================= */
  var SCR = {
    home: { tab: 'home', html: homeHTML, mount: homeMount },
    catalog: { tab: 'catalog', html: catalogHTML },
    category: {
      tab: 'catalog', back: true, html: categoryHTML, parent: function () { return '/catalog'; },
      prep: function (r) { var s = r.q.get('sub'); if (s) catState(r.params.cat).sub = s; }
    },
    product: {
      tab: null, back: true, tabs: false, html: productHTML,
      mount: function (el) {
        var on = $('.var-chips .chip.on', el);
        if (on) { var c = on.parentNode; c.scrollLeft = Math.max(0, on.offsetLeft - (c.clientWidth - on.offsetWidth) / 2); }
      },
      parent: function (r) { var p = P(r.params.id); return p ? '/c/' + p.cat : '/catalog'; },
      onCart: function () {
        var p = P(cur.route.params.id), reg = $('[data-region=buy]', cur.el);
        if (p && reg) reg.innerHTML = buyBar(p);
      }
    },
    search: {
      tab: 'catalog', back: true, html: searchHTML, parent: function () { return '/catalog'; },
      prep: function (r) { ui.q = r.q.get('q') || ''; },
      mount: function (el) {
        var inp = $('.sfield input', el);
        if (inp && matchMedia('(pointer: fine)').matches) setTimeout(function () { try { inp.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 380);
      }
    },
    calc: { tab: 'calc', html: calcHTML, prep: function (r) { var t = r.q.get('t'); if (t === 'cable' || t === 'tray' || t === 'brk') ui.calcTab = t; } },
    cart: { tab: 'cart', html: cartHTML, onCart: function () { refresh(); } },
    checkout: { tab: 'cart', back: true, tabs: false, html: checkoutHTML, parent: function () { return '/cart'; } },
    order: { tab: null, back: true, html: orderHTML, parent: function () { return '/orders'; } },
    profile: { tab: 'profile', html: profileHTML },
    orders: { tab: 'profile', back: true, html: ordersHTML, parent: function () { return '/profile'; } },
    favorites: { tab: 'profile', back: true, html: favsHTML, parent: function () { return '/profile'; } },
    estimates: { tab: 'profile', back: true, html: estimatesHTML, parent: function () { return '/profile'; } },
    calcs: { tab: 'profile', back: true, html: calcsHTML, parent: function () { return '/profile'; } }
  };
  var ROUTES = [
    ['/home', 'home'], ['/catalog', 'catalog'], ['/c/:cat', 'category'], ['/p/:id', 'product'], ['/search', 'search'],
    ['/calc', 'calc'], ['/cart', 'cart'], ['/checkout', 'checkout'], ['/order/:id', 'order'], ['/profile', 'profile'],
    ['/orders', 'orders'], ['/favorites', 'favorites'], ['/estimates', 'estimates'], ['/calcs', 'calcs']
  ];
  function parse(hash) {
    var h = String(hash || '').replace(/^#/, '');
    var parts = h.split('?'), path = parts[0], qs = parts[1] || '';
    if (!path || path === '/') path = '/home';
    var q = new URLSearchParams(qs);
    for (var i = 0; i < ROUTES.length; i++) {
      var a = ROUTES[i][0].split('/'), b = path.split('/');
      if (a.length !== b.length) continue;
      var params = {}, ok = true;
      for (var k = 0; k < a.length; k++) {
        if (a[k].charAt(0) === ':') params[a[k].slice(1)] = decodeURIComponent(b[k]);
        else if (a[k] !== b[k]) { ok = false; break; }
      }
      if (ok) return { name: ROUTES[i][1], params: params, q: q, path: path + (qs ? '?' + qs : '') };
    }
    return { name: 'home', params: {}, q: new URLSearchParams(), path: '/home' };
  }

  /* =========================================================
     Navigation, transitions, iOS swipe-back
     ========================================================= */
  var app = $('#app'), stackEl = $('#stack'), tabbar = $('#tabbar'), layer = $('#overlay'), toastRoot = $('#toasts');
  var cur = null, hIdx = 0, curAnim = 'none', activeTab = 'home';
  var trail = [], scrollMem = {};
  var pendingSwipe = null, suppressClick = false;

  function scrollOf(el) { var s = $('.scroll', el); return s ? s.scrollTop : 0; }

  function navigate(path, anim, replace) {
    anim = anim || 'push';
    var r = parse(path);
    if (!replace && cur && r.path === cur.route.path) return;
    closeOverlays();
    if (cur) scrollMem[hIdx] = scrollOf(cur.el);
    if (replace) {
      history.replaceState({ i: hIdx, a: curAnim }, '', '#' + r.path);
    } else {
      hIdx += 1;
      curAnim = anim;
      history.pushState({ i: hIdx, a: anim }, '', '#' + r.path);
    }
    trail[hIdx] = r.path;
    trail.length = hIdx + 1;
    show(r, anim, 0);
  }
  function goBack() {
    if (hIdx > 0) { history.back(); return; }
    var def = cur && SCR[cur.route.name];
    navigate(def && def.parent ? def.parent(cur.route) : '/home', 'pop', true);
  }
  function reverse(a) { return a === 'push' ? 'pop' : (a === 'pop' ? 'push' : a); }

  window.addEventListener('popstate', function (e) {
    var st = e.state || { i: 0, a: 'none' };
    var back = st.i < hIdx;
    var anim = back ? reverse(curAnim) : (st.a || 'push');
    if (cur) scrollMem[hIdx] = scrollOf(cur.el);
    hIdx = st.i || 0;
    curAnim = st.a || 'none';
    var r = parse(location.hash);
    trail[hIdx] = r.path;
    if (pendingSwipe) { adoptSwipe(r); return; }
    closeOverlays();
    show(r, anim, back ? scrollMem[hIdx] : 0);
  });

  function buildScreen(r) {
    var def = SCR[r.name];
    var el = document.createElement('section');
    el.className = 'screen s-' + r.name + (def.tabs === false ? ' no-tabs' : ' with-tabs');
    el.innerHTML = def.html(r);
    return el;
  }
  function afterMount(el, r, scrollTop) {
    el.classList.toggle('has-bar', !!$('.buybar, .paybar', el));
    var sc = $('.scroll', el);
    if (sc) {
      if (scrollTop) sc.scrollTop = scrollTop;
      var at = +(sc.getAttribute('data-title-at') || 36);
      var upd = function () {
        el.classList.toggle('scrolled', sc.scrollTop > 4);
        el.classList.toggle('title-in', sc.scrollTop > at);
      };
      sc.addEventListener('scroll', upd, { passive: true });
      upd();
    }
    var def = SCR[r.name];
    if (def.mount) def.mount(el, r);
  }
  function show(r, anim, scrollTop) {
    var def = SCR[r.name];
    if (def.prep) def.prep(r);
    if (def.tab) activeTab = def.tab;
    var el = buildScreen(r);
    var old = cur && cur.el;
    if (old && old._unmount) old._unmount();
    if (anim === 'pop' && old) stackEl.insertBefore(el, old); else stackEl.appendChild(el);
    cur = { route: r, el: el };
    updateChrome();
    afterMount(el, r, scrollTop);
    transition(old, el, anim);
  }
  function transition(oldEl, newEl, anim) {
    if (!oldEl) return;
    if (anim === 'none' || reduceMotion) { oldEl.remove(); return; }
    var dur = anim === 'tab' ? 220 : (ios() ? 480 : 330);
    oldEl.classList.add('leaving', 'a-' + anim + '-out');
    newEl.classList.add('a-' + anim + '-in');
    oldEl.setAttribute('aria-hidden', 'true');
    setTimeout(function () {
      oldEl.remove();
      newEl.classList.remove('a-' + anim + '-in');
    }, dur + 40);
  }
  function refresh() {
    if (!cur) return;
    var el = cur.el, top = scrollOf(el), sx = {};
    $$('[data-sx]', el).forEach(function (n) { sx[n.getAttribute('data-sx')] = n.scrollLeft; });
    if (el._unmount) { el._unmount(); el._unmount = null; }
    el.innerHTML = SCR[cur.route.name].html(cur.route);
    afterMount(el, cur.route, top);
    $$('[data-sx]', el).forEach(function (n) { var v = sx[n.getAttribute('data-sx')]; if (v) n.scrollLeft = v; });
    updateChrome();
  }
  function updateChrome() {
    var def = SCR[cur.route.name];
    var showTabs = def.tabs !== false;
    tabbar.classList.toggle('hidden', !showTabs);
    app.setAttribute('data-tabs', showTabs ? '1' : '0');
    setActiveTab(activeTab);
  }

  /* iOS interactive swipe-back from the left edge */
  var sw = null;
  stackEl.addEventListener('pointerdown', function (e) {
    if (!ios() || !cur || pendingSwipe) return;
    var def = SCR[cur.route.name];
    if (!def.back || hIdx < 1 || !trail[hIdx - 1]) return;
    var rect = app.getBoundingClientRect();
    var k = app.offsetWidth / rect.width;
    if ((e.clientX - rect.left) * k > 24) return;
    sw = { x0: e.clientX, y0: e.clientY, w: rect.width, id: e.pointerId, started: false, p: 0, t0: performance.now() };
  });
  window.addEventListener('pointermove', function (e) {
    if (!sw || e.pointerId !== sw.id) return;
    var dx = e.clientX - sw.x0, dy = e.clientY - sw.y0;
    if (!sw.started) {
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { sw = null; return; }
      if (dx < 8) return;
      startSwipe();
    }
    sw.p = Math.max(0, Math.min(1, dx / sw.w));
    sw.lastX = e.clientX; sw.lastT = performance.now();
    paintSwipe(sw.p);
  });
  function endSwipe(e) {
    if (!sw || (e && e.pointerId !== sw.id)) return;
    var s = sw; sw = null;
    if (!s.started) return;
    suppressClick = true;
    setTimeout(function () { suppressClick = false; }, 50);
    var v = s.lastT ? (s.lastX - s.x0) / Math.max(1, s.lastT - s.t0) / s.w * 1000 : 0;
    var commit = s.p > 0.4 || (v > 0.9 && s.p > 0.08);
    var top = cur.el, under = s.under;
    top.style.transition = under.style.transition = 'transform .32s cubic-bezier(.2,.8,.2,1)';
    s.shade.style.transition = 'opacity .32s';
    if (commit) {
      top.style.transform = 'translateX(100%)';
      under.style.transform = 'translateX(0)';
      s.shade.style.opacity = '0';
      pendingSwipe = { under: under, shade: s.shade };
      setTimeout(function () { history.back(); }, 300);
    } else {
      top.style.transform = 'translateX(0)';
      under.style.transform = 'translateX(-28%)';
      s.shade.style.opacity = '1';
      setTimeout(function () {
        under.remove(); s.shade.remove();
        top.style.transition = top.style.transform = '';
        top.classList.remove('swipe-top');
        activeTab = s.prevTab; updateChrome();
      }, 330);
    }
  }
  window.addEventListener('pointerup', endSwipe);
  window.addEventListener('pointercancel', endSwipe);
  function startSwipe() {
    sw.started = true;
    var r = parse(trail[hIdx - 1]);
    var def = SCR[r.name];
    if (def.prep) def.prep(r);
    var under = buildScreen(r);
    under.classList.add('swipe-under');
    stackEl.insertBefore(under, cur.el);
    afterMount(under, r, scrollMem[hIdx - 1] || 0);
    var shade = document.createElement('div');
    shade.className = 'swipe-shade';
    stackEl.insertBefore(shade, cur.el);
    cur.el.classList.add('swipe-top');
    sw.under = under; sw.shade = shade; sw.r = r;
    sw.prevTab = activeTab;
    if (def.tab) activeTab = def.tab;
    var showTabs = def.tabs !== false;
    if (showTabs) { tabbar.classList.remove('hidden'); setActiveTab(activeTab); }
  }
  function paintSwipe(p) {
    cur.el.style.transform = 'translateX(' + (p * 100) + '%)';
    sw.under.style.transform = 'translateX(' + (-28 * (1 - p)) + '%)';
    sw.shade.style.opacity = String(1 - p);
  }
  function adoptSwipe(r) {
    var ps = pendingSwipe; pendingSwipe = null;
    if (cur.el._unmount) cur.el._unmount();
    cur.el.remove();
    ps.shade.remove();
    ps.under.classList.remove('swipe-under');
    ps.under.style.transition = ps.under.style.transform = '';
    cur = { route: r, el: ps.under };
    var def = SCR[r.name];
    if (def.tab) activeTab = def.tab;
    updateChrome();
  }

  /* =========================================================
     Tab bar
     ========================================================= */
  var TABS = [['home', '/home', 'Главная'], ['catalog', '/catalog', 'Каталог'], ['calc', '/calc', 'Расчёты'], ['cart', '/cart', 'Корзина'], ['profile', '/profile', 'Профиль']];
  function renderTabbar() {
    tabbar.innerHTML = (ios() ? '<span class="tab-pill" aria-hidden="true"></span>' : '') + TABS.map(function (t) {
      return '<a class="tab" href="#' + t[1] + '" data-tab="' + t[0] + '"><span class="tab-ic">' + ic(t[0]) +
        (t[0] === 'cart' ? '<span class="badge" data-badge></span>' : '') + '</span><span class="tab-l">' + t[2] + '</span></a>';
    }).join('');
    updateBadge();
    setActiveTab(activeTab);
  }
  function setActiveTab(k) {
    var i = TABS.findIndex(function (t) { return t[0] === k; });
    tabbar.style.setProperty('--ti', Math.max(0, i));
    $$('.tab', tabbar).forEach(function (a) {
      var on = a.getAttribute('data-tab') === k;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      var m = $('.msr', a);
      if (m) m.classList.toggle('fill', on);
    });
  }
  function updateBadge() {
    var b = $('[data-badge]', tabbar);
    if (!b) return;
    var n = S.cart.length;
    b.textContent = n;
    b.hidden = !n;
  }
  function onTab(k) {
    var t = TABS.filter(function (x) { return x[0] === k; })[0];
    if (!t) return;
    if (cur && activeTab === k) {
      if (cur.route.path === t[1]) {
        var sc = $('.scroll', cur.el);
        if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      navigate(t[1], ios() ? 'pop' : 'tab');
      return;
    }
    navigate(t[1], 'tab');
  }

  /* =========================================================
     Overlays: sheets, dialogs, toasts
     ========================================================= */
  function openSheet(o) {
    var el = document.createElement('div');
    el.className = 'sheet-layer ' + (o.cls || '');
    el.innerHTML = '<div class="sheet-backdrop" data-close></div>' +
      '<div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(o.title || '') + '">' +
      '<div class="sheet-grab" aria-hidden="true"><span></span></div>' +
      (o.title ? '<div class="sheet-head">' + (ios()
        ? '<span class="sheet-head-sp"></span><h2>' + esc(o.title) + '</h2><button type="button" class="glass-btn sm" data-close aria-label="Закрыть">' + ic('close', { w: 2.2 }) + '</button>'
        : '<h2>' + esc(o.title) + '</h2>') + '</div>' : '') +
      '<div class="sheet-body">' + o.html + '</div></div>';
    layer.appendChild(el);
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('open'); }); });
    function close() {
      if (el._closing) return;
      el._closing = true;
      el.classList.remove('open');
      setTimeout(function () { el.remove(); }, 400);
      if (o.onClose) o.onClose();
    }
    el._close = close;
    el.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) close(); });
    dragToClose(el, close);
    if (o.onMount) o.onMount(el, close);
    return { el: el, close: close };
  }
  function dragToClose(el, close) {
    var sheet = $('.sheet', el), d = null;
    sheet.addEventListener('pointerdown', function (e) {
      if (!e.target.closest('.sheet-grab, .sheet-head')) return;
      if (e.target.closest('button')) return;
      d = { y0: e.clientY, id: e.pointerId, k: app.offsetHeight / app.getBoundingClientRect().height };
      sheet.style.transition = 'none';
      try { sheet.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
    });
    sheet.addEventListener('pointermove', function (e) {
      if (!d || e.pointerId !== d.id) return;
      d.dy = Math.max(0, (e.clientY - d.y0) * d.k);
      sheet.style.transform = 'translateY(' + d.dy + 'px)';
    });
    function up(e) {
      if (!d || e.pointerId !== d.id) return;
      var dy = d.dy || 0; d = null;
      sheet.style.transition = '';
      sheet.style.transform = '';
      if (dy > 90) close();
    }
    sheet.addEventListener('pointerup', up);
    sheet.addEventListener('pointercancel', up);
  }
  function closeTop() {
    var l = $$('.sheet-layer', layer).filter(function (x) { return !x._closing; }).pop();
    if (l && l._close) l._close();
  }
  function closeOverlays() {
    $$('.sheet-layer, .dialog-layer', layer).forEach(function (l) { if (l._close) l._close(); else l.remove(); });
  }
  function confirmDlg(o) {
    return new Promise(function (res) {
      var el = document.createElement('div');
      el.className = 'dialog-layer';
      el.innerHTML = '<div class="dialog-backdrop" data-r="0"></div><div class="dialog" role="alertdialog" aria-modal="true" aria-label="' + esc(o.title) + '">' +
        '<h2>' + o.title + '</h2>' + (o.text ? '<p>' + o.text + '</p>' : '') +
        '<div class="dialog-btns"><button type="button" class="dbtn" data-r="0">Отмена</button>' +
        '<button type="button" class="dbtn ' + (o.danger ? 'danger' : 'strong') + '" data-r="1">' + o.ok + '</button></div></div>';
      layer.appendChild(el);
      requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('open'); }); });
      function done(v) {
        if (el._done) return;
        el._done = true;
        el.classList.remove('open');
        setTimeout(function () { el.remove(); }, 260);
        res(v);
      }
      el._close = function () { done(false); };
      el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-r]');
        if (b) done(b.getAttribute('data-r') === '1');
      });
    });
  }
  var toastTimer = null, toastFn = null;
  function toast(msg, o) {
    o = o || {};
    clearTimeout(toastTimer);
    var old = $('.toast', toastRoot);
    if (old) old.remove();
    toastFn = o.action ? o.action[1] : null;
    var el = document.createElement('div');
    el.className = 'toast' + (o.warn ? ' warn' : '');
    el.setAttribute('role', 'status');
    el.innerHTML = (ios() ? '<span class="toast-ic">' + ic(o.icon || 'check', { w: 2.4 }) + '</span>' : '') +
      '<span class="toast-t">' + msg + '</span>' +
      (o.action ? '<button type="button" class="toast-a" data-toast>' + o.action[0] + '</button>' : '');
    toastRoot.appendChild(el);
    positionToast();
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('show'); }); });
    toastTimer = setTimeout(function () { hideToast(el); }, o.ms || 2800);
  }
  function hideToast(el) {
    el = el || $('.toast', toastRoot);
    if (!el) return;
    el.classList.remove('show');
    setTimeout(function () { el.remove(); }, 320);
  }
  function positionToast() {
    if (ios()) return;
    var bar = cur && $('.buybar, .paybar', cur.el);
    var off = 16;
    if (bar) off = bar.offsetHeight + 12 + (app.getAttribute('data-tabs') === '1' ? tabbar.offsetHeight : 0);
    else if (app.getAttribute('data-tabs') === '1') off = tabbar.offsetHeight + 12;
    toastRoot.style.setProperty('--toast-b', off + 'px');
  }

  /* =========================================================
     Sheets with content
     ========================================================= */
  function listSheetItem(act, v, title, on, extra) {
    return '<button type="button" class="cell" data-act="' + act + '" data-v="' + esc(v) + '" ' + (extra || '') + '>' +
      '<span class="cell-t"><span class="cell-title">' + title + '</span></span>' +
      (ios() ? (on ? '<span class="cell-check">' + ic('check', { w: 2.4 }) + '</span>' : '') : '<span class="md-radio' + (on ? ' on' : '') + '"></span>') + '</button>';
  }
  function sortSheet(catId) {
    var st = catState(catId);
    openSheet({
      title: 'Сортировка',
      html: '<div class="group sheet-list">' + SORTS.map(function (s) {
        return listSheetItem('set-sort', s[0], s[1], st.sort === s[0], 'data-cat="' + catId + '"');
      }).join('') + '</div>'
    });
  }
  function citySheet() {
    openSheet({
      title: 'Город доставки',
      html: '<div class="group sheet-list">' + D.cities.map(function (c) { return listSheetItem('set-city', c, c, S.city === c); }).join('') + '</div>' +
        '<p class="hint">По Душанбе — доставка в течение 24 часов, по Таджикистану — за 48 часов.</p>'
    });
  }
  function scanSheet() {
    var timer;
    openSheet({
      title: 'Сканер штрихкода',
      cls: 'sheet-dark',
      html: '<div class="scanner"><div class="scan-frame"><span class="scan-line"></span><span class="scan-bars"></span></div>' +
        '<p data-region="scan-msg">Наведите камеру на штрихкод на этикетке товара</p></div>',
      onMount: function (el, close) {
        timer = setTimeout(function () {
          var m = $('[data-region=scan-msg]', el);
          if (m) m.innerHTML = ic('done') + ' Найдено: код 101011';
          el.classList.add('scan-ok');
          timer = setTimeout(function () { close(); navigate('/p/101011'); }, 800);
        }, 2000);
      },
      onClose: function () { clearTimeout(timer); }
    });
  }
  function leadSheet(what) {
    openSheet({
      title: 'Заявка менеджеру',
      html: '<p class="sheet-p">Менеджер ТЭК подберёт товар и пришлёт счёт. Заявка создаётся в CRM, ответ — в рабочее время (' + D.contacts.hours + ').</p>' +
        '<div class="group form fields">' +
          '<label class="field"><span class="field-l">Запрос</span><textarea rows="2" data-lead="what">' + esc(what) + '</textarea></label>' +
          '<label class="field"><span class="field-l">Телефон</span><input type="tel" inputmode="tel" data-lead="phone" value="' + esc(ui.co.phone) + '" placeholder="+992 __ ___ __ __"></label>' +
        '</div><div class="pad"><button type="button" class="btn btn-primary btn-wide" data-act="lead-send">' + ic('chat') + '<span>Отправить заявку</span></button></div>'
    });
  }
  function newsSheet(i) {
    var n = D.news[i];
    openSheet({
      title: n.tag,
      html: '<div class="news-full"><span class="news-tag">' + n.date + '</span><h3>' + esc(n.title) + '</h3>' +
        '<p>Новости публикуются в разделе «Новости» на сайте ТЭК и будут приходить в приложение из той же базы.</p>' +
        '<a class="btn btn-secondary btn-wide" href="https://dchr.koinotinav.com/tek" target="_blank" rel="noopener">' + ic('external') + '<span>Открыть сайт ТЭК</span></a></div>'
    });
  }
  function notifsSheet() {
    var items = [];
    S.orders.slice(0, 3).forEach(function (o) {
      var k = orderStep(o);
      items.push(cell({ icon: 'box', title: 'Заказ №' + o.id + ': ' + STEPS[o.how][k].toLowerCase(), sub: fmtDate(o.created), href: '#/order/' + o.id }));
    });
    items.push(cell({ icon: 'bolt', title: 'Новинка: AKSA APD 33 A, 33 кВА', sub: 'Дизельная электростанция в наличии', href: '#/p/200170' }));
    items.push(cell({ icon: 'info', title: 'Распродажа: лоток перфорированный 200×50', sub: 'Скидка 5% на лоток ДКС', href: '#/p/101020' }));
    openSheet({ title: 'Уведомления', html: '<div class="group sheet-list">' + items.join('') + '</div>' });
  }
  function docsSheet() {
    var rows = [];
    S.orders.forEach(function (o) {
      rows.push(cell({ icon: 'invoice', title: 'Счёт на оплату №' + o.id, sub: fmtDate(o.created) + ' · ' + money(orderTotal(o)), act: 'doc', data: 'data-doc="Счёт на оплату №' + o.id + '"' }));
      if (orderStep(o) >= 2) rows.push(cell({ icon: 'doc', title: 'Расходная накладная №' + o.id, sub: fmtDate(o.created), act: 'doc', data: 'data-doc="Расходная накладная №' + o.id + '"' }));
    });
    openSheet({ title: 'Документы из 1С', html: '<div class="group sheet-list">' + rows.join('') + '</div><p class="hint">Документы формируются в 1С и открываются в PDF.</p>' });
  }
  function estimateSheet(i) {
    var e = S.estimates[i];
    if (!e) return;
    openSheet({
      title: 'Смета',
      html: '<p class="sheet-p">' + fmtDate(e.at) + ', ' + fmtTime(e.at) + '</p><div class="group">' + e.items.map(function (l) {
          var p = P(l.id);
          return cell({ title: esc(p.name), sub: num(l.qty) + ' ' + p.unit + ' × ' + money(l.price), right: money(l.qty * l.price), chevron: false, cls: 'cell-wrap' });
        }).join('') + cell({ title: '<b>Итого</b>', right: '<b>' + money(e.total) + '</b>', chevron: false }) + '</div>' +
        '<div class="pad btn-stack"><button type="button" class="btn btn-primary btn-wide" data-act="est-cart" data-i="' + i + '">' + ic('cart') + '<span>Перенести в корзину</span></button>' +
        '<button type="button" class="btn btn-secondary btn-wide" data-act="est-share" data-i="' + i + '">' + ic('share') + '<span>Отправить заказчику</span></button></div>'
    });
  }
  function payFlow() {
    var t1, t2, done = false;
    var sum = cartSum();
    openSheet({
      title: 'Оплата заказа',
      html: '<div class="paying" data-region="pay"><span class="spinner" aria-hidden="true"></span><h3>' + money(sum) + '</h3><p>Переход на защищённую страницу банка…</p></div>',
      onMount: function (el, close) {
        t1 = setTimeout(function () {
          var reg = $('[data-region=pay]', el);
          if (reg) reg.innerHTML = '<span class="pay-ok">' + ic('check', { w: 3 }) + '</span><h3>Оплата прошла</h3><p>' + money(sum) + ' · демо, без списания</p>';
          t2 = setTimeout(function () { done = true; close(); placeOrder(); }, 900);
        }, 1600);
      },
      onClose: function () { if (!done) { clearTimeout(t1); clearTimeout(t2); } }
    });
  }
  function placeOrder() {
    var c = ui.co;
    var maxId = S.orders.reduce(function (m, o) { return Math.max(m, +o.id); }, 10481);
    var id = String(Math.max(10482, maxId + 1));
    var o = {
      id: id, created: Date.now(),
      items: S.cart.map(function (l) { return { id: l.id, qty: l.qty, price: P(l.id).price }; }),
      how: c.how, address: c.how === 'delivery' ? c.address : D.contacts.shop, slot: c.slot, pay: c.pay, who: c.who
    };
    S.orders.unshift(o);
    S.cart = [];
    c.err = {};
    save();
    updateBadge();
    hideToast();
    navigate('/order/' + id + '?new=1', 'push', true);
  }

  /* =========================================================
     Actions (event delegation)
     ========================================================= */
  function segAnim(t, fn) {
    var wrap = t.closest('.seg');
    if (ios() && wrap && !reduceMotion) {
      wrap.style.setProperty('--i', t.getAttribute('data-k'));
      $$('[role=radio]', wrap).forEach(function (b) { b.setAttribute('aria-checked', String(b === t)); });
      setTimeout(fn, 190);
    } else fn();
  }
  var SEG = {
    calc: function (v) { ui.calcTab = v; refresh(); },
    'c-phase': function (v) { ui.calc.cable.phase = +v; refresh(); },
    'c-mat': function (v) { ui.calc.cable.mat = v; refresh(); },
    'b-phase': function (v) { ui.calc.brk.phase = +v; refresh(); },
    'co-who': function (v) { ui.co.who = v; ui.co.err = {}; if (v === 'company' && ui.co.pay === 'card') ui.co.pay = 'invoice'; refresh(); },
    'co-how': function (v) { ui.co.how = v; delete ui.co.err.address; refresh(); },
    acc: function (v) { ui.acc = v; var reg = $('[data-region=acc]', cur.el); if (reg) reg.innerHTML = accBlock(); },
    os: function (v) { setOS(v); }
  };
  var ACT = {
    back: function () { goBack(); },
    seg: function (t) {
      if (t.getAttribute('aria-checked') === 'true') return;
      var name = t.getAttribute('data-name'), v = t.getAttribute('data-v');
      segAnim(t, function () { if (SEG[name]) SEG[name](v); });
    },
    add: function (t) {
      var p = P(t.getAttribute('data-id'));
      setCart(p.id, inCart(p.id) + stepOf(p));
      haptic();
      toast('Добавлено: ' + num(stepOf(p)) + ' ' + p.unit, { action: ['Корзина', '/cart'] });
    },
    inc: function (t) { var p = P(t.getAttribute('data-id')); setCart(p.id, inCart(p.id) + stepOf(p)); },
    dec: function (t) {
      var p = P(t.getAttribute('data-id')), q = inCart(p.id) - stepOf(p);
      if (q < stepOf(p)) removeWithUndo(p.id); else setCart(p.id, q);
    },
    'cart-del': function (t) { removeWithUndo(t.getAttribute('data-id')); },
    'cart-clear': function () {
      confirmDlg({ title: 'Очистить корзину?', text: 'Все товары будут удалены из корзины.', ok: 'Очистить', danger: true }).then(function (ok) {
        if (!ok) return;
        S.cart = []; save(); afterCart(null);
      });
    },
    estimate: function () {
      S.estimates.unshift({ at: Date.now(), items: S.cart.map(function (l) { return { id: l.id, qty: l.qty, price: P(l.id).price }; }), total: cartSum() });
      save();
      toast('Смета сохранена в профиле', { icon: 'doc', action: ['Открыть', '/estimates'] });
    },
    fav: function (t) {
      var id = t.getAttribute('data-id'), i = S.favs.indexOf(id), on = i < 0;
      if (on) S.favs.push(id); else S.favs.splice(i, 1);
      save();
      t.classList.toggle('is-fav', on);
      t.setAttribute('aria-label', on ? 'Убрать из избранного' : 'В избранное');
      t.innerHTML = ic('heart', { fill: on });
      t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop');
      haptic();
      toast(on ? 'Добавлено в избранное' : 'Удалено из избранного', { icon: 'heart', action: on ? ['Открыть', '/favorites'] : null });
    },
    share: function (t) {
      var p = P(t.getAttribute('data-id'));
      var url = location.href;
      if (navigator.share) {
        navigator.share({ title: p.name, text: p.name + ' — ' + money(p.price), url: url }).catch(function () { /* cancelled */ });
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(function () { toast('Ссылка на товар скопирована', { icon: 'share' }); }, function () { toast('Ссылка: ' + esc(url), { icon: 'share' }); });
      } else toast('Ссылка: ' + esc(url), { icon: 'share' });
    },
    variant: function (t) {
      var id = t.getAttribute('data-id');
      if (cur.route.params.id === id) return;
      var top = scrollOf(cur.el);
      var r = parse('/p/' + id);
      history.replaceState({ i: hIdx, a: curAnim }, '', '#' + r.path);
      trail[hIdx] = r.path;
      cur.route = r;
      refresh();
      var sc = $('.scroll', cur.el); if (sc) sc.scrollTop = top;
    },
    'pq-inc': function (t) { pqSet(t.getAttribute('data-id'), +1); },
    'pq-dec': function (t) { pqSet(t.getAttribute('data-id'), -1); },
    buy: function (t) {
      var p = P(t.getAttribute('data-id'));
      var q = pqNorm(p, ui.pqty[p.id] || stepOf(p));
      ui.pqty[p.id] = q;
      setCart(p.id, inCart(p.id) + q);
      haptic();
      toast('В корзине: ' + num(inCart(p.id)) + ' ' + p.unit, { action: ['Оформить', '/cart'] });
    },
    notify: function () { toast('Сообщим, когда товар появится на складе', { icon: 'bell' }); },
    sub: function (t) { catState(t.getAttribute('data-cat')).sub = t.getAttribute('data-v'); dropQuery('sub'); refresh(); },
    flt: function (t) { var f = catState(t.getAttribute('data-cat')).f, k = t.getAttribute('data-v'); f[k] = !f[k]; refresh(); },
    'flt-reset': function (t) { var st = catState(t.getAttribute('data-cat')); st.f = { stock: false, hit: false, 'new': false, sale: false }; st.sub = 'all'; refresh(); },
    sort: function (t) { sortSheet(t.getAttribute('data-cat') || cur.route.params.cat); },
    'set-sort': function (t) { catState(t.getAttribute('data-cat')).sort = t.getAttribute('data-v'); closeTop(); refresh(); },
    'go-search': function () { navigate('/search'); },
    'go-calcs': function () { navigate('/calcs'); },
    'search-clear': function () {
      ui.q = '';
      var inp = $('.sfield input', cur.el);
      if (inp) { inp.value = ''; inp.focus(); }
      updateSearch('');
    },
    'search-pick': function (t) {
      var v = t.getAttribute('data-v');
      ui.q = v;
      var inp = $('.sfield input', cur.el);
      if (inp) inp.value = v;
      rememberSearch(v);
      updateSearch(v);
    },
    scan: function () { scanSheet(); },
    city: function () { citySheet(); },
    'set-city': function (t) {
      S.city = t.getAttribute('data-v'); save(); closeTop(); refresh();
      toast('Доставка: ' + S.city + ', ' + deliveryWhen(), { icon: 'pin' });
    },
    notifs: function () { notifsSheet(); },
    news: function (t) { newsSheet(+t.getAttribute('data-i')); },
    docs: function () { docsSheet(); },
    doc: function (t) { toast(esc(t.getAttribute('data-doc')) + ' — PDF из 1С откроется здесь', { icon: 'doc' }); },
    'tray-kind': function (t) { ui.calc.tray.kind = t.getAttribute('data-v'); refresh(); },
    acc: function (t) { SEG.acc(t.getAttribute('data-v')); },
    'calc-add': function (t) {
      var id = t.getAttribute('data-id'), q = +t.getAttribute('data-q'), p = P(id);
      setCart(id, inCart(id) + q);
      haptic();
      toast('В корзине: ' + num(inCart(id)) + ' ' + p.unit + ' · ' + esc(p.name), { action: ['Корзина', '/cart'] });
    },
    'calc-save': function (t) {
      var kind = t.getAttribute('data-kind'), summary;
      if (kind === 'cable') summary = cableSummary();
      else if (kind === 'tray') {
        var tr = ui.calc.tray, r = trayCalc(tr);
        summary = tr.n + ' × Ø' + tr.d + ' мм, ' + tr.len + ' м → ' + (r.pick ? r.pick.w + '×' + r.pick.h + ' мм, ' + r.metres + ' м' : 'нужен подбор');
      } else {
        var b = brkCalc(ui.calc.brk);
        summary = num(ui.calc.brk.power) + ' кВт → ' + (b.nom ? b.poles + ' C' + b.nom : 'нужен подбор');
      }
      S.calcs.unshift({ kind: kind, summary: summary, at: Date.now() });
      save();
      toast('Расчёт сохранён в профиле', { icon: 'save', action: ['Открыть', '/calcs'] });
    },
    lead: function (t) { leadSheet(t.getAttribute('data-what')); },
    'lead-send': function () {
      var sheet = $$('.sheet-layer', layer).pop();
      var phone = sheet ? ($('[data-lead=phone]', sheet) || {}).value || '' : '';
      if (phone.replace(/\D/g, '').length < 9) {
        var f = $('[data-lead=phone]', sheet);
        if (f) { f.closest('.field').classList.add('has-err'); f.focus(); }
        toast('Укажите телефон для обратного звонка', { icon: 'info', warn: true });
        return;
      }
      ui.co.phone = phone;
      S.leads += 1; save();
      closeTop();
      toast('Заявка №' + (5300 + S.leads) + ' передана в CRM — менеджер перезвонит', { icon: 'chat', ms: 3600 });
    },
    'co-demo': function () {
      Object.assign(ui.co, { name: 'Фируз Рахимов', phone: '+992 00 000 00 00', address: S.city + ', проспект Рудаки', err: {} });
      if (ui.co.who === 'company') Object.assign(ui.co, { company: 'ООО «Демо Строй»', inn: '000000000' });
      refresh();
    },
    'co-slot': function (t) { ui.co.slot = t.getAttribute('data-v'); refresh(); },
    'submit-order': function () {
      var c = ui.co, e = {};
      if (c.name.trim().length < 2) e.name = 'Укажите имя';
      if (c.phone.replace(/\D/g, '').length < 9) e.phone = 'Укажите номер телефона';
      if (c.who === 'company') {
        if (c.company.trim().length < 2) e.company = 'Укажите название компании';
        if (c.inn.replace(/\D/g, '').length !== 9) e.inn = 'ИНН состоит из 9 цифр';
      }
      if (c.how === 'delivery' && c.address.trim().length < 5) e.address = 'Укажите адрес доставки';
      c.err = e;
      if (Object.keys(e).length) {
        refresh();
        var first = $('.has-err', cur.el);
        if (first) first.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
        haptic();
        toast('Проверьте выделенные поля', { icon: 'info', warn: true });
        return;
      }
      if (c.pay === 'card') payFlow(); else placeOrder();
    },
    repeat: function (t) {
      var o = S.orders.filter(function (x) { return x.id === t.getAttribute('data-id'); })[0];
      if (!o) return;
      o.items.forEach(function (i) { setCart(i.id, inCart(i.id) + i.qty); });
      toast('Товары заказа №' + o.id + ' в корзине', { action: ['Корзина', '/cart'] });
    },
    'est-open': function (t) { estimateSheet(+t.getAttribute('data-i')); },
    'est-cart': function (t) {
      var e = S.estimates[+t.getAttribute('data-i')];
      e.items.forEach(function (l) { setCart(l.id, inCart(l.id) + l.qty); });
      closeTop();
      toast('Смета перенесена в корзину', { action: ['Корзина', '/cart'] });
    },
    'est-share': function (t) {
      var e = S.estimates[+t.getAttribute('data-i')];
      var text = 'Смета ТЭК от ' + fmtDate(e.at) + '\n' + e.items.map(function (l) {
        return P(l.id).name + ' — ' + num(l.qty) + ' ' + P(l.id).unit + ' × ' + money(l.price);
      }).join('\n') + '\nИтого: ' + money(e.total);
      if (navigator.share) navigator.share({ title: 'Смета ТЭК', text: text }).catch(function () { /* cancelled */ });
      else if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { toast('Смета скопирована в буфер обмена', { icon: 'doc' }); });
    },
    notif: function (t) {
      S.notif = !S.notif; save();
      var reg = t.parentNode;
      reg.innerHTML = switchCtl(S.notif, 'notif', 'Уведомления о заказах');
      haptic();
    },
    reset: function () {
      confirmDlg({ title: 'Сбросить демо-данные?', text: 'Корзина, заказы, сметы и избранное вернутся к исходному состоянию.', ok: 'Сбросить', danger: true }).then(function (ok) {
        if (!ok) return;
        S = defaults(); save();
        ui.co = { who: 'person', name: '', phone: '', company: '', inn: '', how: 'delivery', address: '', slot: 'today', pay: 'card', comment: '', err: {} };
        updateBadge();
        refresh();
        toast('Демо-данные сброшены', { icon: 'refresh' });
      });
    }
  };
  var lastRemoved = null;
  function removeWithUndo(id) {
    var p = P(id), q = inCart(id);
    var idx = S.cart.findIndex(function (l) { return l.id === id; });
    lastRemoved = { id: id, qty: q, idx: idx };
    var row = cur && $('.swipe[data-swipe="' + id + '"]', cur.el);
    function go() {
      setCart(id, 0);
      toast('Удалено: ' + esc(p.name), {
        icon: 'trash',
        action: ['Вернуть', function () {
          if (!lastRemoved) return;
          S.cart.splice(Math.min(lastRemoved.idx, S.cart.length), 0, { id: lastRemoved.id, qty: lastRemoved.qty });
          save(); afterCart(lastRemoved.id); lastRemoved = null;
        }]
      });
    }
    if (row && !reduceMotion) {
      row.style.height = row.offsetHeight + 'px';
      row.classList.add('removing');
      requestAnimationFrame(function () { row.style.height = '0px'; });
      setTimeout(go, 260);
    } else go();
  }
  function dropQuery(key) {
    var q = cur.route.q;
    if (!q.has(key)) return;
    q.delete(key);
    var path = cur.route.path.split('?')[0] + (q.toString() ? '?' + q.toString() : '');
    cur.route.path = path;
    history.replaceState({ i: hIdx, a: curAnim }, '', '#' + path);
    trail[hIdx] = path;
  }
  function pqNorm(p, v) {
    var s = stepOf(p);
    v = Math.max(s, Math.ceil((v || s) / s) * s);
    return Math.min(v, Math.max(s, p.stock));
  }
  function pqSet(id, dir) {
    var p = P(id), s = stepOf(p);
    var v = pqNorm(p, (ui.pqty[id] || s) + dir * s);
    ui.pqty[id] = v;
    var reg = $('[data-region=buy]', cur.el);
    if (reg) reg.innerHTML = buyBar(p);
  }
  function afterCart(id) {
    updateBadge();
    if (!cur) return;
    if (id) $$('[data-ctl="' + id + '"]', cur.el).forEach(function (n) { n.outerHTML = ctl(P(id), n.hasAttribute('data-wide')); });
    var def = SCR[cur.route.name];
    if (def.onCart) def.onCart(id);
  }
  function updateSearch(q) {
    var reg = $('[data-region=results]', cur.el);
    if (reg) reg.innerHTML = searchResults(q);
    var clr = $('.sfield-clear', cur.el);
    if (clr) clr.classList.toggle('hide', !q);
    var path = '/search' + (q ? '?q=' + encodeURIComponent(q) : '');
    history.replaceState({ i: hIdx, a: curAnim }, '', '#' + path);
    trail[hIdx] = path;
    cur.route = parse(path);
  }
  function rememberSearch(q) {
    q = String(q || '').trim();
    if (q.length < 2) return;
    S.recent = [q].concat(S.recent.filter(function (x) { return x.toLowerCase() !== q.toLowerCase(); })).slice(0, 6);
    save();
  }

  app.addEventListener('click', function (e) {
    if (suppressClick) { e.preventDefault(); e.stopPropagation(); return; }
    var tb = e.target.closest('[data-toast]');
    if (tb) {
      e.preventDefault();
      var fn = toastFn;
      hideToast();
      if (typeof fn === 'function') fn(); else if (fn) navigate(fn, 'push');
      return;
    }
    var t = e.target.closest('[data-tab], a[href^="#/"], [data-act]');
    if (!t || !app.contains(t)) return;
    if (t.hasAttribute('data-tab')) { e.preventDefault(); onTab(t.getAttribute('data-tab')); return; }
    if (t.tagName === 'A' && (t.getAttribute('href') || '').indexOf('#/') === 0) {
      e.preventDefault();
      if (t.closest('.sheet-layer')) closeOverlays();
      navigate(t.getAttribute('href').slice(1), t.getAttribute('data-anim') || 'push');
      return;
    }
    var name = t.getAttribute('data-act');
    if (name && ACT[name]) { e.preventDefault(); ACT[name](t, e); }
  });
  app.addEventListener('input', function (e) {
    var t = e.target, k = t.getAttribute('data-in');
    if (!k) return;
    if (k === 'search') { ui.q = t.value; updateSearch(t.value); return; }
    if (k === 'co') {
      var n = t.getAttribute('data-name');
      ui.co[n] = t.value;
      if (ui.co.err[n]) {
        delete ui.co.err[n];
        var f = t.closest('.field');
        if (f) { f.classList.remove('has-err'); var er = $('.field-err', f); if (er) er.remove(); }
      }
      return;
    }
    if (k === 'pq') {
      var p = P(t.getAttribute('data-id'));
      var v = parseInt(t.value.replace(/\D/g, ''), 10) || 0;
      ui.pqty[p.id] = v;
      var s = $('[data-region=buy-sum]', cur.el);
      if (s) s.textContent = money(p.price * pqNorm(p, v));
      return;
    }
    if (k === 'range') {
      var name = t.getAttribute('data-name'), val = +t.value;
      var map = { 'c-power': ['cable', 'power'], 'c-len': ['cable', 'len'], 't-n': ['tray', 'n'], 't-d': ['tray', 'd'], 't-len': ['tray', 'len'], 'b-power': ['brk', 'power'] };
      var m = map[name];
      ui.calc[m[0]][m[1]] = val;
      t.style.setProperty('--p', ((val - t.min) / (t.max - t.min) * 100) + '%');
      var lbl = $('[data-val="' + name + '"]', cur.el);
      if (lbl) lbl.textContent = num(val) + ' ' + t.getAttribute('data-unit');
      var reg = $('[data-region=calc-res]', cur.el);
      if (reg) reg.innerHTML = m[0] === 'cable' ? cableResult() : (m[0] === 'tray' ? trayResult() : brkResult());
    }
  });
  app.addEventListener('change', function (e) {
    var t = e.target;
    if (t.getAttribute('data-ch') === 'pay') { ui.co.pay = t.value; refresh(); return; }
    if (t.getAttribute('data-in') === 'pq') {
      var p = P(t.getAttribute('data-id'));
      ui.pqty[p.id] = pqNorm(p, parseInt(t.value.replace(/\D/g, ''), 10) || 0);
      var reg = $('[data-region=buy]', cur.el);
      if (reg) reg.innerHTML = buyBar(p);
    }
  });
  app.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.getAttribute('data-in') === 'search') {
      rememberSearch(e.target.value);
      e.target.blur();
    }
    if (e.key === 'Escape') { closeTop(); }
  });

  /* Android ripple + iOS :active support */
  app.addEventListener('pointerdown', function (e) {
    if (ios()) return;
    var t = e.target.closest('button, a, label.cell');
    if (!t || !app.contains(t) || t.disabled || t.classList.contains('no-rp')) return;
    var r = t.getBoundingClientRect();
    if (!r.width) return;
    var k = t.offsetWidth / r.width;
    var size = Math.max(t.offsetWidth, t.offsetHeight) * 2.2;
    var s = document.createElement('span');
    s.className = 'ripple';
    s.style.width = s.style.height = size + 'px';
    s.style.left = ((e.clientX - r.left) * k - size / 2) + 'px';
    s.style.top = ((e.clientY - r.top) * k - size / 2) + 'px';
    if (getComputedStyle(t).position === 'static') t.style.position = 'relative';
    t.classList.add('rp-host');
    t.appendChild(s);
    setTimeout(function () { s.remove(); }, 650);
  });
  document.addEventListener('touchstart', function () { /* enables :active on iOS */ }, { passive: true });
  app.addEventListener('dragstart', function (e) { e.preventDefault(); });

  /* iOS swipe-to-delete in the cart */
  var sr = null;
  stackEl.addEventListener('pointerdown', function (e) {
    if (!ios()) return;
    var c = e.target.closest('.swipe-c');
    if (!c) return;
    $$('.swipe.open', cur.el).forEach(function (s) { if (!s.contains(c)) closeRow(s); });
    var rect = app.getBoundingClientRect();
    sr = { c: c, row: c.parentNode, x0: e.clientX, y0: e.clientY, base: c.parentNode.classList.contains('open') ? -96 : 0, drag: false, id: e.pointerId, k: app.offsetWidth / rect.width, x: 0 };
  });
  window.addEventListener('pointermove', function (e) {
    if (!sr || e.pointerId !== sr.id) return;
    var dx = (e.clientX - sr.x0) * sr.k, dy = (e.clientY - sr.y0) * sr.k;
    if (!sr.drag) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { sr = null; return; }
      if (Math.abs(dx) < 10) return;
      sr.drag = true;
      sr.c.style.transition = 'none';
    }
    var x = Math.min(0, sr.base + dx);
    if (x < -96) x = -96 + (x + 96) * 0.55;
    sr.x = x;
    sr.c.style.transform = 'translateX(' + x + 'px)';
  });
  function rowUp(e) {
    if (!sr || e.pointerId !== sr.id) return;
    var s = sr; sr = null;
    if (!s.drag) return;
    suppressClick = true;
    setTimeout(function () { suppressClick = false; }, 60);
    s.c.style.transition = '';
    if (s.x < -200) { s.c.style.transform = 'translateX(-100%)'; removeWithUndo(s.row.getAttribute('data-swipe')); }
    else if (s.x < -48) { s.row.classList.add('open'); s.c.style.transform = 'translateX(-96px)'; }
    else closeRow(s.row);
  }
  window.addEventListener('pointerup', rowUp);
  window.addEventListener('pointercancel', rowUp);
  function closeRow(row) { row.classList.remove('open'); var c = $('.swipe-c', row); if (c) c.style.transform = ''; }

  /* Global order-status ticker (simulated push notifications) */
  var lastStep = {};
  setInterval(function () {
    S.orders.forEach(function (o) {
      if (o.done) return;
      var k = orderStep(o);
      if (lastStep[o.id] === undefined) { lastStep[o.id] = k; return; }
      if (k === lastStep[o.id]) return;
      lastStep[o.id] = k;
      if (k >= 3) { o.done = true; save(); }
      if (cur && cur.route.name === 'order' && cur.route.params.id === o.id) {
        var reg = $('[data-region=track]', cur.el);
        if (reg) reg.innerHTML = trackHTML(o);
      } else if (cur && (cur.route.name === 'profile' || cur.route.name === 'orders')) refresh();
      if (S.notif) toast('Заказ №' + o.id + ': ' + STEPS[o.how][k].toLowerCase(), { icon: 'bell', action: ['Открыть', '/order/' + o.id] });
    });
  }, 1000);

  /* =========================================================
     Platform switching + device shell
     ========================================================= */
  function setOS(v) {
    if (v !== 'ios' && v !== 'android') return;
    OS = v;
    try { localStorage.setItem('tek-proto-os', v); } catch (e) { /* ignore */ }
    document.documentElement.setAttribute('data-os', v);
    app.setAttribute('data-os', v);
    var u = new URL(location.href);
    u.searchParams.set('os', v);
    history.replaceState(history.state, '', u.pathname + u.search + u.hash);
    closeOverlays();
    renderTabbar();
    refresh();
    syncShell();
    layoutShell();
  }
  function syncShell() {
    $$('[data-os-pick]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-os-pick') === OS)); });
    var q = $('#qr');
    if (q) drawQR();
  }
  function isPhone() {
    var small = Math.min(screen.width, screen.height) < 600;
    return matchMedia('(max-width: 600px)').matches || (matchMedia('(pointer: coarse)').matches && small);
  }
  function layoutShell() {
    var full = isPhone();
    document.body.classList.toggle('full', full);
    var wrap = $('#device-wrap');
    if (full || !wrap) return;
    var dev = $('#device');
    var dh = dev.offsetHeight, dw = dev.offsetWidth;
    var info = $('#shell-info');
    var column = getComputedStyle($('#shell')).flexDirection === 'column';
    var availH = innerHeight - 40 - (column && info ? info.offsetHeight + 20 : 0);
    var availW = innerWidth - 32 - (!column && info ? info.offsetWidth + 56 : 0);
    var s = Math.min(1, availH / dh, availW / dw);
    s = Math.max(0.45, s);
    wrap.style.setProperty('--scale', s.toFixed(3));
    wrap.style.width = (dw * s) + 'px';
    wrap.style.height = (dh * s) + 'px';
  }
  function tickClock() {
    var t = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    $$('[data-clock]').forEach(function (n) { n.textContent = t; });
  }
  var qrLoading = false;
  function drawQR() {
    var box = $('#qr');
    if (!box || !/^https?:/.test(location.protocol)) { if (box) box.closest('.qr').hidden = true; return; }
    var url = location.origin + location.pathname + '?os=' + OS;
    $('#qr-url').textContent = url.replace(/^https?:\/\//, '');
    if (window.qrcode) {
      var q = window.qrcode(0, 'M');
      q.addData(url);
      q.make();
      box.innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
      return;
    }
    if (qrLoading) return;
    qrLoading = true;
    var s = document.createElement('script');
    s.src = 'js/vendor/qrcode.js';
    s.async = true;
    s.onload = drawQR;
    s.onerror = function () { box.closest('.qr').hidden = true; };
    document.head.appendChild(s);
  }

  /* =========================================================
     Init
     ========================================================= */
  function init() {
    document.documentElement.setAttribute('data-os', OS);
    app.setAttribute('data-os', OS);
    renderTabbar();

    var st = history.state;
    if (st && typeof st.i === 'number') { hIdx = st.i; curAnim = st.a || 'none'; }
    else history.replaceState({ i: 0, a: 'none' }, '', location.pathname + location.search + (location.hash || '#/home'));
    var r = parse(location.hash);
    trail[hIdx] = r.path;
    show(r, 'none', 0);

    $$('[data-os-pick]').forEach(function (b) {
      b.addEventListener('click', function () { setOS(b.getAttribute('data-os-pick')); });
    });
    syncShell();
    layoutShell();
    window.addEventListener('resize', layoutShell);
    tickClock();
    setInterval(tickClock, 15000);
    if (!isPhone()) drawQR();
    S.orders.forEach(function (o) { lastStep[o.id] = orderStep(o); });
  }
  init();
})();
