import React from 'react';
import { ArrowLeftRight, Landmark, Plus, Smartphone, Wallet } from 'lucide-react';
import { BankCard, CARD_TYPE_LABELS, toPastelSwatch } from '../types/models';
import { AnimatedPesoText } from './GhibliMotion';

function mixHex(hexA: string, hexB: string, t: number): string {
  const a = hexA.replace('#', '');
  const b = hexB.replace('#', '');
  const ar = parseInt(a.slice(0, 2), 16);
  const ag = parseInt(a.slice(2, 4), 16);
  const ab = parseInt(a.slice(4, 6), 16);
  const br = parseInt(b.slice(0, 2), 16);
  const bg = parseInt(b.slice(2, 4), 16);
  const bb = parseInt(b.slice(4, 6), 16);
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

export const PastelBankCardItem: React.FC<{
  card: BankCard;
  isLanternNight: boolean;
  onCardClick: () => void;
  onDepositClick: () => void;
  onTransferClick: () => void;
}> = ({ card, isLanternNight, onCardClick, onDepositClick, onTransferClick }) => {
  const swatch = toPastelSwatch(card.pastelColorKey);
  const cardStart = isLanternNight
    ? mixHex(swatch.gradientStart, '#2B221A', 0.16)
    : swatch.gradientStart;
  const cardEnd = isLanternNight
    ? mixHex(swatch.gradientEnd, '#211A14', 0.2)
    : swatch.gradientEnd;

  const badgeBg = isLanternNight ? 'rgba(40,32,23,0.88)' : 'rgba(255,253,248,0.92)';
  const badgeInk = isLanternNight ? '#F6EAD4' : swatch.pillInk;

  const subtitleText =
    card.cardType === 'CASH'
      ? 'Physical Cash'
      : `${card.bankLabel}${card.lastFour ? ` •••• ${card.lastFour}` : ''}`;

  const renderIcon = () => {
    if (card.cardType === 'CASH') return <Wallet size={20} />;
    if (card.cardType === 'EWALLET') return <Smartphone size={20} />;
    return <Landmark size={20} />;
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onCardClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onCardClick();
        }
      }}
      style={{
        background: `linear-gradient(135deg, ${cardStart}, ${cardEnd})`,
      }}
      className="relative w-full rounded-[24px] p-[18px] shadow-sm hover:shadow-md transition-all cursor-pointer active:scale-[0.985] overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
    >
      {/* Decorative soft glow & Ghibli leaf watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-8 -right-8 w-36 h-36 rounded-full"
        style={{
          backgroundColor: isLanternNight
            ? 'rgba(255,216,138,0.14)'
            : 'rgba(255,255,255,0.28)',
        }}
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 100 60"
        className="pointer-events-none absolute right-2 bottom-1 w-28 h-16 opacity-10"
      >
        <path d="M5,48 Q50,5 95,22 Q60,56 5,48 Z" fill={swatch.pillInk} />
      </svg>

      <div className="relative z-10">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: badgeBg, color: badgeInk }}
            >
              {renderIcon()}
            </div>
            <div className="min-w-0">
              <div
                className="text-base font-bold truncate"
                style={{ color: swatch.pillInk }}
              >
                {card.name}
              </div>
              <div
                className="text-xs font-semibold truncate opacity-85"
                style={{ color: swatch.pillInk }}
              >
                {subtitleText}
              </div>
            </div>
          </div>

          <span
            className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold whitespace-nowrap"
            style={{ backgroundColor: badgeBg, color: badgeInk }}
          >
            {CARD_TYPE_LABELS[card.cardType]}
          </span>
        </div>

        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            <div
              className="text-[11px] font-semibold opacity-85"
              style={{ color: swatch.pillInk }}
            >
              Balance
            </div>
            <AnimatedPesoText
              targetCentavos={card.balanceCentavos}
              className="font-display text-2xl font-semibold block"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              aria-label={`Move funds from ${card.name}`}
              onClick={(e) => {
                e.stopPropagation();
                onTransferClick();
              }}
              style={{ backgroundColor: badgeBg, color: badgeInk }}
              className="w-11 h-11 rounded-full flex items-center justify-center hover:brightness-95 active:scale-95 transition cursor-pointer"
            >
              <ArrowLeftRight size={18} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDepositClick();
              }}
              style={{ backgroundColor: badgeBg, color: badgeInk }}
              className="h-11 px-4 rounded-full flex items-center gap-1.5 text-sm font-bold hover:brightness-95 active:scale-95 transition cursor-pointer whitespace-nowrap"
            >
              <Plus size={16} />
              <span>Add</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
