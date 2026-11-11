/* Catalogue data for the ТЭК prototype.
   Names, codes, prices and stock are taken from the ТЭК web catalogue
   (dchr.koinotinav.com/tek). Only goods with real product photos are listed. */
window.TEK_DATA = (function () {
  'use strict';

  var IMG = {
    tray:   { thumb: 'assets/img/tray-thumb.jpg', big: 'assets/img/tray.jpg',  mode: 'mul' },
    reel:   { thumb: 'assets/img/reel.png',       big: 'assets/img/reel.png',  mode: 'fit' },
    genset: { thumb: 'assets/img/genset.png',     big: 'assets/img/genset.png', mode: 'fit' }
  };

  var CATS = [
    { id: 'kabeli',     name: 'Кабели и провода',              img: 'assets/img/cat-kabeli.png' },
    { id: 'lotki',      name: 'Кабеленесущие системы',         img: 'assets/img/cat-lotki.png' },
    { id: 'gen',        name: 'Генераторы',                    img: 'assets/img/cat-generator.png' },
    { id: 'nizkovolt',  name: 'Низковольтное оборудование',    img: 'assets/img/cat-nizkovolt.png' },
    { id: 'shchit',     name: 'Щитовое оборудование',          img: 'assets/img/cat-shchit.png' },
    { id: 'svet',       name: 'Светотехника',                  img: 'assets/img/cat-svet.png' },
    { id: 'rozetki',    name: 'Электроустановочные изделия',   img: 'assets/img/cat-rozetki.png' },
    { id: 'instrument', name: 'Инструменты',                   img: 'assets/img/cat-instrument.png' },
    { id: 'solar',      name: 'Солнечная энергетика',          img: 'assets/img/cat-solar.png' },
    { id: 'montazh',    name: 'Электромонтажная продукция',    img: 'assets/img/cat-montazh.png' },
    { id: 'molniya',    name: 'Молниезащита и заземление',     img: 'assets/img/cat-molniya.png' }
  ];

  var SUBS = {
    lotki: [
      { id: 'all', name: 'Все' },
      { id: 'perf', name: 'Перфорированные' },
      { id: 'ladder', name: 'Лестничные' },
      { id: 'wire', name: 'Проволочные' },
      { id: 'solid', name: 'Неперфорированные' }
    ],
    gen: [
      { id: 'all', name: 'Все' },
      { id: 's', name: 'До 100 кВА' },
      { id: 'm', name: '100–400 кВА' },
      { id: 'l', name: 'От 400 кВА' }
    ]
  };

  var P = [];

  /* ---- Cable trays ДКС ---- */
  var TRAY = {
    perf: 'Лоток перфорированный',
    ladder: 'Лоток лестничный',
    wire: 'Лоток проволочный',
    solid: 'Лоток неперфорированный'
  };
  function tray(id, kind, w, h, price, stock, tags, old) {
    var specs = [
      ['Тип', TRAY[kind]],
      ['Ширина', w + ' мм'],
      ['Высота', h + ' мм'],
      ['Длина', '3 м'],
      ['Кратность упаковки', 'лоток 3 м']
    ];
    if (kind === 'perf') {
      specs.push(['Покрытие', 'Цинкование по методу Сендзимира']);
      specs.push(['Стандарт', 'ГОСТ 20783-81']);
      specs.push(['Гарантия', '5 лет']);
    }
    specs.push(['Бренд', 'ДКС']);
    specs.push(['Страна', 'Россия']);
    P.push({
      id: id, cat: 'lotki', sub: kind, fam: 'tray-' + kind, brand: 'ДКС',
      name: TRAY[kind] + ' ' + w + 'х' + h + 'х3000', price: price, old: old || null,
      stock: stock, unit: 'м', step: 3, img: 'tray', w: w, h: h, v: w + '×' + h,
      tags: tags || [], specs: specs,
      desc: kind === 'perf' ? 'Перфорированный лоток ДКС имеет все необходимые конструктивные решения для быстрого и современного монтажа.' : ''
    });
  }
  tray('101005', 'perf', 50, 50, 690.80, 620, ['hit']);
  tray('101008', 'perf', 80, 50, 890.80, 480, ['hit']);
  tray('101011', 'perf', 100, 50, 1090.80, 960, ['hit']);
  tray('101015', 'perf', 150, 50, 1390.80, 300);
  tray('101020', 'perf', 200, 50, 1690.80, 900, ['hit', 'sale'], 1780.80);
  tray('200001', 'ladder', 100, 50, 772.10, 10100);
  tray('200005', 'ladder', 100, 100, 811.10, 5000);
  tray('200003', 'ladder', 300, 50, 1095.60, 17400);
  tray('200004', 'ladder', 400, 50, 1430.60, 17000);
  tray('200008', 'ladder', 400, 100, 1608.40, 9300);
  tray('200013', 'wire', 100, 30, 2015.20, 41700, ['hit']);
  tray('200015', 'wire', 300, 30, 1312.50, 37800);
  tray('200016', 'wire', 400, 30, 1545.00, 18700);
  tray('200020', 'wire', 400, 50, 411.60, 9800);
  tray('200011', 'solid', 300, 50, 487.50, 43300);
  tray('200012', 'solid', 400, 50, 415.00, 8200, ['new']);

  /* ---- Tray accessories (no product photo on the site: shown as text rows) ---- */
  function acc(id, kind, name, price, stock, unit, tags) {
    P.push({
      id: id, cat: 'lotki', sub: 'acc', acc: kind, fam: null, brand: 'ДКС', name: name,
      price: price, stock: stock, unit: unit, step: unit === 'м' ? 3 : 1, img: null, tags: tags || [],
      specs: [['Назначение', 'Комплектующие для лотков ДКС'], ['Бренд', 'ДКС']]
    });
  }
  acc('200021', 'cover', 'Крышка на лоток 50', 568.30, 21800, 'м');
  acc('200022', 'cover', 'Крышка на лоток 80', 817.10, 31500, 'м', ['new']);
  acc('200031', 'corner', 'Угол горизонтальный 90° 200х50', 751.30, 306, 'шт', ['hit']);
  acc('200032', 'corner', 'Угол горизонтальный 90° 300х50', 1117.50, 144, 'шт');
  acc('200035', 'tee', 'Ответвитель T-образный 100х50', 1481.70, 331, 'шт', ['hit', 'new']);
  acc('200036', 'tee', 'Ответвитель T-образный 150х50', 1629.10, 12, 'шт');
  acc('200039', 'console', 'Консоль опорная BBL 50 мм', 548.00, 298, 'шт');
  acc('200040', 'console', 'Консоль опорная BBL 80 мм', 562.10, 168, 'шт');

  /* ---- Cable ВВГнг(А)-LS ---- */
  function cable(id, cores, sec, brand, price, stock, tags, old) {
    var specs = [
      ['Марка', 'ВВГнг(А)-LS'],
      ['Число жил', String(cores)],
      ['Сечение жилы', String(sec).replace('.', ',') + ' мм²'],
      ['Стандарт', 'ГОСТ 31996-2012'],
      ['Бренд', brand]
    ];
    if (brand !== 'Prysmian') specs.push(['Страна', 'Турция']);
    P.push({
      id: id, cat: 'kabeli', sub: 'vvg', fam: 'vvg', brand: brand,
      name: 'Кабель ВВГнг(А)-LS ' + cores + 'x' + String(sec), price: price, old: old || null,
      stock: stock, unit: 'м', step: 10, img: 'reel', cores: cores, sec: sec,
      v: cores + '×' + String(sec).replace('.', ','), tags: tags || [], specs: specs
    });
  }
  cable('200053', 2, 6, 'Prysmian', 23.22, 24700, ['sale'], 25.80);
  cable('200054', 3, 6, 'Prysmian', 37.20, 29900);
  cable('200049', 4, 2.5, 'HES Kablo', 22.00, 10500, ['new']);
  cable('200051', 4, 4, 'Hasçelik Kablo', 33.40, 38100);
  cable('200059', 5, 10, 'Hasçelik Kablo', 98.00, 34700);

  /* ---- Diesel gensets AKSA APD ---- */
  function gen(id, model, kva, price, stock, tags) {
    P.push({
      id: id, cat: 'gen', sub: kva < 100 ? 's' : (kva < 400 ? 'm' : 'l'), fam: 'apd', brand: 'AKSA',
      name: 'Дизельная электростанция AKSA APD ' + model + ' ' + kva + ' кВА', price: price,
      stock: stock, unit: 'шт', step: 1, img: 'genset', kva: kva, v: kva + ' кВА', tags: tags || [],
      specs: [['Мощность', kva + ' кВА'], ['Модель', 'APD ' + model], ['Тип', 'Дизельная электростанция'],
        ['Топливо', 'Дизель'], ['Бренд', 'AKSA'], ['Страна', 'Турция']]
    });
  }
  gen('200170', '33 A', 33, 94450, 218, ['new']);
  gen('200171', '50 A', 50, 122500, 265);
  gen('200172', '75 A', 75, 163750, 225);
  gen('200173', '110 C', 110, 221500, 0);
  gen('200174', '165 C', 165, 312250, 215);
  gen('200175', '250 C', 250, 452500, 384);
  gen('200176', '330 C', 330, 584500, 69);
  gen('200177', '500 C', 500, 865000, 109, ['new']);
  gen('200178', '700 C', 700, 1195000, 355);
  gen('200179', '1000 C', 1000, 1690000, 163);

  var byId = {};
  P.forEach(function (p, i) { p.rank = i; byId[p.id] = p; });

  var FAM = {};
  P.forEach(function (p) {
    if (!p.fam) return;
    (FAM[p.fam] = FAM[p.fam] || []).push(p.id);
  });
  var FAM_LABEL = {
    'tray-perf': 'Размер, мм', 'tray-ladder': 'Размер, мм', 'tray-wire': 'Размер, мм', 'tray-solid': 'Размер, мм',
    vvg: 'Жилы × сечение, мм²', apd: 'Мощность'
  };
  Object.keys(FAM).forEach(function (k) {
    FAM[k].sort(function (a, b) {
      var x = byId[a], y = byId[b];
      if (x.kva) return x.kva - y.kva;
      if (x.cores) return (x.cores - y.cores) || (x.sec - y.sec);
      return (x.w * x.h) - (y.w * y.h) || x.w - y.w;
    });
  });

  return {
    img: IMG,
    cats: CATS,
    subs: SUBS,
    products: P,
    byId: byId,
    fam: FAM,
    famLabel: FAM_LABEL,
    accKinds: [
      { id: 'cover', name: 'Крышки' },
      { id: 'corner', name: 'Углы' },
      { id: 'tee', name: 'Ответвители' },
      { id: 'console', name: 'Консоли' }
    ],
    contacts: {
      phone: '+992 446 20 60 60',
      tel: '+992446206060',
      hours: 'Пн – Пт: 9:00–17:00',
      email: 'sales@tec.tj',
      shop: 'г. Душанбе, пр-кт Х. Шерози 28/30, рынок Кушониён (магазин #327)',
      office: 'г. Душанбе, ул. Бохтар 37/1, офис 704'
    },
    usp: [
      ['box', 'Большой ассортимент оригинальных товаров от мировых брендов'],
      ['truck', 'Доставка товаров по Душанбе в течение 24 часов с момента заказа'],
      ['chat', 'Квалифицированная техподдержка по каждому товару'],
      ['doc', 'Удобный личный кабинет для работы с заказами, оплатами и сметами']
    ],
    news: [
      { date: '27.01.2026', title: 'Первая презентация Jinko Solar в Таджикистане', tag: 'Семинар' },
      { date: '26.10.2025', title: 'Конкурс «Лучшая кабельная трасса 2025»', tag: 'Конкурс' },
      { date: '08.10.2025', title: 'Выставка TajBuild 2025', tag: 'Выставка' }
    ],
    cities: ['Душанбе', 'Худжанд', 'Бохтар', 'Куляб', 'Истаравшан', 'Турсунзаде'],
    seedOrder: {
      id: '10471',
      created: Date.parse('2026-10-28T11:20:00+05:00'),
      items: [{ id: '200013', qty: 30, price: 2015.20 }, { id: '200031', qty: 4, price: 751.30 }],
      how: 'delivery', address: 'Душанбе, ул. Айни', pay: 'invoice', who: 'company', done: true
    }
  };
})();
