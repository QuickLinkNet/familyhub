// Heimkino – Rückblick: Auswertung und Kartenabrisse (nur Referenz, nicht 1:1 Code). Braucht heimkino.js.
// Noten 1 bis 10 nach dem Film. Rangfolge wie bei der Merkliste: Summe, dann höherer Mindestwert.
const GESEHEN = {
  gang: { t: 'Der siebte Gang', j: 8, m: 9, von: 'Miriam', am: '19. Dez.' }, robo: { t: 'Roboter weinen leise', j: 7, m: 10, von: 'Miriam', am: '12. Dez.' },
  hai: { t: 'Haifischbecken', j: 9, m: 6, von: 'Jonas', am: '5. Dez.' }, kugel: { t: 'Die Schneekugel', j: 3, m: 9, von: 'Miriam', am: '29. Nov.' },
  kosmos: { t: 'Kosmos für Anfänger', j: 8, m: 7, von: 'Jonas', am: '28. Nov.' }, stuhl: { t: 'Zwei Stühle am Meer', j: 8, m: 8, von: 'Miriam', am: '21. Nov.' }
};
const GENRES = [['Krimi & Thriller', 8.1, 8.4], ['Doku', 7.6, 7.2], ['Komödie', 6.9, 8.0], ['Drama', 6.1, 8.3], ['Science-Fiction', 8.8, 6.2], ['Horror', 7.9, 3.4]];
const komma = n => n.toFixed(1).replace('.', ',');
const note = (n, who) => `<span class="nt" data-acc="${ACC[who]}">${gesicht(who)}<b>${n}</b></span>`;
const abriss = (id) => { const g = GESEHEN[id]; return `<li class="ab"><span class="gp">${pk(id)}</span><div><small>${g.am}</small><b>${g.t}</b><span>${note(g.j, 'Jonas')}${note(g.m, 'Miriam')}</span></div></li>`; };
const sieger = (id, titel, sub, cls) => `<li class="sg ${cls}"><span class="gp">${pk(id)}</span><b>${titel}</b><small>${sub}</small></li>`;
function rueckblick() {
  const zeileG = ([g, a, b]) => `<tr><th scope="row">${g}</th><td class="l"><b>${komma(a)}</b><i style="width:${a * 10}%" title="${g}, Jonas: ${komma(a)}"></i></td><td class="r"><i style="width:${b * 10}%" title="${g}, Miriam: ${komma(b)}"></i><b>${komma(b)}</b></td></tr>`;
  return `${kopf({ tab: 'rueck', art: 'Film' })}<div class="rb">
    <section class="glass card tref"><h3>Euer Geschmack</h3><div class="kreise" aria-hidden="true"><span class="kj"></span><span class="km"></span>${gesicht('Jonas', 'lg')}${gesicht('Miriam', 'lg')}<strong>78<small> %</small></strong></div><p>Bei <b>29 von 37</b> Filmen lagt ihr höchstens 2 Punkte auseinander.</p></section>
    <section class="glass card tipp2"><h3>Wessen Tipps zünden?</h3><div class="duell"><div data-acc="plum">${gesicht('Miriam', 'xl')}<strong>7,4</strong><small>gibt Jonas im Schnitt<br>für Miriams Tipps</small></div><div data-acc="clay">${gesicht('Jonas', 'xl')}<strong>6,8</strong><small>gibt Miriam im Schnitt<br>für Jonas’ Tipps</small></div></div><p>Miriam hat gerade das bessere Näschen. Von ihr kamen <b>20 der 37</b> Filme.</p></section>
    <section class="glass card streit"><span class="gp">${pk('kugel')}</span><div><h3>Größter Streitfall</h3><h2>Die Schneekugel</h2><div class="gegen"><span data-acc="clay">${gesicht('Jonas', 'lg')}<strong>3</strong></span><span data-acc="plum">${gesicht('Miriam', 'lg')}<strong>9</strong></span></div><p class="zit">„Da passiert doch nichts!“</p><p class="zit re">„Genau das ist ja das Schöne.“</p></div></section>
    <section class="glass card genres"><h3>Wer mag was? <small>Durchschnittsnote von 1 bis 10</small></h3><table><thead><tr><th><span class="sr">Genre</span></th><th class="l">Jonas ${gesicht('Jonas')}</th><th class="r">${gesicht('Miriam')} Miriam</th></tr></thead><tbody>${GENRES.map(zeileG).join('')}</tbody></table><div class="skala" aria-hidden="true"><span>oben seid ihr euch einig</span><span>unten müsst ihr verhandeln</span></div></section>
    <section class="glass card beste"><h3>Eure Lieblinge 2026</h3><ol>${sieger('hai', 'Jonas’ Nummer 1', 'Haifischbecken · 9 Punkte', 's2')}${sieger('gang', 'Eure Nummer 1', 'Der siebte Gang · 17 von 20', 's1')}${sieger('robo', 'Miriams Nummer 1', 'Roboter weinen leise · 10 Punkte', 's3')}</ol></section>
    <section class="stubs"><header><h2>Zuletzt gesehen</h2><small><b>37 Filme</b> in diesem Jahr, <b>61 Stunden</b> zusammen auf der Couch</small><a class="link">Alle ansehen${ic('right')}</a></header><ol>${['gang', 'robo', 'hai', 'kosmos', 'stuhl'].map(abriss).join('')}</ol></section></div>`;
}
