import { useState, type CSSProperties } from 'react';
import type { Storia } from '../core/clips';
import { COLORI } from '../three/theme';
import { posterDi, videoCompleto } from './media';

export type GalleriaProps = { storie: readonly Storia[]; etichetta: string; onChiudi: () => void };

const mono = '"IBM Plex Mono", monospace';
const sans = '"Instrument Sans", sans-serif';

const bottone: CSSProperties = {
  fontFamily: mono,
  fontWeight: 500,
  fontSize: 14,
  letterSpacing: 1.5,
  textTransform: 'uppercase',
  padding: '10px 18px',
  borderRadius: 999,
  border: 'none',
  background: COLORI.bianco,
  color: COLORI.nero,
  cursor: 'pointer',
};

/**
 * Tutte le storie vere, da far partire durante l'incontro. Si parte senza audio:
 * i comandi del video lo attivano.
 */
export const Galleria = ({ storie, etichetta, onChiudi }: GalleriaProps) => {
  const [scelta, setScelta] = useState<Storia | null>(null);
  const ferma = (e: { stopPropagation: () => void }) => e.stopPropagation();
  return (
    <div
      role="dialog"
      aria-label={etichetta}
      onPointerDown={ferma}
      onPointerUp={ferma}
      style={{ position: 'absolute', inset: 0, background: 'rgba(11,11,12,0.94)', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '28px 24px', gap: 20, zIndex: 20 }}
    >
      <div style={{ width: '100%', maxWidth: 1200, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontFamily: mono, fontSize: 14, letterSpacing: 2, color: COLORI.bianco, textTransform: 'uppercase' }}>{etichetta}</span>
        <button type="button" style={bottone} onClick={scelta ? () => setScelta(null) : onChiudi}>
          {scelta ? 'Tutte le storie' : 'Chiudi'}
        </button>
      </div>
      {scelta ? (
        <video
          key={scelta.id}
          src={videoCompleto(scelta)}
          poster={posterDi(scelta)}
          controls
          autoPlay
          muted
          playsInline
          style={{ height: 'calc(100% - 70px)', maxWidth: '100%', aspectRatio: '9 / 16', borderRadius: 18, background: COLORI.nero }}
        />
      ) : (
        <div style={{ flex: 1, width: '100%', maxWidth: 1200, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 18, alignContent: 'center' }}>
          {storie.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setScelta(s)}
              style={{ border: 'none', padding: 0, background: 'none', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'stretch' }}
            >
              <span
                style={{
                  aspectRatio: '9 / 16',
                  borderRadius: 14,
                  background: `${COLORI.nero} center / cover no-repeat`,
                  backgroundImage: posterDi(s) ? `url("${posterDi(s)}")` : undefined,
                  boxShadow: '0 10px 30px rgba(0,0,0,0.4)',
                }}
              />
              <span style={{ fontFamily: sans, fontWeight: 700, fontSize: 16, color: COLORI.bianco, textAlign: 'left' }}>{s.titolo}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
