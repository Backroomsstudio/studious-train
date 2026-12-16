/**
 * Controllo prima del render: cosa manca (bloccanti) e cosa è da confermare (ipotesi).
 * Uso: npm run check            → elenca
 *      npm run check -- --strict → esce con errore se manca qualcosa (usato da `npm run render`)
 */
import { existsSync, readFileSync } from 'node:fs';
import { config } from '../src/data/presentationConfig';
import { storyboard16x9, storyboard9x16 } from '../src/data/storyboard';
import { readiness } from '../src/core/readiness';

const strict = process.argv.includes('--strict');
const out = (s = '') => process.stdout.write(`${s}\n`);

const { bloccanti, ipotesi } = readiness(config, [...storyboard16x9, ...storyboard9x16]);

out('Controllo dello showreel');
out('');
out(bloccanti.length ? `Da completare (${bloccanti.length}):` : 'Da completare: niente.');
for (const b of bloccanti) out(`  ✗ ${b.descrizione}  ·  usato in ${b.dove.length} testi`);
out('');
out(ipotesi.length ? `Da confermare (${ipotesi.length}), in presentationConfig.ts → ipotesi:` : 'Da confermare: niente.');
for (const i of ipotesi) out(`  ? ${i.descrizione}`);

const fileRecensioni = new URL('../../sito-online/data/recensioni.json', import.meta.url);
if (existsSync(fileRecensioni)) {
  const dati = JSON.parse(readFileSync(fileRecensioni, 'utf8')) as { aggiornato: string; recensioni: unknown[] };
  const numero = dati.recensioni.length;
  if (numero !== config.studio.recensioni.numero) {
    out('');
    out(
      `  ! Le recensioni Google sono ${numero} (aggiornate il ${dati.aggiornato}): ` +
        `aggiorna studio.recensioni.numero (oggi ${config.studio.recensioni.numero}).`,
    );
  }
}

// Risorse che non stanno in git: senza, il video funziona lo stesso ma manca qualcosa.
const pubblico = (f: string) => existsSync(new URL(`../public/${f}`, import.meta.url));
const storieMancanti = config.media.storie.filter((st) => !pubblico(st.file)).map((st) => st.id);
const avvisi = [
  ...(config.media.voce.file === null ? ['Voce non ancora inserita (media.voce.file): il video ha solo musica e sottotitoli.'] : []),
  ...(config.media.voce.file !== null && !pubblico(config.media.voce.file) ? [`Voce indicata ma assente: ${config.media.voce.file} (npm run assets).`] : []),
  ...(storieMancanti.length ? [`Storie non convertite: ${storieMancanti.join(', ')} (metti i video in media/storie e lancia npm run assets).`] : []),
];
if (avvisi.length) {
  out('');
  for (const a of avvisi) out(`  · ${a}`);
}

if (strict && bloccanti.length) {
  out('');
  out('Render finale bloccato: completa i campi sopra. Per una bozza usa `npm run render:draft`.');
  process.exit(1);
}
