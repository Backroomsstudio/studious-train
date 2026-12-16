import { Fragment } from 'react';
import { AbsoluteFill } from 'remotion';
import { easeOutCubic } from '../core/ease';
import { aspettoParola, statoRiga } from './parole';
import { TINTE_SCRITTE } from './tinte';

/**
 * Zona dei sottotitoli nel 1080×1920: sopra l'interfaccia di Instagram (che parte a 1560),
 * sotto il contenuto. Al massimo due righe, allineate a sinistra.
 */
export const ZONA_SOTTOTITOLI = { x: 72, larghezza: 880, basso: 1560, alto: 1300 } as const;
const ALTEZZA = 1920;
const CORPO = 70;
/** Sottotitoli in stile Apple: la riga entra dal basso, le parole compaiono bianche una alla volta, poi sale e sfuma. */
export const Sottotitoli = ({ t }: { t: number }) => {
  const r = statoRiga(t);
  const e = easeOutCubic(r.entrata);
  const u = r.uscita * r.uscita;
  const z = ZONA_SOTTOTITOLI;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: z.alto - 140,
          height: z.basso - z.alto + 240,
          background: 'linear-gradient(180deg, rgba(3,3,5,0) 0%, rgba(3,3,5,0.62) 38%, rgba(3,3,5,0.62) 72%, rgba(3,3,5,0) 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: z.x,
          width: z.larghezza,
          bottom: ALTEZZA - z.basso,
          transform: `translateY(${(1 - e) * 40 - u * 50}px) scale(${0.97 + 0.03 * e})`,
          transformOrigin: 'left bottom',
          opacity: e * (1 - u),
          filter: `blur(${(1 - e) * 10 + u * 12}px)`,
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: 'Inter, sans-serif',
            fontWeight: 800,
            fontSize: CORPO,
            lineHeight: 1.08,
            letterSpacing: '-0.025em',
            color: TINTE_SCRITTE.bianco,
          }}
        >
          {r.parole.map((w, i) => {
            const a = aspettoParola(w.accesa);
            return (
              <Fragment key={`${r.indice}-${i}`}>
                {i > 0 && ' '}
                <span
                  style={{
                    display: 'inline-block',
                    opacity: a.opacita,
                    transform: `translateY(${a.sale}px)`,
                    filter: `blur(${a.sfocatura}px)`,
                    textShadow: `0 0 18px rgba(255,255,255,${0.22 * a.opacita})`,
                  }}
                >
                  {w.parola}
                </span>
              </Fragment>
            );
          })}
        </p>
      </div>
    </AbsoluteFill>
  );
};
