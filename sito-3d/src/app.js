/* Backrooms Studio · sito con tour 3D.
   Script classico: THREE, EffectComposer, RenderPass, UnrealBloomPass, OutputPass, RoundedBoxGeometry e
   mergeGeometries arrivano dallo scope creato da build.mjs. Planimetria e arredi ricostruiti dal video del tour. */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const LOGO = '__LOGO__';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
const euro = v => '€' + v.toLocaleString('it-IT');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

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

/* ---------- calcolatore (stessa logica del sito attuale) ---------- */
const Q = [
  { k: 'sess', n: 'Sessioni di registrazione', s: '€50 a sessione', p: 50, v: 2, one: 'sessione', many: 'sessioni' },
  { k: 'beat', n: 'Beat su misura', s: '€60 a beat · in esclusiva', p: 60, v: 1, one: 'beat su misura', many: 'beat su misura' },
  { k: 'mm', n: 'Mix & Master', s: '€70 a brano', p: 70, v: 1, one: 'mix & master', many: 'mix & master' },
  { k: 'ore', n: 'Ore di corso', s: "produzione o mix & master · da €25 l'ora", p: 25, v: 0, one: 'ora di corso', many: 'ore di corso' },
  { k: 'sala', n: 'Sala senza fonico', s: "€35 l'ora · fuori sconto", p: 35, v: 0, one: 'ora di sala', many: 'ore di sala' },
];
$('#qbox').innerHTML = Q.map(q => `<div class="q"><div><b>${esc(q.n)}</b><small>${esc(q.s)}</small></div><div class="step"><button data-q="${q.k}" data-d="-1" aria-label="Meno: ${esc(q.n)}">−</button><output id="q_${q.k}">${q.v}</output><button data-q="${q.k}" data-d="1" aria-label="Più: ${esc(q.n)}">+</button></div></div>`).join('');
const sconto = n => (n >= 10 ? .3 : n >= 5 ? .2 : n >= 3 ? .1 : 0);
const euroOra = h => (h >= 20 ? 16 : h >= 10 ? 18 : h >= 5 ? 22 : 25);
function prezzoCalc(v) {
  const n = v.sess + v.beat + v.mm, d = sconto(n);
  let tot = 0, full = 0;
  Q.forEach(q => { const pieno = v[q.k] * q.p; tot += q.k === 'ore' ? v.ore * euroOra(v.ore) : q.k === 'sala' ? pieno : Math.round(pieno * (1 - d)); full += pieno; });
  return { n, d, tot, full };
}
// controllo dei conti sul listino: 5 sessioni = €200, 10 = €350, 2+1+1 = €207, 20 ore = €320
console.assert(prezzoCalc({ sess: 5, beat: 0, mm: 0, ore: 0, sala: 0 }).tot === 200 && prezzoCalc({ sess: 10, beat: 0, mm: 0, ore: 0, sala: 0 }).tot === 350 && prezzoCalc({ sess: 2, beat: 1, mm: 1, ore: 0, sala: 0 }).tot === 207 && prezzoCalc({ sess: 0, beat: 0, mm: 0, ore: 20, sala: 2 }).tot === 390, 'calcolatore: conti sbagliati');
let pacchetto = null;
function recalc() {
  const v = Object.fromEntries(Q.map(q => [q.k, q.v])), { n, d, tot, full } = prezzoCalc(v);
  Q.forEach(q => ($('#q_' + q.k).textContent = q.v));
  $('#ctot').textContent = euro(tot);
  $('#csave').innerHTML = full > tot ? `<s>${euro(full)}</s> · <b>risparmi ${euro(full - tot)}</b>` : 'Prezzo di listino';
  $$('#tiers span').forEach(c => c.classList.toggle('on', +c.dataset.t === [0, .1, .2, .3].indexOf(d)));
  let msg = 'Hai raggiunto lo sconto massimo sui servizi.';
  for (const [i, s] of [3, 5, 10].entries()) if (n < s) { const k = s - n; msg = `Aggiungi ${k} ${k === 1 ? 'servizio' : 'servizi'} e lo sconto sale al −${[10, 20, 30][i]}% su tutti.`; break; }
  if (!n && !v.ore && !v.sala) msg = 'Scegli i servizi che ti servono: più ne prendi, meno paghi.';
  $('#cmsg').textContent = msg;
  const parti = Q.filter(q => q.v).map(q => `${q.v} ${q.v === 1 ? q.one : q.many}`);
  pacchetto = parti.length ? { n: 'Pacchetto su misura', s: parti.join(', '), p: tot, was: full > tot ? full : 0 } : null;
  $('#cbook').disabled = !pacchetto;
  const txt = 'Ciao Backrooms Studio! Ho visto il sito. ' + (parti.length ? `Vorrei questo pacchetto: ${parti.join(', ')} (totale dal calcolatore: ${euro(tot)}).` : 'Vorrei informazioni sui vostri servizi.') + ' Quando possiamo fissare?';
  $('#calc_wa').href = 'https://wa.me/393248911607?text=' + encodeURIComponent(txt);
}
$('#qbox').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; const q = Q.find(x => x.k === b.dataset.q); q.v = clamp(q.v + +b.dataset.d, 0, 99); recalc(); });
recalc();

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
revs.addEventListener('click', e => { const b = e.target.closest('.more-t'); if (!b) return; const f = b.closest('.rev'); f.classList.toggle('open'); b.textContent = f.classList.contains('open') ? 'Chiudi' : 'Leggi tutta'; });

/* ---------- contenuti di terzi caricati solo su richiesta (come sul sito attuale) ---------- */
$('#spotload').onclick = () => { const f = document.createElement('iframe'); f.title = 'Playlist ufficiale Backrooms Studio su Spotify'; f.src = 'https://open.spotify.com/embed/playlist/4Hc9yJ8rSnKS8J9gKa57nw?theme=0'; f.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture'; f.loading = 'lazy'; $('#spot').appendChild(f); $('#spotload').remove(); };
$('#mapload').onclick = () => { const f = document.createElement('iframe'); f.title = 'Mappa: Backrooms Studio, Arcugnano'; f.referrerPolicy = 'no-referrer-when-downgrade'; f.src = 'https://maps.google.com/maps?q=' + encodeURIComponent('Via Galileo Galilei 3, 36057 Arcugnano VI') + '&z=16&output=embed'; const svg = $('#mapbox svg'); if (svg) svg.replaceWith(f); $('#mapload').remove(); };

/* ---------- cronometro della diretta (decorativo) ---------- */
let liveSec = 11 * 60 + 42;
setInterval(() => { liveSec++; $('#livetime').textContent = [liveSec / 3600, (liveSec / 60) % 60, liveSec % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':'); }, 1000);

/* ---------- prenotazione (demo: non invia niente) ---------- */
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
  live: { n: 'Registrazione in diretta', s: 'La sessione in onda in 4K, in simulcast', p: 50 },
  lez: { n: 'Lezione singola', s: 'Produzione musicale o mix & master', p: 25, u: '/ora' },
  visita: { n: 'Visita dello studio', s: 'Vedi la Lounge dal vivo e parliamo del progetto', p: null },
};
const LIST = ['prima', 'sess', 'beat', 'mm', 'sala', 'singolo', 'ep', 'pro'];
const SLOTS = ['10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00', '00:00', '02:00'];
const fascia = h => (h >= 22 || h < 6 ? 'notte' : h < 13 ? 'mattina' : h < 18 ? 'pomeriggio' : 'sera');
const occupato = (d, s) => (d * 7 + s * 13 + d * s * 3) % 10 < 3; // agenda di esempio
const giorni = () => { const o = [], d0 = new Date(); d0.setHours(0, 0, 0, 0); for (let i = 0; i < 14; i++) { const d = new Date(d0); d.setDate(d0.getDate() + i); o.push(d); } return o; };
const fmtDay = d => d.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
// 00:00 e 02:00 cadono nella notte dopo il giorno scelto
const quando = (d, s) => { const hh = +SLOTS[s].slice(0, 2), x = new Date(d); if (hh < 6) x.setDate(x.getDate() + 1); return `${fmtDay(x)} alle ${SLOTS[s]}${hh < 6 ? ' (notte)' : ''}`; };
const modal = $('#book'), mbody = $('#bk-body');
const bk = {};
let lastFocus = null;
const svcOf = k => (k === 'custom' ? bk.custom : SVC[k]);
const prezzo = s => (s.p == null ? 'su appuntamento' : (s.da ? 'da ' : '') + euro(s.p) + (s.u || ''));

function openBook(key, custom) {
  Object.assign(bk, { step: 0, svc: custom ? 'custom' : SVC[key] ? key : 'prima', custom: custom || null, day: 0, slot: null, ppl: 0, name: '', phone: '', note: '', code: '' });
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
    h = `<h3 id="bk-t">Quando vieni?</h3><p class="lab" style="margin-bottom:10px">Aperto 24/7 · ${fmtDay(ds[bk.day])}</p><div class="days">${ds.map((d, i) => `<button class="day" data-day="${i}" aria-pressed="${i === bk.day}"><small>${d.toLocaleDateString('it-IT', { weekday: 'short' })}</small><b>${d.getDate()}</b></button>`).join('')}</div><div class="slots">${SLOTS.map((t, i) => {
      const hh = +t.slice(0, 2), passato = bk.day === 0 && hh >= 6 && hh <= now.getHours(), off = passato || occupato(bk.day, i);
      return `<button class="slot" data-slot="${i}" aria-pressed="${i === bk.slot}"${off ? ' disabled' : ''}>${t}<small>${off && !passato ? 'occupato' : fascia(hh)}</small></button>`;
    }).join('')}</div>${nav(true, 'Avanti →', bk.slot == null)}`;
  } else if (bk.step === 2) {
    h = `<h3 id="bk-t">Chi viene in studio?</h3>
<label class="f"><span>Nome o nome d'arte *</span><input id="bk-name" autocomplete="name" value="${esc(bk.name)}"><em class="err" id="e-name"></em></label>
<label class="f"><span>Telefono (WhatsApp) *</span><input id="bk-phone" type="tel" inputmode="tel" autocomplete="tel" value="${esc(bk.phone)}"><em class="err" id="e-phone"></em></label>
<div class="ppl"><span>Persone con te in sala (max 6)</span><div class="step"><button data-ppl="-1" aria-label="Meno persone">−</button><output id="bk-ppl">${bk.ppl}</output><button data-ppl="1" aria-label="Più persone">+</button></div></div>
<label class="f"><span>Raccontaci il progetto (facoltativo)</span><textarea id="bk-note" rows="2">${esc(bk.note)}</textarea></label>${nav(true, 'Riepilogo →')}`;
  } else if (bk.step === 3) {
    h = `<h3 id="bk-t">Controlla e conferma</h3><div class="sum"><div><span>Servizio</span><b>${esc(s.n)}</b></div>${bk.svc === 'custom' ? `<div><span>Contiene</span><b>${esc(s.s)}</b></div>` : ''}<div><span>Quando</span><b>${quando(ds[bk.day], bk.slot)}</b></div><div><span>In sala</span><b>${bk.ppl ? 'tu + ' + bk.ppl : 'solo tu'}</b></div><div><span>Nome</span><b>${esc(bk.name)}</b></div><div><span>Telefono</span><b>${esc(bk.phone)}</b></div><div><span>Prezzo</span><b>${prezzo(s)}</b></div></div><p class="demo-note">Versione di prova: confermando non parte nessun messaggio e non viene salvato niente.</p>${nav(true, 'Conferma la richiesta')}`;
  } else {
    h = `<div class="ticket"><span class="lab"><i></i>Richiesta registrata · demo</span><p class="code" id="bk-t">${bk.code}</p><p>${esc(bk.name)}, ti aspettiamo ${quando(ds[bk.day], bk.slot)} per: ${esc(s.n)}.</p><p>Sul sito pubblicato, a questo punto lo studio riceve la richiesta e ti conferma su WhatsApp.</p></div><p class="demo-note">Demo: nessun dato è stato inviato o salvato.</p><div class="nav2"><button class="btn line" data-close>Chiudi</button><button class="btn main" data-close data-back3d>Torna allo studio 3D</button></div>`;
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
    if (bk.step === 3) bk.code = 'BR-' + (1000 + Math.floor(Math.random() * 9000));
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
$('#cbook').addEventListener('click', () => pacchetto && openBook(null, pacchetto));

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
  prog = 0; go(0);
  hint.style.opacity = 1; clearTimeout(hintT); hintT = setTimeout(() => (hint.style.opacity = 0), 5500);
}
function exitTour() {
  touring = false; document.body.classList.remove('touring', 'zoomed'); tourui.setAttribute('aria-hidden', 'true');
  det = null; detT = 0; detail.hidden = true; yawT = pitchT = 0; zoomT = 1; tw = null;
  hots.forEach(o => (o.b.style.opacity = 0));
}
let R = null, hintT = 0, enteredAt = 0;
try { R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); if (!R.getContext()) throw new Error('no gl'); }
catch (e) { R = null; senza3D(); }

