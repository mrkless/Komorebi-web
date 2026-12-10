import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, Flower2, Leaf, Sparkles } from 'lucide-react';
import { CurrencyFormatter } from '../domain/currencyFormatter';
import {
  PASTEL_COLOR_KEYS,
  PastelColorKey,
  PlantType,
  PokoMood,
  toPastelSwatch,
} from '../types/models';

const FULLSCREEN_LEAVES = [
  { x: 8, scale: 0.95, dur: 17.5, delay: -2.0, drift: 16, kind: 0 },
  { x: 21, scale: 0.85, dur: 20.5, delay: -9.4, drift: -14, kind: 1 },
  { x: 34, scale: 1.0, dur: 18.2, delay: -5.1, drift: 18, kind: 2 },
  { x: 48, scale: 0.88, dur: 22.0, delay: -14.8, drift: -16, kind: 0 },
  { x: 61, scale: 0.96, dur: 19.0, delay: -7.2, drift: 14, kind: 3 },
  { x: 74, scale: 0.84, dur: 21.4, delay: -16.3, drift: -15, kind: 1 },
  { x: 86, scale: 1.02, dur: 16.8, delay: -3.6, drift: 15, kind: 0 },
  { x: 93, scale: 0.88, dur: 20.0, delay: -11.5, drift: -12, kind: 2 },
  { x: 14, scale: 0.9, dur: 23.0, delay: -18.2, drift: 12, kind: 3 },
];

const FULLSCREEN_FIREFLIES = [
  { x: 10, y: 18, scale: 1.0, dur: 7.4, delay: -0.8 },
  { x: 24, y: 42, scale: 0.85, dur: 8.8, delay: -3.1 },
  { x: 38, y: 74, scale: 1.1, dur: 7.9, delay: -5.4 },
  { x: 52, y: 24, scale: 0.9, dur: 9.2, delay: -1.5 },
  { x: 66, y: 54, scale: 1.05, dur: 8.1, delay: -4.2 },
  { x: 78, y: 20, scale: 0.88, dur: 9.5, delay: -2.6 },
  { x: 88, y: 46, scale: 1.12, dur: 7.6, delay: -6.1 },
  { x: 82, y: 78, scale: 0.92, dur: 8.6, delay: -3.9 },
  { x: 18, y: 80, scale: 0.95, dur: 8.4, delay: -4.8 },
  { x: 46, y: 52, scale: 0.85, dur: 9.0, delay: -1.9 },
  { x: 94, y: 66, scale: 1.0, dur: 7.8, delay: -5.7 },
];

const BANNER_MOTES = [
  { x: 10, y: 22, scale: 0.95, delay: 0 },
  { x: 26, y: 54, scale: 0.85, delay: 0.7 },
  { x: 44, y: 26, scale: 1.0, delay: 1.4 },
  { x: 64, y: 48, scale: 0.9, delay: 2.0 },
  { x: 82, y: 64, scale: 0.95, delay: 0.5 },
  { x: 18, y: 76, scale: 0.82, delay: 1.6 },
  { x: 58, y: 78, scale: 0.88, delay: 2.3 },
  { x: 88, y: 20, scale: 0.9, delay: 1.1 },
];

