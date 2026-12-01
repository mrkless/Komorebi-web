import React, { useEffect, useRef, useState } from 'react';
import { Flower2, Leaf, Sparkles } from 'lucide-react';
import { CurrencyFormatter } from '../domain/currencyFormatter';
import { PokoMood } from '../types/models';

const MOTES = [
  { x: 10, y: 18, scale: 1.0, delay: 0 },
  { x: 28, y: 56, scale: 0.85, delay: 0.6 },
  { x: 48, y: 24, scale: 1.1, delay: 1.2 },
  { x: 70, y: 42, scale: 0.95, delay: 1.8 },
  { x: 88, y: 68, scale: 1.05, delay: 0.4 },
  { x: 18, y: 80, scale: 0.8, delay: 1.5 },
  { x: 62, y: 78, scale: 0.9, delay: 2.1 },
  { x: 84, y: 18, scale: 0.92, delay: 0.9 },
];

export const MeadowFloatingMotes: React.FC<{
  isLanternNight: boolean;
  className?: string;
}> = ({ isLanternNight, className = '' }) => {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {MOTES.map((m, idx) =>
        isLanternNight ? (
          <div
            key={idx}
            style={{
              left: `${m.x}%`,
              top: `${m.y}%`,
              animation: `firefly-pulse ${4.2 + (idx % 3) * 1.1}s ease-in-out ${m.delay}s infinite`,
            }}
            className="absolute"
          >
            <div
              className="rounded-full"
              style={{
                width: `${18 * m.scale}px`,
                height: `${18 * m.scale}px`,
                background:
                  'radial-gradient(circle, rgba(255,214,122,0.52) 0%, rgba(245,167,66,0.16) 45%, transparent 72%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div
                className="rounded-full"
                style={{
                  width: `${4.5 * m.scale}px`,
                  height: `${4.5 * m.scale}px`,
                  backgroundColor: '#FFF4C8',
                }}
              />
            </div>
          </div>
        ) : (
          <svg
            key={idx}
            viewBox="0 0 24 14"
            style={{
              left: `${m.x}%`,
              top: `${m.y}%`,
              width: `${14 * m.scale}px`,
              height: `${9 * m.scale}px`,
              animation: `mote-drift-day ${7 + (idx % 3) * 1.6}s ease-in-out ${m.delay}s infinite alternate`,
            }}
            className="absolute"
          >
            <path
              d="M2,7 Q12,1 22,7 Q12,13 2,7 Z"
              fill={
                idx % 3 === 0
                  ? 'rgba(79,147,94,0.62)'
                  : idx % 3 === 1
                    ? 'rgba(123,183,126,0.62)'
                    : 'rgba(227,148,159,0.58)'
              }
            />
            {idx % 3 !== 2 && (
              <path
                d="M3,7 L20,7"
                stroke="rgba(255,253,246,0.65)"
                strokeWidth="1"
                strokeLinecap="round"
              />
            )}
          </svg>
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
          ? 'bg-[#2D241B]/95 border-[#F5BA62]/70 shadow-md'
          : 'bg-[var(--surface-card)]/95 border-[var(--outline-variant)] shadow-sm'
      } ${className}`}
    >
      <svg viewBox="0 0 32 32" className="w-8 h-8 animate-ghibli-sway">
        {isLanternNight ? (
          <>
            <defs>
              <radialGradient id="lanternGlow" cx="50%" cy="56%" r="50%">
                <stop offset="0%" stopColor="#FFD97D" stopOpacity="0.65" />
                <stop offset="55%" stopColor="#F5A43C" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#F5A43C" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="lanternBody" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFF3C4" />
                <stop offset="50%" stopColor="#F6B756" />
                <stop offset="100%" stopColor="#E08C34" />
              </linearGradient>
            </defs>
            <circle cx="16" cy="18" r="15" fill="url(#lanternGlow)" />
            <line
              x1="16"
              y1="2"
              x2="16"
              y2="7"
              stroke="#D6B98C"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <rect x="9" y="6.8" width="14" height="2.8" rx="1.2" fill="#5A3D22" />
            <rect x="7.4" y="9.3" width="17.2" height="14.7" rx="6" fill="url(#lanternBody)" />
            <line x1="8" y1="14" x2="24" y2="14" stroke="#B5671C" strokeOpacity="0.45" strokeWidth="1" />
            <line x1="8" y1="19" x2="24" y2="19" stroke="#B5671C" strokeOpacity="0.45" strokeWidth="1" />
            <rect x="9.6" y="23.7" width="12.8" height="2.6" rx="1" fill="#5A3D22" />
            <line
              x1="16"
              y1="26.3"
              x2="16"
              y2="30"
              stroke="#F5BA62"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <defs>
              <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FDE598" />
                <stop offset="60%" stopColor="#F2BE54" />
                <stop offset="100%" stopColor="#F2BE54" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="16" cy="16" r="14" fill="url(#sunGlow)" />
            <circle cx="16" cy="16" r="7.5" fill="#E3A22F" />
            {Array.from({ length: 8 }).map((_, i) => {
              const rad = (i * 45 * Math.PI) / 180;
              const x1 = 16 + Math.cos(rad) * 9.5;
              const y1 = 16 + Math.sin(rad) * 9.5;
              const x2 = 16 + Math.cos(rad) * 12.6;
              const y2 = 16 + Math.sin(rad) * 12.6;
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
