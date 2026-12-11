// Recensioni Google: funzioni pure (niente file system), usate da scripts/recensioni.mjs,
// da netlify/functions/recensioni.mts e dai test.

export const START = "<!-- RECENSIONI:INIZIO · generato da scripts/recensioni.mjs da data/recensioni.json: non modificare a mano -->";
export const END = "<!-- RECENSIONI:FINE -->";

/** Quante recensioni possono sparire da Google in un solo aggiornamento prima di fermarsi. */
export const MAX_REMOVED = 3;

const DAY = 86400000;

/** "2 ore fa", "un giorno fa", "3 settimane fa", "1 mese fa" → data approssimativa (YYYY-MM-DD). */
export function relativeToDate(rel, today) {
  const base = new Date(`${today}T12:00:00Z`).getTime();
  const s = String(rel || "").toLowerCase().trim();
  const m = s.match(/^(un|una|\d+)\s+(minut|or|giorn|settiman|mes|ann)/);
  if (!m) return today;
  const n = m[1] === "un" || m[1] === "una" ? 1 : parseInt(m[1], 10);
  const days = { minut: 0, or: 0, giorn: 1, settiman: 7, mes: 30, ann: 365 }[m[2]];
  return new Date(base - n * days * DAY).toISOString().slice(0, 10);
}

function cleanText(t) {
  // Google Maps aggiunge " …" dopo il testo che finisce con emoji: non fa parte della recensione.
  return String(t || "").replace(/\s+…$/, "").replace(/\r/g, "").trim();
}

function validScraped(list) {
  if (!Array.isArray(list) || list.length === 0) throw new Error("Nessuna recensione letta da Google: non aggiorno nulla.");
  for (const r of list) {
    if (!r || !r.id || !r.n || !(r.s >= 1 && r.s <= 5)) throw new Error(`Recensione letta male: ${JSON.stringify(r).slice(0, 120)}`);
  }
  const ids = new Set(list.map((r) => r.id));
  if (ids.size !== list.length) throw new Error("Recensioni doppie nella lettura: non aggiorno nulla.");
}

/**
 * Unisce l'elenco letto da Google con quello salvato.
 * Nuove → aggiunte con data approssimativa; cambiate (testo o stelle) → aggiornate; sparite da Google → tolte,
 * ma se ne spariscono più di MAX_REMOVED in una volta si ferma (lettura probabilmente incompleta).
 */
export function mergeReviews(stored, scraped, today) {
  validScraped(scraped);
  const old = new Map(stored.recensioni.map((r) => [r.id, r]));
  const seen = new Set(scraped.map((r) => r.id));
  const removed = stored.recensioni.filter((r) => !seen.has(r.id));
  if (removed.length > MAX_REMOVED) {
    throw new Error(
      `Da Google mancano ${removed.length} recensioni che sul sito ci sono: probabilmente la lettura è incompleta. Non aggiorno nulla.`,
    );
  }
  const added = [];
  const updated = [];
  const recensioni = scraped.map((r) => {
    const next = { id: r.id, nome: String(r.n).trim(), stelle: Math.round(r.s), testo: cleanText(r.t) };
    const prev = old.get(r.id);
    if (!prev) {
      added.push(next.nome);
      return { ...next, data: relativeToDate(r.d, today) };
    }
    if (prev.nome !== next.nome || prev.stelle !== next.stelle || prev.testo !== next.testo) updated.push(next.nome);
    return { ...next, data: prev.data };
  });
  const changed = added.length + updated.length + removed.length > 0;
  return {
    data: { ...stored, aggiornato: changed ? today : stored.aggiornato, recensioni },
    added,
    updated,
    removed: removed.map((r) => r.nome),
    changed,
  };
}

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const starsText = (n) => "★".repeat(n) + "☆".repeat(5 - n);
const starsLabel = (n) => `${n} ${n === 1 ? "stella" : "stelle"} su 5`;

function initial(name) {
  const m = String(name).match(/[\p{L}\p{N}]/u);
  return m ? m[0].toUpperCase() : "★";
}

/** Testi lunghi: in pagina si vedono le prime righe, con «Leggi tutta» (così le schede restano basse). */
export function isLong(text) {
  const lines = String(text).split(/\n+/).reduce((a, p) => a + Math.max(1, Math.ceil(p.length / 28)), 0);
  return lines > 6;
}

