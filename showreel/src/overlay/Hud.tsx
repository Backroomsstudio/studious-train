import { stationAt, stationsOf } from '../core/stations';
import type { Timeline } from '../core/types';
import type { PresentationConfig } from '../data/presentationConfig';
import { COLORI } from '../three/theme';

export type HudProps = { t: number; tl: Timeline; config: PresentationConfig; height: number; bozza: boolean };

const mono = '"IBM Plex Mono", monospace';

/** Nome in alto a sinistra, numero di pagina in alto a destra, «Bozza» se mancano dati. */
export const Hud = ({ t, tl, config, height, bozza }: HudProps) => {
  const stations = stationsOf(tl);
  const s = stationAt(stations, t);
  const px = height / 1080;
  const label = { fontFamily: mono, fontWeight: 500, fontSize: 18 * px, letterSpacing: 2 * px, color: COLORI.nero } as const;
  const pad = 44 * px;
  return (
    <>
      <div style={{ ...label, position: 'absolute', top: pad, left: pad, display: 'flex', alignItems: 'center', gap: 12 * px }}>
        <span style={{ width: 14 * px, height: 14 * px, background: COLORI.firma, display: 'inline-block' }} />
        {config.persona.nome.toUpperCase()}
        {bozza && (
          <span style={{ marginLeft: 10 * px, padding: `${3 * px}px ${10 * px}px`, background: COLORI.stati.rosso, color: COLORI.bianco, borderRadius: 999 }}>
            BOZZA
          </span>
        )}
      </div>
      <div style={{ ...label, position: 'absolute', top: pad, right: pad }}>
        {String(s.numero).padStart(2, '0')} / {String(stations.length).padStart(2, '0')}
      </div>
    </>
  );
};
