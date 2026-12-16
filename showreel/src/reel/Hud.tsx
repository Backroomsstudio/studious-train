import { AbsoluteFill } from 'remotion';
import { easeOutCubic, range } from '../core/ease';
import { COLORI } from '../three/theme';
import { MOMENTI, SEZIONI } from './reel';
import { colpo, momentoA, sezioneA } from './tempo';

const MARGINE = 48;
const SPENTO = 'rgba(255,255,255,0.2)';

/** Barra dei 30 momenti, nome in alto a sinistra e sezione in alto a destra. */
export const Hud = ({ t }: { t: number }) => {
  const { indice, p } = momentoA(t);
  const s = sezioneA(t);
  const n = SEZIONI.findIndex((x) => x.id === s.id);
  const entra = easeOutCubic(range(s.lt, 0, 0.35));
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: MARGINE, right: MARGINE, top: 52, display: 'flex', gap: 6 }}>
        {MOMENTI.map((m, i) => (
          <div
            key={m.n}
            style={{
              flex: 1,
              height: 6,
              borderRadius: 3,
              background: i < indice ? 'rgba(255,255,255,0.85)' : i > indice ? SPENTO : `linear-gradient(90deg, ${COLORI.firma} ${p * 100}%, ${SPENTO} ${p * 100}%)`,
            }}
          />
        ))}
      </div>
      <div
        style={{
          position: 'absolute',
          left: MARGINE,
          right: MARGINE,
          top: 82,
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: '"IBM Plex Mono", monospace',
          fontWeight: 500,
          fontSize: 24,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
        }}
      >
        <span style={{ color: 'rgba(255,255,255,0.82)' }}>Luca Cappellari</span>
        <span style={{ color: COLORI.firma, opacity: entra, transform: `translateY(${(1 - entra) * 14}px)` }}>
          {String(n + 1).padStart(2, '0')} · {SEZIONI[n].etichetta}
        </span>
      </div>
    </AbsoluteFill>
  );
};

/** Lampo bianco a ogni taglio e due luci colorate che scorrono (light leak). */
export const Lampi = ({ t }: { t: number }) => {
  const k = colpo(t);
  const inizioSezione = sezioneA(t).lt < 0.2;
  const lampo = k * k * (inizioSezione ? 0.3 : 0.16);
  const x1 = 20 + Math.sin(t * 0.7) * 30;
  const y1 = 25 + Math.cos(t * 0.5) * 20;
  const x2 = 80 + Math.sin(t * 0.6 + 2) * 25;
  const y2 = 70 + Math.cos(t * 0.8 + 1) * 20;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <AbsoluteFill
        style={{
          mixBlendMode: 'screen',
          opacity: 0.16 + k * 0.4,
          background: `radial-gradient(circle at ${x1}% ${y1}%, ${COLORI.firma} 0%, rgba(255,74,28,0) 42%), radial-gradient(circle at ${x2}% ${y2}%, ${COLORI.accento} 0%, rgba(31,75,255,0) 40%)`,
        }}
      />
      <AbsoluteFill style={{ background: '#FFFFFF', opacity: lampo }} />
    </AbsoluteFill>
  );
};
