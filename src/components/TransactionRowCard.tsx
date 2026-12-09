import React from 'react';
import { ArrowLeftRight, Leaf, PiggyBank, Repeat } from 'lucide-react';
import {
  BankCard,
  Category,
  LedgerTransaction,
  RecurringRule,
  SavingsGoal,
  TRANSACTION_TYPE_LABELS,
  toPastelSwatch,
} from '../types/models';
import { CurrencyFormatter } from '../domain/currencyFormatter';
import { PayCycleCalculator } from '../domain/payCycleCalculator';
import { IconBadgeGlyph } from './IconResolver';

function mixHex(hexA: string, hexB: string, t: number): string {
  const a = hexA.replace('#', '');
  const b = hexB.replace('#', '');
  const ar = parseInt(a.slice(0, 2), 16);
  const ag = parseInt(a.slice(2, 4), 16);
  const ab = parseInt(a.slice(4, 6), 16);
  const br = parseInt(b.slice(0, 2), 16);
  const bg = parseInt(b.slice(2, 4), 16);
  const bb = parseInt(b.slice(4, 6), 16);
  return `rgb(${Math.round(ar + (br - ar) * t)}, ${Math.round(ag + (bg - ag) * t)}, ${Math.round(ab + (bb - ab) * t)})`;
}

export const TransactionRowCard: React.FC<{
  transaction: LedgerTransaction;
  category?: Category;
  fromCard?: BankCard;
  toCard?: BankCard;
  goalName?: string;
  goal?: SavingsGoal;
  recurringRule?: RecurringRule;
  isLanternNight: boolean;
  onClick: () => void;
}> = ({
  transaction,
  category,
  fromCard,
  toCard,
  goalName,
  goal,
  recurringRule,
  isLanternNight,
  onClick,
}) => {
  const resolvedColorKey =
    transaction.type === 'TRANSFER'
      ? fromCard?.pastelColorKey ?? 'SKY_BREEZE'
      : transaction.type === 'GOAL_CONTRIBUTION' || (transaction.goalId != null && goal)
        ? goal?.pastelColorKey ?? 'BUTTERCREAM'
        : recurringRule?.pastelColorKey ??
          category?.pastelColorKey ??
          fromCard?.pastelColorKey ??
          'SAGE_MIST';

  const swatch = toPastelSwatch(resolvedColorKey);

  const iconCircleBg = isLanternNight
    ? mixHex(swatch.pillBg, '#2B221A', 0.24)
    : swatch.pillBg;

  const title = transaction.note.trim()
    ? transaction.note
    : transaction.type === 'TRANSFER'
      ? `${fromCard?.bankLabel ?? 'Card'} → ${toCard?.bankLabel ?? 'Card'}`
      : transaction.type === 'GOAL_CONTRIBUTION'
        ? goalName ?? 'Savings Goal'
        : category?.name ?? TRANSACTION_TYPE_LABELS[transaction.type];

  let subtitle = '';
  if (transaction.type === 'TRANSFER') {
    subtitle = `${fromCard?.name ?? 'Card'} → ${toCard?.name ?? 'Card'}`;
  } else if (transaction.type === 'GOAL_CONTRIBUTION') {
    subtitle = `${fromCard?.name ?? 'Card'}${goalName ? ` • ${goalName}` : ''}`;
  } else {
    subtitle = `${category?.name ?? TRANSACTION_TYPE_LABELS[transaction.type]}${fromCard ? ` • ${fromCard.name}` : ''}`;
  }
  subtitle += ` • ${PayCycleCalculator.formatTime(transaction.timestampMillis)}`;

  const amountColor =
    transaction.type === 'INCOME'
      ? 'text-[var(--primary)]'
      : transaction.type === 'EXPENSE'
        ? 'text-[var(--error)]'
        : transaction.type === 'TRANSFER'
          ? 'text-[var(--secondary)]'
          : 'text-[var(--tertiary)]';

  const formattedAmount =
    transaction.type === 'INCOME'
      ? CurrencyFormatter.formatPeso(transaction.amountCentavos, true)
      : transaction.type === 'EXPENSE'
        ? `-${CurrencyFormatter.formatPeso(transaction.amountCentavos)}`
        : CurrencyFormatter.formatPeso(transaction.amountCentavos);

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left rounded-[18px] bg-[var(--surface-card)] border border-[var(--outline-variant)]/70 px-3.5 py-3 flex items-center gap-3 hover:border-[var(--primary)]/50 transition cursor-pointer active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
    >
      <div
        className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
        style={{ backgroundColor: iconCircleBg, color: swatch.pillInk }}
      >
        {transaction.type === 'TRANSFER' ? (
          <ArrowLeftRight size={20} />
        ) : transaction.type === 'GOAL_CONTRIBUTION' ? (
          <PiggyBank size={20} />
        ) : (
          <IconBadgeGlyph iconKey={category?.iconKey ?? 'SAVINGS'} size={20} />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-sm font-bold text-[var(--ink)] truncate">{title}</span>
          {transaction.isPaycheck && transaction.type === 'INCOME' && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-bold shrink-0 ${
                isLanternNight
                  ? 'bg-[#3A2D18] text-[#F6C46A]'
                  : 'bg-[#FBF0CC] text-[#7A5612]'
              }`}
            >
              <Leaf size={10} />
              Salary
            </span>
          )}
          {transaction.recurringRuleId != null && (
            <Repeat size={13} className="text-[var(--muted-ink)] shrink-0" aria-label="Recurring" />
          )}
        </div>
        <div className="text-xs text-[var(--muted-ink)] truncate mt-0.5">{subtitle}</div>
      </div>

      <div className={`text-sm font-bold tabular-nums shrink-0 ${amountColor}`}>
        {formattedAmount}
      </div>
    </button>
  );
};
