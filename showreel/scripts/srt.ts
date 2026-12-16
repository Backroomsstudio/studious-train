/** Scrive i sottotitoli SRT del video 16:9 in out/showreel-16x9.srt, dallo stesso storyboard del video. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { config, fill } from '../src/data/presentationConfig';
import { storyboard16x9 } from '../src/data/storyboard';
import { cuesFor, toSrt } from '../src/core/subtitles';
import { buildTimeline } from '../src/core/timeline';

const out = new URL('../out/', import.meta.url);
mkdirSync(out, { recursive: true });
const cues = cuesFor(buildTimeline(storyboard16x9), (s) => fill(s, config));
const file = new URL('showreel-16x9.srt', out);
writeFileSync(file, toSrt(cues), 'utf8');
process.stdout.write(`Sottotitoli: ${cues.length} righe → ${file.pathname}\n`);