function renderLeafSvg(
  key: number,
  kind: number,
  style: React.CSSProperties,
  season: 'SPRING' | 'SUMMER' | 'AUTUMN' | 'WINTER' = 'SUMMER',
) {
  if (season === 'WINTER') {
    const size = kind % 2 === 0 ? 9 : 7;
    return (
      <div
        key={key}
        style={{
          ...style,
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: '9999px',
          backgroundColor: 'rgba(232, 245, 255, 0.9)',
          boxShadow: '0 0 6px rgba(186, 224, 248, 0.85)',
        }}
        className="absolute will-change-transform"
      />
    );
  }

  const fill =
    season === 'SPRING'
      ? kind === 0
        ? 'rgba(232,126,158,0.92)'
        : kind === 1
          ? 'rgba(244,164,188,0.92)'
          : kind === 2
            ? 'rgba(218,108,142,0.88)'
            : 'rgba(116,176,114,0.86)'
      : season === 'AUTUMN'
        ? kind === 0
          ? 'rgba(207,96,42,0.92)'
          : kind === 1
            ? 'rgba(222,144,48,0.92)'
            : kind === 2
              ? 'rgba(182,58,50,0.9)'
              : 'rgba(168,112,44,0.88)'
        : kind === 0
          ? 'rgba(58,132,74,0.92)'
          : kind === 1
            ? 'rgba(98,168,94,0.9)'
            : kind === 2
              ? 'rgba(204,152,48,0.9)'
              : 'rgba(216,120,136,0.88)';

  return (
    <svg
      key={key}
      viewBox="0 0 24 14"
      style={{
        filter: 'drop-shadow(0 1px 2px rgba(24, 38, 26, 0.18))',
        ...style,
      }}
      className="absolute will-change-transform"
    >
      <path d="M2,7 Q12,1 22,7 Q12,13 2,7 Z" fill={fill} />
      {kind !== 3 && season !== 'SPRING' && (
        <path
          d="M3,7 L20,7"
          stroke="rgba(255,253,246,0.72)"
          strokeWidth="1"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export const MeadowFloatingMotes: React.FC<{
  isLanternNight: boolean;
  variant?: 'banner' | 'fullscreen';
  season?: 'SPRING' | 'SUMMER' | 'AUTUMN' | 'WINTER';
  className?: string;
}> = ({ isLanternNight, variant = 'banner', season = 'SUMMER', className = '' }) => {
  if (variant === 'fullscreen') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      >
        {isLanternNight
          ? FULLSCREEN_FIREFLIES.map((f, idx) => (
              <div
                key={idx}
                style={{
                  left: `${f.x}%`,
                  top: `${f.y}%`,
                  animation: `firefly-wander ${f.dur}s ease-in-out ${f.delay}s infinite`,
                }}
                className="absolute will-change-transform"
              >
                <div
                  className="rounded-full flex items-center justify-center"
                  style={{
                    width: `${22 * f.scale}px`,
                    height: `${22 * f.scale}px`,
                    background:
                      'radial-gradient(circle, rgba(255,222,125,0.68) 0%, rgba(246,177,68,0.24) 48%, transparent 74%)',
                  }}
                >
                  <div
                    className="rounded-full"
                    style={{
                      width: `${5 * f.scale}px`,
                      height: `${5 * f.scale}px`,
                      backgroundColor: '#FFF7D6',
                      boxShadow: '0 0 8px rgba(255,222,125,0.9)',
                    }}
                  />
                </div>
              </div>
            ))
          : FULLSCREEN_LEAVES.map((l, idx) =>
              renderLeafSvg(
                idx,
                l.kind,
                {
                  left: `${l.x}%`,
                  top: 0,
                  width: `${18 * l.scale}px`,
                  height: `${11.5 * l.scale}px`,
                  '--drift-x': `${l.drift}px`,
                  animation: `leaf-fall-sway ${l.dur}s linear ${l.delay}s infinite`,
                } as React.CSSProperties,
                season,
              ),
            )}
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {BANNER_MOTES.map((m, idx) =>
        isLanternNight ? (
          <div
            key={idx}
            style={{
              left: `${m.x}%`,
              top: `${m.y}%`,
              animation: `firefly-pulse ${3.8 + (idx % 3) * 0.9}s ease-in-out ${m.delay}s infinite`,
            }}
            className="absolute"
          >
            <div
              className="rounded-full flex items-center justify-center"
              style={{
                width: `${20 * m.scale}px`,
                height: `${20 * m.scale}px`,
                background:
                  'radial-gradient(circle, rgba(255,220,128,0.65) 0%, rgba(245,167,66,0.22) 48%, transparent 74%)',
              }}
            >
              <div
                className="rounded-full"
                style={{
                  width: `${4.8 * m.scale}px`,
                  height: `${4.8 * m.scale}px`,
                  backgroundColor: '#FFF6D0',
                }}
              />
            </div>
          </div>
        ) : (
          renderLeafSvg(
            idx,
            idx % 4,
            {
              left: `${m.x}%`,
              top: `${m.y}%`,
              width: `${14 * m.scale}px`,
              height: `${9 * m.scale}px`,
              animation: `mote-drift-day ${6.2 + (idx % 3) * 1.4}s ease-in-out ${m.delay}s infinite alternate`,
            },
            season,
          )
        ),
      )}
    </div>
  );
};

export const LanternLampGlowBackdrop: React.FC<{ isLanternNight: boolean }> = ({
  isLanternNight,
}) => {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      {isLanternNight ? (
        <>
          <div
            className="absolute -top-24 -right-24 w-[520px] h-[520px] rounded-full animate-glow-pulse"
            style={{
              background:
                'radial-gradient(circle, rgba(246,183,86,0.22) 0%, rgba(217,135,54,0.09) 45%, transparent 72%)',
            }}
          />
          <div
            className="absolute top-[36%] -left-24 w-[440px] h-[440px] rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(232,158,74,0.10) 0%, transparent 70%)',
            }}
          />
        </>
      ) : (
        <>
          <div
            className="absolute -top-28 -right-20 w-[560px] h-[560px] rounded-full animate-glow-pulse"
            style={{
              background:
                'radial-gradient(circle, rgba(255,240,184,0.50) 0%, rgba(226,241,216,0.22) 50%, transparent 75%)',
            }}
          />
          <div
            className="absolute top-0 right-16 w-48 h-[420px] -rotate-[22deg] origin-top"
            style={{
              background:
                'linear-gradient(to bottom, rgba(255,248,214,0.30), transparent)',
            }}
          />
          <div
            className="absolute top-0 right-[38%] w-32 h-[340px] -rotate-[26deg] origin-top"
            style={{
              background:
                'linear-gradient(to bottom, rgba(255,248,214,0.22), transparent)',
            }}
          />
        </>
      )}
    </div>
  );
};