/* ---------- tappe del percorso: posizione camera, punto guardato, punti di zoom ---------- */
const STOPS = [
  { n: 'Ingresso', t: 'Benvenuto in Backrooms', p: 'Via Galileo Galilei 3, Arcugnano. La porta si apre a qualsiasi ora: lo studio è aperto 24/7. In fondo al corridoio si apre la Lounge.', c: [-3.75, 1.62, 3.6], l: [-3.55, 1.3, -1.6], cta: ['prima', 'Prima sessione · €20'],
    h: [{ l: 'Zona bar', a: [-3.08, 1.05, 2.35], k: 'Corridoio', t: 'Zona bar', d: 'Drink e snack a disposizione, a due passi dalla sala: le sessioni lunghe si affrontano meglio.', z: 1.2 },
      { l: 'Diffusori acustici', a: [-4.74, 1.6, 2.6], k: 'Acustica', t: 'Diffusori acustici', d: '70 mq trattati acusticamente: registri, ascolti e mixi senza compromessi, giorno e notte.', z: 1.1 }] },
  { n: 'Bar', t: 'Zona bar', p: 'Drink e snack a disposizione: le sessioni lunghe si affrontano meglio. Il frigo è a vetri, il bancone è sotto la croce luminosa.', c: [-4.45, 1.68, .55], l: [-2.85, .95, 2.4], cta: ['prima', 'Prenota per te e la crew'],
    h: [{ l: 'Frigo drink', a: [-3.24, .5, 2.63], k: 'Zona bar', t: 'Frigo a vetri', d: 'Bibite fresche durante la sessione, anche alle tre di notte.', z: .9 },
      { l: 'Croce luminosa', a: [-2.98, 1.12, 1.86], k: 'Dettaglio', t: 'La croce luminosa', d: 'Il pezzo che tutti fotografano. Nel tour segue il colore dei LED: prova a cambiarlo dal selettore.', z: .8 },
      { l: 'Drink e snack', a: [-3.03, .97, 2.48], k: 'Zona bar', t: 'Drink e snack', d: 'Qualcosa da bere e da mangiare per te e la crew, senza uscire dallo studio.', z: .8 }] },
  { n: 'Lounge', t: 'Non uno studio. Una Lounge.', p: '70 mq in un solo ambiente, come negli studi americani: registrazione, ascolto e relax nella stessa sala. Fino a 6 persone con te, comode, dentro la sessione.', c: [-3.5, 1.75, -.3], l: [1.2, 1.0, -3.9], cta: ['prima', 'Prima sessione · €20'],
    h: [{ l: 'Luci esagonali', a: [1.55, 2.92, -2.6], k: 'Luce', t: 'Luci esagonali', d: 'Luce bianca sopra i divani e LED colorati sulle pareti: si vede bene e si sta bene, anche alle quattro del mattino.', z: 1.6 },
      { l: 'LED su misura', a: [-.6, 2.92, -6.55], k: 'Atmosfera', t: 'LED personalizzabili', d: 'Illuminazione ambiente a LED: scegli tu il colore della serata. Provalo qui con il selettore in alto: rosso, viola, blu o bianco caldo.', z: 2.2 },
      { l: 'Telecamera 4K', a: [3.85, 1.5, -.55], k: 'Live', t: 'Telecamera 4K', d: 'Durante le sessioni va in onda il dietro le quinte, in simulcast su Twitch, TikTok, Kick, YouTube e Instagram.', z: 1, cta: ['live', 'Registra in diretta'] }] },
  { n: 'Regia', t: 'La regia', p: "Engineer al tuo fianco. Workflow 100% in-the-box con SSL, Universal Audio, FabFilter, Waves e iZotope: recall istantaneo, ogni revisione richiede minuti.", c: [-.6, 1.52, -4.05], l: [-.6, 1.42, -6.5], cta: ['mm', 'Prenota mix & master · €70'],
    h: [{ l: 'Monitor Focal', a: [-2.02, 1.32, -6.0], k: 'Ascolto', t: 'Monitor Focal Twin Evo', d: 'Due woofer e il tweeter a cupola invertita di Focal: ogni dettaglio della voce e il basso sotto controllo, così il mix suona bene ovunque.', z: .9 },
      { l: 'Tre schermi', a: [-.6, 1.12, -6.08], k: 'Workflow', t: 'Tre schermi, tutto in-the-box', d: 'Plugin e DSP di SSL, Universal Audio, FabFilter, Waves e iZotope. Il progetto si riapre identico in un attimo, anche a distanza di settimane.', z: .95 },
      { l: 'Logo BR', a: [-.6, 2.42, -6.55], k: 'Il marchio', t: 'Il logo retroilluminato', d: 'Sopra la regia, acceso giorno e notte. Lo vedi in ogni diretta.', z: 1.3 },
      { l: 'Scheda audio', a: [-1.15, .82, -5.98], k: 'Regia', t: 'Scheda audio e controlli', d: 'Ingressi microfonici puliti e monitor sotto controllo: l’engineer regola la tua cuffia mentre registri.', z: .65 }] },
  { n: 'Sala voce', t: 'Sala di registrazione', p: "La postazione voce: microfono a condensatore con pop filter e schermo acustico, cuffie chiuse e l'engineer a due metri. Registri, riascolti dal divano, rifai la take.", c: [2.45, 1.6, -4.1], l: [3.55, 1.42, -5.5], cta: ['prima', 'Prima sessione · €20'],
    h: [{ l: 'Microfono', a: [3.5, 1.7, -5.4], k: 'Voce', t: 'Microfono a condensatore', d: 'Diaframma largo, sospensione antivibrazione e pop filter: la voce arriva pulita, senza schiocchi.', z: .6 },
      { l: 'Schermo acustico', a: [3.66, 1.92, -5.56], k: 'Acustica', t: 'Schermo acustico', d: 'La cupola dietro al microfono assorbe le riflessioni della stanza: in registrazione resta la tua voce.', z: .8 },
      { l: 'Cuffie', a: [3.52, 1.2, -5.36], k: 'Ascolto', t: 'Cuffie in sala', d: 'Senti il beat e la tua voce mentre registri, al volume che vuoi tu.', z: .6 },
      { l: 'Monitor in sala', a: [2.75, 1.32, -6.12], k: 'Ascolto', t: 'Riascolto immediato', d: 'Riascolti la take appena fatta senza muoverti dal microfono.', z: .8 }] },
  { n: 'Strumenti', t: 'Strumenti e attrezzature', p: 'Batteria elettronica Roland, master keyboard per produrre e suonare, chitarre elettrica e acustica, cuffie per tutto il team. Porti solo le idee.', c: [-.55, 1.62, -3.0], l: [-4.4, .95, -3.55], cta: ['beat', 'Prenota un beat su misura · €60'],
    h: [{ l: 'Batteria Roland', a: [-3.6, 1.0, -5.15], k: 'Strumenti', t: 'Batteria elettronica Roland', d: 'Pad in mesh e piatti elettronici: registri le parti di batteria in silenzio, anche di notte.', z: 1.3 },
      { l: 'Master keyboard', a: [-4.12, .98, -1.6], k: 'Strumenti', t: 'Master keyboard', d: 'Per produrre e suonare: accordi, bassi e melodie dritti nella DAW.', z: 1 },
      { l: 'Diffusori', a: [-4.74, 1.6, -.55], k: 'Acustica', t: 'Diffusori acustici', d: 'Pannelli che spezzano le riflessioni: la stanza suona asciutta, la voce resta definita.', z: 1.1 }] },
  { n: 'Chill', t: 'Zona chill', p: 'Doppio divano, tappeto e tavolino: lo spazio dove il team aspetta, ascolta e dice la sua. Il brano lo senti crescere da qui.', c: [.15, 1.68, -.55], l: [3.4, .75, -3.0], cta: ['prima', 'Prenota per te e la crew'],
    h: [{ l: 'Divano', a: [2.45, .75, -2.6], k: 'Relax', t: 'Divano lounge', d: 'Doppio divano e tappeto: fino a 6 persone comode dentro la sessione, senza stare in piedi in un angolo.', z: 1.4 },
      { l: 'Tavolino LED', a: [3.72, .46, -2.6], k: 'Relax', t: 'Tavolino LED', d: 'Controller, drink e telefoni a portata di mano, con la luce sotto il vetro.', z: 1 },
      { l: 'Chitarre', a: [4.2, 1.0, -4.62], k: 'Strumenti', t: 'Chitarre', d: "Elettrica e acustica, pronte sul supporto quando l'idea arriva.", z: 1.1 }] },
  { n: 'PlayStation', t: 'PlayStation e TV 75"', p: 'TV da 75" con LED ambiente, PlayStation con doppio joystick e tutto lo streaming: Netflix, Prime Video e le altre. Per le pause tra un take e l’altro.', c: [1.85, 1.36, -2.6], l: [4.7, 1.0, -2.6], cta: ['prima', 'Prima sessione · €20'],
    h: [{ l: 'TV 75"', a: [4.66, 1.55, -2.2], k: 'Pausa', t: 'TV 75 pollici', d: 'Schermo da 75" con illuminazione ambiente a LED: partite, film o la diretta dello studio.', z: 1.3 },
      { l: 'PlayStation', a: [4.5, .62, -3.3], k: 'Pausa', t: 'PlayStation', d: 'Console con doppio joystick per le pause tra un take e l’altro.', z: .9 },
      { l: 'Controller', a: [3.7, .45, -2.42], k: 'Pausa', t: 'Doppio joystick', d: 'Due controller sul tavolino: sfida chi aspetta il suo turno al microfono.', z: .7 }] },
  { n: 'Prenota', t: 'Ci vediamo in studio', p: '70 mq, aperti 24/7, fino a 6 persone con te. La prima sessione costa €20 invece di €50.', c: [4.15, 2.05, -.4], l: [-1.8, .75, -4.4], cta: ['prima', 'Prenota la prima sessione · €20'], h: [] },
];
const N = STOPS.length;
let prog = 0, tw = null, cur = 0, arrived = false, det = null, detT = 0, detE = 0;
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
  cur = i; arrived = false;
  tw = tw && !tw.j ? { ...tw, b: i } : { a: prog, b: i, t: 0, d: reduce ? .01 : .8 }; // clic veloci: se è ancora al buio cambia solo la meta
  yawT = pitchT = 0; zoomT = 1; showStop();
}
$('#stoplist').innerHTML = STOPS.map((s, i) => `<button data-stop="${i}">${esc(s.n)}</button>`).join('');
$('#stoplist').addEventListener('click', e => { const b = e.target.closest('[data-stop]'); if (b) go(+b.dataset.stop); });
$('#prev').onclick = () => go(cur - 1); $('#next').onclick = () => go(cur + 1);
$('#exit').onclick = exitTour; $('#enter').onclick = enterTour;

