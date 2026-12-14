import React, { useState } from 'react';
import { BookMarked, Check, Sparkles, Palette } from 'lucide-react';
import {
  DAILY_IDIOMS,
  DAILY_WORDS,
  SPECIES_LIST,
  SPECIES_MAP,
  WARDROBE_ITEMS,
  getGrowthStage,
} from '../data/gameData';
import type { PlayerState, WardrobeItem } from '../types';
import { AxolotlAvatar } from './AxolotlAvatar';
import { soundEngine } from '../utils/sound';

interface WardrobeViewProps {
  state: PlayerState;
  onUnlockWardrobe: (item: WardrobeItem) => void;
  onEquipAccessory: (id: string | null) => void;
  onEquipAquarium: (id: string) => void;
}

const AQUARIUM_BG: Record<string, string> = {
  'aq-nilufer': 'radial-gradient(circle at 50% 30%, #EFF9F8 0%, #D9EEEC 100%)',
  'aq-mercan': 'radial-gradient(circle at 50% 30%, #FDF2F5 0%, #F3DDE4 100%)',
  'aq-gece': 'radial-gradient(circle at 50% 30%, #E7ECFA 0%, #CED8F0 100%)',
  'aq-sonbahar': 'radial-gradient(circle at 50% 30%, #FAF4E6 0%, #EFE3CC 100%)',
};

