/* Backrooms Studio · sito con tour 3D.
   Script classico: THREE, EffectComposer, RenderPass, UnrealBloomPass, OutputPass, RoundedBoxGeometry e
   mergeGeometries arrivano dallo scope creato da build.mjs. Planimetria dalla pianta dell'utente (la stessa di video-storia/lounge.js). */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const LOGO = '__LOGO__';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; // euro, clamp, esc e il listino del pacchetto arrivano da calc.js

/* =============================== PAGINA =============================== */
/* schede del listino */
const tabs = $$('[role=tab]');
tabs.forEach(t => t.addEventListener('click', () => {
  tabs.forEach(x => x.setAttribute('aria-selected', x === t));
  $$('[role=tabpanel]').forEach(p => (p.hidden = p.id !== t.getAttribute('aria-controls')));
}));

$$('[data-copy]').forEach(b => b.addEventListener('click', () => {
  const sel = () => { const r = document.createRange(); r.selectNodeContents(b.previousElementSibling); const s = getSelection(); s.removeAllRanges(); s.addRange(r); };
  const ok = () => { b.textContent = 'Copiato'; setTimeout(() => (b.textContent = 'Copia'), 1400); };
  try { navigator.clipboard.writeText(b.dataset.copy).then(ok, sel); } catch (e) { sel(); }
}));

/* ---------- foto dei producer a scorrimento ---------- */
$$('.mate').forEach(tc => {
  const sl = tc.querySelector('.slides'), n = sl.children.length, dots = tc.querySelector('.dots');
  dots.innerHTML = '<i></i>'.repeat(n);
  let i = 0; // indice tenuto a mano: lo scorrimento è solo da frecce e tocco, così non litiga con lo swipe della riga
  const go = d => { i = (i + d + n) % n; sl.scrollTo({ left: i * sl.clientWidth }); [...dots.children].forEach((x, k) => x.classList.toggle('on', k === i)); };
  tc.querySelector('.ar.l').onclick = () => go(-1); tc.querySelector('.ar.r').onclick = () => go(1); sl.onclick = () => go(1);
  go(0);
});

/* ---------- recensioni: frecce e «Leggi tutta» ---------- */
const revs = $('#revs');
const revStep = () => (revs.firstElementChild ? revs.firstElementChild.offsetWidth + 14 : 300);
$('#rprev').onclick = () => revs.scrollBy({ left: -revStep() });
$('#rnext').onclick = () => revs.scrollBy({ left: revStep() });
// carte 3D: col mouse la carta si inclina verso il cursore e il riflesso lo segue; su touch e con «riduci animazioni» restano ferme
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
  revs.addEventListener('pointermove', e => {
    const c = e.target.closest('.rev'); if (!c) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    c.classList.add('tilt');
    c.style.setProperty('--rx', ((.5 - y) * 16).toFixed(1) + 'deg'); c.style.setProperty('--ry', ((x - .5) * 20).toFixed(1) + 'deg');
    c.style.setProperty('--mx', Math.round(x * 100) + '%'); c.style.setProperty('--my', Math.round(y * 100) + '%');
  });
  revs.addEventListener('pointerout', e => { const c = e.target.closest('.rev'); if (c && !c.contains(e.relatedTarget)) { c.classList.remove('tilt'); c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); } });
}
revs.addEventListener('click', e => { const b = e.target.closest('.more-t'); if (!b) return; const f = b.closest('.rev'); f.classList.toggle('open'); b.textContent = f.classList.contains('open') ? 'Chiudi' : 'Leggi tutta'; });
// recensioni arrivate dopo l'ultimo deploy: /api/recensioni le impagina da data/recensioni.json su GitHub (stesso markup della pagina)
const rsec = $('#recensioni');
fetch('/api/recensioni').then(r => (r.ok ? r.json() : null)).then(d => {
  if (!d || !(d.count > 0) || !/^\d,\d$/.test(d.avg) || typeof d.cards !== 'string') return;
  if (String(d.count) === rsec.dataset.count && d.aggiornato === rsec.dataset.aggiornato) return;
  Object.assign(rsec.dataset, { count: d.count, aggiornato: d.aggiornato || '' });
  revs.innerHTML = d.cards; revs.scrollLeft = 0;
  $('.wall').innerHTML = d.chips; $('.wallbox summary').textContent = d.wallTitle; $('.wallbox').hidden = !d.chips;
  $('.score b').textContent = d.avg; $('.score span').textContent = d.count + ' recensioni';
  const hero = $('a.stars').lastChild; if (hero && hero.nodeType === 3) hero.textContent = `${d.avg} · ${d.count} recensioni`;
}).catch(() => {}); // offline o in anteprima locale: restano quelle della pagina

/* barra fissa su telefono: compare quando i pulsanti della home escono dallo schermo, così non li copre */
new IntersectionObserver(([e]) => document.body.classList.toggle('past-hero', !e.isIntersecting)).observe($('.hero .row'));

/* ---------- mappa caricata solo su richiesta (come sul sito attuale) ---------- */
$('#mapload').onclick = () => { const f = document.createElement('iframe'); f.title = 'Mappa: Backrooms Studio, Arcugnano'; f.referrerPolicy = 'no-referrer-when-downgrade'; f.src = 'https://maps.google.com/maps?q=' + encodeURIComponent('Via Galileo Galilei 3, 36057 Arcugnano VI') + '&z=16&output=embed'; const svg = $('#mapbox svg'); if (svg) svg.replaceWith(f); $('#mapload').remove(); };

/* ---------- prenotazione: i servizi con calendario e pagamento vanno al checkout del sito (/prenota/),
   gli altri (album, corsi, carnet, visita, pacchetto su misura) diventano una richiesta su WhatsApp ---------- */
