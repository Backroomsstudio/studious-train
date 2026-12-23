/* Listino e conti del pacchetto su misura: li usano il sito (prenotazione da link) e la pagina /pacchetto/. build.mjs lo mette davanti agli altri script. */
const euro = v => '€' + v.toLocaleString('it-IT');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const Q = [
  { k: 'sess', n: 'Sessioni di registrazione', s: '€50 a sessione · con l’engineer', p: 50, v: 2, one: 'sessione', many: 'sessioni' },
  { k: 'beat', n: 'Beat su misura', s: '€60 a beat · in esclusiva', p: 60, v: 1, one: 'beat su misura', many: 'beat su misura' },
  { k: 'mm', n: 'Mix & Master', s: '€70 a brano · pronto per Spotify', p: 70, v: 1, one: 'mix & master', many: 'mix & master' },
  { k: 'ore', n: 'Ore di corso', s: "produzione o mix & master · da €25 l'ora", p: 25, v: 0, one: 'ora di corso', many: 'ore di corso' },
  { k: 'sala', n: 'Sala senza fonico', s: "€35 l'ora · fuori sconto", p: 35, v: 0, one: 'ora di sala', many: 'ore di sala' },
];
const sconto = n => (n >= 10 ? .3 : n >= 5 ? .2 : n >= 3 ? .1 : 0);
const euroOra = h => (h >= 20 ? 16 : h >= 10 ? 18 : h >= 5 ? 22 : 25);
function prezzoCalc(v) {
  const n = v.sess + v.beat + v.mm, d = sconto(n);
  let tot = 0, full = 0;
  Q.forEach(q => { const pieno = v[q.k] * q.p; tot += q.k === 'ore' ? v.ore * euroOra(v.ore) : q.k === 'sala' ? pieno : Math.round(pieno * (1 - d)); full += pieno; });
  return { n, d, tot, full };
}
// controllo dei conti sul listino: 5 sessioni = €200, 10 = €350, 2+1+1 = €207, 20 ore + 2 di sala = €390
console.assert(prezzoCalc({ sess: 5, beat: 0, mm: 0, ore: 0, sala: 0 }).tot === 200 && prezzoCalc({ sess: 10, beat: 0, mm: 0, ore: 0, sala: 0 }).tot === 350 && prezzoCalc({ sess: 2, beat: 1, mm: 1, ore: 0, sala: 0 }).tot === 207 && prezzoCalc({ sess: 0, beat: 0, mm: 0, ore: 20, sala: 2 }).tot === 390, 'calcolatore: conti sbagliati');

// quantità lette da un link (?sess=2&beat=1…): numeri interi da 0 a 99, il resto vale 0
const valoriDa = u => Object.fromEntries(Q.map(q => [q.k, clamp(parseInt(u.get(q.k), 10) || 0, 0, 99)]));
const qsDa = v => Q.filter(q => v[q.k]).map(q => q.k + '=' + v[q.k]).join('&');
function calcola(v) {
  const r = prezzoCalc(v), parti = Q.filter(q => v[q.k]).map(q => `${v[q.k]} ${v[q.k] === 1 ? q.one : q.many}`);
  return Object.assign(r, { parti, pkg: parti.length ? { n: 'Pacchetto su misura', s: parti.join(', '), p: r.tot, was: r.full > r.tot ? r.full : 0 } : null });
}
