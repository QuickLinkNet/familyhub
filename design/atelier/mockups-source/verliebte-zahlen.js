// Zwei echte Felder aus der Probe der Regeln: Spalten von links nach rechts, jede von unten nach oben.
const fields = {
  suchen: { target: 6, size: 8, columns: [[4, 2, 4, 1, 4, 2], [4, 2, 5, 2], [2, 5, 1], [1, 5, 5, 3, 3, 1, 5], [2, 5, 1, 4, 4, 2], [3, 1, 4, 4, 2, 4], [2, 3, 5, 3, 3, 1], [4, 2, 1, 5]], selected: [4, 4], cue: 'Such eine 2 direkt neben der 4.', now: 2 },
  rutschen: { target: 10, size: 10, columns: [[7, 5, 7, 3, 6, 4], [3, 7, 3, 5, 1, 9, 5, 3, 1, 7], [5, 5, 1, 2, 9, 5, 6, 1, 9], [4, 6, 5, 8, 5, 9], [7, 5, 8, 9, 3, 8, 2, 3], [5, 3, 2, 1, 7, 3, 9, 7, 7], [9, 1, 5, 7, 1, 4, 3, 3, 8], [5, 1, 4, 7, 6, 4, 4], [7, 9, 3, 2, 7, 6, 8], [3, 2, 6, 3, 7]], gone: [[4, 4], [5, 4]], cue: '3 + 7 = 10. Verliebt!', now: 3 }
};
const paths = {
  back: 'M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z', undo: 'M12.5 8c-2.7 0-5 1-6.9 2.6L2 7v9h9l-3.600-3.600A8 8 0 0 1 20.100 16l2.400-.800A10.500 10.500 0 0 0 12.500 8z',
  tip: 'M9 21h6v-1H9zm3-19a7 7 0 0 0-4 12.700V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.300A7 7 0 0 0 12 2z', mix: 'M10.600 9.200 5.400 4 4 5.400l5.200 5.200zM14.500 4l2 2L4 18.600 5.400 20 18 7.500l2 2V4zm.300 9.400-1.400 1.400 3.100 3.100-2 2.100H20v-5.500l-2 2z',
  help: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 17h-2v-2h2zm2-7.700-.900.900c-.700.700-1.100 1.300-1.100 2.800h-2v-.500c0-1.100.400-2.100 1.200-2.800l1.200-1.300A2 2 0 1 0 10 9H8a4 4 0 1 1 7 2.300z', grid: 'M3 3v8h8V3zm0 10v8h8v-8zm10-10v8h8V3zm0 10v8h8v-8z',
  heart: 'M12 21.300l-1.400-1.300C5.400 15.400 2 12.300 2 8.500 2 5.400 4.400 3 7.500 3c1.700 0 3.400.800 4.500 2.100C13.100 3.800 14.800 3 16.500 3 19.600 3 22 5.400 22 8.500c0 3.800-3.400 6.900-8.600 11.500z', one: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-2.700 0-8 1.300-8 4v2h16v-2c0-2.700-5.300-4-8-4z'
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24">${`<path d="${paths[name]}"/>`}</svg>`;
const couples = (target, now) => Array.from({ length: Math.floor(target / 2) }, (_, i) => `<span class="love-couple" data-now="${i + 1 === now}">${i + 1}<i>♥</i>${target - i - 1}</span>`).join('');
const is = (list, x, y) => list?.some(([a, b]) => a === x && b === y);

function tile({ size, selected, gone }, value, x, y) {
  const falls = gone?.some(([a, b]) => a === x && y > b);
  return `<span class="number-tile love-tile" data-value="${value}" data-selected="${is(selected && [selected], x, y)}" data-gone="${is(gone, x, y)}" data-fall="${falls}" style="--row:${size - y};--column:${x + 1}">${value}</span>`;
}

for (const [name, field] of Object.entries(fields)) {
  const { target, size, columns, gone, cue, now } = field;
  const left = columns.flat().length / 2 - (gone ? 1 : 0);
  const pop = gone ? `<span class="love-pop" style="left:${(gone[0][0] + 1) * 100 / size}%;top:${(size - gone[0][1] - .5) * 100 / size}%">♥</span>` : '';
  document.querySelector(`[data-play="${name}"]`).innerHTML = `<div class="arc-stage">
    <header class="arc-header"><span class="arc-icon">${icon('back')}</span><h1><span>✦</span> Zahlenfunken</h1><span class="arc-icon">${icon('one')}</span></header>
    <div class="arc-console number-console">
      <div class="arc-stats"><span class="arc-tag">Runde 1</span><span class="love-heart"><svg viewBox="2 3 20 18.300" preserveAspectRatio="none"><path d="${paths.heart}"/></svg><b>${target}</b></span><span class="arc-tag">noch ${left} Paare</span></div>
      <div class="number-view"><div class="number-field love-field"><div class="number-sheet" style="--columns:${size}"><div class="number-board" style="grid-template-rows:repeat(${size},minmax(0,1fr));aspect-ratio:1">${columns.map((column, x) => column.map((value, y) => tile(field, value, x, y)).join('')).join('')}${pop}</div></div></div></div>
      <div class="love-pairs">${couples(target, now)}</div>
      <p class="number-cue">${cue}</p>
      <div class="arc-controls"><span class="arc-icon">${icon('undo')}</span><span class="arc-icon">${icon('tip')}</span><span class="arc-primary number-plus">${icon('mix')}</span><span class="arc-icon">${icon('help')}</span><span class="arc-icon">${icon('grid')}</span></div>
    </div></div>`;
}
// Gesammelte Herzen je Zielzahl, höchstens drei.
const won = { 5: 3, 6: 2, 7: 1, 8: 0, 9: 0, 10: 1 };
const hearts = count => `<span class="love-won">${[1, 2, 3].map(place => `<i data-won="${place <= count}">♥</i>`).join('')}</span>`;
document.querySelector('.love-targets').innerHTML = [5, 6, 7, 8, 9, 10].map(value => `<span class="number-tile" data-value="${value === 10 ? 4 : value}" data-selected="${value === 6}">${value}${hearts(won[value])}</span>`).join('');
document.querySelectorAll('.love-couples').forEach(line => { line.innerHTML = couples(Number(line.dataset.target)); });
document.querySelectorAll('[data-icon]').forEach(place => { place.innerHTML = icon(place.dataset.icon); });