const CO = { prima: '?servizio=prova', sess: '?servizio=registrazione', beat: '?servizio=beat-studio', mm: '?servizio=mix-remoto', sala: '?servizio=noleggio', singolo: '?pacchetto=singolo', ep: '?pacchetto=ep', start: '?pass=start', pro: '?pass=pro', label: '?pass=label' };
const WA = 'https://wa.me/393248911607?text=';
const SVC = {
  prima: { n: 'Prima sessione in studio', s: 'Solo per chi viene la prima volta', p: 20, was: 50 },
  sess: { n: 'Sessione di registrazione', s: 'Engineer, editing delle take, WAV + MP3', p: 50 },
  beat: { n: 'Beat su misura', s: 'In esclusiva, fino a 2 revisioni', p: 60 },
  mm: { n: 'Mix & Master', s: 'In studio o a distanza, 2 revisioni', p: 70 },
  sala: { n: 'Sala senza fonico', s: 'La Lounge tutta per te, fino a 6 persone', p: 35, u: '/ora' },
  singolo: { n: 'Singolo completo', s: 'Beat + registrazione + mix & master', p: 159, was: 180 },
  ep: { n: 'EP · 5 brani', s: 'Calendario sessioni dedicato', p: 690, was: 900 },
  album: { n: 'Album · 10 brani', s: 'Direzione artistica del progetto', p: 1099, was: 1800, da: 1 },
  start: { n: 'Backrooms Pass Start', s: '4 sessioni, 1 beat, 2 mix & master', p: 250, u: '/mese', da: 1 },
  pro: { n: 'Backrooms Pass Pro', s: '5 sessioni, 2 beat, 3 mix & master', p: 300, u: '/mese', da: 1 },
  label: { n: 'Backrooms Pass Label', s: '8 sessioni, 4 beat, 5 mix & master', p: 450, u: '/mese', da: 1 },
  c5: { n: 'Carnet 5 sessioni', s: '€40 a sessione', p: 200, was: 250 },
  c10: { n: 'Carnet 10 sessioni', s: '€35 a sessione', p: 350, was: 500 },
  o5: { n: 'Lezioni · 5 ore', s: 'Produzione o mix & master', p: 110, was: 125 },
  o10: { n: 'Lezioni · 10 ore', s: 'Produzione o mix & master', p: 180, was: 250 },
  o20: { n: 'Lezioni · 20 ore', s: 'Produzione o mix & master', p: 320, was: 500 },
  om: { n: 'Percorso mensile · 4 ore', s: 'Lezioni in studio', p: 79, u: '/mese' },
  lez: { n: 'Lezione singola', s: 'Produzione musicale o mix & master', p: 25, u: '/ora' },
  visita: { n: 'Visita dello studio', s: 'Vedi la Lounge dal vivo e parliamo del progetto', p: null },
};
const LIST = ['prima', 'sess', 'beat', 'mm', 'sala', 'singolo', 'ep', 'pro'];
const SLOTS = ['14:00', '16:00', '18:00', '20:00', '22:00'];
const fascia = h => (h >= 22 || h < 6 ? 'notte' : h < 13 ? 'mattina' : h < 18 ? 'pomeriggio' : 'sera');
const giorni = () => { const o = [], d0 = new Date(); d0.setHours(0, 0, 0, 0); for (let i = 0; i < 14; i++) { const d = new Date(d0); d.setDate(d0.getDate() + i); o.push(d); } return o; };
const fmtDay = d => d.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
// 00:00 e 02:00 cadono nella notte dopo il giorno scelto
const quando = (d, s) => { const hh = +SLOTS[s].slice(0, 2), x = new Date(d); if (hh < 6) x.setDate(x.getDate() + 1); return `${fmtDay(x)} alle ${SLOTS[s]}${hh < 6 ? ' (notte)' : ''}`; };
const modal = $('#book'), mbody = $('#bk-body');
const bk = {};
let lastFocus = null;
const svcOf = k => (k === 'custom' ? bk.custom : SVC[k]);
const prezzo = s => (s.p == null ? 'su appuntamento' : (s.da ? 'da ' : '') + euro(s.p) + (s.u || ''));

const waText = s => ['Ciao Backrooms Studio! Vorrei prenotare.', 'Servizio: ' + s.n + (bk.svc === 'custom' ? ' (' + s.s + ')' : ''), 'Quando preferirei: ' + quando(giorni()[bk.day], bk.slot), 'In sala: ' + (bk.ppl ? 'io + ' + bk.ppl : 'solo io'), 'Nome: ' + bk.name, 'Telefono: ' + bk.phone, bk.note.trim() && 'Note: ' + bk.note.trim(), 'Prezzo dal sito: ' + prezzo(s)].filter(Boolean).join('\n');

