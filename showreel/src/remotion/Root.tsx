import { Composition } from 'remotion';
import { Showreel } from './Showreel';

export const FPS = 30;
export const DURATA_16X9 = 90;

export const RemotionRoot = () => (
  <Composition
    id="Showreel16x9"
    component={Showreel}
    durationInFrames={DURATA_16X9 * FPS}
    fps={FPS}
    width={1920}
    height={1080}
    defaultProps={{ settore: 'misto', bozza: false, sottotitoli: true }}
  />
);
