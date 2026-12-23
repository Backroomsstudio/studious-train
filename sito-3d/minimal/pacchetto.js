/* Pagina «Crea il tuo pacchetto» (/pacchetto/). Il cliente sceglie le quantità e vede lo sconto salire; il link nella barra
   segue le scelte (?sess=2&beat=1…), così lo studio può mandare a un cliente un pacchetto già impostato. Listino e conti: calc.js. */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const u = new URLSearchParams(location.search);
if (Q.some(q => u.has(q.k))) { const v = valoriDa(u); Q.forEach(q => (q.v = v[q.k])); }

$('#qbox').innerHTML = Q.map(q => `<div class="q"><div><b>${esc(q.n)}</b><small>${esc(q.s)}</small></div><div class="step"><button data-q="${q.k}" data-d="-1" aria-label="Meno: ${esc(q.n)}">−</button><output id="q_${q.k}">${q.v}</output><button data-q="${q.k}" data-d="1" aria-label="Più: ${esc(q.n)}">+</button></div></div>`).join('');

function recalc() {
  const v = Object.fromEntries(Q.map(q => [q.k, q.v])), r = calcola(v), qs = qsDa(v);
  Q.forEach(q => ($('#q_' + q.k).textContent = q.v));
  $('#ctot').textContent = euro(r.tot);
  $('#csave').innerHTML = r.full > r.tot ? `<s>${euro(r.full)}</s> <b>Risparmi ${euro(r.full - r.tot)}</b>` : 'Prezzo di listino';
  const pct = $('#cpct'); pct.hidden = !r.d; pct.textContent = '−' + Math.round(r.d * 100) + '%';
  $('#mfill').style.width = Math.min(r.n, 10) * 10 + '%';
  $$('#meter span').forEach(c => c.classList.toggle('on', r.n >= +c.dataset.n));
  let msg = 'Sconto massimo raggiunto: −30% su sessioni, beat e mix.';
  for (const [i, s] of [3, 5, 10].entries()) if (r.n < s) { const k = s - r.n; msg = `Aggiungi ${k} ${k === 1 ? 'servizio' : 'servizi'} e lo sconto sale al −${[10, 20, 30][i]}% su tutti.`; break; }
  if (!r.pkg) msg = 'Scegli i servizi che ti servono: più ne prendi, meno paghi.';
  $('#cmsg').textContent = msg;
  history.replaceState(null, '', qs ? '?' + qs : location.pathname);
  const book = $('#cbook'); book.href = '../?prenota=pacchetto' + (qs ? '&' + qs : ''); book.classList.toggle('off', !r.pkg); book.setAttribute('aria-disabled', !r.pkg);
  const txt = 'Ciao Backrooms Studio! ' + (r.pkg ? `Vorrei questo pacchetto: ${r.parti.join(', ')} (totale ${euro(r.tot)}). ${location.href}` : 'Vorrei informazioni sui vostri servizi.') + ' Quando possiamo fissare?';
  $('#calc_wa').href = 'https://wa.me/393248911607?text=' + encodeURIComponent(txt);
}
$('#qbox').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; const q = Q.find(x => x.k === b.dataset.q); q.v = clamp(q.v + +b.dataset.d, 0, 99); recalc(); });
$('#cbook').addEventListener('click', e => { if ($('#cbook').classList.contains('off')) e.preventDefault(); });
$('#share').addEventListener('click', async () => {
  const b = $('#share'), url = location.href;
  try {
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ title: 'Il tuo pacchetto · Backrooms Studio', url }); return; }
    await navigator.clipboard.writeText(url); b.textContent = 'Link copiato ✓';
  } catch (e) { b.textContent = url; }
  setTimeout(() => (b.textContent = 'Copia il link di questo pacchetto'), 2200);
});
recalc();
// contatore recensioni aggiornato senza deploy, come nella home (/api/recensioni legge i dati da GitHub)
fetch('/api/recensioni').then(r => (r.ok ? r.json() : null)).then(d => {
  if (!d || !(d.count > 0) || !/^\d,\d$/.test(d.avg)) return;
  $('#rating').innerHTML = `<b>${d.avg} su Google</b><span>${Number(d.count)} recensioni di artisti.</span>`;
}).catch(() => {});