function openBook(key, custom) {
  if (!custom && CO[key]) return void (location.href = '/prenota/' + CO[key]);
  // si parte già dal calendario: il servizio arriva dal pulsante premuto, «Indietro» lo fa cambiare
  Object.assign(bk, { step: 1, svc: custom ? 'custom' : SVC[key] ? key : 'prima', custom: custom || null, day: 0, slot: null, ppl: 0, name: '', phone: '', note: '', code: '' });
  lastFocus = document.activeElement;
  modal.classList.add('on'); document.body.classList.add('modal-on');
  draw();
}
function closeBook() { modal.classList.remove('on'); document.body.classList.remove('modal-on'); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
const nav = (back, label, dis) => `<div class="nav2">${back ? '<button class="btn line" data-back>← Indietro</button>' : '<span></span>'}<button class="btn main" data-next${dis ? ' disabled' : ''}>${label}</button></div>`;
function draw() {
  $$('#bk-steps i').forEach((el, i) => el.classList.toggle('on', i <= Math.min(bk.step, 3)));
  const ds = giorni(), s = svcOf(bk.svc);
  let h = '';
  if (bk.step === 0) {
    const keys = bk.svc === 'custom' ? ['custom', ...LIST] : LIST.includes(bk.svc) ? LIST : [bk.svc, ...LIST];
    h = `<h3 id="bk-t">Cosa vuoi prenotare?</h3><div class="opts">${keys.map(k => { const o = svcOf(k); return `<button class="opt" data-svc="${k}" aria-pressed="${k === bk.svc}"><b>${esc(o.n)}</b><small>${esc(o.s)}</small><span class="p">${prezzo(o)}${o.was ? `<s>${euro(o.was)}</s>` : ''}</span></button>`; }).join('')}</div>${nav(false, 'Avanti →')}`;
  } else if (bk.step === 1) {
    const now = new Date();
    h = `<h3 id="bk-t">Quando preferisci venire?</h3><p class="lab" style="margin-bottom:10px">${esc(s.n)} · ${prezzo(s)}${s.was ? ` <s>${euro(s.was)}</s>` : ''}</p><div class="days">${ds.map((d, i) => `<button class="day" data-day="${i}" aria-pressed="${i === bk.day}"><small>${d.toLocaleDateString('it-IT', { weekday: 'short' })}</small><b>${d.getDate()}</b></button>`).join('')}</div><div class="slots">${SLOTS.map((t, i) => {
      const hh = +t.slice(0, 2), off = bk.day === 0 && hh >= 6 && hh <= now.getHours();
      return `<button class="slot" data-slot="${i}" aria-pressed="${i === bk.slot}"${off ? ' disabled' : ''}>${t}<small>${fascia(hh)}</small></button>`;
    }).join('')}</div>${nav(true, 'Avanti →', bk.slot == null)}`;
  } else if (bk.step === 2) {
    h = `<h3 id="bk-t">Chi viene in studio?</h3>
<label class="f"><span>Nome o nome d'arte *</span><input id="bk-name" autocomplete="name" value="${esc(bk.name)}"><em class="err" id="e-name"></em></label>
<label class="f"><span>Telefono (WhatsApp) *</span><input id="bk-phone" type="tel" inputmode="tel" autocomplete="tel" value="${esc(bk.phone)}"><em class="err" id="e-phone"></em></label>
<div class="ppl"><span>Persone con te in sala (max 6)</span><div class="step"><button data-ppl="-1" aria-label="Meno persone">−</button><output id="bk-ppl">${bk.ppl}</output><button data-ppl="1" aria-label="Più persone">+</button></div></div>
<label class="f"><span>Raccontaci il progetto (facoltativo)</span><textarea id="bk-note" rows="2">${esc(bk.note)}</textarea></label>${nav(true, 'Riepilogo →')}`;
  } else if (bk.step === 3) {
    h = `<h3 id="bk-t">Controlla e conferma</h3><div class="sum"><div><span>Servizio</span><b>${esc(s.n)}</b></div>${bk.svc === 'custom' ? `<div><span>Contiene</span><b>${esc(s.s)}</b></div>` : ''}<div><span>Quando</span><b>${quando(ds[bk.day], bk.slot)}</b></div><div><span>In sala</span><b>${bk.ppl ? 'tu + ' + bk.ppl : 'solo tu'}</b></div><div><span>Nome</span><b>${esc(bk.name)}</b></div><div><span>Telefono</span><b>${esc(bk.phone)}</b></div><div><span>Prezzo</span><b>${prezzo(s)}</b></div></div><p class="demo-note">Si apre WhatsApp con il messaggio già scritto: invialo e ti confermiamo giorno e orario.</p>${nav(true, 'Invia su WhatsApp')}`;
  } else {
    h = `<div class="ticket"><span class="lab"><i></i>Richiesta pronta</span><p class="code" id="bk-t">Ci vediamo in studio</p><p>${esc(bk.name)}, invia il messaggio su WhatsApp: ti confermiamo ${quando(ds[bk.day], bk.slot)} per ${esc(s.n)}.</p><p><a class="link" href="${bk.wa}" target="_blank" rel="noopener">WhatsApp non si è aperto? Tocca qui ↗</a></p></div><div class="nav2"><button class="btn line" data-close>Chiudi</button><button class="btn main" data-close data-back3d>Torna allo studio 3D</button></div>`;
  }
  mbody.innerHTML = h;
  const f = mbody.querySelector('input,[aria-pressed=true],[data-next],button');
  if (f) f.focus({ preventScroll: true });
}
function salva() { const n = $('#bk-name'); if (n) { bk.name = n.value.trim(); bk.phone = $('#bk-phone').value.trim(); bk.note = $('#bk-note').value; } }
modal.addEventListener('input', salva);
modal.addEventListener('click', e => {
  if (e.target === modal) return closeBook();
  const b = e.target.closest('button'); if (!b) return;
  if (b.hasAttribute('data-close')) { closeBook(); if (b.hasAttribute('data-back3d')) enterTour(); return; }
  if (b.dataset.svc) { bk.svc = b.dataset.svc; return draw(); }
  if (b.dataset.day) { bk.day = +b.dataset.day; bk.slot = null; return draw(); }
  if (b.dataset.slot) { bk.slot = +b.dataset.slot; return draw(); }
  if (b.dataset.ppl) { bk.ppl = clamp(bk.ppl + +b.dataset.ppl, 0, 6); $('#bk-ppl').textContent = bk.ppl; return; }
  if (b.hasAttribute('data-back')) { salva(); bk.step--; return draw(); }
  if (b.hasAttribute('data-next')) {
    if (bk.step === 2) {
      salva();
      const okN = bk.name.length >= 2, okP = bk.phone.replace(/\D/g, '').length >= 8;
      $('#e-name').textContent = okN ? '' : 'Scrivi almeno 2 lettere.';
      $('#e-phone').textContent = okP ? '' : 'Serve un numero valido, almeno 8 cifre.';
      if (!okN || !okP) return (okN ? $('#bk-phone') : $('#bk-name')).focus();
    }
    if (bk.step === 0 && CO[bk.svc]) return void (location.href = '/prenota/' + CO[bk.svc]);
    if (bk.step === 3) { bk.wa = WA + encodeURIComponent(waText(svcOf(bk.svc))); window.open(bk.wa, '_blank', 'noopener'); }
    bk.step++; draw();
  }
});
modal.addEventListener('keydown', e => {
  if (e.key === 'Escape') return closeBook();
  if (e.key !== 'Tab') return;
  const f = [...modal.querySelectorAll('button:not([disabled]),input,textarea')]; if (!f.length) return;
  if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
  else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-book]');
  if (b && !modal.contains(b)) return openBook(b.dataset.book);
  const t = e.target.closest('[data-tour]');
  if (t) { e.preventDefault(); enterTour(); }
});
// link da altre pagine: ?prenota=<servizio>, oppure ?prenota=pacchetto&sess=2&beat=1… dalla pagina «Crea il tuo pacchetto»
{
  const u = new URLSearchParams(location.search), k = u.get('prenota');
  const h = { '#prima': 'prima', '#prenota': 'sess' }[location.hash]; // vecchi link del sito: /#prima, /#prenota
  if (CO[k] || h) location.replace('/prenota/' + CO[CO[k] ? k : h]); // replace: col tasto Indietro non si rimbalza qui
  else if (k === 'pacchetto') { const r = calcola(valoriDa(u)); if (r.pkg) openBook(null, r.pkg); }
  else if (k && SVC[k]) openBook(k);
  if (k) history.replaceState(null, '', location.pathname + location.hash); // ricaricando non si riapre
}

/* =============================== 3D =============================== */
const canvas = $('#c3d'), loader = $('#loader'), tourui = $('#tourui'), hotEl = $('#hot'), detail = $('#detail'), hint = $('#hint');
let touring = false;
function senza3D() { $('#nogl').style.display = 'grid'; loader.classList.add('off'); $('#enter').hidden = true; }
function enterTour() {
  if (!R) return;
  const top = $('#tour').getBoundingClientRect().top + scrollY - 66;
  if (Math.abs(scrollY - top) > 30) scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  if (touring) return;
  touring = true; enteredAt = performance.now(); document.body.classList.add('touring'); tourui.setAttribute('aria-hidden', 'false');
  go(0); if (music) music.play();
  hint.style.opacity = 1; clearTimeout(hintT); hintT = setTimeout(() => (hint.style.opacity = 0), 5500);
}
function exitTour() {
  touring = false; document.body.classList.remove('touring', 'zoomed'); tourui.setAttribute('aria-hidden', 'true'); if (music) music.pause();
  det = null; walk = null; detail.hidden = true; yaw = yawT = pitch = pitchT = 0; zoomT = 1; tw = null;
  hots.forEach(o => (o.b.style.opacity = 0)); navs.forEach(b => { b.style.opacity = 0; b.style.pointerEvents = 'none'; });
}
let R = null, hintT = 0, enteredAt = 0;
try { R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); if (!R.getContext()) throw new Error('no gl'); }
catch (e) { R = null; senza3D(); }

