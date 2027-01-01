import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Lock, Sparkles, Waves } from 'lucide-react';
import type { CurriculumUnit, EquippedAccessories, GrowthStage, SpeciesId, SubjectMeta } from '../types';
import { AxolotlAvatar } from './AxolotlAvatar';
import { soundEngine } from '../utils/sound';
import type { PlacementMark } from '../utils/placement';

interface WaterwayPathProps {
  subject: SubjectMeta;
  units: CurriculumUnit[];
  completedUnits: string[];
  currentNodeIndex: number;
  species: SpeciesId;
  stage: GrowthStage;
  equippedTraits: string[];
  equippedAccessory: string | null;
  equippedAccessories?: EquippedAccessories;
  onArriveAndSelectUnit: (unit: CurriculumUnit, index: number, openModal: boolean) => void;
  /** Seviye sınavı sonucu: eksik ve tekrar konular işaretlenir, öneri halkası önce onlara gider */
  placementMarks?: Record<string, PlacementMark | null>;
  /** Sırası gelmemiş üniteler: adaya gidilmez, nasıl açılacağı söylenir */
  lockedIds: Set<string>;
  onStartPlacement: () => void;
}

interface NodeCoord {
  x: number;
  y: number;
  waterX: number;
  waterY: number;
}

interface RippleFx {
  id: number;
  x: number;
  y: number;
  kind: 'splash' | 'trail';
}

interface BubbleFx {
  id: number;
  x: number;
  y: number;
  r: number;
}

type SwimPhase = 'idle' | 'dive' | 'swim' | 'emerge';

// Compute meandering S-curve stepping stones inside a clean 760 x dynamic-height SVG viewBox
function buildLayout(count: number) {
  const rowGap = 150;
  const topPad = 95;
  const cols = [150, 380, 610];
  const nodes: NodeCoord[] = [];

  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / 3);
    const posInRow = i % 3;
    const colIdx = row % 2 === 0 ? posInRow : 2 - posInRow;
    const x = cols[colIdx];
    const y = topPad + row * rowGap + (posInRow === 1 ? -14 : 8);
    // Water entry/centerline passes gracefully right below/beside each stepping-stone island
    nodes.push({
      x,
      y,
      waterX: x,
      waterY: y + 26,
    });
  }

  // Build smooth SVG cubic-bezier river path threading through every water point
  let d = '';
  if (nodes.length > 0) {
    d = `M ${nodes[0].waterX} ${nodes[0].waterY}`;
    for (let i = 0; i < nodes.length - 1; i++) {
      const a = nodes[i];
      const b = nodes[i + 1];
      const sameRow = Math.abs(a.waterY - b.waterY) < 60;
      if (sameRow) {
        const midX = (a.waterX + b.waterX) / 2;
        const arcOffset = i % 2 === 0 ? 34 : -28;
        d += ` C ${midX} ${a.waterY + arcOffset}, ${midX} ${b.waterY + arcOffset}, ${b.waterX} ${b.waterY}`;
      } else {
        // Gentle sweeping river bend down to the next row
        const bendOut = a.waterX > 400 ? 705 : 55;
        d += ` C ${bendOut} ${a.waterY + 20}, ${bendOut} ${b.waterY - 20}, ${b.waterX} ${b.waterY}`;
      }
    }
  }

  const rows = Math.ceil(count / 3);
  const height = topPad + (rows - 1) * rowGap + 125;
  return { nodes, pathD: d, width: 760, height };
}

