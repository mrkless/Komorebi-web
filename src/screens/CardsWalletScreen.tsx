import React from 'react';
import { Plus, Wallet } from 'lucide-react';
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
  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-3">
        <SectionHeading
          title="Cards & Wallets"
          subtitle="Bank cards, e-wallets, and physical cash"
        />
        <button
          type="button"
          onClick={onAddCardClick}
          className="h-11 px-4 rounded-2xl bg-[var(--primary)] text-[var(--on-primary)] text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 hover:brightness-95 active:scale-95 transition whitespace-nowrap"
        >
          <Plus size={16} />
          <span>Add Wallet</span>
        </button>
      </div>

      {/* Cozy Wallet Summary Banner */}
      <section className="relative rounded-[26px] overflow-hidden border border-[var(--outline-variant)] shadow-sm">
        <img
          src="/images/img_empty_wallet.jpg"
          alt="Wallet sanctuary illustration"
          className="w-full h-36 object-cover"
          referrerPolicy="no-referrer"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(95deg, rgba(20,28,22,0.86) 0%, rgba(20,28,22,0.62) 60%, rgba(20,28,22,0.35) 100%)',
          }}
        />
        <div className="relative sm:absolute sm:inset-0 p-5 flex flex-col justify-center text-[#FFFBF2]">
          <div className="text-xs font-bold text-[#FFE8AC] flex items-center gap-1.5">
            <Wallet size={13} />
            Total Cash & Card Balance
          </div>
          <AnimatedPesoText
            targetCentavos={totalLiquidBalanceCentavos}
            className="font-display text-2xl sm:text-3xl font-semibold mt-1 block"
          />
          <div className="text-xs text-white/85 mt-1 tabular-nums">
            Cash: {CurrencyFormatter.formatPeso(cashBalanceCentavos)} • Bank & E-Wallets:{' '}
            {CurrencyFormatter.formatPeso(bankCardsBalanceCentavos)}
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
