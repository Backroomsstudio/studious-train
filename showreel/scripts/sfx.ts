/**
 * Scrive gli effetti sonori del reel in public/assets/sfx/<id>.wav (mono, 48 kHz, 16 bit).
 * Uso: npm run sfx
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { SFX } from '../src/reel/reel';
import { genera, SR, wav } from '../src/sfx/synth';

const cartella = new URL('../public/assets/sfx/', import.meta.url);
mkdirSync(cartella, { recursive: true });
for (const id of SFX) writeFileSync(new URL(`${id}.wav`, cartella), wav([genera(id)], SR));
process.stdout.write(`Effetti sonori: ${SFX.length} file in public/assets/sfx/\n`);