const detPos = new THREE.Vector3(), detLook = new THREE.Vector3();
function openDetail(h) {
  det = h; detT = 1; yawT = pitchT = 0; zoomT = 1;
  const at = new THREE.Vector3(...h.a), dir = new THREE.Vector3(...STOPS[cur].c).sub(at).normalize();
  detPos.copy(at).addScaledVector(dir, h.z || .9); detPos.y += .06; detLook.copy(at);
  $('#dk').textContent = h.k; $('#dt').textContent = h.t; $('#dp').textContent = h.d;
  const dc = $('#dcta'); if (h.cta) { dc.hidden = false; dc.dataset.book = h.cta[0]; dc.textContent = h.cta[1]; } else dc.hidden = true;
  detail.hidden = false; document.body.classList.add('zoomed'); $('#dback').focus({ preventScroll: true });
}
function closeDetail() { det = null; detT = 0; detail.hidden = true; document.body.classList.remove('zoomed'); }
$('#dback').onclick = closeDetail;

addEventListener('keydown', e => {
  if (!touring || modal.classList.contains('on')) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
  else if (e.key === 'Escape') det ? closeDetail() : exitTour();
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
  const splat = () => { const s = atob(window.BR_SPLAT), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); buildSplat(b.buffer, window.BR_TOUR || {}); };
  Promise.all([logo.decode().catch(() => {}), fonts]).then(() => (window.BR_SPLAT ? splat() : build(logo))).catch(err => { console.error(err); senza3D(); });
}