export const SwingingLanternToggle: React.FC<{
  isLanternNight: boolean;
  onToggle: () => void;
  className?: string;
}> = ({ isLanternNight, onToggle, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const lanternGlowId = `lanternGlow-${uid}`;
  const lanternBodyId = `lanternBody-${uid}`;
  const lanternCoreId = `lanternCore-${uid}`;
  const sunGlowId = `sunGlow-${uid}`;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isLanternNight}
      aria-label={
        isLanternNight
          ? 'Lantern Night theme active, tap to switch to Meadow Day'
          : 'Meadow Day theme active, tap to switch to Lantern Night'
      }
      onClick={onToggle}
      className={`relative flex items-center justify-center w-12 h-12 rounded-full border transition-all duration-200 cursor-pointer shrink-0 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
        isLanternNight
          ? 'bg-[#2B2016]/95 border-[#F5BA62]/75 shadow-[0_0_16px_rgba(245,186,98,0.28)]'
          : 'bg-[var(--surface-card)]/95 border-[var(--outline-variant)] shadow-sm'
      } ${className}`}
    >
      <svg viewBox="0 0 36 36" className="w-8 h-8 animate-ghibli-sway">
        {isLanternNight ? (
          <>
            <defs>
              <radialGradient id={lanternGlowId} cx="50%" cy="54%" r="50%">
                <stop offset="0%" stopColor="#FFE9A3" stopOpacity="0.85" />
                <stop offset="50%" stopColor="#F5A638" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#F5A43C" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={lanternBodyId} cx="50%" cy="46%" r="56%">
                <stop offset="0%" stopColor="#FFFBE0" />
                <stop offset="48%" stopColor="#FFD269" />
                <stop offset="100%" stopColor="#E68627" />
              </radialGradient>
              <radialGradient id={lanternCoreId} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#FFE185" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Warm ambient glow */}
            <circle cx="18" cy="19" r="16.5" fill={`url(#${lanternGlowId})`} />

            {/* Hanging ring & cord */}
            <circle cx="18" cy="3.6" r="1.6" fill="none" stroke="#E8C27A" strokeWidth="1.3" />
            <line x1="18" y1="5.2" x2="18" y2="8.2" stroke="#D8B476" strokeWidth="1.5" strokeLinecap="round" />

            {/* Wooden top cap */}
            <path d="M11.5,8.2 Q18,6.6 24.5,8.2 L23.5,10.5 L12.5,10.5 Z" fill="#5A391E" />

            {/* Glowing paper lantern body */}
            <rect x="8.5" y="10" width="19" height="16.2" rx="7.5" fill={`url(#${lanternBodyId})`} stroke="#C9721B" strokeWidth="0.8" />

            {/* Inner candle flame glow */}
            <ellipse cx="18" cy="18.2" rx="5.5" ry="5.5" fill={`url(#${lanternCoreId})`} />
            <path d="M18,14.8 Q20,17.5 18,19.8 Q16,17.5 18,14.8 Z" fill="#FFFDF2" />

            {/* Curved bamboo ribs */}
            <path d="M9.4,14.2 Q18,15.4 26.6,14.2" fill="none" stroke="#BA6718" strokeOpacity="0.45" strokeWidth="0.9" />
            <path d="M9.0,18.2 Q18,19.4 27.0,18.2" fill="none" stroke="#BA6718" strokeOpacity="0.45" strokeWidth="0.9" />
            <path d="M9.5,22.2 Q18,23.2 26.5,22.2" fill="none" stroke="#BA6718" strokeOpacity="0.45" strokeWidth="0.9" />

            {/* Wooden bottom rim */}
            <rect x="11.5" y="25.6" width="13" height="2.4" rx="1.1" fill="#5A391E" />

            {/* Gold tassel */}
            <circle cx="18" cy="29.1" r="1.1" fill="#F5BA62" />
            <path d="M18,29.8 L16.9,33.5 M18,29.8 L18,34 M18,29.8 L19.1,33.5" stroke="#F5BA62" strokeWidth="1.2" strokeLinecap="round" />
          </>
        ) : (
          <>
            <defs>
              <radialGradient id={sunGlowId} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FDE598" />
                <stop offset="60%" stopColor="#F2BE54" />
                <stop offset="100%" stopColor="#F2BE54" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="18" cy="18" r="15" fill={`url(#${sunGlowId})`} />
            <circle cx="18" cy="18" r="8" fill="#E3A22F" />
            {Array.from({ length: 8 }).map((_, i) => {
              const rad = (i * 45 * Math.PI) / 180;
              const x1 = 18 + Math.cos(rad) * 10;
              const y1 = 18 + Math.sin(rad) * 10;
              const x2 = 18 + Math.cos(rad) * 13.6;
              const y2 = 18 + Math.sin(rad) * 13.6;
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#C58216"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              );
            })}
          </>
        )}
      </svg>
    </button>
  );
};