export const WardrobeView: React.FC<WardrobeViewProps> = ({
  state,
  onUnlockWardrobe,
  onEquipAccessory,
  onEquipAquarium,
}) => {
  const [tab, setTab] = useState<'wardrobe' | 'journal' | 'species'>('wardrobe');
  const stage = getGrowthStage(state.growthXp);
  const mySpecies = SPECIES_MAP[state.species];

  const accessories = WARDROBE_ITEMS.filter((i) => i.category === 'accessory');
  const aquariums = WARDROBE_ITEMS.filter((i) => i.category === 'aquarium');

  const discoveredWords = DAILY_WORDS.filter((w) => state.solvedDailyWordIds.includes(w.id));
  const discoveredIdioms = DAILY_IDIOMS.filter((d) => state.solvedDailyIdiomIds.includes(d.id));

  return (
    <div className="wardrobe-grid">
      {/* Left: Cozy Preview Shelf */}
      <aside className="surface-card" style={{ padding: 20 }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--brand-teal)' }}>
          Kişisel Köşen
        </div>
        <h1 style={{ margin: '2px 0 6px', fontSize: 22 }}>Hazine Köşesi</h1>
        <p style={{ margin: '0 0 16px', fontSize: 13.5, color: 'var(--ink-secondary)' }}>
          Kazandığın tokenlarla aksolotluna sıcak aksesuarlar seç, göletini süsle ve biriken
          defterine göz at.
        </p>

        <div
          style={{
            height: 230,
            borderRadius: 18,
            border: '1px solid var(--border-hairline)',
            background: AQUARIUM_BG[state.equippedAquarium] || AQUARIUM_BG['aq-nilufer'],
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 14,
          }}
        >
          <AxolotlAvatar
            species={state.species}
            stage={stage}
            equippedTraits={state.equippedTraits}
            equippedAccessory={state.equippedAccessory}
            size={186}
            idleAnimate
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: 14.5 }}>{mySpecies.name}</div>
            <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{mySpecies.tagline}</div>
          </div>
          {state.equippedAccessory && (
            <button
              type="button"
              className="btn-soft"
              onClick={() => onEquipAccessory(null)}
              style={{ padding: '5px 11px', fontSize: 12 }}
            >
              Aksesuarı Çıkar
            </button>
          )}
        </div>
      </aside>

      {/* Right: Tabs for Cozy Wardrobe, Study Journal, and 10 Species */}
      <section className="surface-card" style={{ padding: 20 }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
            borderBottom: '1px solid var(--border-hairline)',
            paddingBottom: 12,
            marginBottom: 16,
          }}
        >
          {[
            { id: 'wardrobe', label: 'Aksesuar & Akvaryum', icon: Palette },
            {
              id: 'journal',
              label: `Kelime & Deyim Defterim (${discoveredWords.length + discoveredIdioms.length})`,
              icon: BookMarked,
            },
            { id: 'species', label: '10 Aksolotl Türü', icon: Sparkles },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as typeof tab)}
                style={{
                  border: active ? '1px solid var(--brand-teal)' : '1px solid transparent',
                  background: active ? 'var(--brand-teal-soft)' : 'var(--bg-ground)',
                  color: active ? 'var(--brand-teal-dark)' : 'var(--ink-secondary)',
                  borderRadius: 999,
                  padding: '7px 14px',
                  fontSize: 13,
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Icon size={14} />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: Cozy Wardrobe & Aquarium (Non-commercial feel) */}
        {tab === 'wardrobe' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <h2 style={{ margin: '0 0 10px', fontSize: 16 }}>Aksesuarlar</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 10 }}>
                {accessories.map((item) => {
                  const owned = state.unlockedWardrobe.includes(item.id);
                  const equipped = state.equippedAccessory === item.id;
                  const canAfford = state.tokens >= item.tokenCost;

                  return (
                    <div
                      key={item.id}
                      style={{
                        borderRadius: 15,
                        border: `1.5px solid ${equipped ? 'var(--brand-teal)' : 'var(--border-hairline)'}`,
                        background: equipped ? '#F4FAFA' : '#FFFFFF',
                        padding: 13,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: 10,
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <span
                            style={{
                              width: 12,
                              height: 12,
                              borderRadius: 999,
                              background: item.previewColor,
                              flexShrink: 0,
                            }}
                          />
                          <strong style={{ fontSize: 14 }}>{item.name}</strong>
                        </div>
                        <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                          {item.description}
                        </div>
                      </div>

                      {owned ? (
                        <button
                          type="button"
                          className={equipped ? 'btn-primary' : 'btn-soft'}
                          onClick={() => {
                            soundEngine.playSplash(1.15);
                            onEquipAccessory(equipped ? null : item.id);
                          }}
                          style={{ width: '100%', padding: '7px 10px', fontSize: 12.5 }}
                        >
                          {equipped ? (
                            <>
                              <Check size={13} /> Takılı
                            </>
                          ) : (
                            'Tak'
                          )}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn-soft"
                          disabled={!canAfford}
                          onClick={() => {
                            soundEngine.playFeed();
                            onUnlockWardrobe(item);
                          }}
                          style={{ width: '100%', padding: '7px 10px', fontSize: 12.5 }}
                        >
                          Hazineye Ekle · {item.tokenCost} Token
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <h2 style={{ margin: '0 0 10px', fontSize: 16 }}>Akvaryum Ortamları</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 10 }}>
                {aquariums.map((item) => {
                  const owned = state.unlockedWardrobe.includes(item.id);
                  const equipped = state.equippedAquarium === item.id;
                  const canAfford = state.tokens >= item.tokenCost;

                  return (
                    <div
                      key={item.id}
                      style={{
                        borderRadius: 15,
                        border: `1.5px solid ${equipped ? 'var(--brand-teal)' : 'var(--border-hairline)'}`,
                        background: '#FFFFFF',
                        padding: 13,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: 10,
                      }}
                    >
                      <div>
                        <div
                          style={{
                            height: 36,
                            borderRadius: 10,
                            background: AQUARIUM_BG[item.id] || item.previewColor,
                            border: '1px solid var(--border-hairline)',
                            marginBottom: 8,
                          }}
                        />
                        <strong style={{ fontSize: 14, display: 'block', marginBottom: 3 }}>
                          {item.name}
                        </strong>
                        <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                          {item.description}
                        </div>
                      </div>

                      {owned ? (
                        <button
                          type="button"
                          className={equipped ? 'btn-primary' : 'btn-soft'}
                          onClick={() => {
                            soundEngine.playSplash(1.05);
                            onEquipAquarium(item.id);
                          }}
                          style={{ width: '100%', padding: '7px 10px', fontSize: 12.5 }}
                        >
                          {equipped ? (
                            <>
                              <Check size={13} /> Seçili Ortam
                            </>
                          ) : (
                            'Kullan'
                          )}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn-soft"
                          disabled={!canAfford}
                          onClick={() => {
                            soundEngine.playFeed();
                            onUnlockWardrobe(item);
                          }}
                          style={{ width: '100%', padding: '7px 10px', fontSize: 12.5 }}
                        >
                          Ortamı Aç · {item.tokenCost} Token
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Study Journal (Kelime & Deyim Defteri) */}
        {tab === 'journal' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <h3 style={{ margin: '0 0 10px', fontSize: 15, color: '#3464A3' }}>
                İngilizce Kelime Defterim ({discoveredWords.length}/{DAILY_WORDS.length})
              </h3>
              {discoveredWords.length === 0 ? (
                <div
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    background: 'var(--bg-ground)',
                    fontSize: 13,
                    color: 'var(--ink-muted)',
                  }}
                >
                  Ana ekrandaki Günün Kelimesi mini sorusunu çözdüğünde kelimeler burada birikecek.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {discoveredWords.map((w) => (
                    <div
                      key={w.id}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 12,
                        border: '1px solid var(--border-hairline)',
                        background: '#FAFCFE',
                      }}
                    >
                      <strong>{w.word}</strong> — {w.meaning}
                      <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginTop: 2 }}>
                        {w.example}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 style={{ margin: '0 0 10px', fontSize: 15, color: '#B54E63' }}>
                Türkçe Deyim Defterim ({discoveredIdioms.length}/{DAILY_IDIOMS.length})
              </h3>
              {discoveredIdioms.length === 0 ? (
                <div
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    background: 'var(--bg-ground)',
                    fontSize: 13,
                    color: 'var(--ink-muted)',
                  }}
                >
                  Ana ekrandaki Günün Deyimi mini sorusunu çözdüğünde deyimler burada toplanacak.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {discoveredIdioms.map((d) => (
                    <div
                      key={d.id}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 12,
                        border: '1px solid var(--border-hairline)',
                        background: '#FDF9F8',
                      }}
                    >
                      <strong>{d.idiom}</strong>
                      <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)', marginTop: 2 }}>
                        {d.meaning}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: 10 Aksolotl Türü Atlas */}
        {tab === 'species' && (
          <div>
            <p style={{ margin: '0 0 14px', fontSize: 13.5, color: 'var(--ink-secondary)' }}>
              Yumurtadan şansa çıkabilen <strong>10 farklı aksolotl türü</strong>:
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 12 }}>
              {SPECIES_LIST.map((sp) => {
                const isMine = sp.id === state.species;
                return (
                  <div
                    key={sp.id}
                    style={{
                      borderRadius: 16,
                      border: `1.5px solid ${isMine ? sp.accent : 'var(--border-hairline)'}`,
                      background: isMine ? sp.softBg : '#FFFFFF',
                      padding: '12px 10px',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 6 }}>
                      <AxolotlAvatar species={sp.id} stage={2} size={102} />
                    </div>
                    <div style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--ink-primary)' }}>
                      {sp.name.replace(' Aksolotl', '')}
                    </div>
                    <div style={{ fontSize: 11.5, color: sp.accent, fontWeight: 700 }}>
                      {isMine ? '★ Senin Arkadaşın' : sp.rarity}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
