import React, { useState } from 'react';
import { BookMarked, Check, Egg, Sparkles, Palette, X } from 'lucide-react';
import {
  ACCESSORY_SLOT_LABELS,
  DAILY_IDIOMS,
  DAILY_WORDS,
  SPECIES_LIST,
  SPECIES_MAP,
  WARDROBE_ITEMS,
  getGrowthStage,
} from '../data/gameData';
import type { AccessorySlot, EquippedAccessories, GrowthStage, PlayerState, WardrobeItem } from '../types';
import { AxolotlAvatar } from './AxolotlAvatar';
import { AccessoryIcon } from './AccessoryArt';
import { soundEngine } from '../utils/sound';

interface WardrobeViewProps {
  state: PlayerState;
  onUnlockWardrobe: (item: WardrobeItem) => void;
  onEquipAccessory: (slot: AccessorySlot, id: string | null) => void;
  onClearAllAccessories: () => void;
  onEquipAquarium: (id: string) => void;
  /** "Aksolotllarım" sekmesinin içeriği (yumurtalar ve envanter) */
  axolotlTab: React.ReactNode;
  /** Kaç yumurta bekliyor; sekme etiketinde görünür */
  eggCount: number;
  initialTab?: 'axolotls' | 'wardrobe' | 'journal' | 'species';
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
  onClearAllAccessories,
  onEquipAquarium,
  axolotlTab,
  eggCount,
  initialTab = 'wardrobe',
}) => {
  const [tab, setTab] = useState<'axolotls' | 'wardrobe' | 'journal' | 'species'>(initialTab);
  const [slotFilter, setSlotFilter] = useState<'all' | AccessorySlot>('all');
  const actualStage = getGrowthStage(state.growthXp);
  const [previewStage, setPreviewStage] = useState<GrowthStage>(actualStage);
  const [hoverItem, setHoverItem] = useState<WardrobeItem | null>(null);

  const mySpecies = SPECIES_MAP[state.species];
  const accessories = WARDROBE_ITEMS.filter((i) => i.category === 'accessory');
  const filteredAccessories =
    slotFilter === 'all' ? accessories : accessories.filter((a) => a.slot === slotFilter);
  const aquariums = WARDROBE_ITEMS.filter((i) => i.category === 'aquarium');

  const discoveredWords = DAILY_WORDS.filter((w) => state.solvedDailyWordIds.includes(w.id));
  const discoveredIdioms = DAILY_IDIOMS.filter((d) => state.solvedDailyIdiomIds.includes(d.id));

  // Merge currently equipped accessories with live hover try-on preview
  const previewAccessories: EquippedAccessories = {
    ...state.equippedAccessories,
    ...(hoverItem?.category === 'accessory' && hoverItem.slot
      ? { [hoverItem.slot]: hoverItem.id }
      : {}),
  };

  const previewAquariumId =
    hoverItem?.category === 'aquarium' ? hoverItem.id : state.equippedAquarium;

  const equippedList = (Object.entries(state.equippedAccessories) as [AccessorySlot, string | undefined][])
    .filter(([, id]) => Boolean(id))
    .map(([slot, id]) => ({
      slot,
      item: WARDROBE_ITEMS.find((w) => w.id === id),
    }))
    .filter((entry): entry is { slot: AccessorySlot; item: WardrobeItem } => Boolean(entry.item));

  return (
    <div className="wardrobe-grid">
      {/* Left: Cozy Preview Shelf with Stage Switcher & Multi-Slot Chips */}
      <aside className="surface-card" style={{ padding: 20 }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--brand-teal)' }}>
          Kişisel Köşen
        </div>
        <h1 style={{ margin: '2px 0 6px', fontSize: 22 }}>Hazine Köşesi</h1>
        <p style={{ margin: '0 0 14px', fontSize: 13.5, color: 'var(--ink-secondary)' }}>
          Baş, göz ve boyun aksesuarlarını birlikte kombinle — üzerine gelince aksolotlunda canlı
          önizle!
        </p>

        {/* Live Aquarium Preview */}
        <div
          style={{
            height: 238,
            borderRadius: 18,
            border: '1px solid var(--border-hairline)',
            background: AQUARIUM_BG[previewAquariumId] || AQUARIUM_BG['aq-nilufer'],
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 12,
            position: 'relative',
            transition: 'background 0.25s ease',
          }}
        >
          {hoverItem && (
            <span
              style={{
                position: 'absolute',
                bottom: 10,
                left: 10,
                zIndex: 5,
                fontSize: 11,
                fontWeight: 800,
                padding: '3px 9px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.9)',
                color: 'var(--brand-teal-dark)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              Önizleme: {hoverItem.name}
            </span>
          )}

          <AxolotlAvatar
            species={state.species}
            stage={previewStage}
            equippedTraits={state.equippedTraits}
            equippedAccessories={previewAccessories}
            size={previewStage === 1 ? 182 : previewStage === 2 ? 194 : 204}
            idleAnimate
          />
        </div>

        {/* Growth Stage Preview Switcher */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            marginBottom: 12,
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-muted)' }}>
            Evre önizle:
          </span>
          <div style={{ display: 'inline-flex', gap: 4 }}>
            {([1, 2, 3] as GrowthStage[]).map((st) => {
              const active = previewStage === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setPreviewStage(st)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 999,
                    border: active ? '1px solid var(--brand-teal)' : '1px solid var(--border-hairline)',
                    background: active ? 'var(--brand-teal-soft)' : 'var(--bg-ground)',
                    color: active ? 'var(--brand-teal-dark)' : 'var(--ink-secondary)',
                    fontSize: 12,
                    fontWeight: 800,
                  }}
                >
                  Evre {st}
                </button>
              );
            })}
          </div>
        </div>

        {/* Species name + Active equipped chips */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: 14.5 }}>{mySpecies.name}</div>
            <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{mySpecies.tagline}</div>
          </div>
          {equippedList.length > 0 && (
            <button
              type="button"
              className="btn-soft"
              onClick={() => {
                soundEngine.playSplash(1.1);
                onClearAllAccessories();
              }}
              style={{ padding: '5px 11px', fontSize: 12 }}
            >
              Hepsini Çıkar
            </button>
          )}
        </div>

        {equippedList.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {equippedList.map(({ slot, item }) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  soundEngine.playSplash(1.1);
                  onEquipAccessory(slot, null);
                }}
                title={`${item.name} çıkar`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '4px 9px',
                  borderRadius: 999,
                  border: '1px solid var(--border-hairline)',
                  background: 'var(--brand-teal-soft)',
                  color: 'var(--brand-teal-dark)',
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                <span>{ACCESSORY_SLOT_LABELS[slot]}: {item.name}</span>
                <X size={12} />
              </button>
            ))}
          </div>
        )}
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
            {
              id: 'axolotls',
              label: eggCount > 0 ? `Aksolotllarım · ${eggCount} yumurta` : 'Aksolotllarım',
              icon: Egg,
            },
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

        {/* TAB 1: Cozy Wardrobe & Aquarium */}
        {tab === 'wardrobe' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 8,
                  marginBottom: 10,
                }}
              >
                <h2 style={{ margin: 0, fontSize: 16 }}>Aksesuarlar (Baş · Göz · Boyun)</h2>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                  {(['all', 'head', 'eyes', 'neck'] as const).map((s) => {
                    const active = slotFilter === s;
                    const label = s === 'all' ? 'Tümü' : ACCESSORY_SLOT_LABELS[s];
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSlotFilter(s)}
                        style={{
                          padding: '4px 11px',
                          borderRadius: 999,
                          border: active ? '1px solid var(--brand-teal)' : '1px solid var(--border-hairline)',
                          background: active ? 'var(--brand-teal-soft)' : '#FFFFFF',
                          color: active ? 'var(--brand-teal-dark)' : 'var(--ink-secondary)',
                          fontSize: 12,
                          fontWeight: 700,
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="item-list">
                {filteredAccessories.map((item) => {
                  const slot = item.slot ?? 'head';
                  const owned = state.unlockedWardrobe.includes(item.id);
                  const equipped = state.equippedAccessories[slot] === item.id;
                  const canAfford = state.tokens >= item.tokenCost;

                  return (
                    <div
                      key={item.id}
                      className={equipped ? 'item-row is-on' : 'item-row'}
                      onMouseEnter={() => setHoverItem(item)}
                      onMouseLeave={() => setHoverItem(null)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div
                          style={{
                            width: 48,
                            height: 48,
                            borderRadius: 14,
                            background: 'var(--bg-ground)',
                            border: '1px solid var(--border-hairline)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <AccessoryIcon id={item.id} size={38} />
                        </div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap', marginBottom: 2 }}>
                            <strong style={{ fontSize: 14.5 }}>{item.name}</strong>
                            <span
                              style={{
                                fontSize: 11,
                                fontWeight: 800,
                                padding: '2px 7px',
                                borderRadius: 999,
                                background: 'var(--bg-subtle)',
                                color: 'var(--ink-secondary)',
                              }}
                            >
                              {ACCESSORY_SLOT_LABELS[slot]}
                            </span>
                          </div>
                          <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                            {item.description}
                          </div>
                        </div>
                      </div>

                      {owned ? (
                        <button
                          type="button"
                          className={equipped ? 'btn-primary' : 'btn-soft'}
                          onClick={() => {
                            soundEngine.playSplash(1.15);
                            onEquipAccessory(slot, equipped ? null : item.id);
                          }}
                          style={{ width: '100%', padding: '7px 12px', fontSize: 12.5 }}
                        >
                          {equipped ? (
                            <>
                              <Check size={13} /> Takılı (Çıkar)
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
                          style={{ width: '100%', padding: '7px 12px', fontSize: 12.5 }}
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
                      onMouseEnter={() => setHoverItem(item)}
                      onMouseLeave={() => setHoverItem(null)}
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

        {tab === 'axolotls' && axolotlTab}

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