export const GhibliSpiritMascot: React.FC<{
  isLanternNight: boolean;
  isExcited?: boolean;
  mood?: PokoMood;
  size?: number;
  className?: string;
}> = ({ isLanternNight, isExcited = false, mood = 'CALM', size = 44, className = '' }) => {
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    let active = true;
    const interval = window.setInterval(() => {
      if (!active) return;
      setBlinking(true);
      window.setTimeout(() => {
        if (active) setBlinking(false);
      }, 150);
    }, 3600);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  const showHappyEyes = isExcited || mood === 'HAPPY';
  const bodyColor = isLanternNight ? '#F6EAD4' : '#FAF6EC';
  const bodyBorder = isLanternNight ? '#F5BA62' : '#47724F';
  const stemColor = isLanternNight ? '#97CA9C' : '#3E6F49';
  const leafColor = isLanternNight ? '#97CA9C' : '#569463';

  return (
    <svg
      viewBox="0 0 44 44"
      width={size}
      height={size}
      aria-hidden="true"
      className={`shrink-0 animate-poko-bob transition-transform duration-200 ${
        isExcited ? 'scale-110' : 'scale-100'
      } ${className}`}
    >
      {isLanternNight && (
        <defs>
          <radialGradient id="pokoLanternAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F5BA62" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#F5BA62" stopOpacity="0" />
          </radialGradient>
        </defs>
      )}
      {isLanternNight && <circle cx="35" cy="25" r="14" fill="url(#pokoLanternAura)" />}

      {/* Sprout */}
      <path
        d="M20.2,13.2 Q18.5,7 22.8,4.8"
        fill="none"
        stroke={stemColor}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <ellipse cx="26.5" cy="5.2" rx="4.8" ry="2.6" fill={leafColor} />

      {/* Body */}
      <ellipse
        cx="20.2"
        cy="25.5"
        rx="14"
        ry="13.2"
        fill={bodyColor}
        stroke={bodyBorder}
        strokeWidth="1.6"
      />

      {/* Rosy cheeks */}
      <circle cx="12.8" cy="27.5" r="2.4" fill="#E78E96" fillOpacity="0.55" />
      <circle cx="27.7" cy="27.5" r="2.4" fill="#E78E96" fillOpacity="0.55" />

      {/* Eyes */}
      {blinking ? (
        <>
          <line x1="13.6" y1="24.5" x2="17.2" y2="24.5" stroke="#212C24" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="23.3" y1="24.5" x2="26.8" y2="24.5" stroke="#212C24" strokeWidth="1.8" strokeLinecap="round" />
        </>
      ) : showHappyEyes ? (
        <>
          <path d="M13.2,25.5 Q15.4,22.2 17.6,25.5" fill="none" stroke="#212C24" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M22.9,25.5 Q25.1,22.2 27.3,25.5" fill="none" stroke="#212C24" strokeWidth="1.9" strokeLinecap="round" />
        </>
      ) : mood === 'COZY_NIGHT' && isLanternNight ? (
        <>
          <path d="M13.2,24.2 Q15.4,26.8 17.6,24.2" fill="none" stroke="#212C24" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M22.9,24.2 Q25.1,26.8 27.3,24.2" fill="none" stroke="#212C24" strokeWidth="1.7" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="15.4" cy="24.6" r="1.85" fill="#212C24" />
          <circle cx="25.1" cy="24.6" r="1.85" fill="#212C24" />
          <circle cx="14.9" cy="24" r="0.65" fill="#FFFFFF" />
          <circle cx="24.6" cy="24" r="0.65" fill="#FFFFFF" />
        </>
      )}

      {/* Smile */}
      <path
        d="M17.6,27 Q20.2,29.5 22.8,27"
        fill="none"
        stroke="#212C24"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Lantern */}
      {isLanternNight && (
        <>
          <line
            x1="31.7"
            y1="22.8"
            x2="37"
            y2="21.1"
            stroke="#7A5630"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <rect x="33.8" y="22" width="6.6" height="8.8" rx="2.8" fill="#F6B756" />
          <circle cx="37.1" cy="26.4" r="1.5" fill="#FFF5D1" />
        </>
      )}
    </svg>
  );
};

export const SpiritWhisperBanner: React.FC<{
  isLanternNight: boolean;
  whispers: string[];
  mood?: PokoMood;
}> = ({ isLanternNight, whispers, mood }) => {
  const [index, setIndex] = useState(0);
  const [excited, setExcited] = useState(false);

  const safeWhispers = whispers.length > 0 ? whispers : ['Peaceful meadow day!'];
  const message = safeWhispers[index % safeWhispers.length];
  const resolvedMood: PokoMood = excited ? 'HAPPY' : (mood ?? (isLanternNight ? 'COZY_NIGHT' : 'CALM'));

  const handleTap = () => {
    setIndex((i) => (i + 1) % safeWhispers.length);
    setExcited(true);
    window.setTimeout(() => setExcited(false), 450);
  };

  return (
    <button
      type="button"
      onClick={handleTap}
      className={`w-full text-left rounded-[20px] border px-3.5 py-2.5 flex items-center gap-3 transition-colors cursor-pointer active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${
        isLanternNight
          ? 'bg-[var(--surface-card)]/95 border-[var(--primary)]/45'
          : 'bg-[var(--surface-card)] border-[var(--outline-variant)]'
      }`}
    >
      <GhibliSpiritMascot
        isLanternNight={isLanternNight}
        isExcited={excited}
        mood={resolvedMood}
        size={42}
      />
      <div className="flex-1 min-w-0">
        <div className="text-[11px] font-bold text-[var(--primary)]">
          {isLanternNight ? "Poko's Lantern Note" : "Poko's Meadow Note"}
        </div>
        <div className="text-xs font-medium text-[var(--ink)] leading-snug mt-0.5">
          {message}
        </div>
      </div>
      <span className="shrink-0 rounded-full bg-[var(--primary-container)] text-[var(--on-primary-container)] px-2.5 py-1 text-[11px] font-bold">
        Tap
      </span>
    </button>
  );
};