export function summary(data) {
  const list = data.recensioni;
  const avg = list.length ? list.reduce((a, r) => a + r.stelle, 0) / list.length : 0;
  return { count: list.length, avg: avg.toFixed(1).replace(".", ",") };
}

/** I pezzi della sezione: usati sia per index.html sia da /api/recensioni (aggiornamento senza deploy). */
export function renderParts(data) {
  const { count, avg } = summary(data);
  const withText = data.recensioni.filter((r) => r.testo);
  const starsOnly = data.recensioni.filter((r) => !r.testo);
  // carte e voci nel formato della home minimal (dal 2026-12-11): le carte 3D le anima public/app.js
  const card = (r) =>
    `<figure class="rev${isLong(r.testo) ? " long" : ""}"><span class="st" aria-label="${starsLabel(r.stelle)}">${starsText(r.stelle)}</span>` +
    `<blockquote>${esc(r.testo).replace(/\n+/g, "<br>")}</blockquote>` +
    (isLong(r.testo) ? `<button class="more-t" type="button">Leggi tutta</button>` : "") +
    `<figcaption><i aria-hidden="true">${esc(initial(r.nome))}</i><b>${esc(r.nome)}</b><span>Google</span></figcaption></figure>`;
  const chip = (r) => `<li><span aria-label="${starsLabel(r.stelle)}">${starsText(r.stelle)}</span>${esc(r.nome)}</li>`;
  const all5 = starsOnly.every((r) => r.stelle === 5);
  return {
    aggiornato: data.aggiornato,
    count,
    avg,
    label: `${avg} su Google · ${count} recensioni`,
    cards: withText.map(card).join("\n"),
    wallTitle:
      starsOnly.length === 1
        ? `Un'altra valutazione${all5 ? " a 5 stelle" : ""}, senza commento`
        : `Altre ${starsOnly.length} valutazioni${all5 ? " a 5 stelle" : ""}, senza commento`,
    chips: starsOnly.map(chip).join("\n"),
  };
}

export function renderSection(data) {
  const p = renderParts(data);
  return `${START}
<section id="recensioni" class="rule" data-aggiornato="${esc(p.aggiornato)}" data-count="${p.count}">
  <div class="wrap">
    <div class="sh"><div><span class="lab"><i></i>Recensioni Google</span><h2 class="chrome">Parlano gli artisti.</h2></div><div class="score"><b>${p.avg}</b><div><i aria-hidden="true">★★★★★</i><span>${p.count} recensioni</span></div></div></div>
    <div class="revs" id="revs" tabindex="0" aria-label="Recensioni dei clienti">
${p.cards}
    </div>
    <div class="revfoot"><div><a class="link" href="${esc(data.urlGoogle)}" target="_blank" rel="noopener">Leggile su Google ↗</a><a class="link" href="${esc(data.urlScrivi)}" target="_blank" rel="noopener">Lascia una recensione ↗</a></div><div class="revnav"><button type="button" id="rprev" aria-label="Recensioni precedenti">←</button><button type="button" id="rnext" aria-label="Recensioni successive">→</button></div></div>
    <details class="wallbox"${p.chips ? "" : " hidden"}><summary>${p.wallTitle}</summary><ul class="wall" aria-label="Valutazioni senza commento">
${p.chips}
    </ul></details>
  </div>
</section>
${END}`;
}

/** Contatori fuori dalla sezione: «5,0 · 64 recensioni» nella home, «5,0 su Google</b><span>64 recensioni» in /pacchetto/. */
export function applyCounters(html, data) {
  const { count, avg } = summary(data);
  return html
    .replace(/\d,\d · \d+ recensioni/g, `${avg} · ${count} recensioni`)
    .replace(/\d,\d su Google<\/b><span>\d+ recensioni/g, `${avg} su Google</b><span>${count} recensioni`);
}

export function applyToHtml(html, data) {
  const a = html.indexOf(START);
  const b = html.indexOf(END);
  if (a === -1 || b < a) throw new Error("Segnaposto RECENSIONI:INIZIO/FINE non trovati in index.html");
  return applyCounters(html.slice(0, a) + renderSection(data) + html.slice(b + END.length), data);
}