export const WaterwayPath: React.FC<WaterwayPathProps> = ({
  subject,
  units,
  completedUnits,
  placementMarks = {},
  lockedIds,
  onStartPlacement,
  currentNodeIndex,
  species,
  stage,
  equippedTraits,
  equippedAccessory,
  equippedAccessories,
  onArriveAndSelectUnit,
}) => {
  const layout = useMemo(() => buildLayout(units.length), [units.length]);
  const riverPathRef = useRef<SVGPathElement | null>(null);
  const animRafRef = useRef<number | null>(null);
  const fxIdRef = useRef(1);

  const safeIdx = Math.min(Math.max(0, currentNodeIndex), Math.max(0, units.length - 1));
  const [renderedIndex, setRenderedIndex] = useState(safeIdx);
  const [phase, setPhase] = useState<SwimPhase>('idle');
  /** Son dokunulan kilitli ünite (başka derse geçince ya da açılınca kendiliğinden düşer) */
  const [lockedTapId, setLockedTapId] = useState<string | null>(null);
  const lockedTapIdx = units.findIndex((u) => u.id === lockedTapId && lockedIds.has(u.id));
  // Kilidi açacak ünite: geriye doğru ilk açık ada
  const gateUnit = units.slice(0, Math.max(0, lockedTapIdx)).reverse().find((u) => !lockedIds.has(u.id));

  // Animated actor transform in SVG coordinates
  const [actor, setActor] = useState({
    x: layout.nodes[safeIdx]?.x ?? 150,
    y: (layout.nodes[safeIdx]?.y ?? 95) - 24,
    angle: 0,
    flipX: false,
    scaleX: 1,
    scaleY: 1,
    swimBlend: 0, // 0 = standing stage sprite, 1 = streamlined swimming sprite
    submergeClip: 0, // subtle water-line immersion when diving/swimming
  });

  const [ripples, setRipples] = useState<RippleFx[]>([]);
  const [bubbles, setBubbles] = useState<BubbleFx[]>([]);

  // Reset position cleanly when switching subjects
  useEffect(() => {
    if (animRafRef.current) cancelAnimationFrame(animRafRef.current);
    const idx = Math.min(Math.max(0, currentNodeIndex), Math.max(0, units.length - 1));
    setRenderedIndex(idx);
    setPhase('idle');
    const pt = layout.nodes[idx];
    if (pt) {
      setActor({
        x: pt.x,
        y: pt.y - 24,
        angle: 0,
        flipX: false,
        scaleX: 1,
        scaleY: 1,
        swimBlend: 0,
        submergeClip: 0,
      });
    }
    setRipples([]);
    setBubbles([]);
  }, [subject.id, units.length]);

  // If parent advances currentNodeIndex (e.g., right after finishing a quiz!), smoothly swim there!
  useEffect(() => {
    if (safeIdx !== renderedIndex && phase === 'idle') {
      startSwimJourney(renderedIndex, safeIdx, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeIdx]);

  useEffect(() => {
    return () => {
      if (animRafRef.current) cancelAnimationFrame(animRafRef.current);
    };
  }, []);

  const spawnSplash = (x: number, y: number, kind: 'splash' | 'trail') => {
    const id = fxIdRef.current++;
    setRipples((prev) => [...prev.slice(-10), { id, x, y, kind }]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 820);

    const bubbleCount = kind === 'splash' ? 4 : 1;
    for (let i = 0; i < bubbleCount; i++) {
      const bid = fxIdRef.current++;
      const bx = x + (Math.random() - 0.5) * (kind === 'splash' ? 46 : 22);
      const by = y + (Math.random() - 0.5) * 14;
      const br = kind === 'splash' ? 3 + Math.random() * 4 : 2.5 + Math.random() * 2.5;
      setBubbles((prev) => [...prev.slice(-16), { id: bid, x: bx, y: by, r: br }]);
      setTimeout(() => {
        setBubbles((prev) => prev.filter((b) => b.id !== bid));
      }, 900);
    }
  };

  // Find closest path length on SVG river for each island's water entry point
  const getPathLengthForNode = (pathEl: SVGPathElement, node: NodeCoord): number => {
    const total = pathEl.getTotalLength();
    const samples = 240;
    let bestLen = 0;
    let bestDist = Infinity;
    for (let i = 0; i <= samples; i++) {
      const l = (i / samples) * total;
      const p = pathEl.getPointAtLength(l);
      const dist = Math.hypot(p.x - node.waterX, p.y - node.waterY);
      if (dist < bestDist) {
        bestDist = dist;
        bestLen = l;
      }
    }
    return bestLen;
  };

  const startSwimJourney = (fromIdx: number, toIdx: number, openModalOnArrival: boolean) => {
    const fromNode = layout.nodes[fromIdx];
    const toNode = layout.nodes[toIdx];
    const pathEl = riverPathRef.current;

    if (!fromNode || !toNode || !pathEl) {
      setRenderedIndex(toIdx);
      onArriveAndSelectUnit(units[toIdx], toIdx, openModalOnArrival);
      return;
    }

    if (fromIdx === toIdx) {
      onArriveAndSelectUnit(units[toIdx], toIdx, openModalOnArrival);
      return;
    }

    if (animRafRef.current) cancelAnimationFrame(animRafRef.current);

    const startLen = getPathLengthForNode(pathEl, fromNode);
    const endLen = getPathLengthForNode(pathEl, toNode);
    const distance = Math.abs(endLen - startLen);

    const diveDuration = 420;
    const swimDuration = Math.min(1850, Math.max(820, distance * 2.3));
    const emergeDuration = 440;

    const startStanding = { x: fromNode.x, y: fromNode.y - 24 };
    const startWater = pathEl.getPointAtLength(startLen);
    const endWater = pathEl.getPointAtLength(endLen);
    const endStanding = { x: toNode.x, y: toNode.y - 24 };

    const t0 = performance.now();
    let splashInFired = false;
    let splashOutFired = false;
    let midRippleFired = false;
    let lastTrailTime = 0;

    const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    const step = (now: number) => {
      const elapsed = now - t0;

      // PHASE 1: Smooth crouch & dive arc into the river
      if (elapsed < diveDuration) {
        setPhase('dive');
        const u = elapsed / diveDuration;
        if (u < 0.28) {
          // Anticipation gentle crouch before hopping into water
          const c = u / 0.28;
          setActor({
            x: startStanding.x,
            y: startStanding.y + c * 5,
            angle: 0,
            flipX: endWater.x < startWater.x,
            scaleX: 1 + c * 0.1,
            scaleY: 1 - c * 0.12,
            swimBlend: 0,
            submergeClip: 0,
          });
        } else {
          const j = (u - 0.28) / 0.72;
          const ej = easeInOutSine(j);
          const arcY = -Math.sin(j * Math.PI) * 26;
          const x = startStanding.x + (startWater.x - startStanding.x) * ej;
          const y = startStanding.y + (startWater.y - startStanding.y) * ej + arcY;
          const headingLeft = endWater.x < startWater.x;

          if (j > 0.68 && !splashInFired) {
            splashInFired = true;
            soundEngine.playSplash(0.95);
            spawnSplash(startWater.x, startWater.y + 4, 'splash');
          }

          setActor({
            x,
            y,
            angle: (headingLeft ? -1 : 1) * Math.sin(j * Math.PI) * 18,
            flipX: headingLeft,
            scaleX: 1 - Math.sin(j * Math.PI) * 0.08,
            scaleY: 1 + Math.sin(j * Math.PI) * 0.08,
            swimBlend: Math.min(1, Math.max(0, (j - 0.45) / 0.45)),
            submergeClip: Math.max(0, (j - 0.65) / 0.35),
          });
        }
        animRafRef.current = requestAnimationFrame(step);
        return;
      }

      // PHASE 2: Streamlined 60fps river swimming following exact SVG centerline
      const swimElapsed = elapsed - diveDuration;
      if (swimElapsed < swimDuration) {
        setPhase('swim');
        const u = swimElapsed / swimDuration;
        const eu = easeInOutSine(u);
        const curLen = startLen + (endLen - startLen) * eu;

        const pt = pathEl.getPointAtLength(curLen);
        const dirSign = endLen >= startLen ? 1 : -1;
        const ahead = pathEl.getPointAtLength(
          Math.min(pathEl.getTotalLength(), Math.max(0, curLen + dirSign * 10))
        );
        const dx = ahead.x - pt.x;
        const dy = ahead.y - pt.y;
        const flipX = dx < -0.5;

        // Smooth natural tangent tilt + aquatic tail-kick oscillation
        const rawAngle = (Math.atan2(dy, Math.abs(dx) + 0.001) * 180) / Math.PI;
        const clampedAngle = Math.max(-26, Math.min(26, rawAngle));
        const wave = Math.sin(swimElapsed * 0.015);
        const bobY = wave * 4.2;
        const tailRock = wave * 4.5;

        if (u > 0.45 && !midRippleFired) {
          midRippleFired = true;
          soundEngine.playSwimRipple();
        }

        if (now - lastTrailTime > 125) {
          lastTrailTime = now;
          spawnSplash(pt.x - (flipX ? -18 : 18), pt.y + 8, 'trail');
        }

        setActor({
          x: pt.x,
          y: pt.y - 6 + bobY,
          angle: (flipX ? -clampedAngle : clampedAngle) + tailRock,
          flipX,
          scaleX: 1 + Math.sin(swimElapsed * 0.015) * 0.035,
          scaleY: 1 - Math.sin(swimElapsed * 0.015) * 0.035,
          swimBlend: 1,
          submergeClip: 1,
        });

        animRafRef.current = requestAnimationFrame(step);
        return;
      }

      // PHASE 3: Graceful leap & climb out of water onto destination island
      const emergeElapsed = elapsed - diveDuration - swimDuration;
      if (emergeElapsed < emergeDuration) {
        setPhase('emerge');
        const u = emergeElapsed / emergeDuration;

        if (!splashOutFired) {
          splashOutFired = true;
          soundEngine.playSplash(1.18);
          spawnSplash(endWater.x, endWater.y + 4, 'splash');
        }

        if (u < 0.72) {
          const j = u / 0.72;
          const ej = easeOutCubic(j);
          const arcY = -Math.sin(j * Math.PI) * 32;
          const x = endWater.x + (endStanding.x - endWater.x) * ej;
          const y = endWater.y + (endStanding.y - endWater.y) * ej + arcY;
          setActor({
            x,
            y,
            angle: (1 - j) * -8,
            flipX: false,
            scaleX: 0.94 + j * 0.06,
            scaleY: 1.07 - j * 0.07,
            swimBlend: Math.max(0, 1 - j * 1.9),
            submergeClip: Math.max(0, 1 - j * 2.4),
          });
        } else {
          // Soft joyful landing squash & settle
          const s = (u - 0.72) / 0.28;
          const bounce = Math.sin(s * Math.PI);
          setActor({
            x: endStanding.x,
            y: endStanding.y + bounce * 3,
            angle: 0,
            flipX: false,
            scaleX: 1 + bounce * 0.1,
            scaleY: 1 - bounce * 0.1,
            swimBlend: 0,
            submergeClip: 0,
          });
        }

        animRafRef.current = requestAnimationFrame(step);
        return;
      }

      // DONE!
      setPhase('idle');
      setRenderedIndex(toIdx);
      setActor({
        x: endStanding.x,
        y: endStanding.y - 0,
        angle: 0,
        flipX: false,
        scaleX: 1,
        scaleY: 1,
        swimBlend: 0,
        submergeClip: 0,
      });
      onArriveAndSelectUnit(units[toIdx], toIdx, openModalOnArrival);
    };

    animRafRef.current = requestAnimationFrame(step);
  };

  // Next uncompleted node index for visual highlight
  const nextRecommendedIdx = useMemo(() => {
    const open = (u: CurriculumUnit) => !completedUnits.includes(u.id);
    const idx = [
      units.findIndex((u) => open(u) && placementMarks[u.id] === 'eksik'),
      units.findIndex((u) => open(u) && placementMarks[u.id] === 'tekrar'),
      units.findIndex(open),
    ].find((i) => i !== -1);
    return idx ?? units.length - 1;
  }, [units, completedUnits, placementMarks]);

  const handleNodeClick = (unit: CurriculumUnit, idx: number) => {
    if (phase !== 'idle') return;
    if (lockedIds.has(unit.id)) {
      soundEngine.playGentleHint();
      setLockedTapId(unit.id);
      return;
    }
    setLockedTapId(null);
    if (idx === renderedIndex) {
      onArriveAndSelectUnit(unit, idx, true);
    } else {
      startSwimJourney(renderedIndex, idx, true);
    }
  };

  // Sıradaki açık ada; sondan başa döner
  const nextOpenIdx = units
    .map((_, i) => (renderedIndex + 1 + i) % units.length)
    .find((i) => i !== renderedIndex && !lockedIds.has(units[i].id));

  const handleSwimDemo = () => {
    if (phase !== 'idle' || nextOpenIdx === undefined) return;
    startSwimJourney(renderedIndex, nextOpenIdx, false);
  };

  const axoSize = stage === 1 ? 82 : stage === 2 ? 96 : 108;

  return (
    <div
      className="waterway-root"
      style={{
        position: 'relative',
        borderRadius: 18,
        background: subject.bankTint,
        border: '1px solid var(--border-hairline)',
        overflow: 'hidden',
      }}
    >
      {/* Calm Waterway Header Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
          padding: '12px 16px',
          borderBottom: '1px solid rgba(36, 49, 56, 0.07)',
          background: 'rgba(255, 255, 255, 0.62)',
        }}
      >
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-primary)' }}>
            {subject.name} Su Patikası
            <span style={{ color: 'var(--ink-muted)', fontWeight: 600, marginLeft: 8 }}>
              · {completedUnits.filter((id) => units.some((u) => u.id === id)).length}/{units.length} ünite
            </span>
          </div>
          {subject.note && (
            <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>{subject.note}</div>
          )}
        </div>

        <button
          type="button"
          className="btn-soft"
          onClick={handleSwimDemo}
          disabled={phase !== 'idle' || nextOpenIdx === undefined}
          style={{ padding: '6px 13px', fontSize: 12.5, background: '#ffffff' }}
          title="Aksolotlunu sıradaki açık adaya yüzdür"
        >
          <Waves size={14} color={subject.accent} />
          {phase === 'idle' ? 'Sonraki Adaya Yüz' : 'Yüzüyor...'}
        </button>
      </div>

      {/* Kilitli adaya dokununca: neden kapalı, nasıl açılır */}
      <div aria-live="polite">
        {lockedTapIdx !== -1 && gateUnit && (
          <div className="path-locked-note">
            <Lock size={16} aria-hidden="true" />
            <span>
              <strong>{units[lockedTapIdx].shortTitle}</strong> henüz kilitli. Önce{' '}
              <strong>{gateUnit.shortTitle}</strong> ünitesini bitir.
              {units.some((u) => !placementMarks[u.id]) && ' Bu konuları biliyorsan seviye sınavıyla da ilerleyebilirsin.'}
            </span>
            {units.some((u) => !placementMarks[u.id]) && (
              <button type="button" className="btn-soft" onClick={onStartPlacement}>
                Seviye sınavını çöz
              </button>
            )}
          </div>
        )}
      </div>

      {/* Interactive SVG Waterway Canvas */}
      <div className="waterway-scroll" style={{ position: 'relative', width: '100%' }}>
        <svg
          className="waterway-svg"
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          style={{ display: 'block', width: '100%', height: 'auto' }}
        >
          <defs>
            <linearGradient id={`water-grad-${subject.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={subject.waterTint} />
              <stop offset="100%" stopColor={subject.waterDeep} />
            </linearGradient>
          </defs>

          {/* Soft decorative bank pebbles & lily pads */}
          <g opacity="0.55">
            <ellipse cx="64" cy="70" rx="22" ry="14" fill="#B8DFC6" />
            <ellipse cx="694" cy="128" rx="24" ry="15" fill="#B8DFC6" />
            <ellipse cx="78" cy={layout.height - 86} rx="20" ry="13" fill="#B8DFC6" />
            <ellipse cx="688" cy={layout.height - 68} rx="26" ry="15" fill="#B8DFC6" />
            <circle cx="268" cy="54" r="6" fill="#DDD5C4" />
            <circle cx="510" cy="60" r="5" fill="#DDD5C4" />
            <circle cx="496" cy={layout.height - 46} r="7" fill="#DDD5C4" />
          </g>

          {/* Outer Soft River Bank Halo */}
          <path
            d={layout.pathD}
            fill="none"
            stroke="rgba(255, 255, 255, 0.72)"
            strokeWidth="74"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Main Calm Water Channel */}
          <path
            d={layout.pathD}
            fill="none"
            stroke={`url(#water-grad-${subject.id})`}
            strokeWidth="56"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Animated Gentle Water Current Shimmer */}
          <path
            ref={riverPathRef}
            d={layout.pathD}
            fill="none"
            stroke="rgba(255, 255, 255, 0.45)"
            strokeWidth="3.5"
            strokeDasharray="16 20"
            strokeLinecap="round"
            className="animate-water-drift"
          />

          {/* Secondary subtle water ripple line */}
          <path
            d={layout.pathD}
            fill="none"
            stroke="rgba(255, 255, 255, 0.25)"
            strokeWidth="12"
            strokeDasharray="2 34"
            strokeLinecap="round"
            className="animate-water-drift"
            style={{ animationDuration: '6.5s' }}
          />

          {/* Stepping-Stone Topic Islands */}
          {units.map((unit, idx) => {
            const pt = layout.nodes[idx];
            const isDone = completedUnits.includes(unit.id);
            const isHere = idx === renderedIndex && phase === 'idle';
            const isNext = idx === nextRecommendedIdx && !isDone;
            const isLocked = lockedIds.has(unit.id);

            return (
              <g
                key={unit.id}
                className="island-node"
                onClick={() => handleNodeClick(unit, idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleNodeClick(unit, idx);
                  }
                }}
                style={{ cursor: phase === 'idle' ? 'pointer' : 'default' }}
                role="button"
                tabIndex={0}
                aria-label={isLocked ? `${unit.shortTitle} (kilitli)` : `${unit.shortTitle} konusuna git${
                  !isDone && placementMarks[unit.id] === 'eksik'
                    ? ' (önce buna bakalım)'
                    : !isDone && placementMarks[unit.id] === 'tekrar'
                      ? ' (tekrar edelim)'
                      : ''
                }`}
              >
                {/* Gentle water ring around island */}
                <ellipse
                  cx={pt.x}
                  cy={pt.y + 8}
                  rx="54"
                  ry="28"
                  fill="rgba(255,255,255,0.42)"
                />

                {/* Highlight halo for next recommended island */}
                {isNext && (
                  <ellipse
                    cx={pt.x}
                    cy={pt.y + 4}
                    rx="52"
                    ry="25"
                    fill="none"
                    stroke={subject.accent}
                    strokeWidth="2.5"
                    strokeDasharray="6 5"
                    opacity="0.7"
                  />
                )}

                {/* Warm flat stepping stone base */}
                <ellipse
                  cx={pt.x}
                  cy={pt.y + 6}
                  rx="44"
                  ry="20"
                  fill={isDone ? '#CDE8D7' : isLocked ? '#CBD3D6' : '#E7DEC9'}
                />
                <ellipse
                  cx={pt.x}
                  cy={pt.y}
                  rx="44"
                  ry="19"
                  fill={isDone ? '#F0FAF4' : isLocked ? '#E6EBED' : isHere ? '#FFFDF8' : '#FCF9F2'}
                  stroke={isDone ? '#388E64' : isLocked ? '#A9B5BA' : isHere ? subject.accent : '#C8BCA6'}
                  strokeWidth={isHere || isNext ? 2.5 : 1.6}
                />

                {/* Step number or checkmark pill on island edge */}
                <circle
                  cx={pt.x + 32}
                  cy={pt.y - 10}
                  r="12"
                  fill={isDone ? '#388E64' : isNext ? subject.accent : '#FFFFFF'}
                  stroke={isDone ? '#2C7250' : isNext ? subject.accent : '#C8BCA6'}
                  strokeWidth="1.5"
                />
                {isDone ? (
                  <g transform={`translate(${pt.x + 26}, ${pt.y - 16})`}>
                    <Check size={12} color="#FFFFFF" strokeWidth={3} />
                  </g>
                ) : isLocked ? (
                  <g transform={`translate(${pt.x + 26}, ${pt.y - 16})`}>
                    <Lock size={12} color="#56666F" strokeWidth={2.6} />
                  </g>
                ) : (
                  <text
                    x={pt.x + 32}
                    y={pt.y - 6}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="800"
                    fill={isNext ? '#FFFFFF' : '#56666F'}
                  >
                    {unit.order}
                  </text>
                )}

                {/* Fen lab droplet indicator */}
                {unit.fenIngredient && !isDone && (
                  <g transform={`translate(${pt.x - 38}, ${pt.y - 16})`}>
                    <circle cx="8" cy="8" r="9" fill="#FFFFFF" stroke="#D5DFDA" strokeWidth="1.2" />
                    <Sparkles size={10} x="3" y="3" color={unit.fenIngredient.color} />
                  </g>
                )}

                {/* Seviye sınavı işareti: eksik ve tekrar konular */}
                {!isDone && (placementMarks[unit.id] === 'eksik' || placementMarks[unit.id] === 'tekrar') && (
                  <g transform={`translate(${pt.x - 30}, ${pt.y - 31})`} aria-hidden="true">
                    <rect
                      x="-30"
                      y="-10"
                      width="60"
                      height="20"
                      rx="10"
                      fill={placementMarks[unit.id] === 'eksik' ? '#FFE3EA' : '#FFF0CC'}
                      stroke={placementMarks[unit.id] === 'eksik' ? '#E8577A' : '#C98418'}
                      strokeWidth="1.2"
                    />
                    <text
                      x="0"
                      y="4"
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="800"
                      fill={placementMarks[unit.id] === 'eksik' ? '#A3324F' : '#8A5A0C'}
                    >
                      {placementMarks[unit.id] === 'eksik' ? 'Önce bu' : 'Tekrar'}
                    </text>
                  </g>
                )}

                {/* Clean legible topic label below stone */}
                <g transform={`translate(${pt.x}, ${pt.y + 37})`}>
                  <rect
                    x="-76"
                    y="-12"
                    width="152"
                    height="24"
                    rx="12"
                    fill="rgba(255, 255, 255, 0.92)"
                    stroke={isHere ? subject.accent : 'rgba(200, 188, 166, 0.7)'}
                    strokeWidth={isHere ? 1.5 : 1}
                  />
                  <text
                    x="0"
                    y="4"
                    textAnchor="middle"
                    className="path-label"
                    fontWeight="700"
                    fill={isLocked ? '#56666F' : '#243138'}
                  >
                    {unit.shortTitle.length > 21
                      ? unit.shortTitle.slice(0, 20) + '…'
                      : unit.shortTitle}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Animated Water Ripples & Splash Rings */}
          {ripples.map((r) => (
            <g key={r.id} transform={`translate(${r.x}, ${r.y})`}>
              <ellipse
                cx="0"
                cy="0"
                rx={r.kind === 'splash' ? 20 : 12}
                ry={r.kind === 'splash' ? 10 : 6}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={r.kind === 'splash' ? 3 : 2}
                style={{
                  transformOrigin: '0 0',
                  animation: 'ripple-expand 0.78s ease-out forwards',
                }}
              />
              {r.kind === 'splash' && (
                <ellipse
                  cx="0"
                  cy="0"
                  rx="11"
                  ry="5.5"
                  fill="none"
                  stroke={subject.accent}
                  strokeWidth="2"
                  opacity="0.55"
                  style={{
                    transformOrigin: '0 0',
                    animation: 'ripple-expand 0.65s 0.08s ease-out forwards',
                  }}
                />
              )}
            </g>
          ))}

          {/* Rising Translucent Bubbles */}
          {bubbles.map((b) => (
            <circle
              key={b.id}
              cx={b.x}
              cy={b.y}
              r={b.r}
              fill="rgba(255,255,255,0.78)"
              stroke="rgba(255,255,255,0.95)"
              strokeWidth="1"
              style={{ animation: 'bubble-rise 0.85s ease-out forwards' }}
            />
          ))}

          {/* Smooth Animated Axolotl Actor Layer (ForeignObject aligned identically to SVG coordinates) */}
          <foreignObject
            x={actor.x - axoSize / 2}
            y={actor.y - axoSize / 2}
            width={axoSize}
            height={axoSize}
            style={{ overflow: 'visible', pointerEvents: 'none' }}
          >
            <div
              style={{
                width: axoSize,
                height: axoSize,
                position: 'relative',
                transform: `rotate(${actor.angle}deg) scaleX(${(actor.flipX ? -1 : 1) * actor.scaleX}) scaleY(${actor.scaleY})`,
                transformOrigin: 'center center',
              }}
            >
              {/* Standing Sprite (fades smoothly out on dive, fades smoothly in on emerge) */}
              {actor.swimBlend < 0.99 && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    opacity: 1 - actor.swimBlend,
                  }}
                >
                  <AxolotlAvatar
                    species={species}
                    stage={stage}
                    mode="stand"
                    equippedTraits={equippedTraits}
                    equippedAccessory={equippedAccessory}
                    equippedAccessories={equippedAccessories}
                    size={axoSize}
                    idleAnimate={phase === 'idle'}
                  />
                </div>
              )}

              {/* Streamlined Swimming Sprite (crossfades smoothly in water) */}
              {actor.swimBlend > 0.01 && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    opacity: actor.swimBlend,
                    transform: 'scale(1.06)',
                  }}
                >
                  <AxolotlAvatar
                    species={species}
                    stage={stage}
                    mode="swim"
                    equippedTraits={equippedTraits}
                    equippedAccessory={equippedAccessory}
                    equippedAccessories={equippedAccessories}
                    size={axoSize}
                  />
                </div>
              )}
            </div>
          </foreignObject>
        </svg>
      </div>

      {/* Subtle footer tip */}
      <div
        style={{
          padding: '8px 16px',
          fontSize: 12,
          color: 'var(--ink-secondary)',
          borderTop: '1px solid rgba(36, 49, 56, 0.06)',
          background: 'rgba(255, 255, 255, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <span>Açık bir adaya tıkla, aksolotlun yüzerek oraya gelsin! Bir üniteyi bitirince sıradaki açılır.</span>
        <span style={{ color: 'var(--ink-muted)' }}>MEB 2026–2027 Konu Sırası</span>
      </div>
    </div>
  );
};
