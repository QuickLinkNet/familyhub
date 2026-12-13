// Kalender – Termin-Formular, Vorschau, Toasts für kalender*.html · braucht kalender.js
// eventFormHTML(m) · m.mode: 'new' | 'edit' | 'google' · m.sheet: Mobile-Sheet (kompakter)
function eventFormHTML(m = {}) {
  const edit = m.mode !== 'new', g = m.mode === 'google', sheet = !!m.sheet;
  const chip = (t, on, x = '', role = 'radio') => `<span class="pc t ${on ? 'on' : ''} ${x}" role="${role}" aria-checked="${!!on}">${t}</span>`;
  const fld = (lab, val, ph, max, f, ico = '') => `<label class="fl"><span>${lab}</span><span class="in ${f ? 'focus' : ''}">${ico}${val ? `<span>${val}</span>` : `<span class="ph">${ph}</span>`}${f ? '<i class="caret"></i>' : ''}${max ? `<small>${(val || '').length}/${max}</small>` : ''}</span></label>`;
  const cals = CALS.filter(c => c.id !== 'schule' && c.id !== 'geb').map(c => `<span class="pc ${c.id === (g ? 'arbeit' : 'fam') ? 'on' : ''}" role="radio" data-acc="${c.acc}"><i></i>${c.n}</span>`).join('');
  const who = g ? [] : (m.who || ['Paul', 'Lina']);
  const people = ALL.map(n => `<span class="pc ${who.includes(n) ? 'on' : ''}" role="checkbox" aria-checked="${who.includes(n)}">${av(n)}${n}</span>`).join('');
  const reps = ['Nie', 'Täglich', 'Wöchentlich', 'Monatlich', 'Jährlich'].map(r => chip(r, r === (m.rep || 'Nie'))).join('');
  const wds = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((d, i) => chip(d, i === 0 || i === 3, '', 'checkbox')).join('');
  const rems = [['Zum Start', 0], ['15 Min.', 0], ['30 Min.', 0], ['1 Std.', 0], ['2 Std.', 1], ['1 Tag', 0]].map(([t, on]) => chip(t, on, '', 'checkbox')).join('');
  const title = m.t ?? (g ? 'Homeoffice-Block' : edit ? 'Fußballtraining' : 'Laternenumzug Kita');
  return `<div class="ed-hd"><div><div class="eyebrow">${g ? 'Google · Jonas · Arbeit' : edit ? 'Angelegt von Miriam · 2. Nov · Serie' : 'Neuer Eintrag · Mi 9. Dez'}</div><h3>${edit ? 'Termin bearbeiten' : 'Neuer Termin'}</h3></div><span class="cp-x" aria-label="Schließen">${ei('x')}</span></div>
    ${fld('Was steht an?', title, 'z. B. Elternabend', 140, m.focus === 't')}
    <div class="cp-l wl">Wann?${sheet ? `<span class="sep"></span>Ganztägig<span class="switch" role="switch" aria-checked="false"><i></i></span>` : ''}</div>
    <div class="when">${fld('Datum', g ? 'Mi, 9. Dez 2026' : edit ? 'Do, 10. Dez 2026' : 'Fr, 11. Dez 2026', '', 0, false, ic('cal'))}${fld('Beginn', g ? '09:00' : edit ? '17:00' : '17:30', '', 0, false, ic('clock'))}${fld('Ende', g ? '12:30' : edit ? '18:30' : '19:00', '', 0, false)}</div>
    ${sheet ? '' : `<div class="when-r"><span class="switch ${m.allDay ? 'on' : ''}" role="switch" aria-checked="${!!m.allDay}"><i></i></span>Ganztägig<span class="sep"></span>${edit && !g ? `${ei('repeat')}Gilt für alle Termine der Serie` : ''}</div>`}
    ${sheet ? `<div class="srow">${ei('repeat')}<span>Wiederholung</span><b>Nie</b>${ic('right')}</div><div class="srow">${ic('bell')}<span>Erinnern</span><b>2 Std. vorher</b>${ic('right')}</div><div class="srow">${ic('map')}<span>Ort, Beschreibung</span><b>optional</b>${ic('right')}</div>` : g ? `<div class="ro-note">${ic('help')}<span>Google-Termin: Personen, Erinnerungen und Wiederholungen verwaltet ihr direkt in Google Kalender.</span></div>`
      : `<div class="cp-l">Wiederholung</div><div class="pk" role="radiogroup" aria-label="Wiederholung">${reps}</div>
      ${m.rep === 'Wöchentlich' ? `<div class="rep-x"><span>alle</span>${chip('1 Woche', 1)}${chip('2 Wochen', 0)}<span style="margin-left:8px">an</span></div><div class="pk" style="margin-top:8px">${wds}</div><div class="rep-x">Bis ${chip('offen', 1)}${chip(`${ic('cal')}Datum …`, 0)}<span style="margin-left:auto;color:var(--ink-3)">Mo + Do, wöchentlich</span></div>` : ''}`}
    <div class="cp-l">Kalender</div><div class="pk cal-pk" role="radiogroup" aria-label="Kalender">${cals}</div>
    ${g ? '' : `<div class="cp-l">Für wen? <span>· mehrere möglich, ergibt die Farbe</span></div><div class="pk" role="group" aria-label="Für wen">${people}</div>`}
    ${sheet ? '' : `<div class="g2b">${fld('Ort <em>optional</em>', m.loc ?? (edit && !g ? 'Sportpark Nord' : ''), 'z. B. Marktplatz', 160)}${fld('Beschreibung <em>optional</em>', '', 'Mitbringen, Treffpunkt …', 2000)}</div>`}
    ${g || sheet ? '' : `<div class="cp-l">Erinnern <span>· ohne Auswahl keine Erinnerung</span></div><div class="pk" role="group" aria-label="Erinnerung">${rems}</div>`}
    <div class="g2b">${g || sheet ? '' : `<div class="cp-row"><span class="ri">${ic('bell')}</span><div><b>Ton an der Wand</b><small>leise, respektiert Ruhezeit</small></div><span class="switch ${m.sound ? 'on' : ''}" role="switch"><i></i></span></div>`}
      <div class="cp-row"><span class="ri">${ei('lock')}</span><div><b>Privat</b><small>Kinder sehen nur „belegt“</small></div><span class="switch ${g || m.priv ? 'on' : ''}" role="switch"><i></i></span></div></div>
    <div class="cp-ft">${edit ? `<span class="btn danger-t">${ei('trash')}${g ? 'Löschen' : 'Serie löschen'}</span>` : ''}<span class="spacer"></span><span class="btn">Abbrechen</span><span class="btn primary">${edit ? 'Speichern' : '<svg class="icon"><use href="#i-plus"/></svg>Termin anlegen'}</span></div>`;
}

