import { Composition } from 'remotion';
import { buildTimeline } from '../core/timeline';
import { storyboard16x9 } from '../data/storyboard';
import { DURATA_REEL } from '../reel/reel';
import { Reel } from './Reel';
import { Showreel } from './Showreel';

export const FPS = 30;
/** La durata viene dallo storyboard (somma delle battute): si ritara lì. */
export const DURATA_16X9 = buildTimeline(storyboard16x9).durata;

export const RemotionRoot = () => (
  <>
  <Composition
    id="Showreel16x9"
    component={Showreel}
    durationInFrames={Math.round(DURATA_16X9 * FPS)}
    fps={FPS}
    width={1920}
    height={1080}
    defaultProps={{ settore: 'misto', bozza: false, sottotitoli: true }}
  />
  <Composition id="Verticale" component={Reel} durationInFrames={DURATA_REEL * FPS} fps={FPS} width={1080} height={1920} />
  </>
);
