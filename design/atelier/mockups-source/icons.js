// Icon sprite + logo for "Glut & Glas"
(function () {
  const p = {
    grid: '<rect x="3.5" y="3.5" width="7" height="8" rx="2"/><rect x="13.5" y="3.5" width="7" height="5" rx="2"/><rect x="13.5" y="11.5" width="7" height="9" rx="2"/><rect x="3.5" y="14.5" width="7" height="6" rx="2"/>',
    wall: '<rect x="2.5" y="4" width="19" height="13" rx="2.5"/><path d="M8 21h8M12 17v4"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="3.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    photo: '<rect x="3" y="4" width="18" height="16" rx="3.5"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
    check: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M8 12.2l2.8 2.8L16 9.5"/>',
    cart: '<path d="M3 4h2.2l2.4 11h11.2L21 8H6.4"/><circle cx="9.5" cy="19.5" r="1.4"/><circle cx="17.5" cy="19.5" r="1.4"/>',
    list: '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.5" cy="6.5" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="17.5" r="1"/>',
    meal: '<path d="M7 3v18M4.5 3v5a2.5 2.5 0 0 0 5 0V3M17 21V3c-2.6 1-4 4.2-4 8.5h4"/>',
    pin: '<path d="M9 3h6l-1 6 3.2 3H6.8L10 9z"/><path d="M12 12v9"/>',
    cap: '<path d="M2 9.5l10-5 10 5-10 5z"/><path d="M6 11.6v4.6c3.2 2.6 8.8 2.6 12 0v-4.6M22 9.5v5"/>',
    home: '<path d="M3.5 11L12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>',
    flag: '<path d="M5 21V4M5 4h11.5l-2.2 4 2.2 4H5"/>',
    chest: '<rect x="3" y="9.5" width="18" height="10.5" rx="2"/><path d="M3 13.5h18M5 9.5c0-3 3-5 7-5s7 2 7 5"/><rect x="10.5" y="12" width="3" height="3.2" rx=".8"/>',
    users: '<circle cx="9" cy="8" r="3.4"/><path d="M2.6 20c.8-3.4 3.4-5.4 6.4-5.4s5.6 2 6.4 5.4"/><circle cx="17" cy="9" r="2.5"/><path d="M17.2 14c2.2.1 3.7 1.6 4.2 4.3"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.7.3-1 .9-1 1.7"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
    sliders: '<path d="M4 6.5h10M18 6.5h2M4 12h4M12 12h8M4 17.5h11M19 17.5h1"/><circle cx="16" cy="6.5" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="17" cy="17.5" r="2"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    right: '<path d="M9.5 6l6 6-6 6"/>',
    left: '<path d="M14.5 6l-6 6 6 6"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.8 1.5H4.2z"/><path d="M10 21h4"/>',
    rain: '<path d="M7 15.5a4 4 0 1 1 .9-7.9A5 5 0 0 1 17.6 8.6 3.5 3.5 0 0 1 17 15.5z"/><path d="M9 18.5l-1 2.2M13 18.5l-1 2.2M17 18.5l-1 2.2"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    map: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.4"/>',
    spark: '<path d="M12 3.5l1.7 5 5 1.8-5 1.8-1.7 5-1.7-5-5-1.8 5-1.8z"/><path d="M19 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    more: '<circle cx="5.5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18.5" cy="12" r="1.3" fill="currentColor"/>',
    car: '<path d="M4 16.5V12l2-5h12l2 5v4.5"/><path d="M3 12h18M4 16.5h16"/><circle cx="7.5" cy="16.5" r="1.8"/><circle cx="16.5" cy="16.5" r="1.8"/>',
    star: '<path d="M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.7L12 16.6l-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>',
    signal: '<path d="M4 18v-2M9 18v-5M14 18V9M19 18V5" stroke-width="2.6"/>',
    wifi: '<path d="M2.5 9a14 14 0 0 1 19 0M6 12.5a9 9 0 0 1 12 0M9.4 16a4 4 0 0 1 5.2 0"/><circle cx="12" cy="19" r="1" fill="currentColor"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>'
  };
  const sym = Object.entries(p).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('');
  const logo = `<symbol id="logo" viewBox="0 0 64 64">
    <defs>
      <linearGradient id="at-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8fb39b"/><stop offset="1" stop-color="#4f735d"/></linearGradient>
      <linearGradient id="at-sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient>
    </defs>
    <path d="M33 3c17 0 28 10 28 28 0 19-11 30-29 30C15 61 3 51 3 33 3 14 15 3 33 3z" fill="url(#at-bg)"/>
    <path d="M33 3c17 0 28 10 28 28H3C3 14 15 3 33 3z" fill="url(#at-sheen)"/>
    <path d="M15 33.5L32 19l17 14.5M19.5 30v14.5c0 1 .6 1.6 1.6 1.6h21.8c1 0 1.6-.6 1.6-1.6V30" fill="none" stroke="#fbf8f0" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M32 44.5c-5.2-.6-7.4-4.6-6.4-9.6 4.8.2 7.4 3.8 6.4 9.6z" fill="#e7c98a"/>
    <path d="M32 44.5c4.6-.4 6.8-3.8 6-8.2-4.2.4-6.6 3.4-6 8.2z" fill="#e9a98a"/>
  </symbol>`;
  document.write(`<svg width="0" height="0" style="position:absolute">${logo}${sym}</svg>`);
  window.ic = (n, cls = '') => `<svg class="icon ${cls}"><use href="#i-${n}"/></svg>`;
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-i]').forEach(el => { el.insertAdjacentHTML('afterbegin', ic(el.dataset.i)); });
  });
})();
