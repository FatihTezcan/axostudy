import React, { useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { SUBJECTS } from '../data/curriculum';
import { SPECIES_MAP, getGrowthStage } from '../data/gameData';
import type { OwnedAxolotl, PendingEgg, PlayerState } from '../types';
import { AxolotlAvatar } from './AxolotlAvatar';
import { EggVisual } from './EggVisual';
import { soundEngine } from '../utils/sound';
import { UNITS_PER_EGG } from '../utils/eggs';

interface AxolotlInventoryProps {
  state: PlayerState;
  /** Yumurtayı çatlatır; çıkan aksolotlu döndürür */
  onHatchEgg: (eggId: string) => OwnedAxolotl | null;
  onSelectAxolotl: (axolotlId: string) => void;
}

/** Üç dokunuşla çatlayan tek bir yumurta kartı. */
const EggCard: React.FC<{ egg: PendingEgg; onHatch: () => void }> = ({ egg, onHatch }) => {
  const [taps, setTaps] = useState(0);
  const [wobbleKey, setWobbleKey] = useState(0);
  const subject = SUBJECTS.find((s) => s.id === egg.subject);

  const tap = () => {
    if (taps >= 3) return;
    const next = taps + 1;
    setTaps(next);
    setWobbleKey((k) => k + 1);
    if (next < 3) {
      soundEngine.playCrack();
    } else {
      soundEngine.playHatchCelebration();
      window.setTimeout(onHatch, 280);
    }
  };

  return (
    <button type="button" className="axo-inv-card axo-inv-egg" onClick={tap} aria-label="Yumurtaya dokun">
      <EggVisual taps={taps} wobbleKey={wobbleKey} size={96} />
      <strong>{taps === 0 ? 'Dokun, çatlat!' : `${3 - taps} dokunuş kaldı`}</strong>
      {subject && <span style={{ color: subject.accent }}>{subject.name} yumurtası</span>}
    </button>
  );
};

/**
 * Aksolotl envanteri: bekleyen yumurtalar ve çatlamış aksolotllar.
 * Seçilen aksolotl uygulamanın her yerinde görünür; yuva ekranı da bu bileşeni kullanabilir.
 */
export const AxolotlInventory: React.FC<AxolotlInventoryProps> = ({ state, onHatchEgg, onSelectAxolotl }) => {
  const [justHatched, setJustHatched] = useState<OwnedAxolotl | null>(null);
  const stage = getGrowthStage(state.growthXp);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-secondary)' }}>
        Her dersten <strong>bir yumurta</strong> kazanabilirsin: o derste <strong>{UNITS_PER_EGG} ünite</strong> bitirince
        yumurtası düşer. Yumurtaya üç kez dokun, içinden yeni bir aksolotl çıksın. Hangisini seçersen o seninle gelir.
      </p>

      {justHatched && (
        <div className="axo-inv-hatched animate-pop-in" role="status">
          <AxolotlAvatar
            species={justHatched.species}
            stage={1}
            size={110}
            idleAnimate
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 800, fontSize: 12.5, color: 'var(--brand-teal-dark)' }}>
              <Sparkles size={14} /> Yumurta çatladı!
            </div>
            <h3 style={{ margin: '2px 0 4px', fontSize: 19 }}>{SPECIES_MAP[justHatched.species].name}</h3>
            <p style={{ margin: '0 0 10px', fontSize: 13, color: 'var(--ink-secondary)' }}>
              {SPECIES_MAP[justHatched.species].tagline}
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  onSelectAxolotl(justHatched.id);
                  setJustHatched(null);
                }}
              >
                Bunu seç
              </button>
              <button type="button" className="btn-soft" onClick={() => setJustHatched(null)}>
                Sonra
              </button>
            </div>
          </div>
        </div>
      )}

      {state.eggs.length > 0 && (
        <section>
          <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>Yumurtaların ({state.eggs.length})</h3>
          <div className="axo-inv-grid">
            {state.eggs.map((egg) => (
              <EggCard
                key={egg.id}
                egg={egg}
                onHatch={() => {
                  const baby = onHatchEgg(egg.id);
                  if (baby) setJustHatched(baby);
                }}
              />
            ))}
          </div>
        </section>
      )}

      <section>
        <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>Aksolotllarım ({state.axolotls.length})</h3>
        <div className="axo-inv-grid">
          {state.axolotls.map((axo) => {
            const info = SPECIES_MAP[axo.species];
            const active = axo.id === state.activeAxolotlId;
            return (
              <div key={axo.id} className={`axo-inv-card${active ? ' is-active' : ''}`} style={{ background: info.softBg }}>
                <AxolotlAvatar
                  species={axo.species}
                  stage={stage}
                  equippedTraits={active ? state.equippedTraits : []}
                  equippedAccessories={active ? state.equippedAccessories : {}}
                  size={96}
                />
                <strong>{info.name}</strong>
                <span style={{ color: info.accent }}>{info.rarity}</span>
                {active ? (
                  <span className="axo-inv-badge">
                    <Check size={13} /> Seçili
                  </span>
                ) : (
                  <button type="button" className="btn-soft" onClick={() => onSelectAxolotl(axo.id)}>
                    Seç
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
