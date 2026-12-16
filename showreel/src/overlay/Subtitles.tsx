import { useMemo } from 'react';
import { cueAt, cuesFor } from '../core/subtitles';
import type { Timeline } from '../core/types';
import { fill, type PresentationConfig } from '../data/presentationConfig';
import { COLORI } from '../three/theme';

export type SubtitlesProps = { t: number; tl: Timeline; config: PresentationConfig; /** Altezza del quadro in px. */ height: number };

/** Sottotitoli della voce, in basso al centro. */
export const Subtitles = ({ t, tl, config, height }: SubtitlesProps) => {
  const cues = useMemo(() => cuesFor(tl, (s) => fill(s, config)), [tl, config]);
  const cue = cueAt(cues, t);
  if (!cue) return null;
  const px = height / 1080;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 64 * px, display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
      <div
        style={{
          fontFamily: '"Instrument Sans", sans-serif',
          fontWeight: 700,
          fontSize: 38 * px,
          lineHeight: 1.25,
          color: COLORI.bianco,
          background: 'rgba(11,11,12,0.9)',
          padding: `${10 * px}px ${24 * px}px`,
          borderRadius: 14 * px,
          maxWidth: '78%',
          textAlign: 'center',
        }}
      >
        {cue.testo}
      </div>
    </div>
  );
};