export const AnimatedPesoText: React.FC<{
  targetCentavos: number;
  className?: string;
  includeSign?: boolean;
}> = ({ targetCentavos, className = '', includeSign = false }) => {
  const [displayValue, setDisplayValue] = useState(targetCentavos);
  const prevRef = useRef(targetCentavos);

  useEffect(() => {
    const startVal = prevRef.current;
    const endVal = targetCentavos;
    if (startVal === endVal) return;

    const duration = 360;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayValue(Math.round(startVal + (endVal - startVal) * eased));
      if (t < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        prevRef.current = endVal;
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [targetCentavos]);

  return (
    <span className={`tabular-nums ${className}`}>
      {CurrencyFormatter.formatPeso(displayValue, includeSign)}
    </span>
  );
};

export const SproutProgressRing: React.FC<{
  progress: number;
  ringColor: string;
  trackColor: string;
  iconTint: string;
  size?: number;
  strokeWidth?: number;
}> = ({ progress, ringColor, trackColor, iconTint, size = 54, strokeWidth = 5.5 }) => {
  const clamped = Math.max(0, Math.min(1, progress));
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference * (1 - clamped);
  const iconSize = Math.round(size * 0.42);

  return (
    <div
      className="relative flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={ringColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center" style={{ color: iconTint }}>
        {clamped >= 1 ? <Flower2 size={iconSize} /> : <Leaf size={iconSize} />}
      </div>
    </div>
  );
};

export const SectionHeading: React.FC<{
  title: string;
  subtitle?: string;
  className?: string;
}> = ({ title, subtitle, className = '' }) => (
  <div className={className}>
    <h2 className="font-display text-xl font-medium text-[var(--ink)] leading-snug">{title}</h2>
    {subtitle && (
      <p className="text-xs font-medium text-[var(--muted-ink)] mt-0.5">{subtitle}</p>
    )}
  </div>
);

export const KomorebiCelebrationBurst: React.FC<{
  triggerKey: number;
  isLanternNight: boolean;
}> = ({ triggerKey, isLanternNight }) => {
  const [activeBurst, setActiveBurst] = useState(0);

  useEffect(() => {
    if (triggerKey <= 0) return;
    setActiveBurst(triggerKey);
    const t = window.setTimeout(() => setActiveBurst(0), 1200);
    return () => window.clearTimeout(t);
  }, [triggerKey]);

  if (!activeBurst) return null;

  const particles = Array.from({ length: 16 }).map((_, i) => {
    const angle = (-150 + i * (120 / 15)) * (Math.PI / 180);
    const speed = 90 + (i % 4) * 32;
    const tx = Math.cos(angle) * speed;
    const ty = Math.sin(angle) * speed + 35;
    const color = isLanternNight
      ? i % 3 === 0
        ? '#FFD875'
        : i % 3 === 1
          ? '#F5BA62'
          : '#FFF3C4'
      : i % 3 === 0
        ? '#5FA56C'
        : i % 3 === 1
          ? '#E5959F'
          : '#E3B34C';
    return { i, tx, ty, color };
  });

  return (
    <div
      key={activeBurst}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      <div className="absolute left-1/2 bottom-24 -translate-x-1/2">
        {particles.map((p) => (
          <div
            key={p.i}
            style={
              {
                '--tx': `${p.tx}px`,
                '--ty': `${p.ty}px`,
                backgroundColor: p.color,
                animation: 'celebration-particle 1.1s cubic-bezier(0.16, 1, 0.3, 1) forwards',
              } as React.CSSProperties
            }
            className={`absolute w-3 h-3 ${
              isLanternNight ? 'rounded-full shadow-[0_0_10px_rgba(255,216,117,0.8)]' : 'rounded-tl-full rounded-br-full'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export type PlantGrowthStage = 0 | 1 | 2 | 3 | 4;

export function getPlantGrowthStage(progress: number): {
  stage: PlantGrowthStage;
  label: string;
} {
  if (progress >= 1) return { stage: 4, label: 'Full Bloom' };
  if (progress >= 0.65) return { stage: 3, label: 'Budding' };
  if (progress >= 0.35) return { stage: 2, label: 'Growing' };
  if (progress >= 0.1) return { stage: 1, label: 'Sprout' };
  return { stage: 0, label: 'Seedling' };
}

export const PlantPotIllustration: React.FC<{
  plantType?: PlantType;
  progress?: number;
  size?: number;
  isWatering?: boolean;
  className?: string;
}> = ({ plantType = 'SUNFLOWER', progress = 1, size = 48, isWatering = false, className = '' }) => {
  const { stage } = getPlantGrowthStage(progress);

  const isTree =
    plantType === 'SAKURA' ||
    plantType === 'BONSAI' ||
    plantType === 'PINE' ||
    plantType === 'MAPLE' ||
    plantType === 'OLIVE';

  const budColor =
    plantType === 'SAKURA' || plantType === 'LOTUS'
      ? '#F49BB1'
      : plantType === 'TULIP'
        ? '#E66C7A'
        : plantType === 'LAVENDER'
          ? '#9E85D6'
          : plantType === 'DAISY'
            ? '#F6E8A6'
            : plantType === 'MAPLE'
              ? '#E07D4B'
              : plantType === 'SUNFLOWER'
                ? '#F6B93B'
                : '#5CA364';

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        aria-hidden="true"
        className={`transition-transform duration-500 ${isWatering ? 'scale-105' : ''}`}
      >
        <defs>
          <radialGradient id="seedGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFE680" stopOpacity="0.85" />
            <stop offset="60%" stopColor="#F5CA5C" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#F5CA5C" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Terracotta Pot */}
        <path d="M21,45 L43,45 L39.5,57.5 L24.5,57.5 Z" fill="#B8623B" />
        <rect x="19" y="41.5" width="26" height="4.5" rx="2" fill="#CE764D" />
        {/* Soil / Moss */}
        <ellipse cx="32" cy="41.5" rx="10.8" ry="2.4" fill="#5A8B4B" />
        <ellipse cx="32" cy="42" rx="8.5" ry="1.5" fill="#466E3A" />

        {/* Stage 0: Seedling (tiny glowing seed nestled in pot) */}
        {stage === 0 && (
          <g>
            <circle cx="32" cy="39" r="10" fill="url(#seedGlow)" />
            <ellipse cx="32" cy="40.5" rx="3.2" ry="2.2" fill="#E6B84C" />
            <path d="M32,39 Q32.5,36.8 34,36.2" fill="none" stroke="#85B865" strokeWidth="1.4" strokeLinecap="round" />
          </g>
        )}

        {/* Stage 1: Sprout (twin tender leaves) */}
        {stage === 1 && (
          <g className="animate-poko-bob">
            <path d="M32,41.5 Q31.5,35 32,31" fill="none" stroke="#538D52" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M32,32 Q25,28 24,33 Q28,35.5 32,33 Z" fill="#67AC63" />
            <path d="M32,32 Q39,28 40,33 Q36,35.5 32,33 Z" fill="#77BD72" />
          </g>
        )}

        {/* Stage 2: Growing (sturdier stem, lush leaves, small bud) */}
        {stage === 2 && (
          <g>
            <path
              d={isTree ? 'M32,41.5 Q30,33 33,24' : 'M32,41.5 Q31.5,33 32,24'}
              fill="none"
              stroke={isTree ? '#75523D' : '#4E8550'}
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path d="M32,36 Q23,32 22,36.5 Q27,39 32,37 Z" fill="#5D9B5E" />
            <path d="M32,33 Q41,29 42,33.5 Q37,36 32,34 Z" fill="#6DAE6B" />
            <path d="M32,28 Q26,24 25,27.5 Q28.5,29.5 32,28.5 Z" fill="#77BC75" />
            <circle cx="32.3" cy="22.5" r="3" fill={budColor} />
          </g>
        )}

        {/* Stage 3: Budding (tall stem, rich foliage, opening bud) */}
        {stage === 3 && (
          <g>
            <path
              d={
                plantType === 'BONSAI'
                  ? 'M32,41.5 C29,35 35,30 31,24'
                  : isTree && plantType !== 'PINE'
                    ? 'M32,41.5 Q30,31 34,21 M32,33 Q26,30 23,26'
                    : 'M32,41.5 Q31.5,31 32,20'
              }
              fill="none"
              stroke={isTree ? '#75523D' : '#4E8550'}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path d="M32,36 Q22,32 21,36.5 Q27,39 32,37 Z" fill="#559457" />
            <path d="M32,33 Q42,29 43,33.5 Q37,36 32,34 Z" fill="#68A967" />
            <path d="M32,27 Q24,22 23,26.5 Q28,29 32,27.5 Z" fill="#76BA74" />
            <path d="M32,25 Q39,21 40,25.5 Q36,28 32,26 Z" fill="#68A967" />
            <ellipse cx="32" cy="19" rx="4.5" ry="5.5" fill={budColor} />
            <path d="M28,22 Q32,19 36,22 Q32,25 28,22 Z" fill="#4E8550" />
          </g>
        )}

        {/* Stage 4: Full Bloom */}
        {stage === 4 && (
          <g>
            {plantType === 'SAKURA' || plantType === 'MAPLE' || plantType === 'OLIVE' ? (
              <path
                d="M32,41.5 Q30,30 34,21 M32,32 Q25,29 22,25 M33,28 Q39,26 42,22"
                fill="none"
                stroke="#75523D"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            ) : plantType === 'BONSAI' ? (
              <path
                d="M32,41.5 C29,34 36,30 31,24 M32,31 Q25,29 23,27"
                fill="none"
                stroke="#6A4A36"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            ) : plantType === 'PINE' ? (
              <path
                d="M32,41.5 L32,16"
                fill="none"
                stroke="#6A4A36"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M32,41.5 Q31.5,31 32,20"
                fill="none"
                stroke="#4E8550"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            )}

            {!isTree && (
              <>
                <path d="M32,35 Q22,31 21,35.5 Q26.5,38.5 32,36 Z" fill="#5D9B5E" />
                <path d="M32,31 Q42,27 43,31.5 Q37.5,34.5 32,32 Z" fill="#6DAE6B" />
              </>
            )}

            {/* 5 Flowers */}
            {plantType === 'SUNFLOWER' && (
              <g>
                {Array.from({ length: 12 }).map((_, i) => (
                  <ellipse
                    key={i}
                    cx="32"
                    cy="9.5"
                    rx="2.3"
                    ry="5.4"
                    fill={i % 2 === 0 ? '#F4B428' : '#FAD04E'}
                    transform={`rotate(${i * 30} 32 16.5)`}
                  />
                ))}
                <circle cx="32" cy="16.5" r="5.4" fill="#683D20" />
                <circle cx="30.6" cy="15.2" r="1.2" fill="#8C5936" />
              </g>
            )}

            {plantType === 'LOTUS' && (
              <g>
                <ellipse cx="32" cy="22" rx="11" ry="3.2" fill="#5D9B5E" />
                <path d="M32,11 Q26,18 28,23 Q32,24 32,23 Z" fill="#F4A8BC" />
                <path d="M32,11 Q38,18 36,23 Q32,24 32,23 Z" fill="#F4A8BC" />
                <path d="M24,15 Q24,21 29,23 Q30,19 24,15 Z" fill="#F9C7D4" />
                <path d="M40,15 Q40,21 35,23 Q34,19 40,15 Z" fill="#F9C7D4" />
                <path d="M32,9 Q29,17 32,23 Q35,17 32,9 Z" fill="#FDE1E9" />
              </g>
            )}

            {plantType === 'TULIP' && (
              <g>
                <path d="M32,40 Q23,32 25,24 Q29,30 32,37 Z" fill="#579659" />
                <path d="M32,40 Q41,32 39,24 Q35,30 32,37 Z" fill="#68A968" />
                <path d="M25.5,16 Q25,25 32,25 Q39,25 38.5,16 Q35,19 32,14 Q29,19 25.5,16 Z" fill="#E66978" />
                <path d="M28,15 Q32,11 36,15 Q34,22 32,24 Q30,22 28,15 Z" fill="#F28996" />
              </g>
            )}

            {plantType === 'LAVENDER' && (
              <g>
                <path d="M32,36 L25,18 M32,36 L39,19" fill="none" stroke="#538D52" strokeWidth="1.8" strokeLinecap="round" />
                {[0, 1, 2, 3].map((i) => (
                  <g key={i}>
                    <ellipse cx="32" cy={11 + i * 3.2} rx="2.6" ry="1.8" fill={i % 2 === 0 ? '#9378CF' : '#A992DC'} />
                    <ellipse cx="25" cy={15 + i * 3} rx="2.1" ry="1.5" fill={i % 2 === 0 ? '#9E85D6' : '#B5A1E3'} />
                    <ellipse cx="39" cy={16 + i * 3} rx="2.1" ry="1.5" fill={i % 2 === 0 ? '#896CC7' : '#A992DC'} />
                  </g>
                ))}
              </g>
            )}

            {plantType === 'DAISY' && (
              <g>
                {Array.from({ length: 10 }).map((_, i) => (
                  <ellipse
                    key={i}
                    cx="32"
                    cy="11"
                    rx="2.3"
                    ry="5.2"
                    fill="#FFFDF7"
                    stroke="#E5DEC8"
                    strokeWidth="0.6"
                    transform={`rotate(${i * 36} 32 17.5)`}
                  />
                ))}
                <circle cx="32" cy="17.5" r="4.2" fill="#F5C342" />
                <circle cx="31" cy="16.5" r="1" fill="#FCE288" />
              </g>
            )}

            {/* 5 Trees + Fern fallback */}
            {plantType === 'SAKURA' && (
              <g>
                <circle cx="33" cy="19" r="8.5" fill="#F7B7C4" />
                <circle cx="23" cy="24" r="6" fill="#F9C9D3" />
                <circle cx="41" cy="22" r="5.8" fill="#F4A7B8" />
                <circle cx="30" cy="15" r="4.5" fill="#FDE0E6" />
                <circle cx="36" cy="20" r="1.1" fill="#E47A92" />
                <circle cx="25" cy="23" r="1" fill="#E47A92" />
              </g>
            )}

            {plantType === 'BONSAI' && (
              <g>
                <ellipse cx="31" cy="19" rx="10" ry="6.2" fill="#4C8653" />
                <ellipse cx="23" cy="25" rx="6.5" ry="4.2" fill="#5B9860" />
                <ellipse cx="37" cy="22" rx="6" ry="4" fill="#68A66D" />
                <ellipse cx="30" cy="16" rx="6" ry="3.5" fill="#78B57C" />
              </g>
            )}

            {plantType === 'PINE' && (
              <g>
                <polygon points="32,16 20,33 44,33" fill="#3B6E47" />
                <polygon points="32,11 22,25 42,25" fill="#478054" />
                <polygon points="32,7 25,18 39,18" fill="#579464" />
              </g>
            )}

            {plantType === 'MAPLE' && (
              <g>
                <circle cx="33" cy="19" r="8.5" fill="#E07544" />
                <circle cx="23" cy="24" r="6.2" fill="#EB904F" />
                <circle cx="41" cy="22" r="5.8" fill="#CF5B3A" />
                <circle cx="30" cy="14" r="4.8" fill="#F2AA5E" />
                <circle cx="36" cy="21" r="1.1" fill="#F9D07B" />
              </g>
            )}

            {plantType === 'OLIVE' && (
              <g>
                <ellipse cx="32" cy="19" rx="11" ry="8" fill="#7FA47A" />
                <ellipse cx="24" cy="23" rx="6.5" ry="5" fill="#92B58C" />
                <ellipse cx="40" cy="22" rx="6" ry="4.8" fill="#6F946A" />
                <ellipse cx="31" cy="15" rx="6.5" ry="4.2" fill="#A4C49E" />
                <circle cx="27" cy="21" r="1.2" fill="#4D5F3D" />
                <circle cx="37" cy="19" r="1.2" fill="#4D5F3D" />
              </g>
            )}

            {plantType === 'FERN' && (
              <g>
                <path d="M32,24 Q24,18 20,21 Q25,25 32,24 Z" fill="#4D8C57" />
                <path d="M32,24 Q40,18 44,21 Q39,25 32,24 Z" fill="#5EA167" />
                <path d="M32,22 Q27,13 24,15 Q27,20 32,22 Z" fill="#6EB275" />
                <path d="M32,22 Q37,13 40,15 Q37,20 32,22 Z" fill="#5EA167" />
                <path d="M32,21 Q32,11 32,11 Q35,15 32,21 Z" fill="#7AC081" />
              </g>
            )}
          </g>
        )}
      </svg>

      {/* Watering droplets overlay animation */}
      {isWatering && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {[0, 1, 2, 3].map((idx) => (
            <svg
              key={idx}
              viewBox="0 0 12 16"
              className="absolute w-3 h-4"
              style={{
                left: `${22 + idx * 16}%`,
                top: `${8 + (idx % 2) * 10}%`,
                animation: `water-drop-fall 0.85s ease-in ${idx * 0.14}s 2`,
              }}
            >
              <path
                d="M6,1 C6,1 1,7.5 1,10.5 C1,13.2 3.2,15 6,15 C8.8,15 11,13.2 11,10.5 C11,7.5 6,1 6,1 Z"
                fill="#5BB5E8"
              />
            </svg>
          ))}
        </div>
      )}
    </div>
  );
};

export const PastelColorSlider: React.FC<{
  label: string;
  value: PastelColorKey;
  onChange: (key: PastelColorKey) => void;
}> = ({ label, value, onChange }) => {
  const activeSwatch = toPastelSwatch(value);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-bold text-[var(--muted-ink)]">{label}</label>
        <span
          className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
          style={{ backgroundColor: activeSwatch.pillBg, color: activeSwatch.pillInk }}
        >
          {activeSwatch.label}
        </span>
      </div>

      <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1 px-0.5">
        {PASTEL_COLOR_KEYS.map((k) => {
          const sw = toPastelSwatch(k);
          const selected = value === k;
          return (
            <button
              key={k}
              type="button"
              title={sw.label}
              aria-label={sw.label}
              aria-pressed={selected}
              onClick={() => onChange(k)}
              style={{
                background: `linear-gradient(135deg, ${sw.gradientStart}, ${sw.gradientEnd})`,
                color: sw.pillInk,
              }}
              className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center cursor-pointer transition ${
                selected
                  ? 'ring-2 ring-[var(--primary)] border-2 border-[var(--surface-card)] scale-105 shadow-xs'
                  : 'border border-black/5 hover:scale-105'
              }`}
            >
              {selected && <Check size={16} strokeWidth={2.7} />}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const PokoToastPill: React.FC<{
  message: string;
  isCelebration: boolean;
  mood: PokoMood;
  isLanternNight: boolean;
  canUndo?: boolean;
  onUndoClick?: () => void;
  onDismiss: () => void;
}> = ({
  message,
  isCelebration,
  mood,
  isLanternNight,
  canUndo,
  onUndoClick,
  onDismiss,
}) => {
  return (
    <div
      role="status"
      onClick={onDismiss}
      className={`pointer-events-auto max-w-[440px] w-fit mx-auto rounded-[24px] border px-3 py-2 flex items-center gap-2.5 shadow-lg cursor-pointer transition-all ${
        isCelebration
          ? isLanternNight
            ? 'bg-[#332619] border-[var(--primary)]/75 text-[var(--ink)]'
            : 'bg-[var(--primary-container)] border-[var(--primary)]/75 text-[var(--on-primary-container)]'
          : isLanternNight
            ? 'bg-[#28221D] border-[var(--primary)]/45 text-[var(--ink)]'
            : 'bg-[var(--surface-card)] border-[var(--outline-variant)] text-[var(--ink)]'
      }`}
    >
      <GhibliSpiritMascot
        isLanternNight={isLanternNight}
        isExcited={isCelebration}
        mood={mood}
        size={32}
      />
      <span className="text-xs font-semibold leading-snug">{message}</span>
      {canUndo && onUndoClick && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onUndoClick();
          }}
          className="ml-1 px-2.5 py-1 rounded-lg text-xs font-bold text-[var(--primary)] hover:bg-[var(--primary-container)]/50 cursor-pointer shrink-0"
        >
          Undo
        </button>
      )}
      {!canUndo && isCelebration && (
        <Sparkles size={15} className="text-[var(--primary)] shrink-0" />
      )}
    </div>
  );
};
