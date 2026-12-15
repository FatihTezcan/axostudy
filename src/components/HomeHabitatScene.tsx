import React, { useEffect, useRef, useState } from 'react';
import { Cookie, Heart, Pause, Play, Sparkles } from 'lucide-react';
import { GROWTH_THRESHOLDS, STAGE_LABELS, getGrowthStage } from '../data/gameData';
import type {
  EquippedAccessories,
  GrowthStage,
  HomeId,
  SpeciesId,
  YardItemId,
} from '../types';
import { AxolotlAvatar } from './AxolotlAvatar';
import { soundEngine } from '../utils/sound';

interface HomeHabitatSceneProps {
  species: SpeciesId;
  stage: GrowthStage;
  homeId: HomeId;
  yardLeft: YardItemId | null;
  yardRight: YardItemId | null;
  aquariumId: string;
  equippedTraits?: string[];
  equippedAccessories?: EquippedAccessories;
  height?: number;
  compact?: boolean;
  previewBadge?: string | null;
  /** Optional integrated feeding & growth bar right inside the habitat */
  showFeedBar?: boolean;
  /** Verilirse yuvaya tıklamak bunu çağırır (ör. Hazine'deki yuva sekmesini açmak için). */
  onHouseClick?: () => void;
  tokens?: number;
  growthXp?: number;
  onFeed?: () => void;
}

interface TrailBubble {
  id: number;
  xPct: number;
  yPct: number;
  size: number;
}

interface HeartFx {
  id: number;
  xPct: number;
  yPct: number;
  size: number;
  delay: number;
}

interface CrumbFx {
  id: number;
  xPct: number;
  yPct: number;
  dx: number;
  dy: number;
}

type ScenePhase =
  | 'orbit'
  | 'rest'
  | 'cookie-drop'
  | 'cookie-yum'
  | 'evo-enter'
  | 'evo-inside'
  | 'evo-exit';

const HABITAT_THEMES: Record<string, { sky: string; sand: string; sandEdge: string }> = {
  'aq-nilufer': {
    sky: 'linear-gradient(180deg, #DDF3F4 0%, #BCE5E7 68%, #9AD3D9 100%)',
    sand: '#F5E4C3',
    sandEdge: '#E8CF9F',
  },
  'aq-mercan': {
    sky: 'linear-gradient(180deg, #FCEEF2 0%, #F1D5DF 68%, #E2BAC9 100%)',
    sand: '#F7E5CA',
    sandEdge: '#E8CEAA',
  },
  'aq-gece': {
    sky: 'linear-gradient(180deg, #C9D8F2 0%, #9FB6E2 65%, #7E9AD0 100%)',
    sand: '#E4D8BE',
    sandEdge: '#CFC0A0',
  },
  'aq-sonbahar': {
    sky: 'linear-gradient(180deg, #F8F0DF 0%, #E7D9BE 68%, #D4C29F 100%)',
    sand: '#F2DEB8',
    sandEdge: '#DFC391',
  },
};

const CookieSvg: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
    <defs>
      <radialGradient id="cookieBase" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#F5CA8C" />
        <stop offset="65%" stopColor="#D99B52" />
        <stop offset="100%" stopColor="#B87634" />
      </radialGradient>
    </defs>
    <circle cx="20" cy="20" r="16" fill="url(#cookieBase)" stroke="#5D3247" strokeWidth="2.6" />
    <path
      d="M11 12 Q16 8 22 10"
      fill="none"
      stroke="rgba(255,244,224,0.6)"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    {/* Cute chocolate chips */}
    <circle cx="14" cy="16" r="2.5" fill="#5D3247" />
    <circle cx="25" cy="14" r="2.2" fill="#5D3247" />
    <circle cx="20" cy="23" r="2.7" fill="#5D3247" />
    <circle cx="13" cy="26" r="2" fill="#5D3247" />
    <circle cx="27" cy="24" r="2.3" fill="#5D3247" />
  </svg>
);