/* ---------- punti in cui puoi stare, come in Street View: c = occhi, l = dove guardi all'arrivo, m = cerchio a terra (o sul divano) da toccare ---------- */
const STOPS = [
  { n: 'Ingresso', t: 'Benvenuto in Backrooms', p: 'Arcugnano, Vicenza. Aperto fino alle 2.', c: [-2.45, 1.65, 3.3], l: [.1, 1.15, -4.6], m: [-2.45, .012, 3.3], cta: ['prima', 'Prima sessione · €20'],
    h: [{ l: 'Diffusori acustici', a: [-3.25, 1.6, 1.0], k: 'Acustica', t: 'Diffusori acustici', d: '70 mq trattati acusticamente: registri, ascolti e mixi senza compromessi, giorno e notte.', z: 1.1 },
      { l: 'Bagno', a: [-3.24, 1.3, -.55], k: 'Comfort', t: 'Bagno interno', d: 'La porta nera sul muro di sinistra: non devi uscire dallo studio.', z: 1.2 }] },
  { n: 'Divano', t: 'Non uno studio. Una Lounge.', p: 'Dal divano segui tutta la sessione. Fino a 6 persone con te.', c: [-.35, 1.12, -3.5], l: [-.4, 1.45, -6.3], m: [-.35, .52, -3.75], cta: ['prima', 'Prima sessione · €20'],
    h: [{ l: 'Luci esagonali', a: [1.3, 2.92, -1.5], k: 'Luce', t: 'Luci esagonali', d: 'Luce bianca sopra i divani e LED colorati sulle pareti: si vede bene e si sta bene, anche a mezzanotte.', z: 1.6 },
      { l: 'LED su misura', a: [-1.7, 2.93, -6.55], k: 'Atmosfera', t: 'LED personalizzabili', d: 'Illuminazione ambiente a LED: scegli tu il colore della serata. Provalo qui con il selettore in alto: rosso, viola, blu o bianco caldo.', z: 2.2 }] },
  { n: 'Regia', t: 'La regia', p: 'Engineer al tuo fianco, monitor Focal, tutto in-the-box.', c: [-.4, 1.68, -3.45], l: [-.4, 1.62, -6.5], m: [-.4, .012, -4.55], cta: ['mm', 'Prenota mix & master · €70'],
    h: [{ l: 'Monitor Focal', a: [-1.8, 1.14, -5.84], k: 'Ascolto', t: 'Monitor Focal Twin Evo', d: 'Due woofer e il tweeter a cupola invertita di Focal: ogni dettaglio della voce e il basso sotto controllo, così il mix suona bene ovunque.', z: .9 },
      { l: 'Tre schermi', a: [-.4, 1.12, -6.08], k: 'Workflow', t: 'Tre schermi, tutto in-the-box', d: 'Plugin e DSP di SSL, Universal Audio, FabFilter, Waves e iZotope. Il progetto si riapre identico in un attimo, anche a distanza di settimane.', z: .95 },
      { l: 'Logo BR', a: [-.4, 2.4, -6.53], k: 'Il marchio', t: 'Il logo retroilluminato', d: 'Sopra la regia, acceso giorno e notte.', z: 1.3 },
      { l: 'Scheda audio', a: [-.7, .81, -6.0], k: 'Regia', t: 'Scheda audio e controlli', d: 'Ingressi microfonici puliti e monitor sotto controllo: l’engineer regola la tua cuffia mentre registri.', z: .65 }] },
  { n: 'Microfono', t: 'Il microfono', p: 'Registri, riascolti dal divano, rifai la take.', c: [1.25, 1.62, -3.75], l: [1.62, 1.42, -5.6], m: [1.15, .012, -4.3], cta: ['prima', 'Prima sessione · €20'],
    h: [{ l: 'Microfono', a: [1.7, 1.72, -5.0], k: 'Voce', t: 'Microfono a condensatore', d: 'Diaframma largo, sospensione antivibrazione e pop filter: la voce arriva pulita, senza schiocchi.', z: .6 },
      { l: 'Schermo acustico', a: [1.7, 1.9, -5.17], k: 'Acustica', t: 'Schermo acustico', d: 'La cupola dietro al microfono assorbe le riflessioni della stanza: in registrazione resta la tua voce.', z: .8 },
      { l: 'Cuffie', a: [1.76, 1.24, -4.96], k: 'Ascolto', t: 'Cuffie in sala', d: 'Senti il beat e la tua voce mentre registri, al volume che vuoi tu.', z: .6 }] },
  { n: 'Batteria', t: 'Batteria Roland', p: 'Pad in mesh: suoni la batteria anche di notte.', c: [-.85, 1.6, -4.0], l: [-2.9, .88, -4.75], m: [-1.3, .012, -4.45], cta: ['beat', 'Prenota un beat su misura · €60'],
    h: [{ l: 'Batteria Roland', a: [-2.5, 1.0, -4.6], k: 'Strumenti', t: 'Batteria elettronica Roland', d: 'Pad in mesh e piatti elettronici: registri le parti di batteria in silenzio, anche di notte.', z: 1.3 },
      { l: 'Diffusori', a: [-3.25, 1.65, -3.15], k: 'Acustica', t: 'Diffusori acustici', d: 'Pannelli che spezzano le riflessioni: la stanza suona asciutta, la voce resta definita.', z: 1.1 }] },
  { n: 'Tastiera', t: 'Master keyboard', p: 'Accordi, bassi e melodie dritti nella DAW.', c: [-1.0, 1.6, -2.1], l: [-3.3, .95, -2.6], m: [-1.45, .012, -2.5], cta: ['beat', 'Prenota un beat su misura · €60'],
    h: [{ l: 'Master keyboard', a: [-2.87, .98, -2.5], k: 'Strumenti', t: 'Master keyboard', d: 'Per produrre e suonare: accordi, bassi e melodie dritti nella DAW.', z: 1 }] },
  { n: 'Chitarre', t: 'Chitarre', p: 'Elettrica e acustica, pronte quando arriva l’idea.', c: [1.55, 1.45, -4.45], l: [2.2, .8, -2.7], m: [1.95, .012, -3.55], cta: ['prima', 'Prima sessione · €20'],
    h: [{ l: 'Chitarra acustica', a: [1.93, .75, -2.78], k: 'Strumenti', t: 'Chitarra acustica', d: 'Sul supporto dietro il divano: la prendi quando arriva l’idea.', z: .9 },
      { l: 'Chitarra elettrica', a: [2.52, .75, -2.78], k: 'Strumenti', t: 'Chitarra elettrica', d: 'Pronta sul supporto, a due passi dalla regia.', z: .9 }] },
  { n: 'Divano TV', t: 'PlayStation e TV 75"', p: 'Divano reclinabile per le pause tra una take e l’altra.', c: [1.3, 1.55, -2.35], l: [1.3, .7, .5], m: [1.3, .6, -1.6], cta: ['prima', 'Prima sessione · €20'],
    h: [{ l: 'TV 75"', a: [1.3, 1.22, .46], k: 'Pausa', t: 'TV 75 pollici', d: 'Schermo da 75" con illuminazione ambiente a LED: partite, film e serie.', z: 1.3 },
      { l: 'PlayStation', a: [2.02, .64, .2], k: 'Pausa', t: 'PlayStation', d: 'Console con doppio joystick per le pause tra un take e l’altro.', z: .9 },
      { l: 'Controller', a: [.52, .47, .18], k: 'Pausa', t: 'Doppio joystick', d: 'Due controller pronti sotto la TV: sfida chi aspetta il suo turno al microfono.', z: .7 }] },
  { n: 'Panoramica', t: 'Ci vediamo in studio', p: 'La prima sessione costa €20 invece di €50.', c: [2.85, 2.1, -.15], l: [-1.2, .75, -4.6], m: [2.85, .012, -.15], cta: ['prima', 'Prenota la prima sessione · €20'], h: [] },
];
const N = STOPS.length;
let tw = null, cur = 0, det = null, walk = null; // tw: spostamento in corso (la partenza la fissa il primo fotogramma); walk: punto libero sul pavimento
let keyWalk = () => {}; // la definisce il 3D: W/S o ↑/↓ fanno un passo, A/D girano
let music = null; // il beat che esce dalle casse della regia (lo crea il 3D)
let yaw = 0, pitch = 0, yawT = 0, pitchT = 0, zoom = 1, zoomT = 1, hots = [];

