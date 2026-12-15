import React from 'react';
import { ArrowRight } from 'lucide-react';
import { CURRICULUM_UNITS, SUBJECTS } from '../data/curriculum';
import { SPECIES_LIST, SPECIES_MAP } from '../data/gameData';
import type { SpeciesId } from '../types';
import { AxolotlAvatar } from './AxolotlAvatar';
import { EggVisual } from './EggVisual';
import { useEggHatch } from './useEggHatch';

interface EggHomeProps {
  initialName?: string;
  onComplete: (species: SpeciesId, studentName: string) => void;
}

/** Geniş ekranda yumurta, ana sayfanın kendi akvaryumunda çatlar; altında patika önizlemesi durur. */
export const EggHome: React.FC<EggHomeProps> = ({ initialName = '', onComplete }) => {
  const { name, setName, taps, wobbleKey, hatchedSpecies, handleEggTap } = useEggHatch(initialName);
  const speciesInfo = hatchedSpecies ? SPECIES_MAP[hatchedSpecies] : null;

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="top-bar-inner">
          <div>
            <div className="font-display" style={{ fontSize: 19, fontWeight: 700, lineHeight: 1.05 }}>
              axostudy
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontWeight: 700 }}>
              5. Sınıf Eğitim Platformu
            </div>
          </div>
          <a href="#ogretmen" className="btn-soft" style={{ textDecoration: 'none' }}>
            Öğretmen paneli
          </a>
        </div>
      </header>

      <main className="main-canvas" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <section className="tank-hero" aria-label="Yumurtan">
          <div className="tank-hero-copy">
            {speciesInfo && hatchedSpecies ? (
              <div className="animate-pop-in">
                <h1>Merhaba, {speciesInfo.name}!</h1>
                <p className="tank-hero-meta">{speciesInfo.rarity} tür · Evre 1 · Yavru</p>
                <p className="tank-hero-lead">{speciesInfo.description}</p>
                <div className="tank-hero-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    autoFocus
                    onClick={() => onComplete(hatchedSpecies, name.trim())}
                  >
                    Hadi Başlayalım
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h1>Yol arkadaşın yumurtada!</h1>
                <p className="tank-hero-meta">{SPECIES_LIST.length} farklı aksolotl türünden biri çıkacak</p>
                <p className="tank-hero-lead">
                  Yumurtaya <strong>{Math.max(0, 3 - taps)} kez</strong> dokunup çatlat, kimin çıktığını
                  gör. İstersen önce adını yaz.
                </p>
                <input
                  type="text"
                  className="egg-name"
                  value={name}
                  onChange={(e) => setName(e.target.value.slice(0, 24))}
                  placeholder="Adın nedir? (isteğe bağlı)"
                  aria-label="Öğrenci adı"
                />
                <div className="egg-dots" aria-hidden="true">
                  {[1, 2, 3].map((step) => (
                    <span key={step} className={taps >= step ? 'is-on' : ''} />
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="tank-porthole-wrap">
            <i className="bubble b1" />
            <i className="bubble b2" />
            <i className="bubble b3" />
            <div className="tank-porthole" style={{ background: 'radial-gradient(circle at 50% 35%, #EFF9F8 0%, #D9EEEC 100%)' }}>
              {hatchedSpecies ? (
                <AxolotlAvatar species={hatchedSpecies} stage={1} size={190} idleAnimate />
              ) : (
                <button
                  type="button"
                  className="egg-tap"
                  onClick={handleEggTap}
                  aria-label="Yumurtaya dokun"
                >
                  <EggVisual taps={taps} wobbleKey={wobbleKey} size={175} />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Yumurta çatlayınca açılacak patika, şimdilik önizleme */}
        <section className="surface-card depth-panel egg-preview" aria-label="Derslerin">
          <header className="depth-head">
            <h2>5. Sınıf Derslerin</h2>
            <span>Yumurtan çatlayınca patika açılır</span>
          </header>
          <ul className="depth-list">
            {SUBJECTS.map((sub) => (
              <li key={sub.id}>
                <div className="depth-row" style={{ ['--sub' as string]: sub.accent }}>
                  <span className="depth-name">
                    <i className="depth-dot" />
                    {sub.name}
                  </span>
                  <span className="depth-next">{CURRICULUM_UNITS[sub.id].length} ünite</span>
                  <span className="depth-bar" aria-hidden="true">
                    <i style={{ width: '0%' }} />
                  </span>
                  <span className="depth-count tabular-nums">0/{CURRICULUM_UNITS[sub.id].length}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
};
