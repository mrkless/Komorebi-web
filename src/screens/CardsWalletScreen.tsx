import React from 'react';
import { Plus } from 'lucide-react';
import { BankCard } from '../types/models';
import { CurrencyFormatter } from '../domain/currencyFormatter';
import { AnimatedPesoText, SectionHeading } from '../components/GhibliMotion';
import { PastelBankCardItem } from '../components/PastelCardVisual';

export const CardsWalletScreen: React.FC<{
  cards: BankCard[];
  totalLiquidBalanceCentavos: number;
  cashBalanceCentavos: number;
  bankCardsBalanceCentavos: number;
  isLanternNight: boolean;
  onAddCardClick: () => void;
  onEditCardClick: (card: BankCard) => void;
  onDepositToCardClick: (card: BankCard) => void;
  onTransferFromCardClick: (card: BankCard) => void;
}> = ({
  cards,
  totalLiquidBalanceCentavos,
  cashBalanceCentavos,
  bankCardsBalanceCentavos,
  isLanternNight,
  onAddCardClick,
  onEditCardClick,
  onDepositToCardClick,
  onTransferFromCardClick,
}) => {
  const walletStatusBadge =
    cards.length === 0
      ? { icon: '🌱', label: 'Quiet Hearth' }
      : totalLiquidBalanceCentavos === 0
        ? { icon: '🍃', label: 'Empty Breeze' }
        : cashBalanceCentavos > 0 && bankCardsBalanceCentavos > 0
          ? { icon: '☀️', label: 'Sunlit Balance' }
          : cashBalanceCentavos > bankCardsBalanceCentavos
            ? { icon: '🌾', label: 'Warm Harvest' }
            : { icon: '🌊', label: 'Calm Waters' };

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-3">
        <SectionHeading
          title="Cash & Bank Cards"
          subtitle={`${cards.length} active wallet(s)`}
        />
        <button
          type="button"
          onClick={onAddCardClick}
          className="h-10 px-4 rounded-full bg-[var(--primary)] text-[var(--on-primary)] text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 hover:brightness-95 active:scale-95 transition whitespace-nowrap shadow-xs"
        >
          <Plus size={15} strokeWidth={2.4} />
          <span>Add Wallet</span>
        </button>
      </div>

      {/* Cozy Wallet Summary Banner */}
      <section className="rounded-[26px] overflow-hidden bg-[var(--surface-card)] border border-[var(--outline-variant)] shadow-sm">
        <div className="relative h-28 w-full overflow-hidden">
          <img
            src="/images/img_empty_wallet.jpg"
            alt="Wallet sanctuary illustration"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[var(--surface-card)] via-[var(--surface-card)]/50 to-transparent" />
          <span
            className={`absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold shadow-sm backdrop-blur-sm border ${
              isLanternNight
                ? 'bg-[#2C2416]/85 border-[#5A4828]/70 text-[#FFE8A3]'
                : 'bg-[#FFF5D6]/92 border-[#EAD89C] text-[#5B4414]'
            }`}
          >
            <span>{walletStatusBadge.icon}</span>
            <span>{walletStatusBadge.label}</span>
          </span>
        </div>

        <div className="px-5 pb-5 pt-1 space-y-3">
          <div>
            <div className="text-xs font-semibold text-[var(--muted-ink)]">
              Total Cash & Card Balance
            </div>
            <AnimatedPesoText
              targetCentavos={totalLiquidBalanceCentavos}
              className="font-display text-2xl sm:text-3xl font-semibold text-[var(--ink)] mt-0.5 block"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div
              className={`rounded-2xl px-3.5 py-2.5 ${
                isLanternNight
                  ? 'bg-[#233728]/85 border border-[#37583F]/65'
                  : 'bg-[#E2F4DF] border border-[#C6E4C1]/85'
              }`}
            >
              <div className="text-[11px] font-medium text-[var(--muted-ink)]">Cash</div>
              <div className="text-sm font-bold text-[var(--ink)] tabular-nums mt-0.5">
                {CurrencyFormatter.formatPeso(cashBalanceCentavos)}
              </div>
            </div>

            <div
              className={`rounded-2xl px-3.5 py-2.5 ${
                isLanternNight
                  ? 'bg-[#1D303C]/85 border border-[#304E61]/65'
                  : 'bg-[#E1F3FA] border border-[#C5E5F2]/85'
              }`}
            >
              <div className="text-[11px] font-medium text-[var(--muted-ink)]">
                Bank & E-Wallets
              </div>
              <div className="text-sm font-bold text-[var(--ink)] tabular-nums mt-0.5">
                {CurrencyFormatter.formatPeso(bankCardsBalanceCentavos)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cards Grid / List */}
      {cards.length === 0 ? (
        <div className="rounded-[24px] bg-[var(--surface-card)] border border-[var(--outline-variant)] p-6 text-center space-y-3">
          <div className="font-display text-lg font-medium text-[var(--ink)]">
            No Wallets Yet
          </div>
          <p className="text-xs text-[var(--muted-ink)] max-w-xs mx-auto">
            Add your payroll card, GCash/Maya wallet, or cash pouch to track balances in one cozy view.
          </p>
          <button
            type="button"
            onClick={onAddCardClick}
            className="h-11 px-5 rounded-2xl bg-[var(--primary)] text-[var(--on-primary)] text-xs font-bold cursor-pointer"
          >
            Add Your First Wallet
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {cards.map((card) => (
            <PastelBankCardItem
              key={card.id}
              card={card}
              isLanternNight={isLanternNight}
              onCardClick={() => onEditCardClick(card)}
              onDepositClick={() => onDepositToCardClick(card)}
              onTransferClick={() => onTransferFromCardClick(card)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