export const HomeHabitatScene: React.FC<HomeHabitatSceneProps> = ({
  species,
  stage,
  homeId,
  yardLeft,
  yardRight,
  aquariumId,
  equippedTraits = [],
  equippedAccessories,
  height = 290,
  compact = false,
  previewBadge = null,
  showFeedBar = false,
  onHouseClick,
  tokens = 0,
  growthXp = 0,
  onFeed,
}) => {
  const baseUrl = import.meta.env.BASE_URL;
  const theme = HABITAT_THEMES[aquariumId] || HABITAT_THEMES['aq-nilufer'];

  const [phase, setPhase] = useState<ScenePhase>('orbit');
  const [displayStage, setDisplayStage] = useState<GrowthStage>(stage);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const [actor, setActor] = useState({
    xPct: 50,
    yPct: 72,
    depth: 1,
    flipX: false,
    tilt: 0,
    scale: 1,
    opacity: 1,
    mode: 'swim' as 'swim' | 'stand',
  });

  const [cookie, setCookie] = useState<{ visible: boolean; xPct: number; yPct: number; rot: number }>({
    visible: false,
    xPct: 50,
    yPct: 8,
    rot: 0,
  });

  const [trailBubbles, setTrailBubbles] = useState<TrailBubble[]>([]);
  const [hearts, setHearts] = useState<HeartFx[]>([]);
  const [crumbs, setCrumbs] = useState<CrumbFx[]>([]);

  const angleRef = useRef(Math.PI * 0.5);
  const actorRef = useRef(actor);
  actorRef.current = actor;
  const phaseRef = useRef<ScenePhase>(phase);
  phaseRef.current = phase;
  const seqRafRef = useRef<number | null>(null);
  const fxIdRef = useRef(1);
  const lastBubbleTimeRef = useRef(0);

  // Sync displayStage with prop whenever NOT mid-evolution sequence
  useEffect(() => {
    if (
      phase !== 'cookie-drop' &&
      phase !== 'cookie-yum' &&
      phase !== 'evo-enter' &&
      phase !== 'evo-inside' &&
      phase !== 'evo-exit'
    ) {
      setDisplayStage(stage);
    }
  }, [stage, phase]);

  // Cleanup any running choreography on unmount
  useEffect(() => {
    return () => {
      if (seqRafRef.current) cancelAnimationFrame(seqRafRef.current);
    };
  }, []);

  // Peaceful 60fps 2.5D elliptical orbit around the house when phase === 'orbit'
  useEffect(() => {
    if (phase !== 'orbit') {
      if (phase === 'rest') {
        setActor({
          xPct: 50,
          yPct: 74,
          depth: 1,
          flipX: false,
          tilt: 0,
          scale: 1,
          opacity: 1,
          mode: 'stand',
        });
      }
      return;
    }

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      angleRef.current -= dt * 0.82;
      const theta = angleRef.current;

      const rx = compact ? 37 : 39;
      const ry = compact ? 18 : 19;
      const centerY = compact ? 55 : 54;

      const xPct = 50 + Math.cos(theta) * rx;
      const sinT = Math.sin(theta);
      const bob = Math.sin(now * 0.0048) * 2.4;
      const yPct = centerY + sinT * ry + bob;

      const vx = rx * sinT;
      const vy = -ry * Math.cos(theta);
      const flipX = vx < 0;
      const rawPitch = (Math.atan2(vy, Math.abs(vx) + 12) * 180) / Math.PI;
      const tilt = Math.max(-18, Math.min(18, rawPitch)) + Math.sin(now * 0.0052) * 3.2;

      const depth = sinT;
      const scale = 0.72 + ((depth + 1) / 2) * 0.34;

      setActor({
        xPct,
        yPct,
        depth,
        flipX,
        tilt,
        scale,
        opacity: 1,
        mode: 'swim',
      });

      if (now - lastBubbleTimeRef.current > 380) {
        lastBubbleTimeRef.current = now;
        const bid = fxIdRef.current++;
        const tailOffsetX = flipX ? 5 : -5;
        const bx = Math.max(8, Math.min(92, xPct + tailOffsetX + (Math.random() - 0.5) * 3));
        const by = Math.max(14, Math.min(86, yPct + 2));
        const bsize = 5 + Math.random() * 5;
        setTrailBubbles((prev) => [...prev.slice(-10), { id: bid, xPct: bx, yPct: by, size: bsize }]);
        window.setTimeout(() => {
          setTrailBubbles((prev) => prev.filter((b) => b.id !== bid));
        }, 950);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [phase, compact]);

  const spawnHearts = (cx: number, cy: number, count = 6) => {
    const batch: HeartFx[] = [];
    for (let i = 0; i < count; i++) {
      batch.push({
        id: fxIdRef.current++,
        xPct: cx + (Math.random() - 0.5) * 20,
        yPct: cy - 4 + (Math.random() - 0.5) * 10,
        size: 13 + Math.random() * 8,
        delay: i * 85,
      });
    }
    setHearts((prev) => [...prev, ...batch]);
    window.setTimeout(() => {
      const ids = new Set(batch.map((h) => h.id));
      setHearts((prev) => prev.filter((h) => !ids.has(h.id)));
    }, 1500);
  };

  const spawnCrumbs = (cx: number, cy: number) => {
    const batch: CrumbFx[] = [
      { id: fxIdRef.current++, xPct: cx, yPct: cy, dx: -22, dy: -18 },
      { id: fxIdRef.current++, xPct: cx, yPct: cy, dx: 24, dy: -16 },
      { id: fxIdRef.current++, xPct: cx, yPct: cy, dx: -16, dy: 16 },
      { id: fxIdRef.current++, xPct: cx, yPct: cy, dx: 18, dy: 14 },
    ];
    setCrumbs((prev) => [...prev, ...batch]);
    window.setTimeout(() => {
      const ids = new Set(batch.map((c) => c.id));
      setCrumbs((prev) => prev.filter((c) => !ids.has(c.id)));
    }, 700);
  };

  const isAnimatingFeed =
    phase !== 'orbit' && phase !== 'rest';

  const handleFeedCookie = () => {
    if (!onFeed || isAnimatingFeed || tokens < 15) return;

    const prevStage = getGrowthStage(growthXp);
    const nextXp = growthXp + 30;
    const nextStage = getGrowthStage(nextXp);
    const willEvolve = nextStage > prevStage;

    // Lock current visual stage until the house-evolution reveal moment!
    setDisplayStage(prevStage);
    onFeed();

    if (seqRafRef.current) cancelAnimationFrame(seqRafRef.current);

    const startActor = { ...actorRef.current };
    const catchX = 50 + (Math.random() > 0.5 ? 10 : -10);
    const catchY = 54;
    const doorX = 50;
    const doorY = 74;

    const dropDur = 680;
    const yumDur = 840;
    const enterDur = 820;
    const insideDur = 1350;
    const exitDur = 1450;

    let catchFired = false;
    let enterFired = false;
    let insideFired = false;
    let stageSwapped = false;
    let exitFired = false;

    const t0 = performance.now();
    const easeOutCubic = (u: number) => 1 - Math.pow(1 - u, 3);
    const easeInOutSine = (u: number) => -(Math.cos(Math.PI * u) - 1) / 2;

    setPhase('cookie-drop');
    setStatusBanner(null);

    const step = (now: number) => {
      const elapsed = now - t0;

      // PHASE 1: Cookie drops from top, axolotl darts eagerly to intercept & catch it!
      if (elapsed < dropDur) {
        const u = elapsed / dropDur;
        const eu = easeInOutSine(u);
        const cookieY = 6 + (catchY - 6) * easeOutCubic(u);
        const cookieRot = Math.sin(u * Math.PI * 3) * 18;
        setCookie({ visible: true, xPct: catchX, yPct: cookieY, rot: cookieRot });

        const ax = startActor.xPct + (catchX - startActor.xPct) * eu;
        const ay = startActor.yPct + (catchY - startActor.yPct) * eu;
        const dx = catchX - startActor.xPct;
        const dy = catchY - startActor.yPct;
        const flipX = dx < -1;
        const rawTilt = (Math.atan2(dy, Math.abs(dx) + 20) * 180) / Math.PI;
        setActor({
          xPct: ax,
          yPct: ay,
          depth: 1,
          flipX,
          tilt: Math.max(-22, Math.min(22, rawTilt)),
          scale: startActor.scale + (1.05 - startActor.scale) * eu,
          opacity: 1,
          mode: 'swim',
        });

        seqRafRef.current = requestAnimationFrame(step);
        return;
      }

      // PHASE 2: CHOMP! Cookie caught -> crumbs + floating pink hearts + happy bounce!
      const yumElapsed = elapsed - dropDur;
      if (yumElapsed < yumDur) {
        if (!catchFired) {
          catchFired = true;
          setPhase('cookie-yum');
          setCookie({ visible: false, xPct: catchX, yPct: catchY, rot: 0 });
          soundEngine.playFeed();
          spawnCrumbs(catchX, catchY);
          spawnHearts(catchX, catchY, 7);
          setStatusBanner('+30 Büyüme! Çok lezzetliydi ♥');
        }
        const u = yumElapsed / yumDur;
        const bounce = Math.sin(u * Math.PI * 2) * 5;
        setActor({
          xPct: catchX,
          yPct: catchY + bounce * 0.5,
          depth: 1,
          flipX: false,
          tilt: Math.sin(u * Math.PI * 2) * 6,
          scale: 1.06 + Math.sin(u * Math.PI) * 0.08,
          opacity: 1,
          mode: 'stand',
        });

        seqRafRef.current = requestAnimationFrame(step);
        return;
      }

      // If NOT evolving, smoothly return to peaceful house orbit!
      if (!willEvolve) {
        setStatusBanner(null);
        angleRef.current = Math.PI * 0.45;
        setPhase('orbit');
        return;
      }

      // PHASE 3 (EVOLUTION): Swim/hop straight into the house door!
      const enterElapsed = elapsed - dropDur - yumDur;
      if (enterElapsed < enterDur) {
        if (!enterFired) {
          enterFired = true;
          setPhase('evo-enter');
          soundEngine.playSplash(1.05);
          setStatusBanner('Büyüme zamanı! Yuvasına giriyor… ✨');
        }
        const u = enterElapsed / enterDur;
        const eu = easeInOutSine(u);
        const ax = catchX + (doorX - catchX) * eu;
        const ay = catchY + (doorY - catchY) * eu;
        const shrink = 1.04 - eu * 0.72;
        const alpha = u < 0.55 ? 1 : Math.max(0, 1 - (u - 0.55) / 0.45);
        setActor({
          xPct: ax,
          yPct: ay,
          depth: 0.4,
          flipX: doorX < catchX,
          tilt: 0,
          scale: shrink,
          opacity: alpha,
          mode: 'swim',
        });

        seqRafRef.current = requestAnimationFrame(step);
        return;
      }

      // PHASE 4 (EVOLUTION): Inside the house -> house wobbles, glows & shoots stars!
      const insideElapsed = elapsed - dropDur - yumDur - enterDur;
      if (insideElapsed < insideDur) {
        if (!insideFired) {
          insideFired = true;
          setPhase('evo-inside');
          soundEngine.playBubbles();
          setStatusBanner('Yuvada bir şeyler oluyor… ✨');
        }
        if (insideElapsed > insideDur * 0.55 && !stageSwapped) {
          stageSwapped = true;
          setDisplayStage(nextStage);
        }
        setActor({
          xPct: doorX,
          yPct: doorY,
          depth: -0.2,
          flipX: false,
          tilt: 0,
          scale: 0.3,
          opacity: 0,
          mode: 'stand',
        });

        seqRafRef.current = requestAnimationFrame(step);
        return;
      }

      // PHASE 5 (EVOLUTION): Emerge proudly out of the house in the NEW evolved stage!
      const exitElapsed = elapsed - dropDur - yumDur - enterDur - insideDur;
      if (exitElapsed < exitDur) {
        if (!exitFired) {
          exitFired = true;
          setDisplayStage(nextStage);
          setPhase('evo-exit');
          soundEngine.playHatchCelebration();
          spawnHearts(doorX, doorY - 12, 9);
          setStatusBanner(`Evrimleşti! ${STAGE_LABELS[nextStage].name} oldu! 🎉`);
        }
        const u = exitElapsed / exitDur;
        const popT = Math.min(1, u / 0.38);
        const popScale =
          popT < 0.75
            ? 0.35 + (popT / 0.75) * 0.82
            : 1.17 - ((popT - 0.75) / 0.25) * 0.13;
        const hopY = popT < 1 ? -Math.sin(popT * Math.PI) * 10 : Math.sin((u - 0.38) * Math.PI * 3) * 2.5;
        setActor({
          xPct: doorX,
          yPct: doorY - 2 + hopY,
          depth: 1,
          flipX: false,
          tilt: 0,
          scale: popScale,
          opacity: Math.min(1, popT * 2),
          mode: 'stand',
        });

        seqRafRef.current = requestAnimationFrame(step);
        return;
      }

      // Complete! Resume swimming proudly around the house in the new stage!
      setStatusBanner(null);
      angleRef.current = Math.PI * 0.5;
      setPhase('orbit');
    };

    seqRafRef.current = requestAnimationFrame(step);
  };

  const handleToggleSwim = () => {
    if (isAnimatingFeed) return;
    soundEngine.playSplash(phase === 'orbit' ? 1.15 : 0.95);
    setPhase((p) => (p === 'orbit' ? 'rest' : 'orbit'));
  };

  const isInFront = actor.depth >= -0.04;
  const axoBaseSize = compact
    ? displayStage === 1
      ? 68
      : displayStage === 2
      ? 78
      : 86
    : displayStage === 1
    ? 82
    : displayStage === 2
    ? 94
    : 106;
  const houseSize = compact ? Math.round(height * 0.72) : Math.round(height * 0.76);
  const yardSize = compact ? Math.round(height * 0.36) : Math.round(height * 0.39);

  // Growth progress math for integrated feed bar
  const actualStage = getGrowthStage(growthXp);
  const nextThreshold =
    actualStage === 1
      ? GROWTH_THRESHOLDS.stage2
      : actualStage === 2
      ? GROWTH_THRESHOLDS.stage3
      : GROWTH_THRESHOLDS.stage3;
  const prevThreshold =
    actualStage === 1 ? 0 : actualStage === 2 ? GROWTH_THRESHOLDS.stage2 : GROWTH_THRESHOLDS.stage3;
  const progressPct =
    actualStage === 3
      ? 100
      : Math.min(100, Math.round(((growthXp - prevThreshold) / (nextThreshold - prevThreshold)) * 100));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: showFeedBar ? 12 : 0 }}>
      <div
        style={{
          position: 'relative',
          width: '100%',
          height,
          borderRadius: 20,
          overflow: 'hidden',
          background: theme.sky,
          border: '1px solid var(--border-hairline)',
          userSelect: 'none',
        }}
      >
        {/* Subtle underwater light shafts */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'repeating-linear-gradient(112deg, transparent 0, transparent 42px, rgba(255,255,255,0.22) 64px, transparent 88px)',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        />

        {/* Soft curved seabed sand floor */}
        <svg
          viewBox="0 0 400 120"
          preserveAspectRatio="none"
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            width: '100%',
            height: '38%',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        >
          <path
            d="M0 44 Q110 18, 210 34 T400 28 L400 120 L0 120 Z"
            fill={theme.sandEdge}
            opacity="0.72"
          />
          <path d="M0 58 Q140 34, 240 50 T400 44 L400 120 L0 120 Z" fill={theme.sand} />
        </svg>

        {/* Ambient gently rising lagoon bubbles */}
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1 }}>
          {[
            { left: '14%', bottom: '28%', s: 7, d: '3.6s', delay: '0s' },
            { left: '84%', bottom: '32%', s: 9, d: '4.2s', delay: '1.1s' },
            { left: '54%', bottom: '68%', s: 6, d: '3.2s', delay: '0.6s' },
          ].map((b, i) => (
            <span
              key={i}
              style={{
                position: 'absolute',
                left: b.left,
                bottom: b.bottom,
                width: b.s,
                height: b.s,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.55)',
                border: '1px solid rgba(255,255,255,0.85)',
                animationName: 'bubble-rise',
                animationDuration: b.d,
                animationTimingFunction: 'ease-out',
                animationIterationCount: 'infinite',
                animationDelay: b.delay,
              }}
            />
          ))}
        </div>

        {/* Magical Golden-Aqua Glow Behind House during Evolution! */}
        {(phase === 'evo-inside' || phase === 'evo-exit') && (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: '50%',
              bottom: '8%',
              width: houseSize * 1.15,
              height: houseSize * 1.15,
              transform: 'translateX(-50%)',
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(255, 242, 166, 0.85) 0%, rgba(120, 238, 224, 0.48) 52%, transparent 74%)',
              filter: 'blur(10px)',
              zIndex: 3,
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Shimmering Stars Shooting Out of House during Inside-House Evolution */}
        {phase === 'evo-inside' && (
          <div aria-hidden="true" style={{ position: 'absolute', inset: 0, zIndex: 9, pointerEvents: 'none' }}>
            {[38, 45, 50, 56, 62].map((lx, i) => (
              <span
                key={i}
                style={{
                  position: 'absolute',
                  left: `${lx}%`,
                  top: '36%',
                  color: i % 2 === 0 ? '#FFD75E' : '#6CEAD8',
                  animationName: 'evo-star-burst',
                  animationDuration: '1.05s',
                  animationTimingFunction: 'ease-out',
                  animationIterationCount: 'infinite',
                  animationDelay: `${i * 0.16}s`,
                }}
              >
                <Sparkles size={16 + (i % 2) * 6} />
              </span>
            ))}
          </div>
        )}

        {/* LEFT YARD ADD-ON */}
        {yardLeft && (
          <img
            src={`${baseUrl}sprites/yard/${yardLeft}.png`}
            alt="Sol bahçe eklentisi"
            draggable={false}
            style={{
              position: 'absolute',
              left: compact ? '6%' : '9%',
              bottom: '10%',
              width: yardSize,
              height: yardSize,
              objectFit: 'contain',
              zIndex: 5,
              filter: 'drop-shadow(0 4px 6px rgba(32, 54, 62, 0.16))',
              pointerEvents: 'none',
            }}
          />
        )}

        {/* CENTER AXOLOTL HOUSE (Wobbles happily while evolving inside!) */}
        <img
          src={`${baseUrl}sprites/homes/${homeId}.png`}
          alt="Aksolotl yuvası"
          draggable={false}
          className={phase === 'evo-inside' ? 'house-evo-active' : ''}
          onClick={onHouseClick}
          onKeyDown={
            onHouseClick
              ? (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onHouseClick();
                  }
                }
              : undefined
          }
          role={onHouseClick ? 'button' : undefined}
          tabIndex={onHouseClick ? 0 : undefined}
          title={onHouseClick ? 'Yuvayı süsle' : undefined}
          style={{
            position: 'absolute',
            left: '50%',
            bottom: '9%',
            transform: phase === 'evo-inside' ? undefined : 'translateX(-50%)',
            width: houseSize,
            height: houseSize,
            objectFit: 'contain',
            zIndex: 4,
            filter:
              phase === 'evo-inside'
                ? 'drop-shadow(0 0 18px rgba(255, 224, 120, 0.7))'
                : 'drop-shadow(0 8px 12px rgba(28, 52, 62, 0.18))',
            pointerEvents: onHouseClick ? 'auto' : 'none',
            cursor: onHouseClick ? 'pointer' : undefined,
          }}
        />

        {/* RIGHT YARD ADD-ON */}
        {yardRight && (
          <img
            src={`${baseUrl}sprites/yard/${yardRight}.png`}
            alt="Sağ bahçe eklentisi"
            draggable={false}
            style={{
              position: 'absolute',
              right: compact ? '6%' : '9%',
              bottom: '10%',
              width: yardSize,
              height: yardSize,
              objectFit: 'contain',
              zIndex: 5,
              filter: 'drop-shadow(0 4px 6px rgba(32, 54, 62, 0.16))',
              pointerEvents: 'none',
            }}
          />
        )}

        {/* FALLING COOKIE */}
        {cookie.visible && (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: `${cookie.xPct}%`,
              top: `${cookie.yPct}%`,
              transform: `translate(-50%, -50%) rotate(${cookie.rot}deg)`,
              zIndex: 10,
              pointerEvents: 'none',
              filter: 'drop-shadow(0 4px 6px rgba(60, 40, 20, 0.25))',
            }}
          >
            <CookieSvg size={compact ? 30 : 36} />
          </div>
        )}

        {/* COOKIE CRUMB PARTICLES */}
        {crumbs.map((c) => (
          <span
            key={c.id}
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: `${c.xPct}%`,
              top: `${c.yPct}%`,
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: '#D99B52',
              border: '1px solid #5D3247',
              zIndex: 11,
              pointerEvents: 'none',
              ['--cx' as string]: `${c.dx}px`,
              ['--cy' as string]: `${c.dy}px`,
              animationName: 'habitat-crumb-pop',
              animationDuration: '0.62s',
              animationTimingFunction: 'ease-out',
              animationFillMode: 'forwards',
            }}
          />
        ))}

        {/* FLOATING CORAL-PINK HEARTS ON COOKIE CATCH & EVOLUTION */}
        {hearts.map((h) => (
          <span
            key={h.id}
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: `${h.xPct}%`,
              top: `${h.yPct}%`,
              zIndex: 11,
              pointerEvents: 'none',
              animationName: 'habitat-heart-rise',
              animationDuration: '1.25s',
              animationTimingFunction: 'ease-out',
              animationDelay: `${h.delay}ms`,
              animationFillMode: 'forwards',
              opacity: 0,
            }}
          >
            <Heart size={h.size} fill="#F26B8A" color="#B53856" strokeWidth={2} />
          </span>
        ))}

        {/* TRAILING SWIM BUBBLES */}
        {trailBubbles.map((b) => (
          <span
            key={b.id}
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: `${b.xPct}%`,
              top: `${b.yPct}%`,
              width: b.size,
              height: b.size,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.68)',
              border: '1px solid rgba(255,255,255,0.95)',
              zIndex: isInFront ? 7 : 2,
              pointerEvents: 'none',
              animationName: 'bubble-rise',
              animationDuration: '0.92s',
              animationTimingFunction: 'ease-out',
              animationFillMode: 'forwards',
            }}
          />
        ))}

        {/* ORBITAL SWIMMING / CATCHING / EVOLVING AXOLOTL */}
        <div
          onClick={handleToggleSwim}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleToggleSwim();
            }
          }}
          title={phase === 'orbit' ? 'Evin önünde dinlensin' : 'Evin etrafında yüzsün'}
          aria-label="Aksolotlun yuvada"
          style={{
            position: 'absolute',
            left: `${actor.xPct}%`,
            top: `${actor.yPct}%`,
            zIndex: isInFront ? 8 : 2,
            cursor: isAnimatingFeed ? 'default' : 'pointer',
            transform: `translate(-50%, -50%) scale(${actor.scale}) scaleX(${actor.flipX ? -1 : 1}) rotate(${actor.tilt}deg)`,
            opacity: actor.opacity * (isInFront ? 1 : 0.92),
            transition:
              phase === 'rest'
                ? 'left 0.45s ease, top 0.45s ease, transform 0.45s ease, opacity 0.25s ease'
                : 'none',
          }}
        >
          <AxolotlAvatar
            species={species}
            stage={displayStage}
            mode={actor.mode}
            equippedTraits={equippedTraits}
            equippedAccessories={equippedAccessories}
            size={axoBaseSize}
            idleAnimate={phase === 'rest'}
          />
        </div>

        {/* Swim / Rest Toggle Pill */}
        <button
          type="button"
          onClick={handleToggleSwim}
          disabled={isAnimatingFeed}
          style={{
            position: 'absolute',
            top: 10,
            right: 10,
            zIndex: 12,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            padding: '4px 10px',
            borderRadius: 999,
            border: '1px solid rgba(36, 49, 56, 0.14)',
            background: 'rgba(255, 255, 255, 0.88)',
            backdropFilter: 'blur(4px)',
            color: '#1F5C66',
            fontSize: 11.5,
            fontWeight: 800,
          }}
        >
          {phase === 'orbit' ? <Pause size={11} /> : <Play size={11} />}
          {phase === 'orbit' ? 'Durdur' : 'Yüzdür'}
        </button>

        {/* Celebratory Status Banner during Cookie Catch & House Evolution */}
        {statusBanner && (
          <div
            className="animate-pop-in"
            role="status"
            style={{
              position: 'absolute',
              top: 10,
              left: 10,
              zIndex: 13,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 12px',
              borderRadius: 999,
              background: 'rgba(255, 255, 255, 0.95)',
              border: '1px solid rgba(42, 131, 142, 0.28)',
              color: '#1A535C',
              fontSize: 12.5,
              fontWeight: 800,
              boxShadow: '0 4px 12px rgba(20, 50, 58, 0.12)',
            }}
          >
            <Sparkles size={13} color="#D48D28" />
            {statusBanner}
          </div>
        )}

        {/* Hover Preview Pill */}
        {previewBadge && !statusBanner && (
          <span
            style={{
              position: 'absolute',
              bottom: 10,
              left: 10,
              zIndex: 12,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: 11,
              fontWeight: 800,
              padding: '3px 9px',
              borderRadius: 999,
              background: 'rgba(255,255,255,0.92)',
              color: '#1F5C66',
              border: '1px solid rgba(36, 49, 56, 0.14)',
            }}
          >
            <Sparkles size={11} />
            Önizleme: {previewBadge}
          </span>
        )}
      </div>

      {/* Integrated Cookie-Feeding & Growth Control Bar right beneath the house! */}
      {showFeedBar && onFeed && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            padding: '12px 14px',
            borderRadius: 15,
            background: 'var(--bg-ground)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div style={{ flex: '1 1 200px', minWidth: 160 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 12.5,
                fontWeight: 800,
                color: 'var(--ink-primary)',
                marginBottom: 5,
              }}
            >
              <span>{STAGE_LABELS[displayStage].name}</span>
              <span className="tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
                {actualStage === 3 ? 'Final Evre ★' : `${growthXp} / ${nextThreshold} puan`}
              </span>
            </div>
            <div
              style={{
                height: 8,
                borderRadius: 999,
                background: 'var(--bg-subtle)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${progressPct}%`,
                  height: '100%',
                  background: 'var(--brand-teal)',
                  borderRadius: 999,
                  transition: 'width 0.4s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />
            </div>
          </div>

          <button
            type="button"
            className="btn-primary"
            onClick={handleFeedCookie}
            disabled={isAnimatingFeed || tokens < 15}
            style={{ padding: '9px 18px', fontSize: 13.5, flexShrink: 0 }}
          >
            <Cookie size={16} />
            {isAnimatingFeed
              ? phase === 'evo-enter' || phase === 'evo-inside' || phase === 'evo-exit'
                ? 'Evrimleşiyor… ✨'
                : 'Kurabiyeyi Yiyor… ♥'
              : 'Kurabiye Ver · Besle (15 Token)'}
          </button>
        </div>
      )}
    </div>
  );
};
