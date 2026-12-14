// Schule – Formulare (Dialog 640 / Sheet) für schule*.html · braucht schule.js, kalender-form.css
const sChip = (t, on, x = '', role = 'radio') => `<span class="pc t ${on ? 'on' : ''} ${x}" role="${role}" aria-checked="${!!on}">${t}</span>`;
const sFld = (lab, val, ph, max, f, ico = '', ta) => `<label class="fl"><span>${lab}</span><span class="in ${ta ? 'ta2' : ''} ${f ? 'focus' : ''}">${ico}${val ? `<span>${val}</span>` : `<span class="ph">${ph}</span>`}${f ? '<i class="caret"></i>' : ''}${max ? `<small>${(val || '').length}/${max}</small>` : ''}</span></label>`;

// Hausaufgabe / Test · m: { mode: 'new'|'edit', test, kid (Kind-Sicht), sheet, err }
function itemFormHTML(m = {}) {
  const edit = m.mode === 'edit', test = !!m.test, k = m.for || SEL, sheet = !!m.sheet;
  const subs = [...new Set(TT[k].map(l => l.sub))];
  const sub = m.sub || (test ? 'Sachunterricht' : 'Mathe');
  const title = m.t ?? (edit ? 'Arbeitsheft S. 34, Nr. 1–4' : test ? 'Wald-Test: Bäume und Blätter' : 'Arbeitsheft S. 35');
  const kids = (m.kid ? ['Paul'] : KIDS).map(n => `<span class="pc ${n === k ? 'on' : ''}" role="radio" aria-checked="${n === k}">${av(n)}${n}</span>`).join('');
  return `<div class="ed-hd"><div><div class="eyebrow">${edit ? 'Eingetragen von Miriam · Mo 7. Dez' : `Neu · für ${k}`}</div><h3>${edit ? 'Eintrag bearbeiten' : test ? 'Test eintragen' : 'Hausaufgabe eintragen'}</h3></div><span class="cp-x" aria-label="Schließen">${ei('x')}</span></div>
    ${m.err ? `<div class="toast err" role="alert" style="margin-top:12px;height:auto;min-height:48px;white-space:normal">${m.err}</div>` : ''}
    <div class="ty" role="radiogroup" aria-label="Art" style="margin-top:14px"><span class="${test ? '' : 'on'}" role="radio" aria-checked="${!test}">${ei('book')}Hausaufgabe</span><span class="${test ? 'on' : ''}" role="radio" aria-checked="${test}">${ei('test')}Test / Arbeit</span></div>
    <div class="cp-l">Für wen?${m.kid ? ' <span>· nur eigene Einträge</span>' : ''}</div><div class="pk" role="radiogroup" aria-label="Für wen">${kids}</div>
    <div class="cp-l">Fach <span>· aus dem Stundenplan</span></div><div class="pk sub-pk" role="radiogroup" aria-label="Fach">${subs.map(s => `<span class="pc ${s === sub ? 'on' : ''}" role="radio" data-acc="${subAcc(s)}"><i></i>${s}</span>`).join('')}${sChip('Anderes …', 0)}</div>
    ${sFld(test ? 'Thema des Tests' : 'Was ist auf?', title, test ? 'z. B. Einmaleins 6er' : 'z. B. Arbeitsheft S. 12', 140, m.focus === 't')}
    <div class="cp-l">${test ? 'Wann ist der Test?' : 'Bis wann?'}</div><div class="pk" role="radiogroup" aria-label="Fällig">
      ${test ? `${sChip('Morgen · Do', 1)}${sChip(`Nächste ${sub}-Stunde · Fr 11.`, 0)}` : `${sChip('Morgen · Do', 0)}${sChip(`Nächste ${sub}-Stunde · Fr 11.`, 1)}`}${sChip(`${ic('cal')}Datum …`, 0)}</div>
    ${sheet ? `<div class="srow">${ic('list')}<span>Notiz</span><b>optional</b>${ic('right')}</div>` : sFld('Notiz <em>optional</em>', m.note ?? '', 'Seite, Material, Hinweis der Lehrkraft …', 1000, false, '', 1)}
    <div class="cp-ft">${edit ? `<span class="btn danger-t">${ei('trash')}Löschen</span>` : ''}<span class="spacer"></span><span class="btn">Abbrechen</span><span class="btn primary">${edit ? 'Speichern' : 'Eintragen'}</span></div>`;
}

// Schulstunde (nur Erwachsene) · m: { mode, sheet }
function lessonFormHTML(m = {}) {
  const edit = m.mode === 'edit', k = m.for || SEL, subs = [...new Set(TT[k].map(l => l.sub))].slice(0, 6);
  const sub = m.sub || (edit ? 'Sachunterricht' : 'Englisch');
  const colors = ['clay', 'sage', 'dove', 'plum', 'butter', 'rose'];
  return `<div class="ed-hd"><div><div class="eyebrow">Stundenplan · ${k}</div><h3>${edit ? 'Stunde bearbeiten' : 'Stunde eintragen'}</h3></div><span class="cp-x" aria-label="Schließen">${ei('x')}</span></div>
    ${sFld('Fach', sub, 'z. B. Mathe', 60, m.focus === 's')}
    <div class="pk" style="margin-top:8px">${subs.filter(s => s !== sub).map(s => sChip(s, 0, '', 'button')).join('')}</div>
    <div class="cp-l">Wochentag</div><div class="pk" role="radiogroup" aria-label="Wochentag">${DAYS.map(([w], i) => sChip(w, i === (edit ? 3 : 4))).join('')}</div>
    <div class="cp-l">Stunde <span>· übernimmt die Zeiten, frei änderbar</span></div><div class="pk" role="radiogroup" aria-label="Stunde">${P.slice(0, sheet0(m) ? 6 : 8).map((p, i) => sChip(`${i + 1}.`, i === (edit ? 3 : 4))).join('')}</div>
    <div class="when" style="grid-template-columns:1fr 1fr;margin-top:10px">${sFld('Beginn', edit ? '10:45' : '11:45', '', 0, false, ic('clock'))}${sFld('Ende', edit ? '11:30' : '12:30', '', 0, false)}</div>
    <div class="g2b">${sFld('Raum <em>optional</em>', 'R 12', 'z. B. R 12', 40)}${sFld('Lehrkraft <em>optional</em>', edit ? 'Fr. Albers' : '', 'z. B. Fr. Albers', 80)}</div>
    <div class="cp-l">Fachfarbe <span>· gleiche Farbe für gleiches Fach</span></div><div class="colr" role="radiogroup" aria-label="Fachfarbe">${colors.map(c => `<span data-acc="${c}" class="${c === subAcc(sub) ? 'on' : ''}" role="radio" aria-checked="${c === subAcc(sub)}">${c === subAcc(sub) ? ei('ok') : ''}</span>`).join('')}</div>
    <div class="cp-ft">${edit ? `<span class="btn danger-t">${ei('trash')}Stunde löschen</span>` : ''}<span class="spacer"></span><span class="btn">Abbrechen</span><span class="btn primary">${edit ? 'Speichern' : 'Stunde eintragen'}</span></div>`;
}
const sheet0 = m => !!m.sheet;