function build(logo) {
  R.outputColorSpace = THREE.SRGBColorSpace;
  R.toneMapping = THREE.ACESFilmicToneMapping;
  R.toneMappingExposure = 1.0;
  const ANISO = Math.min(8, R.capabilities.getMaxAnisotropy());
  const S = new THREE.Scene(); S.background = new THREE.Color(0x030304);
  const cam = new THREE.PerspectiveCamera(52, 1, .03, 40);
  const H = 3;

  /* ---------- texture disegnate su canvas ---------- */
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
  const tx = (c, rep, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  const rr = (x, X, Y, W, Hh, r) => { x.beginPath(); if (x.roundRect) x.roundRect(X, Y, W, Hh, r); else x.rect(X, Y, W, Hh); };

  const woodC = cv(1024, 1024, (x, W) => { // parquet scuro, doghe da 20 × 120 cm, si ripete senza giunte
    const ph = W / 12, pl = 512;
    for (let r = 0; r < 12; r++) {
      const off = (r * 211) % pl;
      for (let k = -1; k < 3; k++) {
        const X = off + k * pl - pl, id = ((k % 2) + 2) % 2;
        seed = 3 + r * 31 + id * 7;
        x.fillStyle = `hsl(${22 + rnd() * 9},${15 + rnd() * 9}%,${14 + rnd() * 6}%)`; x.fillRect(X, r * ph, pl, ph);
        for (let i = 0; i < 26; i++) {
          const y = r * ph + rnd() * ph; x.strokeStyle = `rgba(${rnd() < .5 ? '0,0,0' : '255,225,190'},${.03 + rnd() * .06})`; x.lineWidth = .6 + rnd() * 1.6;
          x.beginPath(); x.moveTo(X, y); for (let s = 1; s <= 8; s++) x.lineTo(X + s * pl / 8, y + Math.sin(s * 1.3 + i) * rnd() * 2.2); x.stroke();
        }
        x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(X, r * ph, 2, ph);
      }
      x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(0, r * ph, W, 2);
    }
  });
  const noiseC = cv(256, 256, (x, W, Hh) => { const d = x.createImageData(W, Hh); for (let i = 0; i < d.data.length; i += 4) { const v = 212 + Math.random() * 43; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); });
  const vGlow = bottom => cv(4, 256, (x, W, Hh) => { // alone dei LED sulle pareti: in alto (e in basso se c'è la striscia a pavimento)
    x.fillStyle = 'rgb(9,9,9)'; x.fillRect(0, 0, W, Hh);
    let g = x.createLinearGradient(0, 0, 0, Hh * .45); g.addColorStop(0, '#fff'); g.addColorStop(.1, 'rgb(90,90,90)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, Hh * .45);
    if (bottom) { g = x.createLinearGradient(0, Hh, 0, Hh * .8); g.addColorStop(0, 'rgb(190,190,190)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, Hh * .8, W, Hh * .2); }
  });
  const rectGlow = (fu, fv, k) => cv(256, 256, (x, W, Hh) => {
    x.fillStyle = 'rgb(6,6,6)'; x.fillRect(0, 0, W, Hh); x.globalCompositeOperation = 'lighter';
    [[0, 0, W * fu, 0], [W, 0, W * (1 - fu), 0], [0, 0, 0, Hh * fv], [0, Hh, 0, Hh * (1 - fv)]].forEach(([a, b, c, d]) => { const g = x.createLinearGradient(a, b, c, d); g.addColorStop(0, `rgba(255,255,255,${k})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, W, Hh); });
  });
  const diffC = cv(512, 512, (x, W, Hh) => { // diffusore: onde e croce in rilievo
    x.fillStyle = '#cfd2d8'; x.fillRect(0, 0, W, Hh);
    for (let i = -2; i < 28; i++) { x.strokeStyle = i % 2 ? 'rgba(0,0,0,.11)' : 'rgba(255,255,255,.4)'; x.lineWidth = 7; x.beginPath(); for (let s = 0; s <= 64; s++) { const X = s * W / 64, Y = i * 20 + Math.sin(s / 64 * Math.PI * 4 + i * .25) * 12; s ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); }
    x.lineCap = 'square';
    [[W / 2, 0, W / 2, Hh], [0, Hh / 2, W, Hh / 2]].forEach(([a, b, c, d]) => { x.strokeStyle = 'rgba(0,0,0,.3)'; x.lineWidth = 34; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.45)'; x.lineWidth = 8; x.beginPath(); x.moveTo(a - 9, b - 9); x.lineTo(c - 9, d - 9); x.stroke(); });
    x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 10; x.strokeRect(5, 5, W - 10, Hh - 10);
  });
  const TR = [['Lead Vox', '#b48cff'], ['Dbl Vox', '#9a7bff'], ['Adlib', '#ff7ad9'], ['Chorus', '#ff9f5a'], ['808', '#ff4d6d'], ['Kick', '#ff6b4a'], ['Hi-Hat', '#4ad6ff'], ['Snare', '#5affb0'], ['Pad', '#ffd75a'], ['FX', '#7affef']];
  const dawBase = cv(1024, 448, (x, W) => {
    x.fillStyle = '#121118'; x.fillRect(0, 0, W, 448); x.fillStyle = '#1e1d26'; x.fillRect(0, 0, W, 34);
    x.fillStyle = '#9ef08a'; x.beginPath(); x.moveTo(470, 9); x.lineTo(486, 17); x.lineTo(470, 25); x.fill();
    x.font = '600 15px Montserrat, sans-serif'; x.fillStyle = '#d9d6e6'; x.fillText('02:14.380', 504, 23); x.fillText('140 BPM', 604, 23); x.fillStyle = '#8f8aa3'; x.fillText('BACKROOMS_SESSION_01', 14, 23);
    for (let i = 0; i < 10; i++) { const y = 44 + i * 33; x.fillStyle = i % 2 ? '#17161e' : '#1a1922'; x.fillRect(0, y, W, 33); x.fillStyle = TR[i][1]; x.fillRect(8, y + 7, 6, 19); x.fillStyle = '#cfcbe0'; x.font = '600 13px Montserrat, sans-serif'; x.fillText(TR[i][0], 22, y + 21); }
    x.fillStyle = '#0c0b10'; x.fillRect(150, 44, 2, 330); x.strokeStyle = 'rgba(255,255,255,.05)';
    for (let X = 160; X < W; X += 54) { x.beginPath(); x.moveTo(X, 44); x.lineTo(X, 374); x.stroke(); }
    seed = 99;
    for (let i = 0; i < 10; i++) {
      const y = 44 + i * 33; let X = 160 + rnd() * 60;
      while (X < W - 40) {
        const w = Math.min(80 + rnd() * 230, W - X - 6), c = TR[i][1];
        rr(x, X, y + 3, w, 27, 4); x.fillStyle = c + '50'; x.fill(); x.strokeStyle = c; x.lineWidth = 1; x.stroke();
        x.beginPath(); for (let s = 2; s < w - 2; s += 2) { const a = (rnd() * .7 + .3) * (i < 4 ? 10 : 7) * (.5 + .5 * Math.sin(s * .05 + i)); x.moveTo(X + s, y + 16 - a); x.lineTo(X + s, y + 16 + a); } x.stroke();
        X += w + 14 + rnd() * 70;
      }
    }
    x.fillStyle = '#18171f'; x.fillRect(0, 374, W, 74);
    for (let i = 0; i < 18; i++) { const X = 16 + i * 56, lv = .3 + rnd() * .6; x.fillStyle = '#24232d'; x.fillRect(X, 382, 46, 58); x.fillStyle = '#34323f'; x.fillRect(X + 18, 388, 6, 46); const g = x.createLinearGradient(0, 434, 0, 388); g.addColorStop(0, '#46e08a'); g.addColorStop(.7, '#ffd75a'); g.addColorStop(1, '#ff4d6d'); x.fillStyle = g; x.fillRect(X + 30, 434 - 46 * lv, 5, 46 * lv); }
  });
  const dawC = cv(1024, 448, () => {}), dawX = dawC.getContext('2d'), dawT = tx(dawC);
  const drawDaw = p => { dawX.drawImage(dawBase, 0, 0); const X = 160 + p * (1024 - 170); dawX.fillStyle = 'rgba(255,255,255,.07)'; dawX.fillRect(160, 34, X - 160, 6); dawX.fillStyle = '#fff'; dawX.fillRect(X, 34, 2, 340); dawT.needsUpdate = true; };
  drawDaw(.32);
  const lw = logo.naturalWidth || 768, lh = logo.naturalHeight || 593, lr = lh / lw;
  const wallpC = cv(512, 300, (x, W, Hh) => {
    const g = x.createRadialGradient(W / 2, Hh * .45, 10, W / 2, Hh / 2, W * .7); g.addColorStop(0, '#2b2b34'); g.addColorStop(1, '#08080a'); x.fillStyle = g; x.fillRect(0, 0, W, Hh);
    if (logo.naturalWidth) x.drawImage(logo, (W - 190) / 2, Hh * .42 - 95 * lr, 190, 190 * lr);
    x.font = '700 15px Cinzel, serif'; x.fillStyle = '#c9ced8'; x.textAlign = 'center'; x.fillText('B A C K R O O M S   S T U D I O', W / 2, Hh * .87);
  });
  const tvC = cv(512, 288, () => {}), tvX = tvC.getContext('2d'), tvT = tx(tvC);
  const players = Array.from({ length: 12 }, (_, i) => ({ a: i < 6, x: .12 + (i % 6) * .15, y: .18 + ((i * 37) % 64) / 100, p: i * 1.7 }));
  const drawTv = t => { // partita di calcio generica sulla TV
    const x = tvX, W = 512, Hh = 288;
    for (let i = 0; i < 10; i++) { x.fillStyle = i % 2 ? '#2f8a3c' : '#2a7d36'; x.fillRect(i * W / 10, 0, W / 10 + 1, Hh); }
    x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 2; x.strokeRect(14, 14, W - 28, Hh - 28); x.beginPath(); x.moveTo(W / 2, 14); x.lineTo(W / 2, Hh - 14); x.stroke(); x.beginPath(); x.arc(W / 2, Hh / 2, 34, 0, 7); x.stroke(); x.strokeRect(14, Hh / 2 - 52, 52, 104); x.strokeRect(W - 66, Hh / 2 - 52, 52, 104);
    const bx = W / 2 + Math.sin(t * .7) * 170, by = Hh / 2 + Math.sin(t * 1.13) * 80;
    players.forEach(p => { const px = 24 + (W - 48) * p.x + Math.sin(t * .8 + p.p) * 16 + (bx - W / 2) * .25, py = 24 + (Hh - 48) * p.y + Math.cos(t * .7 + p.p) * 12 + (by - Hh / 2) * .2; x.beginPath(); x.arc(px, py, 6, 0, 7); x.fillStyle = p.a ? '#ff3b4a' : '#f2f4f8'; x.fill(); x.lineWidth = 1.5; x.strokeStyle = '#0b0b0d'; x.stroke(); });
    x.beginPath(); x.arc(bx, by, 3.6, 0, 7); x.fillStyle = '#fff'; x.fill();
    rr(x, 12, 10, 150, 26, 6); x.fillStyle = 'rgba(10,10,14,.85)'; x.fill(); x.font = '700 14px Montserrat, sans-serif'; x.fillStyle = '#fff'; x.fillText('BKR  2 - 1  VIC', 22, 28); x.fillStyle = '#9ef08a'; x.fillText(String(60 + ((t / 4) | 0) % 30) + "'", 128, 28);
    tvT.needsUpdate = true;
  };
  drawTv(0);
  const keysC = cv(1024, 64, (x, W, Hh) => { x.fillStyle = '#f3f3f1'; x.fillRect(0, 0, W, Hh); x.fillStyle = '#8d8d8d'; for (let i = 1; i < 36; i++) x.fillRect(i * W / 36 - 1, 0, 2, Hh); const g = x.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, 'rgba(0,0,0,.12)'); g.addColorStop(.3, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.2)'); x.fillStyle = g; x.fillRect(0, 0, W, Hh); });
  const haloC = cv(512, 400, (x, W, Hh) => { if (!logo.naturalWidth) return; const w = W * .62, h = w * lr; for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2, r = 8 + (i % 3) * 10; x.globalAlpha = .07; x.drawImage(logo, (W - w) / 2 + Math.cos(a) * r, (Hh - h) / 2 + Math.sin(a) * r, w, h); } });
  const dotC = cv(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.22, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  const blobC = cv(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(.5, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  const rugC = cv(512, 512, (x, W) => { x.fillStyle = '#1d1d22'; x.fillRect(0, 0, W, W); for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${rnd() < .5 ? '0,0,0' : '255,255,255'},${rnd() * .06})`; x.fillRect(rnd() * W, rnd() * W, 2, 2); } x.strokeStyle = 'rgba(255,255,255,.08)'; x.lineWidth = 6; x.strokeRect(20, 20, W - 40, W - 40); });
  const fabricC = cv(256, 256, (x, W) => { x.fillStyle = '#808080'; x.fillRect(0, 0, W, W); for (let i = 0; i < 2600; i++) { const v = (rnd() * 255) | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.beginPath(); x.arc(rnd() * W, rnd() * W, 1 + rnd() * 2.2, 0, 7); x.fill(); } });
  const ribC = cv(32, 256, (x, W, Hh) => { for (let y = 0; y < Hh; y += 16) { const g = x.createLinearGradient(0, y, 0, y + 16); g.addColorStop(0, '#333'); g.addColorStop(.5, '#fff'); g.addColorStop(1, '#333'); x.fillStyle = g; x.fillRect(0, y, W, 16); } });

  /* ---------- materiali ---------- */
  const std = (color, roughness = .8, metalness = 0, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness, metalness }, o));
  const basic = (color, k = 1, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color: new THREE.Color(color).multiplyScalar(k) }, o));
  const wallNoise = tx(noiseC, [5, 1]);
  const mWallT = std(0x16161a, .95, 0, { map: wallNoise, emissive: 0, emissiveMap: tx(vGlow(false)), emissiveIntensity: .2 });
  const mWallTB = std(0x16161a, .95, 0, { map: wallNoise, emissive: 0, emissiveMap: tx(vGlow(true)), emissiveIntensity: .2 });
  const fl1 = tx(woodC, [4, 2.75]), fl2 = fl1.clone(); fl2.repeat.set(.83, 1.75); fl2.needsUpdate = true;
  const mFloor = std(0xffffff, .4, 0, { map: fl1, emissive: 0, emissiveMap: tx(rectGlow(.06, .1, .9)), emissiveIntensity: .16 });
  const mFloor2 = std(0xffffff, .4, 0, { map: fl2, emissive: 0, emissiveMap: tx(rectGlow(.28, .12, .9)), emissiveIntensity: .16 });
  const mCeil = std(0x08080a, .95, 0, { emissive: 0, emissiveMap: tx(rectGlow(.07, .1, .95)), emissiveIntensity: .22 });
  const mCeil2 = std(0x08080a, .95, 0, { emissive: 0, emissiveMap: tx(rectGlow(.3, .12, .95)), emissiveIntensity: .22 });
  const glowMats = [mWallT, mWallTB, mFloor, mFloor2, mCeil, mCeil2];
  const mLed = basic(0xffffff), mBar = basic(0xffffff), mHex = basic(0xeef4ff, 1.25);
  const mCross = std(0x2a0a0d, .35, .2, { emissive: 0, emissiveIntensity: 1.3 });
  const mBlack = std(0x0d0d10, .5, .15), mMatte = std(0x0f0f12, .92), mPlastic = std(0x17171b, .42), mChrome = std(0xdfe3e8, .16, 1), mSteel = std(0xa9afb7, .3, 1);
  const mAlu = std(0xb8bdc6, .38, .85), mWhite = std(0xe8e9ed, .45), mFoam = std(0x111114, 1), mRubber = std(0x1b1b1e, .75), mDesk = std(0x121215, .38, .1);
  const mGlass = std(0x9fb4c4, .05, .1, { transparent: true, opacity: .28, depthWrite: false });
  const mSpk = std(0x16161a, .55, .1), mCone = std(0x2a2b2f, .6, .2), mRing = std(0x3a3b40, .35, .8), mMeter = basic(0x46e08a, 1.6);
  const mScreenDaw = basic(0xffffff, 1.25, { map: dawT }), mWallp = basic(0xffffff, 1.2, { map: tx(wallpC) }), mTv = basic(0xffffff, 1.3, { map: tvT });
  const mLogo = std(0xffffff, .28, .85, { map: tx(logo.naturalWidth ? cv(768, 593, x => x.drawImage(logo, 0, 0, 768, 593)) : cv(4, 4, () => {})), alphaTest: .35, emissive: 0xffe9d2, emissiveIntensity: .22 });
  mLogo.emissiveMap = mLogo.map;
  const mHalo = basic(0xffe3c2, .6, { map: tx(haloC), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const mDiff = std(0xffffff, .85, 0, { map: tx(diffC), bumpMap: tx(diffC, null, false), bumpScale: 3 });
  const mBoucle = std(0x2c2c31, 1, 0, { bumpMap: tx(fabricC, [6, 6], false), bumpScale: 1.5 });
  const mGrey = std(0x86868d, 1, 0, { bumpMap: tx(fabricC, [4, 4], false), bumpScale: .8 });
  const mRug = std(0xffffff, 1, 0, { map: tx(rugC) });
  const mCurtain = std(0x0e0e12, .95, 0, { side: THREE.DoubleSide });
  const mShield = std(0xb7b0cb, .85, 0, { side: THREE.DoubleSide, bumpMap: tx(ribC, [1, 1], false), bumpScale: 2 });
  const mMic = std(0x1a1a1e, .35, .6), mGrille = std(0x9ca0a8, .35, .9), mPop = std(0x0a0a0c, .9, 0, { transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false });
  const mKeys = std(0xffffff, .35, 0, { map: tx(keysC) }), mBlackKey = std(0x0b0b0d, .3);
  const mWoodG = new THREE.MeshPhysicalMaterial({ color: 0xb35f26, roughness: .3, clearcoat: 1, clearcoatRoughness: .1 });
  const mBlackG = new THREE.MeshPhysicalMaterial({ color: 0x0a0a0c, roughness: .25, clearcoat: 1, clearcoatRoughness: .08 });
  const mNeck = std(0x3a2416, .6), mHole = basic(0x050505), mString = std(0xd8d8d8, .3, 1);
  const mPad = std(0x2a2a2f, .55, .2), mMesh = std(0x5a5a62, .9), mCymbal = std(0x141416, .55, .2);
  const mDoor = std(0x0f1513, .5, .1), mJacket1 = std(0x15171d, .9), mJacket2 = std(0x2c2f36, .85);
  const mFridge = basic(0xdbe9ff, .85), mCans = [std(0xc21d2e, .3, .7), std(0xb9c0c9, .25, .9), std(0x101012, .3, .6), std(0x2f9e57, .3, .6)];
  const mAmber = std(0x8a4410, .08, 0, { transparent: true, opacity: .82 }), mGreenG = std(0x1d5a2a, .08, 0, { transparent: true, opacity: .8 });
  const mTableGlow = basic(0x6a4cff, 2.4), mTally = std(0x330000, .4, 0, { emissive: 0xff2030, emissiveIntensity: 4 });
  const mBlob = new THREE.MeshBasicMaterial({ map: tx(blobC), transparent: true, depthWrite: false, color: 0x000000 });
  const mScreenBlue = basic(0x5ab0ff, 1.4), mPS = std(0xf2f2f4, .3), mPSBlue = basic(0x3a7bff, 2.5);

  /* ---------- aiuti per la geometria ---------- */
  const add = (m, p, g, r) => { if (p) m.position.set(p[0], p[1], p[2]); if (r) m.rotation.set(r[0] || 0, r[1] || 0, r[2] || 0); (g || S).add(m); return m; };
  const box = (w, h, d, m, p, g, r) => add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m), p, g, r);
  const rbox = (w, h, d, rad, m, p, g, r) => add(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(rad, w / 2 - .002, h / 2 - .002, d / 2 - .002)), m), p, g, r);
  const cyl = (rt, rb, h, m, p, g, r, seg = 20) => add(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m), p, g, r);
  const sph = (rad, m, p, g, seg = 14) => add(new THREE.Mesh(new THREE.SphereGeometry(rad, seg, Math.max(6, seg >> 1)), m), p, g);
  const tor = (rad, tube, m, p, g, r, arc = Math.PI * 2) => add(new THREE.Mesh(new THREE.TorusGeometry(rad, tube, 8, 32, arc), m), p, g, r);
  const plane = (w, h, m, p, g, r) => add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), m), p, g, r);
  const grp = (p, ry = 0, g) => { const o = new THREE.Group(); o.position.set(p[0], p[1], p[2]); o.rotation.y = ry; (g || S).add(o); return o; };
  const Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0);
  const rod = (a, b, r, m, g) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 10), m); c.position.addVectors(A, B).multiplyScalar(.5); c.quaternion.setFromUnitVectors(Y, B.clone().sub(A).normalize()); (g || S).add(c); return c; };
  const strip = (a, b, m = mLed, th = .022) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), s = new THREE.Mesh(new THREE.BoxGeometry(A.distanceTo(B), th, th), m); s.position.addVectors(A, B).multiplyScalar(.5); s.quaternion.setFromUnitVectors(X, B.clone().sub(A).normalize()); S.add(s); return s; };
  const blob = (x, z, w, d, ry = 0) => { const m = plane(w, d, mBlob, [x, .004, z]); m.rotation.set(-Math.PI / 2, 0, ry); return m; };

  /* ---------- stanza: sala 9,6 × 6,6 m + corridoio 2 × 4,2 m, altezza 3 m ---------- */
  plane(9.6, 6.6, mFloor, [0, 0, -3.3], S, [-Math.PI / 2, 0, 0]);
  plane(2.0, 4.2, mFloor2, [-3.8, 0, 2.1], S, [-Math.PI / 2, 0, 0]);
  plane(9.6, 6.6, mCeil, [0, H, -3.3], S, [Math.PI / 2, 0, 0]);
  plane(2.0, 4.2, mCeil2, [-3.8, H, 2.1], S, [Math.PI / 2, 0, 0]);
  box(9.84, H, .12, mWallTB, [0, H / 2, -6.66]);
  box(.12, H, 6.6, mWallT, [4.86, H / 2, -3.3]);
  box(.12, H, 10.8, mWallTB, [-4.86, H / 2, -1.2]);
  box(7.72, H, .12, mWallT, [1.0, H / 2, .06]);
  box(.12, H, 4.2, mWallTB, [-2.74, H / 2, 2.1]);
  box(2.12, H, .12, mWallTB, [-3.8, H / 2, 4.26]);

  // strisce LED: perimetro a soffitto, a pavimento su ovest/nord/corridoio, diagonale nel corridoio, cornici nell'angolo della batteria
  const y1 = H - .03, y0 = .03;
  [[[-4.77, y1, -6.57], [4.77, y1, -6.57]], [[4.77, y1, -6.57], [4.77, y1, -.03]], [[4.77, y1, -.03], [-2.83, y1, -.03]], [[-2.83, y1, .03], [-2.83, y1, 4.17]],
    [[-2.83, y1, 4.17], [-4.77, y1, 4.17]], [[-4.77, y1, 4.17], [-4.77, y1, -6.57]], [[-4.77, y0, 4.17], [-4.77, y0, -6.57]], [[-2.83, y0, .03], [-2.83, y0, 4.17]],
    [[-4.77, y0, -6.57], [4.77, y0, -6.57]], [[-2.83, 2.95, 3.75], [-2.83, .05, .95]],
    [[-4.77, .03, -4.85], [-4.77, 2.2, -4.85]], [[-4.77, 2.2, -4.85], [-4.77, 2.2, -6.57]], [[-3.25, .03, -6.57], [-3.25, 2.2, -6.57]], [[-3.25, 2.2, -6.57], [-4.77, 2.2, -6.57]],
  ].forEach(([a, b]) => strip(a, b));
  const ledBar = (x, z) => { cyl(.075, .085, .03, mBlack, [x, .015, z]); cyl(.022, .022, 1.15, mBar, [x, .62, z], S, null, 12); cyl(.025, .025, .03, mBlack, [x, 1.21, z]); };
  [[-2.45, -6.38], [1.28, -6.38], [4.52, -6.38], [4.5, -1.42], [4.5, -3.78]].forEach(p => ledBar(...p));

  // luci
  const ledLights = [[-3.3, 1.9, -4.5, 4.2], [-.4, 2.5, -5.4, 3.4], [3.1, 2.0, -4.8, 3.8], [3.0, 2.5, -1.3, 4.2], [-3.8, 2.5, 2.3, 3.2]].map((p, i) => { const l = new THREE.PointLight(0xffffff, p[3], 0, 2); l.position.set(p[0], p[1], p[2]); l.userData.lq = i === 1; S.add(l); return l; });
  S.add(new THREE.HemisphereLight(0x8890a0, 0x140c0c, .35));
  const spot = new THREE.SpotLight(0xe6eeff, 12, 7, .95, .7, 2); spot.position.set(1.55, 2.9, -2.6); spot.target.position.set(1.55, 0, -2.6); S.add(spot, spot.target);
  const pl = (c, i, p, d = 0) => { const l = new THREE.PointLight(c, i, d, 2); l.position.set(...p); S.add(l); return l; };
  pl(0xffe2c4, 2.4, [-.6, 2.0, -5.9], 4); pl(0x6fdc86, 1.4, [4.25, 1.3, -2.6], 3.5);

  // luci esagonali sopra i divani
  const hr = .36, hc = [[0, 0]]; for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; hc.push([Math.cos(a) * hr * Math.sqrt(3), Math.sin(a) * hr * Math.sqrt(3)]); }
  hc.forEach(([cx, cz]) => { for (let k = 0; k < 6; k++) { const a0 = k * Math.PI / 3, a1 = a0 + Math.PI / 3; strip([1.55 + cx + Math.cos(a0) * hr, H - .035, -2.6 + cz + Math.sin(a0) * hr], [1.55 + cx + Math.cos(a1) * hr, H - .035, -2.6 + cz + Math.sin(a1) * hr], mHex, .032); } });

  /* ---------- regia (parete nord) ---------- */
  const dk = grp([-.6, 0, -6.1]);
  box(2.1, .045, .74, mDesk, [0, .75, 0], dk);
  [[-1, -.33], [1, -.33], [-1, .33], [1, .33]].forEach(([x, z]) => box(.05, .73, .05, mBlack, [x, .365, z], dk));
  box(2.0, .05, .03, mBlack, [0, .3, -.33], dk); box(2.1, .03, .3, mDesk, [0, 1.0, -.2], dk);
  [-1, 0, 1].forEach(x => box(.04, .23, .26, mBlack, [x, .87, -.2], dk));
  box(.5, .34, .62, mBlack, [.68, .2, -.02], dk); [0, 1, 2].forEach(i => { box(.46, .085, .01, mAlu, [.68, .09 + i * .1, .295], dk); box(.012, .012, .006, mMeter, [.5, .1 + i * .1, .302], dk); });
  box(.44, .022, .14, mPlastic, [-.05, .783, .16], dk); rbox(.065, .03, .11, .012, mPlastic, [.3, .786, .17], dk);
  const ifc = grp([-.55, .772, .12], .18, dk); box(.27, .055, .16, mAlu, [0, .028, 0], ifc); cyl(.032, .032, .02, mBlack, [.06, .064, .01], ifc); [-.09, -.06, -.03].forEach(x => cyl(.009, .009, .012, mBlack, [x, .062, .04], ifc)); box(.08, .012, .03, mMeter, [-.06, .058, -.03], ifc);
  const phones = (g, p, r) => { const h = grp(p, 0, g); if (r) h.rotation.set(...r); [-1, 1].forEach(s => { cyl(.048, .048, .04, mRubber, [s * .088, 0, 0], h, [0, 0, Math.PI / 2], 18); cyl(.05, .05, .012, mBlack, [s * .11, 0, 0], h, [0, 0, Math.PI / 2], 18); }); tor(.1, .011, mBlack, [0, .0, 0], h, [0, 0, 0], Math.PI); return h; };
  phones(dk, [.62, .8, .14], [-Math.PI / 2, 0, .3]);
  const bend = (w, h, R) => { const g = new THREE.PlaneGeometry(w, h, 24, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getX(i) ** 2 / (2 * R)); g.computeVertexNormals(); return g; };
  add(new THREE.Mesh(bend(.84, .36, 1.4), mScreenDaw), [0, 1.08, .02], dk); add(new THREE.Mesh(bend(.87, .385, 1.4), mBlack), [0, 1.08, .012], dk);
  box(.06, .2, .04, mBlack, [0, .85, -.03], dk); box(.26, .012, .16, mBlack, [0, .778, -.02], dk);
  [-1, 1].forEach(s => { const m = grp([s * .74, 1.23, -.2], -s * .28, dk); plane(.54, .31, mWallp, [0, 0, .016], m); box(.56, .33, .025, mBlack, [0, 0, 0], m); box(.05, .1, .05, mBlack, [0, -.19, -.02], m); });
  const focal = (p, ry) => {
    const g = grp(p, ry);
    box(.34, .03, .34, mBlack, [0, .015, 0], g); box(.07, 1.0, .07, mBlack, [0, .53, 0], g); box(.27, .02, .3, mBlack, [0, 1.04, 0], g);
    const c = grp([0, 1.3, 0], 0, g); rbox(.26, .5, .32, .02, mSpk, [0, 0, 0], c);
    [.13, -.13].forEach(y => { cyl(.078, .078, .008, mRing, [0, y, .162], c, [Math.PI / 2, 0, 0], 28); cyl(.068, .058, .012, mCone, [0, y, .164], c, [Math.PI / 2, 0, 0], 28); sph(.022, mCone, [0, y, .166], c, 12); });
    cyl(.034, .034, .008, mRing, [0, 0, .162], c, [Math.PI / 2, 0, 0], 24); cyl(.022, .022, .012, mAlu, [0, 0, .164], c, [Math.PI / 2, 0, 0], 20); box(.05, .012, .004, mAlu, [0, -.225, .161], c);
    blob(p[0], p[2], .6, .6); return g;
  };
  focal([-2.02, 0, -6.05], .42); focal([.82, 0, -6.05], -.42);
  const chair = (p, ry) => {
    const g = grp(p, ry);
    for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5; box(.3, .03, .045, mBlack, [Math.cos(a) * .15, .07, Math.sin(a) * .15], g, [0, -a, 0]); sph(.025, mPlastic, [Math.cos(a) * .29, .025, Math.sin(a) * .29], g, 10); }
    cyl(.028, .028, .32, mChrome, [0, .25, 0], g); cyl(.05, .05, .08, mBlack, [0, .1, 0], g);
    rbox(.5, .08, .48, .03, mPlastic, [0, .47, 0], g); rbox(.46, .6, .05, .02, mMatte, [0, .86, -.25], g, [-.12, 0, 0]);
    [-1, 1].forEach(s => { box(.03, .2, .03, mBlack, [s * .27, .6, -.02], g); rbox(.07, .03, .24, .012, mPlastic, [s * .27, .71, -.02], g); });
    blob(p[0], p[2], .8, .8);
  };
  chair([-.6, 0, -5.2], Math.PI);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) box(.56, .56, .05, mFoam, [-1.8 + i * .6, 1.05 + j * .6, -6.575]);
  plane(1.25, 1.25 * lr, mLogo, [-.6, 2.42, -6.56]);
  plane(1.9, 1.48, mHalo, [-.6, 2.42, -6.585]);
  const stand = (p, hh) => { const g = grp(p); for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3; rod([0, .3, 0], [Math.cos(a) * .3, .01, Math.sin(a) * .3], .01, mBlack, g); } rod([0, .28, 0], [0, hh, 0], .011, mBlack, g); return g; };
  phones(stand([1.25, 0, -6.15], 1.55), [0, 1.36, .03], [0, Math.PI / 2, 0]);
  blob(-.6, -6.1, 2.6, 1.2);

  /* ---------- postazione voce (angolo nord-est) ---------- */
  const vg = stand([3.5, 0, -5.4], 1.55); vg.rotation.y = -Math.PI / 4;
  cyl(.028, .028, .15, mMic, [0, 1.66, 0], vg); cyl(.029, .029, .07, mGrille, [0, 1.765, 0], vg); sph(.029, mGrille, [0, 1.8, 0], vg); cyl(.018, .028, .03, mMic, [0, 1.57, 0], vg);
  tor(.056, .004, mBlack, [0, 1.7, 0], vg, [Math.PI / 2, 0, 0]); tor(.056, .004, mBlack, [0, 1.6, 0], vg, [Math.PI / 2, 0, 0]);
  [[.04, .04], [-.04, .04], [.04, -.04], [-.04, -.04]].forEach(([x, z]) => rod([x, 1.6, z], [x, 1.7, z], .003, mBlack, vg));
  tor(.072, .006, mBlack, [0, 1.71, .17], vg); add(new THREE.Mesh(new THREE.CircleGeometry(.072, 24), mPop), [0, 1.71, .17], vg);
  rod([0, 1.5, 0], [0, 1.64, .15], .004, mBlack, vg);
  add(new THREE.Mesh(new THREE.SphereGeometry(.34, 28, 12, Math.PI, Math.PI, .5, 1.8), mShield), [0, 1.66, -.02], vg);
  box(.04, .06, .26, mBlack, [0, 1.48, -.14], vg);
  phones(vg, [.035, 1.2, .02], [0, Math.PI / 2, 0]);
  blob(3.5, -5.4, .8, .8);
  cyl(.2, .2, .03, mBlack, [4.35, .95, -6.2]); rod([4.35, .02, -6.2], [4.35, .94, -6.2], .02, mBlack); cyl(.18, .18, .02, mBlack, [4.35, .01, -6.2]);
  box(.085, .19, .085, mAmber, [4.3, 1.06, -6.2]); cyl(.016, .02, .06, mAmber, [4.3, 1.185, -6.2]); cyl(.019, .019, .03, mBlack, [4.3, 1.225, -6.2]);
  cyl(.035, .03, .08, mGlass, [4.43, 1.005, -6.12]); cyl(.035, .03, .08, mGlass, [4.4, 1.005, -6.3]);
  focal([2.72, 0, -6.12], .25);

  /* ---------- lounge: tappeto, divani, tavolino LED, TV, PlayStation, chitarre ---------- */
  plane(3.5, 2.9, mRug, [2.9, .003, -2.6], S, [-Math.PI / 2, 0, 0]);
  const sc = [4.65, -2.6], sr = 2.3;
  const seg = (a, arm) => { const x = sc[0] - sr * Math.cos(a), z = sc[1] + sr * Math.sin(a), g = grp([x, 0, z], Math.atan2(sc[0] - x, sc[1] - z)); if (arm) rbox(.22, .56, .86, .08, mBoucle, [0, .28, 0], g); else { rbox(.62, .36, .86, .06, mBoucle, [0, .18, 0], g); rbox(.6, .14, .72, .06, mBoucle, [0, .43, .06], g); rbox(.64, .42, .24, .09, mBoucle, [0, .58, -.32], g); } };
  for (let k = 0; k < 5; k++) seg(-.5 + k * .25); seg(-.68, 1); seg(.68, 1);
  blob(2.45, -2.6, 1.5, 3.6);
  const rs = grp([.55, 0, -2.6], Math.PI / 2);
  box(2.2, .06, .8, mBlack, [0, .03, 0], rs); rbox(2.3, .38, .95, .06, mGrey, [0, .25, 0], rs);
  [-.7, 0, .7].forEach(x => { rbox(.68, .16, .74, .06, mGrey, [x, .5, .07], rs); rbox(.7, .56, .26, .09, mGrey, [x, .79, -.33], rs); });
  [-1.05, 1.05].forEach(x => rbox(.22, .64, .97, .08, mGrey, [x, .35, 0], rs));
  blob(.55, -2.6, 1.3, 2.7);
  const tb = grp([3.72, 0, -2.6]);
  box(.5, .02, 1.0, mGlass, [0, .41, 0], tb); box(.46, .2, .94, mTableGlow, [0, .24, 0], tb); box(.5, .06, 1.0, mBlack, [0, .03, 0], tb);
  [[-.23, -.48], [.23, -.48], [-.23, .48], [.23, .48]].forEach(([x, z]) => box(.035, .4, .035, mBlack, [x, .2, z], tb));
  const pad = (p, ry, m) => { const g = grp(p, ry, tb); rbox(.16, .035, .075, .016, m, [0, 0, 0], g); [-1, 1].forEach(s => rbox(.05, .032, .09, .015, m, [s * .065, -.002, .035], g, [0, s * .35, 0])); box(.06, .006, .035, mBlack, [0, .018, -.01], g); [-1, 1].forEach(s => cyl(.009, .009, .012, mBlack, [s * .03, .022, .02], g)); };
  pad([-.05, .435, .18], .3, mWhite); pad([.08, .435, -.12], -.5, mPlastic);
  cyl(.033, .033, .12, mCans[0], [-.12, .48, -.3], tb); cyl(.033, .033, .12, mCans[1], [.12, .48, .32], tb);
  blob(3.72, -2.6, .9, 1.4);
  box(.42, .42, 1.9, mBlack, [4.55, .21, -2.6]); box(.004, .3, 1.8, mPlastic, [4.338, .21, -2.6]);
  box(.045, .97, 1.69, mBlack, [4.72, 1.32, -2.6]); plane(1.64, .92, mTv, [4.694, 1.32, -2.6], S, [0, -Math.PI / 2, 0]);
  const ps = grp([4.52, .42, -3.28], 0);
  rbox(.26, .39, .03, .012, mPS, [0, .2, .052], ps); rbox(.26, .39, .03, .012, mPS, [0, .2, -.052], ps); box(.24, .37, .075, mBlack, [0, .195, 0], ps); box(.004, .3, .004, mPSBlue, [-.13, .2, .039], ps);
  blob(4.55, -2.6, .7, 2.1);
  const guitar = (p, ry, ac) => {
    const g = grp(p, ry), t = grp([0, 0, 0], 0, g); t.rotation.x = -.2;
    const L = ac ? .25 : .21, wl = ac ? .2 : .17, wu = ac ? .15 : .14, ww = ac ? .12 : .1, dp = ac ? .09 : .04, by = .4, s = new THREE.Shape();
    s.moveTo(0, -L); s.bezierCurveTo(wl * 1.1, -L, wl * 1.1, -.02, ww, .02); s.bezierCurveTo(wu * 1.15, .06, wu * 1.1, L, 0, L); s.bezierCurveTo(-wu * 1.1, L, -wu * 1.15, .06, -ww, .02); s.bezierCurveTo(-wl * 1.1, -.02, -wl * 1.1, -L, 0, -L);
    const geo = new THREE.ExtrudeGeometry(s, { depth: dp, bevelEnabled: true, bevelThickness: .008, bevelSize: .008, bevelSegments: 2, curveSegments: 16 }); geo.translate(0, 0, -dp / 2);
    add(new THREE.Mesh(geo, ac ? mWoodG : mBlackG), [0, by, 0], t);
    const f = dp / 2 + .009, top = by + L + .46;
    box(.048, .46, .022, mNeck, [0, by + L + .2, f - .006], t); box(.075, .17, .02, ac ? mNeck : mBlackG, [0, top + .06, f - .01], t);
    for (let k = 0; k < 6; k++) { cyl(.006, .006, .03, mChrome, [(k < 3 ? -1 : 1) * .05, top + .02 + (k % 3) * .045, f - .01], t, [0, 0, Math.PI / 2], 8); box(.0013, top - by + .12, .0013, mString, [(k - 2.5) * .007, (top + by - .12) / 2, f + .006], t); }
    if (ac) { add(new THREE.Mesh(new THREE.CircleGeometry(.046, 24), mHole), [0, by + .07, f + .001], t); box(.12, .018, .01, mNeck, [0, by - .12, f + .004], t); }
    else { box(.075, .026, .01, mBlack, [0, by + .07, f + .003], t); box(.075, .026, .01, mBlack, [0, by - .02, f + .003], t); box(.08, .02, .012, mChrome, [0, by - .12, f + .004], t); [0, 1].forEach(k => cyl(.012, .012, .014, mChrome, [.09, by - .1 - k * .05, f + .004], t, [Math.PI / 2, 0, 0], 12)); }
    [[-.16, .1], [.16, .1], [0, -.2]].forEach(([x, z]) => rod([0, .26, -.02], [x, .005, z], .007, mBlack, g)); box(.26, .03, .06, mRubber, [0, .14, .04], g); rod([0, .26, -.02], [0, .78, -.17], .008, mBlack, g);
    blob(p[0], p[2], .6, .6);
  };
  guitar([4.28, 0, -4.48], -Math.PI / 2 + .25, true); guitar([4.02, 0, -4.95], -Math.PI / 2 + .5, false);
  const curtain = new THREE.PlaneGeometry(6.4, 2.86, 180, 1), cp = curtain.attributes.position;
  for (let i = 0; i < cp.count; i++) { const u = cp.getX(i); cp.setZ(i, Math.sin(u * 27) * .03 + Math.sin(u * 9.3) * .012); }
  curtain.computeVertexNormals(); add(new THREE.Mesh(curtain, mCurtain), [4.76, 1.46, -3.3], S, [0, -Math.PI / 2, 0]);
  const stars = (n, sd) => { seed = sd; const pos = []; for (let i = 0; i < n; i++) { const z = -6.45 + rnd() * 6.3, y = .15 + rnd() * 2.75; if (z > -3.55 && z < -1.65 && y > .78 && y < 1.86) continue; pos.push(4.71, y, z); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ size: .028, map: tx(dotC), color: new THREE.Color(0xdfe8ff).multiplyScalar(2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); S.add(p); return p; };
  const starsA = stars(260, 11), starsB = stars(260, 23);
  // telecamera 4K della diretta
  const lc = grp([3.85, 0, -.55], Math.atan2(-4.45, -5.45));
  [0, 1, 2].forEach(k => { const a = k * Math.PI * 2 / 3; rod([0, 1.35, 0], [Math.cos(a) * .35, .01, Math.sin(a) * .35], .01, mBlack, lc); });
  rbox(.1, .09, .16, .01, mBlack, [0, 1.42, 0], lc); cyl(.035, .04, .1, mBlack, [0, 1.42, .12], lc, [Math.PI / 2, 0, 0], 18); sph(.009, mTally, [.035, 1.475, .06], lc, 8); plane(.07, .05, mScreenBlue, [-.051, 1.43, -.02], lc, [0, -Math.PI / 2, 0]);

  /* ---------- strumenti (parete ovest e angolo nord-ovest) ---------- */
  const kb = grp([-4.15, 0, -1.6], Math.PI / 2);
  [-.32, .32].forEach(x => { box(.035, .95, .035, mBlack, [x, .44, 0], kb, [.62, 0, 0]); box(.035, .95, .035, mBlack, [x, .44, 0], kb, [-.62, 0, 0]); box(.035, .035, .42, mBlack, [x, .84, 0], kb); });
  box(1.0, .085, .3, mPlastic, [0, .9, 0], kb); plane(.83, .14, mKeys, [.06, .9435, .07], kb, [-Math.PI / 2, 0, 0]);
  const kw = .83 / 36; for (let o = 0; o < 6; o++) for (const j of [0, 1, 3, 4, 5]) { const i = o * 7 + j; if (i < 35) box(kw * .56, .014, .085, mBlackKey, [.06 - .415 + (i + 1) * kw, .95, .043], kb); }
  for (let i = 0; i < 4; i++) cyl(.011, .011, .014, mBlack, [-.47 + (i % 2) * .04, .95, -.06 + (i >> 1) * .05], kb, null, 12);
  box(.07, .004, .035, mScreenBlue, [-.44, .945, .05], kb); [0, 1].forEach(k => box(.014, .03, .05, mBlack, [-.48 + k * .03, .955, .1], kb));
  blob(-4.15, -1.6, .7, 1.2);
  [[-4.79, 1.6, -.55], [-4.79, 1.6, -1.75], [-4.79, 1.55, 2.6], [-4.79, 1.65, -3.95], [-4.79, 1.25, -2.85]].forEach(p => box(.04, .6, .6, mDiff, p, S, [Math.PI / 4, 0, 0]));
  rbox(.22, .3, .95, .04, mWhite, [-4.68, 2.52, -3.35]); box(.02, .03, .85, mBlack, [-4.565, 2.42, -3.35]); box(.01, .015, .03, mMeter, [-4.565, 2.6, -3.0]);
  cyl(.085, .085, H, mSteel, [-4.5, H / 2, -6.05], S, null, 24); [.9, 1.95].forEach(y => cyl(.092, .092, .04, mSteel, [-4.5, y, -6.05], S, null, 24));
  const dg = grp([-3.6, 0, -5.15], .76);
  [-.55, .55].forEach(x => { cyl(.022, .022, 1.05, mChrome, [x, .52, .25], dg); box(.12, .02, .12, mBlack, [x, .01, .25], dg); rod([x, .7, .25], [x, .7, -.08], .018, mChrome, dg); });
  rod([-.55, .95, .25], [.55, .95, .25], .02, mChrome, dg);
  const dpad = (r, p, tl) => { const g = grp(p, 0, dg); g.rotation.x = tl; cyl(r, r, .045, mPad, [0, 0, 0], g, null, 28); cyl(r * .9, r * .9, .047, mMesh, [0, .001, 0], g, null, 28); };
  dpad(.15, [-.12, .62, .04], -.15); dpad(.12, [-.22, .88, .28], -.4); dpad(.12, [.16, .88, .3], -.4); dpad(.14, [.48, .6, .08], -.12);
  box(.18, .42, .16, mPad, [0, .21, .3], dg); cyl(.08, .08, .02, mMesh, [0, .24, .21], dg, [Math.PI / 2, 0, 0], 24); box(.08, .03, .25, mChrome, [0, .03, .05], dg);
  const cym = (r, base, top, tl) => { rod(base, top, .01, mChrome, dg); const g = grp(top, 0, dg); g.rotation.x = tl; cyl(r, r * .97, .008, mCymbal, [0, .01, 0], g, null, 32); sph(.025, mCymbal, [0, .015, 0], g, 10); };
  cym(.17, [-.45, 0, 0], [-.45, .95, 0], 0); cyl(.17, .17, .008, mCymbal, [-.45, .93, 0], dg, null, 32); cym(.2, [-.62, 0, .45], [-.48, 1.3, .38], -.3); cym(.22, [.65, 0, .42], [.58, 1.15, .36], -.25);
  [0, 1, 2].forEach(k => { const a = k * Math.PI * 2 / 3; rod([0, .3, -.42], [Math.cos(a) * .22, .01, -.42 + Math.sin(a) * .22], .01, mBlack, dg); });
  rod([0, .3, -.42], [0, .5, -.42], .015, mChrome, dg); cyl(.17, .17, .08, mRubber, [0, .54, -.42], dg, null, 24);
  box(.2, .12, .06, mBlack, [-.55, 1.0, .29], dg); box(.1, .04, .004, mScreenBlue, [-.55, 1.01, .261], dg);
  blob(-3.6, -5.15, 1.7, 1.7);

  /* ---------- corridoio: porta, appendiabiti, bagno, bancone bar con frigo e croce luminosa ---------- */
  const door = grp([-3.8, 0, 4.2]);
  box(.94, 2.12, .05, mDoor, [0, 1.06, -.03], door); [-1, 1].forEach(s => box(.06, 2.18, .09, mBlack, [s * .5, 1.09, -.03], door)); box(1.06, .06, .09, mBlack, [0, 2.18, -.03], door);
  box(.13, .018, .02, mChrome, [.3, 1.03, -.075], door); cyl(.026, .026, .012, mChrome, [.37, 1.03, -.062], door, [Math.PI / 2, 0, 0]); cyl(.014, .014, .012, mChrome, [.37, .92, -.062], door, [Math.PI / 2, 0, 0]);
  box(.06, .09, .012, mWhite, [.75, 1.1, -.005], door);
  const cr = [-4.42, 3.78]; rod([cr[0], .02, cr[1]], [cr[0], 1.8, cr[1]], .016, mBlack); [0, 1, 2].forEach(k => { const a = k * 2.1; rod([cr[0], .25, cr[1]], [cr[0] + Math.cos(a) * .25, .01, cr[1] + Math.sin(a) * .25], .01, mBlack); });
  [0, 1, 2, 3].forEach(k => { const a = k * Math.PI / 2 + .4; rod([cr[0], 1.7, cr[1]], [cr[0] + Math.cos(a) * .12, 1.78, cr[1] + Math.sin(a) * .12], .008, mBlack); });
  add(new THREE.Mesh(new THREE.CapsuleGeometry(.17, .5, 6, 12), mJacket1), [cr[0] + .1, 1.25, cr[1] - .04], S, [0, .3, .08]).scale.set(1, 1, .6);
  add(new THREE.Mesh(new THREE.CapsuleGeometry(.15, .45, 6, 12), mJacket2), [cr[0] - .06, 1.3, cr[1] + .1], S, [0, -.4, -.06]).scale.set(1, 1, .55);
  box(.04, .42, .3, mWhite, [-4.78, 1.75, 3.0]);
  box(.05, 2.1, .86, mBlack, [-4.775, 1.05, 1.3]); box(.02, .02, .12, mChrome, [-4.74, 1.02, 1.62]); [-1, 1].forEach(s => box(.07, 2.16, .05, mBlack, [-4.77, 1.08, 1.3 + s * .455]));
  const cb = grp([-3.0, 0, 2.25], -Math.PI / 2);
  box(1.4, .84, .42, mMatte, [0, .42, 0], cb); box(1.44, .035, .45, mDesk, [0, .857, 0], cb);
  [-.52, -.18].forEach(x => { box(.32, .76, .006, mBlack, [x, .42, .213], cb); box(.01, .12, .012, mChrome, [x + .13, .5, .222], cb); });
  box(.5, .76, .006, mGlass, [.38, .42, .214], cb); plane(.46, .7, mFridge, [.38, .42, -.19], cb);
  [.3, .55].forEach(y => box(.46, .008, .36, mGlass, [.38, y, 0], cb));
  [.06, .31, .56].forEach((y, r) => { for (let j = 0; j < 4; j++) cyl(.032, .032, .115, mCans[(j + r) % 4], [.2 + j * .12, y + .065, .06], cb, null, 16); });
  [[-1, 0], [1, 0]].forEach(([s]) => box(.012, .76, .012, mBlack, [.38 + s * .25, .42, .216], cb));
  const cs = new THREE.Shape(), cw = .03, cf = .055, ch = .42, ca = .27, cy = .29;
  [[-cf, 0], [cf, 0], [cw, .05], [cw, cy - cw], [ca / 2 - .05, cy - cw], [ca / 2, cy - cf], [ca / 2, cy + cf], [ca / 2 - .05, cy + cw], [cw, cy + cw], [cw, ch - .05], [cf, ch], [-cf, ch], [-cw, ch - .05], [-cw, cy + cw], [-ca / 2 + .05, cy + cw], [-ca / 2, cy + cf], [-ca / 2, cy - cf], [-ca / 2 + .05, cy - cw], [-cw, cy - cw], [-cw, .05]]
    .forEach(([x, y], i) => (i ? cs.lineTo(x, y) : cs.moveTo(x, y)));
  const crossG = new THREE.ExtrudeGeometry(cs, { depth: .04, bevelEnabled: true, bevelThickness: .006, bevelSize: .006, bevelSegments: 1 }); crossG.translate(0, 0, -.02);
  box(.12, .05, .1, mBlack, [-.42, .9, -.06], cb); add(new THREE.Mesh(crossG, mCross), [-.42, .925, -.06], cb);
  box(.42, .012, .24, mBlack, [.25, .88, -.02], cb);
  [[.12, mAmber], [.22, mGreenG], [.32, mGlass]].forEach(([x, m]) => { cyl(.033, .033, .2, m, [x, .986, -.06], cb, null, 16); cyl(.012, .016, .07, m, [x, 1.12, -.06], cb, null, 12); cyl(.014, .014, .02, mBlack, [x, 1.16, -.06], cb, null, 12); });
  [.16, .26, .36].forEach(x => cyl(.032, .028, .085, mGlass, [x, .93, .06], cb, null, 16));
  add(new THREE.Mesh(new THREE.SphereGeometry(.075, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mWhite), [.56, .955, .02], cb);
  blob(-3.05, 2.25, .7, 1.7);

  /* ---------- unisco le geometrie per materiale: poche chiamate di disegno, fluido anche su telefono ---------- */
  S.updateMatrixWorld(true);
  const byMat = new Map();
  S.traverse(o => { if (o.isMesh) { const k = o.material; if (!byMat.has(k)) byMat.set(k, []); byMat.get(k).push(o); } });
  for (const [mat, list] of byMat) {
    if (list.length < 2) continue;
    const geos = list.map(m => {
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal' && a !== 'uv') g.deleteAttribute(a);
      g.morphAttributes = {}; g.applyMatrix4(m.matrixWorld); return g;
    });
    const merged = mergeGeometries(geos, false);
    if (!merged) continue;
    S.add(new THREE.Mesh(merged, mat));
    list.forEach(m => m.removeFromParent()); geos.forEach(g => g.dispose());
  }

  /* ---------- riflessi: ambiente con i LED del colore attuale ---------- */
  const pmrem = new THREE.PMREMGenerator(R);
  let envRT = null;
  const buildEnv = () => {
    const es = new THREE.Scene(), o = new THREE.Group(); o.position.set(0, -1.4, 3.3); es.add(o);
    const room = new THREE.Mesh(new THREE.BoxGeometry(9.6, 3, 6.6), new THREE.MeshBasicMaterial({ color: 0x0b0b0e, side: THREE.BackSide })); room.position.set(0, 1.5, -3.3); o.add(room);
    const lm = new THREE.MeshBasicMaterial({ color: led.clone().multiplyScalar(6) });
    [[9.6, .06, .06, 0, 2.95, -6.55], [9.6, .06, .06, 0, 2.95, -.05], [.06, .06, 6.6, 4.75, 2.95, -3.3], [.06, .06, 6.6, -4.75, 2.95, -3.3], [9.6, .04, .04, 0, .04, -6.55], [.04, .04, 6.6, -4.75, .04, -3.3]]
      .forEach(b => { const m = new THREE.Mesh(new THREE.BoxGeometry(b[0], b[1], b[2]), lm); m.position.set(b[3], b[4], b[5]); o.add(m); });
    [[1.6, .02, 1.6, 1.55, 2.97, -2.6, 0xdde6ff, 2.5], [1.6, .4, .02, -.6, 1.25, -6.4, 0x8a6cff, 1.2], [.02, .9, 1.6, 4.7, 1.3, -2.6, 0x2e7a3a, 1]]
      .forEach(b => { const m = new THREE.Mesh(new THREE.BoxGeometry(b[0], b[1], b[2]), new THREE.MeshBasicMaterial({ color: new THREE.Color(b[6]).multiplyScalar(b[7]) })); m.position.set(b[3], b[4], b[5]); o.add(m); });
    const rt = pmrem.fromScene(es, .03);
    if (envRT) envRT.dispose(); envRT = rt; S.environment = rt.texture;
    es.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) x.material.dispose(); });
  };
  S.environmentIntensity = .35;
  const applyLed = () => { mLed.color.copy(led).multiplyScalar(5); mBar.color.copy(led).multiplyScalar(3.2); glowMats.forEach(m => m.emissive.copy(led)); mCross.emissive.copy(led); ledLights.forEach(l => l.color.copy(led)); };
  applyLed(); buildEnv();

  /* ---------- post: bloom per i LED, MSAA ---------- */
  const rtgt = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: coarse ? 2 : 4 });
  const comp = new EffectComposer(R, rtgt);
  comp.addPass(new RenderPass(S, cam));
  const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), .6, .32, .9);
  comp.addPass(bloom); comp.addPass(new OutputPass());
  let W = 1, Hh = 1, baseFov = 52, maxDpr = Math.min(devicePixelRatio || 1, coarse ? 1.6 : 2);
  const size = () => {
    const r = canvas.getBoundingClientRect(); W = Math.max(1, Math.round(r.width)); Hh = Math.max(1, Math.round(r.height));
    const dpr = Math.min(maxDpr, Math.sqrt(2.4e6 / (W * Hh)));
    R.setPixelRatio(dpr); R.setSize(W, Hh, false); comp.setPixelRatio(dpr); comp.setSize(W, Hh);
    cam.aspect = W / Hh; baseFov = cam.aspect < .8 ? 70 : cam.aspect < 1.25 ? 60 : 52; cam.fov = baseFov / zoom; cam.updateProjectionMatrix();
  };
  new ResizeObserver(size).observe(canvas); size();

  /* ---------- comandi: trascina per guardarti intorno, pizzica o rotella per lo zoom ---------- */
  const ptr = new Map(); let pinch0 = 0, zoom0 = 1;
  const pd = () => { const [a, b] = [...ptr.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
  canvas.addEventListener('pointerdown', e => { if (!touring) return; canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (ptr.size === 2) { pinch0 = pd(); zoom0 = zoomT; } hint.style.opacity = 0; });
  canvas.addEventListener('pointermove', e => {
    const p = ptr.get(e.pointerId); if (!p) return;
    if (e.pointerType === 'mouse' && !(e.buttons & 1)) { ptr.delete(e.pointerId); return; }
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (ptr.size === 1) { const k = e.pointerType === 'touch' ? .006 : .0045; yawT = clamp(yawT + dx * k, -1.5, 1.5); pitchT = clamp(pitchT + dy * k, -.65, .65); }
    else if (ptr.size === 2) zoomT = clamp(zoom0 * pd() / pinch0, 1, 2.8);
  });
  const up = e => { ptr.delete(e.pointerId); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => { if (!touring) return; e.preventDefault(); zoomT = clamp(zoomT * Math.exp(-e.deltaY * .0012), 1, 2.8); }, { passive: false });
  let mx = 0, my = 0, mxT = 0, myT = 0;
  if (!coarse) addEventListener('pointermove', e => { mxT = e.clientX / innerWidth - .5; myT = e.clientY / innerHeight - .5; }, { passive: true });

  /* ---------- camera ---------- */
  const pC = new THREE.CatmullRomCurve3(STOPS.map(s => new THREE.Vector3(...s.c)), false, 'centripetal');
  const lC = new THREE.CatmullRomCurve3(STOPS.map(s => new THREE.Vector3(...s.l)), false, 'centripetal');
  const P = new THREE.Vector3(), L = new THREE.Vector3(), cpos = new THREE.Vector3(-3.45, 1.78, -.25), clook = new THREE.Vector3(1, 1, -4.1), dv = new THREE.Vector3(), rv = new THREE.Vector3();
  let T = 0;
  const pose = dt => {
    if (touring) {
      if (tw) { tw.t += dt / tw.d; const e = ease(Math.min(1, tw.t)); prog = tw.a + (tw.b - tw.a) * e; if (tw.t >= 1) { prog = tw.b; tw = null; arrived = true; } }
      const u = prog / (N - 1); pC.getPoint(u, P); lC.getPoint(u, L);
      detE += (detT - detE) * (1 - Math.exp(-dt * 4.5));
      if (detE > .001) { const e = ease(clamp(detE, 0, 1)); P.lerp(detPos, e); L.lerp(detLook, e); }
    } else {
      mx += (mxT - mx) * .05; my += (myT - my) * .05; const s = reduce ? 0 : 1;
      P.set(-3.4 + Math.sin(T * .13) * .2 * s, 1.78 + Math.sin(T * .21) * .03 * s, -.25 + Math.sin(T * .09) * .1 * s);
      L.set((cam.aspect < .8 ? .2 : 1.0) + Math.sin(T * .1) * .9 * s - mx * 1.2, 1.0 - my * .6, -4.1);
    }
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
    const show = touring && arrived && detE < .05;
    for (const o of hots) {
      if (!show) { o.b.style.opacity = 0; o.b.style.pointerEvents = 'none'; continue; }
      pv.copy(o.v).applyMatrix4(cam.matrixWorldInverse); const behind = pv.z > -.05;
      pv.copy(o.v).project(cam); let px = pv.x, py = pv.y; if (behind) { px = -px; py = -py; }
      let x = (px + 1) / 2 * W, y = (1 - py) / 2 * Hh;
      const top = W < 700 ? 150 : 80, bot = W < 700 ? 190 : 110;
      if (behind || x < 30 || x > W - 30 || y < top || y > Hh - bot) { const cx = W / 2, cy = (top + Hh - bot) / 2, ang = Math.atan2(y - cy, x - cx); x = clamp(cx + Math.cos(ang) * W, 30, W - 30); y = clamp(cy + Math.sin(ang) * Hh, top, Hh - bot); }
      if (x < card.offsetLeft + card.offsetWidth + 10 && y < card.offsetTop + card.offsetHeight + 10) y = card.offsetTop + card.offsetHeight + 34; // non sotto la scheda
      o.b.classList.toggle('flip', x > W * .62);
      o.b.style.left = x + 'px'; o.b.style.top = y + 'px'; o.b.style.opacity = 1; o.b.style.pointerEvents = 'auto';
    }
  };

  /* ---------- ciclo: disegna solo quando il tour è visibile, abbassa la qualità se il telefono fatica ---------- */
  let visible = true, last = performance.now(), first = true, tvAcc = 0, dawAcc = 0, acc = 0, cnt = 0, warm = 0, lvl = 0;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; if (touring && e[0].intersectionRatio < .3 && performance.now() - enteredAt > 1500) exitTour(); }, { threshold: [0, .3] }).observe($('#tour'));
  const govern = dt => {
    warm += dt; if (warm < 2.5 || lvl >= 4) return; acc += dt; cnt++;
    if (cnt < 90) return; const avg = acc / cnt; acc = cnt = 0; if (avg < .021) return;
    lvl++;
    if (lvl === 1 || lvl === 3) { maxDpr = Math.max(1, maxDpr - .35); size(); }
    else if (lvl === 2) ledLights.forEach(l => { if (l.userData.lq) l.visible = false; });
    else bloom.enabled = false;
  };
  const frame = now => {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!visible || document.hidden) return;
    T += dt;
    if (ledT < 1) { ledT = Math.min(1, ledT + dt / .6); led.lerpColors(ledFrom, ledTo, ease(ledT)); applyLed(); if (ledT === 1) buildEnv(); }
    pose(dt); placeHots();
    if (!reduce) { const s = Math.sin(T * 1.7); starsA.material.opacity = .55 + .45 * s; starsB.material.opacity = .55 - .45 * s; }
    mTally.emissiveIntensity = T % 1.2 < .6 ? 4 : .3;
    tvAcc += dt; if (tvAcc > .1) { tvAcc = 0; drawTv(T); }
    dawAcc += dt; if (dawAcc > .12 && ((touring && Math.abs(prog - 3) < 1.2) || !touring)) { dawAcc = 0; drawDaw((T * .03) % 1); }
    comp.render(dt);
    if (first) { first = false; loader.classList.add('off'); }
    govern(dt);
  };
  R.compile(S, cam);
  requestAnimationFrame(frame);
}
