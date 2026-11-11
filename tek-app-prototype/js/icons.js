/* Icons: SF Symbols–style strokes for iOS, Material Symbols Rounded for Android. */
window.TEK_ICONS = (function () {
  'use strict';

  var IOS = {
    home: '<path d="M3.5 10.6 12 3.6l8.5 7V19a1.6 1.6 0 0 1-1.6 1.6H15v-6H9v6H5.1A1.6 1.6 0 0 1 3.5 19z"/>',
    catalog: '<rect x="4" y="4" width="6.6" height="6.6" rx="1.8"/><rect x="13.4" y="4" width="6.6" height="6.6" rx="1.8"/><rect x="4" y="13.4" width="6.6" height="6.6" rx="1.8"/><rect x="13.4" y="13.4" width="6.6" height="6.6" rx="1.8"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8.5 7.5h7"/><path d="M8.6 12h.01M12 12h.01M15.4 12h.01M8.6 16h.01M12 16h.01M15.4 16h.01" stroke-width="2.6"/>',
    cart: '<path d="M3 4.5h2.2l2.4 10.5h10l2-8H6.3"/><circle cx="9" cy="19" r="1.3"/><circle cx="16.5" cy="19" r="1.3"/>',
    profile: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20c1.4-3.4 4.2-5 7.5-5s6.1 1.6 7.5 5"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.3-4.3"/>',
    scan: '<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16M8 9v6M11 9v6M14 9v6M17 9v6"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>',
    share: '<path d="M12 14.5V3.5M8 7l4-4 4 4M7.5 10.5H6.5A1.5 1.5 0 0 0 5 12v7.5A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V12a1.5 1.5 0 0 0-1.5-1.5h-1"/>',
    bell: '<path d="M6 16.5v-5.5a6 6 0 0 1 12 0v5.5l1.5 2h-15zM10 21a2 2 0 0 0 4 0"/>',
    chevR: '<path d="M9.5 6l6 6-6 6"/>',
    chevD: '<path d="M6 9.5l6 6 6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M4.5 6.5h15M9.5 6.5V4.5h5v2M6.5 6.5l1 13a1.5 1.5 0 0 0 1.5 1.4h6a1.5 1.5 0 0 0 1.5-1.4l1-13M10 10.5v6.5M14 10.5v6.5"/>',
    filter: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    sort: '<path d="M7 5v14M7 19l-3-3M7 19l3-3M17 19V5M17 5l-3 3M17 5l3 3"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    phone: '<path d="M5 4h3.5l1.5 4-2 1.5a12 12 0 0 0 6.5 6.5l1.5-2 4 1.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    truck: '<path d="M3 6.5h11v9H3zM14 9.5h3.5l3.5 3.5v2.5h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    doc: '<path d="M6 3h8.5L19 7.5V21H6zM14 3v5h5M9 12.5h6M9 16.5h6"/>',
    card: '<rect x="3" y="6" width="18" height="12.5" rx="2.5"/><path d="M3 10h18M7 15h4"/>',
    cash: '<rect x="3" y="7" width="18" height="10.5" rx="2"/><circle cx="12" cy="12.25" r="2.4"/><path d="M6.5 10v4.5M17.5 10v4.5"/>',
    invoice: '<path d="M6 3h12v18l-2.5-1.5L13 21l-2.5-1.5L8 21l-2-1.2zM9 8h6M9 12h6M9 16h3.5"/>',
    box: '<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5zM3.5 7.5 12 12l8.5-4.5M12 12v9"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>',
    bolt: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8h.01"/>',
    store: '<path d="M4 9.5 5.5 4h13L20 9.5M4 9.5h16v.5a2.7 2.7 0 0 1-5.3 0 2.7 2.7 0 0 1-5.4 0A2.7 2.7 0 0 1 4 10zM5 12.5V20h14v-7.5M10 20v-4.5h4V20"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
    history: '<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5M12 8v4.5l3 1.5"/>',
    done: '<circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.8 2.8L16.2 9.5"/>',
    building: '<path d="M4 21V5.5L12 3v18M12 8h8v13M7.5 8h1M7.5 11.5h1M7.5 15h1M15.5 11.5h1M15.5 15h1M2.5 21h19"/>',
    news: '<path d="M4 5h13v14.5a1.5 1.5 0 0 0 1.5 1.5H6A2 2 0 0 1 4 19zM17 9h3v10.5a1.5 1.5 0 0 1-3 0M7.5 8.5h6M7.5 12h6M7.5 15.5h4"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.4-5.7M20 4v4.5h-4.5"/>',
    chat: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 3.5V17A2.5 2.5 0 0 1 4 14.5z"/>',
    cable: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="8.8" r="2"/><circle cx="8.9" cy="14" r="2"/><circle cx="15.1" cy="14" r="2"/>',
    tray: '<path d="M3 7.5v9A1.5 1.5 0 0 0 4.5 18h15a1.5 1.5 0 0 0 1.5-1.5v-9"/><path d="M7 14.2v-1.4M10.3 14.2v-1.4M13.7 14.2v-1.4M17 14.2v-1.4"/>',
    breaker: '<rect x="7" y="3" width="10" height="18" rx="1.8"/><path d="M10 3v3.5h4V3M12 10.5v5M10 13h4"/>',
    save: '<path d="M6.5 3.5h11A1.5 1.5 0 0 1 19 5v15.5l-7-4.5-7 4.5V5a1.5 1.5 0 0 1 1.5-1.5z"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>',
    phoneapp: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v4.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/>'
  };

  var MD = {
    home: 'home', catalog: 'grid_view', calc: 'calculate', cart: 'shopping_cart', profile: 'person',
    search: 'search', scan: 'barcode_scanner', back: 'arrow_back', close: 'close', heart: 'favorite',
    share: 'share', bell: 'notifications', chevR: 'chevron_right', chevD: 'expand_more', plus: 'add',
    minus: 'remove', trash: 'delete', filter: 'tune', sort: 'sort', check: 'check', phone: 'call',
    pin: 'location_on', truck: 'local_shipping', doc: 'description', card: 'credit_card', cash: 'payments',
    invoice: 'receipt_long', box: 'inventory_2', clock: 'schedule', gear: 'settings', bolt: 'bolt',
    info: 'info', store: 'storefront', mail: 'mail', history: 'history', done: 'check_circle',
    building: 'apartment', news: 'newspaper', refresh: 'refresh', chat: 'chat', cable: 'cable',
    tray: 'view_week', breaker: 'electrical_services', save: 'bookmark', edit: 'edit', phoneapp: 'smartphone',
    external: 'open_in_new'
  };

  var FILLABLE = { heart: 1, done: 1, bolt: 1 };

  function render(os, name, opt) {
    opt = opt || {};
    if (os === 'android') {
      return '<span class="msr' + (opt.fill ? ' fill' : '') + '" aria-hidden="true">' + (MD[name] || name) + '</span>';
    }
    var path = IOS[name] || IOS.info;
    var fill = opt.fill && FILLABLE[name];
    return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true" fill="' + (fill ? 'currentColor' : 'none') +
      '" stroke="currentColor" stroke-width="' + (opt.w || (opt.fill ? 2.1 : 1.8)) +
      '" stroke-linecap="round" stroke-linejoin="round">' + path + '</svg>';
  }

  return { render: render };
})();