function showStop() {
  const s = STOPS[cur];
  $('#stopn').textContent = String(cur + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0');
  $('#stopt').textContent = s.t; $('#stopp').textContent = s.p;
  const c = $('#stopcta'); c.dataset.book = s.cta[0]; c.textContent = s.cta[1];
  const sl = $('#stoplist');
  $$('#stoplist button').forEach((b, i) => { b.classList.toggle('on', i === cur); if (i === cur) sl.scrollTo({ left: b.offsetLeft - sl.clientWidth / 2 + b.offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth' }); });
  $('#prev').disabled = cur === 0; $('#next').disabled = cur === N - 1;
  hotEl.innerHTML = '';
  hots = s.h.map(h => {
    const b = document.createElement('button'); b.className = 'hot'; b.style.opacity = 0;
    b.innerHTML = `<i></i><span>${esc(h.l)}</span>`; b.setAttribute('aria-label', 'Zoom: ' + h.t);
    b.addEventListener('click', () => openDetail(h)); hotEl.appendChild(b);
    return { h, b, v: new THREE.Vector3(...h.a) };
  });
}
function go(i) {
  i = clamp(i, 0, N - 1);
  if (det) closeDetail();
  cur = i; walk = null; tw = { t: 0 }; zoomT = 1; showStop();
}
$('#stoplist').innerHTML = STOPS.map((s, i) => `<button data-stop="${i}">${esc(s.n)}</button>`).join('');
$('#stoplist').addEventListener('click', e => { const b = e.target.closest('[data-stop]'); if (b) go(+b.dataset.stop); });
$('#prev').onclick = () => go(cur - 1); $('#next').onclick = () => go(cur + 1);
$('#exit').onclick = exitTour; $('#enter').onclick = enterTour;
$('#music').onclick = () => { if (music) $('#music').setAttribute('aria-pressed', music.toggle()); };
document.addEventListener('visibilitychange', () => { if (music) { if (document.hidden || !touring) music.pause(); else music.play(); } }); // niente musica nelle schede in secondo piano
// cerchi a terra: uno per punto, si toccano per andarci
const navs = STOPS.map((s, i) => {
  const b = document.createElement('button'); b.className = 'navpt'; b.style.opacity = 0; b.style.pointerEvents = 'none';
  b.innerHTML = `<i></i><span>${esc(s.n)}</span>`; b.setAttribute('aria-label', 'Vai a: ' + s.n);
  b.addEventListener('click', () => go(i)); $('#navpts').appendChild(b); return b;
});

const detPos = new THREE.Vector3(), detLook = new THREE.Vector3();
function openDetail(h) {
  det = h; tw = { t: 0 }; zoomT = 1;
  const at = new THREE.Vector3(...h.a), dir = new THREE.Vector3(...(walk ? walk.c : STOPS[cur].c)).sub(at).normalize();
  detPos.copy(at).addScaledVector(dir, h.z || .9); detPos.y += .06; detLook.copy(at);
  $('#dk').textContent = h.k; $('#dt').textContent = h.t; $('#dp').textContent = h.d;
  const dc = $('#dcta'); if (h.cta) { dc.hidden = false; dc.dataset.book = h.cta[0]; dc.textContent = h.cta[1]; } else dc.hidden = true;
  detail.hidden = false; document.body.classList.add('zoomed'); $('#dback').focus({ preventScroll: true });
}
function closeDetail() { det = null; tw = { t: 0 }; detail.hidden = true; document.body.classList.remove('zoomed'); }
$('#dback').onclick = closeDetail;

addEventListener('keydown', e => {
  if (!touring || modal.classList.contains('on')) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
  else if (e.key === 'Escape') det ? closeDetail() : exitTour();
  else if (/^(ArrowUp|ArrowDown|w|s|a|d)$/i.test(e.key) && !e.target.closest('input,textarea')) { e.preventDefault(); const k = e.key.toLowerCase(); keyWalk(k === 'arrowup' || k === 'w' ? 1 : k === 'arrowdown' || k === 's' ? -1 : 0, k === 'a' ? 1 : k === 'd' ? -1 : 0); }
});

/* ---------- LED ---------- */
const LEDS = [0xff1f33, 0x8a3dff, 0x2f55ff, 0xffd2a6];
const CSSLED = [['#ff2a3c', '255,42,60'], ['#8c4bff', '140,75,255'], ['#3a62ff', '58,98,255'], ['#ffe2c4', '255,226,196']];
const led = new THREE.Color(LEDS[0]), ledFrom = new THREE.Color(), ledTo = new THREE.Color(LEDS[0]);
let ledT = 1;
$$('[data-led]').forEach(b => b.addEventListener('click', () => {
  const i = +b.dataset.led;
  ledFrom.copy(led); ledTo.setHex(LEDS[i]); ledT = reduce ? .999 : 0;
  document.documentElement.style.setProperty('--led', CSSLED[i][0]); document.documentElement.style.setProperty('--ledrgb', CSSLED[i][1]);
  $$('[data-led]').forEach(x => x.setAttribute('aria-pressed', x === b));
}));

if (R) {
  const logo = new Image(); logo.src = LOGO;
  const fonts = document.fonts ? Promise.race([Promise.all(['600 16px Montserrat', '700 16px Cinzel'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 1500))]) : 0;
  // luce precalcolata e materiali (vedi stanza.js): senza la luce il tour parte lo stesso, con illuminazione piatta
  const luce = new Image(); luce.src = 'img3d/luce.webp?v=__LUCE_V__';
  const TX = { parquet: 'parquet', parquetB: 'parquet-b', noce: 'noce', ciniglia: 'ciniglia', microfibra: 'microfibra', intonaco: 'intonaco', feltro: 'feltro', pelo: 'pelo' }, tl = new THREE.TextureLoader();
  const tex = Promise.all(Object.entries(TX).map(([k, f]) => tl.loadAsync('img3d/' + f + '.webp?v=__LUCE_V__').catch(() => new THREE.Texture()).then(t => [k, t]))).then(Object.fromEntries);
  Promise.all([luce.decode().then(() => luce, () => null), tex, logo.decode().catch(() => {}), fonts]).then(([l, t]) => build(logo, l, t)).catch(err => { console.error(err); senza3D(); });
}

function build(logo, luce, tex) {
  R.outputColorSpace = THREE.SRGBColorSpace;
  R.toneMapping = THREE.ACESFilmicToneMapping;
  R.toneMappingExposure = 1.45;
  const ANISO = Math.min(8, R.capabilities.getMaxAnisotropy());
  const cam = new THREE.PerspectiveCamera(52, 1, .03, 40), Y = new THREE.Vector3(0, 1, 0);
  const { S, U, starsA, starsB, drawDaw, buildEnv, applyLed: roomLed } = stanza({ R, logo, tex, luce, aniso: ANISO });

  // il beat esce dalle due Focal (canale sinistro e destro): più ti avvicini più lo senti, girandoti cambia lato.
  // Si carica solo al primo ingresso nel tour, che è un clic: così il browser lascia partire l'audio.
  music = (() => {
    let el = null, on = true;
    const start = () => {
      el = new Audio('audio/blackhole.mp3'); el.loop = true;
      const ls = new THREE.AudioListener(); cam.add(ls);
      const ac = ls.context, split = ac.createChannelSplitter(2); ac.createMediaElementSource(el).connect(split);
      [[-1.86, 0], [1.06, 1]].forEach(([x, ch]) => {
        const g = ac.createGain(), a = new THREE.PositionalAudio(ls); split.connect(g, ch);
        a.setNodeSource(g); a.setRefDistance(1.6); a.setRolloffFactor(.8); a.position.set(x, 1.3, -6); S.add(a);
      });
    };
    return {
      play() { if (!on) return; if (!el) start(); THREE.AudioContext.getContext().resume(); el.play().catch(() => {}); },
      pause() { if (el) el.pause(); },
      toggle() { on = !on; if (on) this.play(); else this.pause(); return on; },
    };
  })();

  /* ---------- cerchi a terra (o sul divano) dei punti in cui puoi andare, colore dei LED ---------- */
  const mRingNav = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide });
  const ringGeo = new THREE.RingGeometry(.19, .25, 48), dotGeo = new THREE.CircleGeometry(.07, 24);
  const rings = STOPS.map(s => { const g = new THREE.Group(); g.position.set(s.m[0], Math.max(s.m[1], .04), s.m[2]); /* sopra i tappeti */ g.rotation.x = -Math.PI / 2; g.add(new THREE.Mesh(ringGeo, mRingNav), new THREE.Mesh(dotGeo, mRingNav)); g.visible = false; S.add(g); return g; });

  // cerchio che segue il mouse sul pavimento, come in Street View: dove clicchi, cammini
  const mCur = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85, depthWrite: false, side: THREE.DoubleSide });
  const curRing = new THREE.Group(); curRing.rotation.x = -Math.PI / 2; curRing.visible = false; S.add(curRing);
  curRing.add(new THREE.Mesh(new THREE.RingGeometry(.22, .26, 48), mCur), new THREE.Mesh(new THREE.CircleGeometry(.22, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .14, depthWrite: false })));

  const applyLed = () => { roomLed(led); mRingNav.color.copy(led).multiplyScalar(2.4); };
  applyLed(); rings.forEach(r => (r.visible = false)); buildEnv();

  /* ---------- post: bloom per i LED, MSAA ---------- */
  const rtgt = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: coarse ? 2 : 4 });
  const comp = new EffectComposer(R, rtgt);
  comp.addPass(new RenderPass(S, cam));
  const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), .6, .32, .9), bSize = bloom.setSize.bind(bloom); let bK = 1; bloom.setSize = (w, h) => bSize(w * bK, h * bK);
  { // l'alone parte da un'immagine ridotta: 4 letture per punto invece di 1, altrimenti le strisce LED sottili diventano una fila di pallini
    const m = bloom.materialHighPassFilter, i = m.fragmentShader.indexOf('void main'); m.fragmentShader = m.fragmentShader.slice(0, i) + `vec4 g(vec2 o){vec4 t=texture2D(tDiffuse,vUv+o);return mix(vec4(defaultColor,defaultOpacity),t,smoothstep(luminosityThreshold,luminosityThreshold+smoothWidth,luminance(t.xyz)));}
void main(){vec2 d=vec2(dFdx(vUv.x),dFdy(vUv.y))*.25;gl_FragColor=(g(d)+g(-d)+g(vec2(d.x,-d.y))+g(vec2(-d.x,d.y)))*.25;}`; }
  comp.addPass(bloom); comp.addPass(new OutputPass()); comp.addPass(new FXAAPass()); // FXAA: leviga i bordi tra luci fortissime e nero, che l'MSAA in HDR lascia a scalini
  let W = 1, Hh = 1, baseFov = 52, maxDpr = Math.min(devicePixelRatio || 1, coarse ? 1.6 : 2);
  const size = () => {
    const r = canvas.getBoundingClientRect(); W = Math.max(1, Math.round(r.width)); Hh = Math.max(1, Math.round(r.height));
    const dpr = Math.min(maxDpr, Math.sqrt(2.4e6 / (W * Hh)));
    R.setPixelRatio(dpr); R.setSize(W, Hh, false); comp.setPixelRatio(dpr); comp.setSize(W, Hh);
    cam.aspect = W / Hh; baseFov = cam.aspect < .8 ? 70 : cam.aspect < 1.25 ? 60 : 52; cam.fov = baseFov / zoom; cam.updateProjectionMatrix();
  };
  new ResizeObserver(size).observe(canvas); size();

  /* ---------- comandi: trascina per guardarti intorno, pizzica o rotella per lo zoom ---------- */
  const ptr = new Map(); let pinch0 = 0, zoom0 = 1, tap = null, spin = 0, lastMv = 0;
  const pd = () => { const [a, b] = [...ptr.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
  const rc = new THREE.Raycaster(), ndc = new THREE.Vector2(), hit = new THREE.Vector3();
  const aim = (cx, cy) => { // dove punta il dito o il mouse: il pavimento, oppure la parete che chiude la stanza in quella direzione
    const r = canvas.getBoundingClientRect(); ndc.set((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2);
    rc.setFromCamera(ndc, cam); const o = rc.ray.origin, d = rc.ray.direction;
    let t = d.y < -1e-4 ? -o.y / d.y : 1e9, wall = false;
    [['x', -3.3], ['x', 3.3], ['z', -6.6], ['z', 4]].forEach(([a, v]) => { const tt = Math.abs(d[a]) > 1e-4 ? (v - o[a]) / d[a] : -1; if (tt > 0 && tt < t) { t = tt; wall = true; } });
    hit.copy(o).addScaledVector(d, Math.max(0, t - (wall ? .7 : 0))); hit.y = 0; // davanti a un muro ti fermi prima
    return { p: hit, floor: !wall && !(hit.x > -.1 && hit.z > .3) };
  };
  const walkTo = (x, z, look) => {
    x = clamp(x, -2.9, 2.9); z = clamp(z, -5.5, 3.6);
    if (x > -.1 && z > .3) { if (x + .1 < z - .3) x = -.1; else z = .3; } // mai dentro l'ufficio: al bordo più vicino
    const ox = x - 1.7, oz = z + 5.05, od = Math.hypot(ox, oz); if (od < .55) { x = 1.7 + (od ? ox / od : 0) * .55; z = -5.05 + (od ? oz / od : 1) * .55; } // non dentro lo schermo del microfono
    const d = look ? look.clone() : new THREE.Vector3(x - cpos.x, 0, z - cpos.z); d.y = 0;
    if (d.lengthSq() < .01) d.set(clook.x - cpos.x, 0, clook.z - cpos.z); d.normalize();
    if (det) closeDetail();
    walk = { c: [x, 1.6, z], l: [x + d.x * 3, 1.3, z + d.z * 3] }; tw = { t: 0 }; zoomT = 1;
    let bi = cur, bd = 1.3; STOPS.forEach((s, i) => { const dd = Math.hypot(s.c[0] - x, s.c[2] - z); if (dd < bd) { bd = dd; bi = i; } });
    if (bi !== cur) { cur = bi; showStop(); } // la scheda segue il punto più vicino
  };
  keyWalk = (step, turn) => {
    if (!touring) return;
    if (turn) { yawT += turn * .45; return; }
    const f = cam.getWorldDirection(new THREE.Vector3()), b = walk ? walk.c : STOPS[cur].c; f.y = 0; f.normalize();
    walkTo(b[0] + f.x * .9 * step, b[2] + f.z * .9 * step, f);
  };
  canvas.addEventListener('pointerdown', e => {
    if (!touring) return; canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
    tap = ptr.size === 1 ? { x: e.clientX, y: e.clientY, t: performance.now() } : null; spin = 0; canvas.style.cursor = ''; curRing.visible = false;
    if (ptr.size === 2) { pinch0 = pd(); zoom0 = zoomT; } hint.style.opacity = 0;
  });
  canvas.addEventListener('pointermove', e => {
    const p = ptr.get(e.pointerId);
    if (!p) { // mouse che passa sopra: il cerchio mostra dove andresti
      const a = touring && !det && e.pointerType === 'mouse' ? aim(e.clientX, e.clientY) : null;
      curRing.visible = !!a && a.floor; canvas.style.cursor = a ? 'pointer' : ''; if (a) curRing.position.set(a.p.x, .045, a.p.z); return;
    }
    if (e.pointerType === 'mouse' && !(e.buttons & 1)) { ptr.delete(e.pointerId); return; }
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 8) tap = null;
    if (ptr.size === 1) {
      const k = e.pointerType === 'touch' ? .006 : .0045; yawT += dx * k; pitchT = clamp(pitchT + dy * k, -.85, .85);
      spin = spin * .5 + dx * k / Math.max(.008, (e.timeStamp - lastMv) / 1000) * .5; lastMv = e.timeStamp; // velocità per l'inerzia
    } else if (ptr.size === 2) zoomT = clamp(zoom0 * pd() / pinch0, 1, 2.8);
  });
  canvas.addEventListener('pointerleave', () => { if (!ptr.size) curRing.visible = false; });
  const up = e => {
    if (e.type === 'pointerup' && tap && ptr.size === 1 && performance.now() - tap.t < 450) { const a = aim(e.clientX, e.clientY); walkTo(a.p.x, a.p.z); } // tocco breve: cammini lì
    if (e.timeStamp - lastMv > 90) spin = 0;
    ptr.delete(e.pointerId); tap = null;
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('click', () => { if (!touring) enterTour(); });
  canvas.addEventListener('wheel', e => { if (!touring) return; e.preventDefault(); zoomT = clamp(zoomT * Math.exp(-e.deltaY * .0012), 1, 2.8); }, { passive: false });
  let mx = 0, my = 0, mxT = 0, myT = 0;
  if (!coarse) addEventListener('pointermove', e => { mxT = e.clientX / innerWidth - .5; myT = e.clientY / innerHeight - .5; }, { passive: true });

  /* ---------- camera: da un punto all'altro in linea retta, come in Street View; l'ufficio chiuso si aggira ---------- */
  const P = new THREE.Vector3(), L = new THREE.Vector3(), cpos = new THREE.Vector3(-2.4, 1.78, 2.2), clook = new THREE.Vector3(.4, 1, -4.6), dv = new THREE.Vector3(), rv = new THREE.Vector3();
  const tC = new THREE.Vector3(), tL = new THREE.Vector3(), tD = new THREE.Vector3();
  const office = (x, z) => x > 0 && x < 3.5 && z > .4 && z < 4.2;
  const ang = d => [Math.atan2(d.x, d.z), Math.asin(clamp(d.y, -1, 1))];
  let T = 0;
  const pose = dt => {
    if (touring) {
      const s = STOPS[cur];
      if (det) { tC.copy(detPos); tL.copy(detLook); } else if (walk) { tC.set(...walk.c); tL.set(...walk.l); } else { tC.set(...s.c); tL.set(...s.l); }
      if (tw) {
        if (!tw.A) { // partenza: da dove stai guardando adesso, rotazione compresa; poi la rotazione riparte da zero
          tw.A = cpos.clone(); tw.D = clook.clone().sub(cpos); tw.r = tw.D.length(); tw.D.normalize();
          yaw = yawT = pitch = pitchT = spin = 0;
          tw.d = reduce ? .01 : clamp(.45 + tw.A.distanceTo(tC) * .2, .55, 1.6);
          tw.K = null; // se la linea retta taglia l'ufficio, la curva passa fuori dal suo angolo nord-ovest
          for (let k = 1; k < 24 && !tw.K; k++) { const u = k / 24; if (office(tw.A.x + (tC.x - tw.A.x) * u, tw.A.z + (tC.z - tw.A.z) * u)) tw.K = new THREE.Vector3(-.2, 1.8, .2).multiplyScalar(2).sub(tw.A.clone().add(tC).multiplyScalar(.5)); }
        }
        tw.t += dt / tw.d; const e = ease(Math.min(1, tw.t)), u = 1 - e;
        if (tw.K) P.copy(tw.A).multiplyScalar(u * u).addScaledVector(tw.K, 2 * u * e).addScaledVector(tC, e * e); else P.lerpVectors(tw.A, tC, e);
        if (!det && !reduce) P.y += Math.sin(Math.PI * e) * .15 * Math.min(1, tw.A.distanceTo(tC) / 2); // mentre cammini sali appena, così non tagli i divani
        tD.subVectors(tL, tC); const rB = tD.length(); tD.normalize();
        const [y0, q0] = ang(tw.D), [y1, q1] = ang(tD), yy = y0 + Math.atan2(Math.sin(y1 - y0), Math.cos(y1 - y0)) * e, pp = q0 + (q1 - q0) * e;
        L.set(Math.sin(yy) * Math.cos(pp), Math.sin(pp), Math.cos(yy) * Math.cos(pp)).multiplyScalar(tw.r + (rB - tw.r) * e).add(P);
        if (tw.t >= 1) tw = null;
      } else { P.copy(tC); L.copy(tL); }
    } else {
      mx += (mxT - mx) * .05; my += (myT - my) * .05; const s = reduce ? 0 : 1;
      P.set(-2.4 + Math.sin(T * .13) * .2 * s, 1.78 + Math.sin(T * .21) * .03 * s, 2.2 + Math.sin(T * .09) * .1 * s);
      L.set((cam.aspect < .8 ? -.2 : .4) + Math.sin(T * .1) * .9 * s - mx * 1.2, 1.0 - my * .6, -4.6);
    }
    if (spin && !ptr.size) { yawT += spin * dt; spin *= Math.exp(-dt * 4.5); if (Math.abs(spin) < .03) spin = 0; } // inerzia dopo il trascinamento
    yaw += (yawT - yaw) * (1 - Math.exp(-dt * 12)); pitch += (pitchT - pitch) * (1 - Math.exp(-dt * 12));
    dv.subVectors(L, P); const dist = dv.length(); dv.normalize();
    dv.applyAxisAngle(Y, yaw); rv.crossVectors(dv, Y).normalize(); dv.applyAxisAngle(rv, pitch);
    L.copy(P).addScaledVector(dv, dist);
    const k = 1 - Math.exp(-dt * (touring ? 7 : 3)); cpos.lerp(P, k); clook.lerp(L, k);
    cam.position.copy(cpos); cam.lookAt(clook);
    zoom += (zoomT - zoom) * (1 - Math.exp(-dt * 10)); const f = baseFov / zoom; if (Math.abs(cam.fov - f) > .01) { cam.fov = f; cam.updateProjectionMatrix(); }
  };
  const pv = new THREE.Vector3(), card = $('.stopcard');
  const placeHots = () => {
    const show = touring && !tw && !det;
    for (const o of hots) {
      if (!show) { o.b.style.opacity = 0; o.b.style.pointerEvents = 'none'; continue; }
      pv.copy(o.v).applyMatrix4(cam.matrixWorldInverse);
      if (pv.z > -.05) { o.b.style.opacity = 0; o.b.style.pointerEvents = 'none'; continue; } // alle spalle: si nasconde, come in Street View
      pv.copy(o.v).project(cam);
      let x = (pv.x + 1) / 2 * W, y = (1 - pv.y) / 2 * Hh;
      const top = W < 700 ? 150 : 80, bot = W < 700 ? 190 : 110;
      if (x < 30 || x > W - 30 || y < top || y > Hh - bot) { const cx = W / 2, cy = (top + Hh - bot) / 2, ang = Math.atan2(y - cy, x - cx); x = clamp(cx + Math.cos(ang) * W, 30, W - 30); y = clamp(cy + Math.sin(ang) * Hh, top, Hh - bot); }
      if (x < card.offsetLeft + card.offsetWidth + 10 && y < card.offsetTop + card.offsetHeight + 10) y = card.offsetTop + card.offsetHeight + 34; // non sotto la scheda
      o.b.classList.toggle('flip', x > W * .62);
      o.b.style.left = x + 'px'; o.b.style.top = y + 'px'; o.b.style.opacity = 1; o.b.style.pointerEvents = 'auto';
    }
    navs.forEach((b, i) => {
      let ok = touring && !det && (i !== cur || !!walk), x = 0, y = 0;
      if (ok) { pv.set(...STOPS[i].m); ok = cpos.distanceTo(pv) > .6; pv.applyMatrix4(cam.matrixWorldInverse); ok = ok && pv.z < -.25; }
      if (ok) { pv.set(...STOPS[i].m).project(cam); x = (pv.x + 1) / 2 * W; y = (1 - pv.y) / 2 * Hh; ok = x > 24 && x < W - 24 && y > 40 && y < Hh - 60; }
      b.style.opacity = ok ? 1 : 0; b.style.pointerEvents = ok ? 'auto' : 'none';
      if (ok) { b.style.left = x + 'px'; b.style.top = y + 'px'; }
    });
  };

  /* ---------- ciclo: disegna solo quando il tour è visibile, abbassa la qualità se il telefono fatica ---------- */
  let visible = true, last = performance.now(), first = true, dawAcc = 0, acc = 0, cnt = 0, warm = 0, lvl = 0;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; if (touring && e[0].intersectionRatio < .3 && performance.now() - enteredAt > 1500) exitTour(); }, { threshold: [0, .3] }).observe($('#tour'));
  const govern = dt => {
    warm += dt; if (warm < 2.5 || lvl >= 4) return; acc += dt; cnt++;
    if (cnt < 90) return; const avg = acc / cnt; acc = cnt = 0; if (avg < .021) return;
    lvl++;
    if (lvl === 1 || lvl === 3) { maxDpr = Math.max(1, maxDpr - .35); size(); }
    else if (lvl === 2) { bK = .5; bloom.radius = .1; size(); } // alone dei LED a mezza risoluzione, più stretto per non velare i neri
    else { maxDpr *= .8; size(); }
  };
  const frame = now => {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!visible || document.hidden) return;
    T += dt;
    if (ledT < 1) { ledT = Math.min(1, ledT + dt / .6); led.lerpColors(ledFrom, ledTo, ease(ledT)); applyLed(); if (ledT === 1) buildEnv(); }
    pose(dt); placeHots();
    if (!reduce) { const s = Math.sin(T * 1.7); starsA.material.opacity = .55 + .45 * s; starsB.material.opacity = .55 - .45 * s; }
    rings.forEach((r, i) => (r.visible = touring && !det && (i !== cur || !!walk) && Math.hypot(r.position.x - cpos.x, r.position.z - cpos.z) > .6));
    if (!touring || det) curRing.visible = false;
    mRingNav.opacity = .55 + .3 * Math.sin(T * 3);
    dawAcc += dt; if (dawAcc > .12) { dawAcc = 0; drawDaw((T * .03) % 1); }
    comp.render(dt);
    if (first) { first = false; loader.classList.add('off'); }
    govern(dt);
  };
  /*__DEV__*/
  R.compile(S, cam);
  requestAnimationFrame(frame);
}