// Vorschau-Karte (Desktop-Popover / Mobile-Sheet-Inhalt) · e = EV-Eintrag · m: { kid, ro }
function previewHTML(e, m = {}) {
  const cal = CALS.find(c => c.id === e.cal), kid = m.kid, masked = e.priv && kid, ro = e.cal === 'schule' || e.cal === 'geb';
  const who = masked ? [] : e.who;
  return `<div class="ph"><div><div class="eyebrow">${cal.n}${ro ? ' · nur lesen' : ''}</div><h3>${masked ? 'Privater Termin' : e.t}</h3></div><span class="x" aria-label="Schließen">${ei('x')}</span></div>
    <dl><dt>${ic('clock')}</dt><dd class="num">${['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'][e.d]}, ${DAYS[e.d][1]}. Dez · ${hm(e.s)} – ${hm(e.e)}${e.rep ? '<small>jede Woche</small>' : ''}</dd>
    ${e.loc && !masked ? `<dt>${ic('map')}</dt><dd>${e.loc}</dd>` : ''}
    ${who.length ? `<dt>${ic('users')}</dt><dd><span class="who">${who.map(n => `<span data-acc="${M[n].acc}">${av(n)}${n}</span>`).join('')}</span></dd>` : ''}</dl>
    ${masked ? `<div class="lockh">${ei('lock')}Privat: Details sehen nur Erwachsene.</div>`
      : kid ? `<div class="lockh">${ei('lock')}Termine ändern die Eltern.</div>`
      : ro ? `<div class="lockh">${ei('link')}Aus dem Abo „${cal.n}“, hier nicht änderbar.</div>`
      : `<div class="pf"><span class="btn primary">${ei('edit')}Bearbeiten</span><span class="btn">Duplizieren</span><span class="spacer"></span><span class="btn icon-btn" aria-label="Löschen">${ei('trash')}</span></div>`}`;
}

// Toast wie Aufgaben/Einkauf (UndoToast) · sec = Countdown, err = Fehlerstil
const toastHTML = (t, sec = 5, err) => `<div class="toast ${err ? 'err' : ''}" role="${err ? 'alert' : 'status'}">${err ? '' : `<span class="t" style="--s:'${sec}'"></span>`}<span class="tx">${t}</span><span class="undo">${ei('repeat')}Rückgängig</span></div>`;
