import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  Plus,
  ReceiptText,
  SkipForward,
  Wallet,
} from 'lucide-react';
import {
  BankCard,
  BillKind,
  Category,
  LedgerTransaction,
  PayCycleWindow,
  RECURRING_FREQUENCY_LABELS,
  RecurringRule,
  toPastelSwatch,
} from '../types/models';
import { CurrencyFormatter } from '../domain/currencyFormatter';
import { PayCycleCalculator } from '../domain/payCycleCalculator';
import { IconBadgeGlyph } from '../components/IconResolver';
import { SectionHeading } from '../components/GhibliMotion';
import { TransactionRowCard } from '../components/TransactionRowCard';

const DAY_MS = 86_400_000;

export interface BillPreset {
  title: string;
  categoryHint: string;
  billKind?: BillKind;
}

type BillFilterChip =
  | 'ALL'
  | 'COMMON'
  | 'UTILITIES'
  | 'SUBSCRIPTIONS'
  | 'INSTALLMENTS';

const FILTER_CHIPS: { key: BillFilterChip; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'COMMON', label: 'Common' },
  { key: 'UTILITIES', label: 'Utilities' },
  { key: 'SUBSCRIPTIONS', label: 'Subscriptions' },
  { key: 'INSTALLMENTS', label: 'Installments' },
];

function classifyBillChip(rule: RecurringRule, category?: Category): BillFilterChip {
  if (rule.billKind === 'UTILITY') return 'UTILITIES';
  if (rule.billKind === 'SUBSCRIPTION') return 'SUBSCRIPTIONS';
  if (rule.billKind === 'INSTALLMENT') return 'INSTALLMENTS';
  if (rule.billKind === 'COMMON') return 'COMMON';

  const text = `${rule.title} ${category?.name ?? ''}`.toLowerCase();
  const icon = category?.iconKey ?? '';

  if (
    icon === 'UTILITIES' ||
    icon === 'MOBILE' ||
    /electric|meralco|water|maynilad|manila water|internet|fiber|pldt|globe|converge|wifi|utility|gas/.test(
      text,
    )
  ) {
    return 'UTILITIES';
  }
  if (
    icon === 'LEISURE' ||
    /netflix|spotify|youtube|disney|icloud|apple|google|adobe|gym|sub|streaming|prime|canva|chatgpt/.test(
      text,
    )
  ) {
    return 'SUBSCRIPTIONS';
  }
  if (
    icon === 'LAPTOP' ||
    icon === 'CARD' ||
    /installment|loan|credit|spaylater|billease|home credit|mortgage|car|amortization/.test(
      text,
    )
  ) {
    return 'INSTALLMENTS';
  }
  return 'COMMON';
}

export const BillsScreen: React.FC<{
  recurringRules: RecurringRule[];
  pendingConfirmationRules: RecurringRule[];
  transactions: LedgerTransaction[];
  cards: BankCard[];
  categories: Category[];
  payCycleWindow: PayCycleWindow;
  isLanternNight: boolean;
  onAddBillClick: (preset?: BillPreset) => void;
  onEditRuleClick: (rule: RecurringRule) => void;
  onToggleRuleActive: (ruleId: number) => void;
  onPostRuleNow: (ruleId: number) => void;
  onSkipRule: (ruleId: number) => void;
  onTransactionClick: (tx: LedgerTransaction) => void;
}> = ({
  recurringRules,
  pendingConfirmationRules,
  transactions,
  cards,
  categories,
  payCycleWindow,
  isLanternNight,
  onAddBillClick,
  onEditRuleClick,
  onToggleRuleActive,
  onPostRuleNow,
  onSkipRule,
  onTransactionClick,
}) => {
  const [activeChip, setActiveChip] = useState<BillFilterChip>('ALL');

  const cardMap = useMemo(() => {
    const map = new Map<number, BankCard>();
    cards.forEach((c) => map.set(c.id, c));
    return map;
  }, [cards]);

  const categoryMap = useMemo(() => {
    const map = new Map<number, Category>();
    categories.forEach((c) => map.set(c.id, c));
    return map;
  }, [categories]);

  const ruleMap = useMemo(() => {
    const map = new Map<number, RecurringRule>();
    recurringRules.forEach((r) => map.set(r.id, r));
    return map;
  }, [recurringRules]);

  const now = Date.now();
  const startOfToday = PayCycleCalculator.startOfDay(now);

  const sortedRules = useMemo(
    () =>
      [...recurringRules].sort((a, b) => {
        if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
        return a.nextDueDateMillis - b.nextDueDateMillis;
      }),
    [recurringRules],
  );

  const activeExpenseRules = useMemo(
    () => sortedRules.filter((r) => r.isActive && r.type === 'EXPENSE'),
    [sortedRules],
  );

  const autoScheduleCount = useMemo(
    () => sortedRules.filter((r) => r.isActive && r.autoPost).length,
    [sortedRules],
  );

  const allUpcomingCentavos = useMemo(
    () => activeExpenseRules.reduce((acc, r) => acc + r.amountCentavos, 0),
    [activeExpenseRules],
  );

  const paidThisCycleCentavos = useMemo(
    () =>
      transactions
        .filter(
          (tx) =>
            tx.type === 'EXPENSE' &&
            tx.recurringRuleId != null &&
            tx.timestampMillis >= payCycleWindow.startMillis &&
            tx.timestampMillis <= payCycleWindow.endMillis,
        )
        .reduce((acc, tx) => acc + tx.amountCentavos, 0),
    [transactions, payCycleWindow],
  );

  const displayedRules = useMemo(() => {
    const expenseOnly = sortedRules.filter((r) => r.type !== 'INCOME');
    if (activeChip === 'ALL') {
      return expenseOnly;
    }
    return expenseOnly.filter((r) => {
      const cat = r.categoryId ? categoryMap.get(r.categoryId) : undefined;
      return classifyBillChip(r, cat) === activeChip;
    });
  }, [sortedRules, activeChip, categoryMap]);

  const recentBillPayments = useMemo(
    () =>
      transactions
        .filter((tx) => tx.type === 'EXPENSE' && tx.recurringRuleId != null)
        .slice(0, 5),
    [transactions],
  );

  const getDueBadge = (rule: RecurringRule) => {
    if (!rule.isActive) {
      return {
        label: 'Paused',
        className: 'bg-[var(--surface-warm)] text-[var(--muted-ink)]',
        isUrgent: false,
      };
    }
    const dueStart = PayCycleCalculator.startOfDay(rule.nextDueDateMillis);
    const diffDays = Math.round((dueStart - startOfToday) / DAY_MS);
    if (diffDays < 0) {
      return {
        label: `${Math.abs(diffDays)}d overdue`,
        className: 'bg-[var(--error-container)] text-[var(--on-error-container)]',
        isUrgent: true,
      };
    }
    if (diffDays === 0) {
      return {
        label: 'Due Today',
        className: 'bg-[var(--tertiary-container)] text-[var(--on-tertiary-container)]',
        isUrgent: true,
      };
    }
    if (diffDays <= 7) {
      return {
        label: `In ${diffDays}d`,
        className: 'bg-[var(--secondary-container)] text-[var(--on-secondary-container)]',
        isUrgent: false,
      };
    }
    return {
      label: PayCycleCalculator.formatShortDate(rule.nextDueDateMillis),
      className: 'bg-[var(--primary-container)]/65 text-[var(--on-primary-container)]',
      isUrgent: false,
    };
  };

  const getEmptyCopy = () => {
    switch (activeChip) {
      case 'COMMON':
        return {
          title: 'No common bills yet',
          body: 'Add rent, housing, or regular family support bills to keep them neatly organized.',
          preset: { title: 'Rent', categoryHint: 'rent', billKind: 'COMMON' } as BillPreset,
          cta: 'Add Bill',
        };
      case 'UTILITIES':
        return {
          title: 'No utility bills yet',
          body: 'Track electricity, water, fiber internet, and mobile plans with gentle due-date reminders.',
          preset: { title: 'Electricity', categoryHint: 'electric', billKind: 'UTILITY' } as BillPreset,
          cta: 'Add Utility Bill',
        };
      case 'SUBSCRIPTIONS':
        return {
          title: 'No subscriptions yet',
          body: 'Keep streaming, cloud storage, and monthly memberships visible before they renew.',
          preset: { title: 'Subscription', categoryHint: 'leisure', billKind: 'SUBSCRIPTION' } as BillPreset,
          cta: 'Add Subscription',
        };
      case 'INSTALLMENTS':
        return {
          title: 'No installments yet',
          body: 'Track monthly installments or credit payments so Safe-to-Spend stays accurate.',
          preset: { title: 'Installment', categoryHint: 'work', billKind: 'INSTALLMENT' } as BillPreset,
          cta: 'Add Installment',
        };
      default:
        return {
          title: 'Keep every bill in one calm place',
          body: 'Track rent, variable utility bills, subscriptions, and monthly installments with due-date reminders.',
          preset: undefined,
          cta: 'Add Bill',
        };
    }
  };

  const emptyCopy = getEmptyCopy();

  return (
    <div className="space-y-4">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-xl sm:text-2xl font-medium text-[var(--ink)] leading-tight">
            Bills &amp; Subscriptions
          </h2>
          <p className="text-[11px] sm:text-xs font-medium text-[var(--muted-ink)] mt-0.5 tabular-nums">
            {activeExpenseRules.length} upcoming • {autoScheduleCount} auto-schedule(s)
          </p>
        </div>

        <button
          type="button"
          onClick={() => onAddBillClick()}
          className="h-10 px-4 rounded-full bg-[var(--primary)] text-[var(--on-primary)] text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 hover:brightness-95 active:scale-95 transition whitespace-nowrap shadow-xs"
        >
          <Plus size={15} strokeWidth={2.4} />
          <span>Add Bill</span>
        </button>
      </div>

      {/* Hero Desk Summary Card */}
      <section className="rounded-[28px] overflow-hidden bg-[var(--surface-card)] border border-[var(--outline-variant)]/75 shadow-[0_6px_24px_-10px_rgba(34,44,34,0.1)]">
        <div className="relative h-28 sm:h-32 w-full overflow-hidden">
          <img
            src="/images/img_bills_banner.jpg"
            alt="Cozy wooden desk with tied bills, ledger book, and tea"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[var(--surface-card)] via-[var(--surface-card)]/65 to-transparent" />
        </div>

        <div className="px-3.5 sm:px-4 pb-4 pt-0.5 grid grid-cols-2 gap-2.5">
          <div
            className={`rounded-2xl px-3 sm:px-3.5 py-2.5 ${
              isLanternNight
                ? 'bg-[#233728]/85 border border-[#37583F]/65'
                : 'bg-[#DFF2DC] border border-[#C6E5C1]/85'
            }`}
          >
            <div className="text-[10px] sm:text-[11px] font-medium text-[var(--muted-ink)] truncate">
              Paid This Cycle
            </div>
            <div className="text-sm font-bold text-[var(--ink)] tabular-nums mt-0.5">
              {CurrencyFormatter.formatPesoCompact(paidThisCycleCentavos)}
            </div>
          </div>

          <div
            className={`rounded-2xl px-3 sm:px-3.5 py-2.5 ${
              isLanternNight
                ? 'bg-[#1D303C]/85 border border-[#304E61]/65'
                : 'bg-[#E1F3FA] border border-[#C5E5F2]/85'
            }`}
          >
            <div className="text-[10px] sm:text-[11px] font-medium text-[var(--muted-ink)] truncate">
              All Upcoming
            </div>
            <div className="text-sm font-bold text-[var(--ink)] tabular-nums mt-0.5">
              {CurrencyFormatter.formatPesoCompact(allUpcomingCentavos)}
            </div>
          </div>
        </div>
      </section>

      {/* Category Filter Pills */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {FILTER_CHIPS.map((chip) => {
          const active = activeChip === chip.key;
          return (
            <button
              key={chip.key}
              type="button"
              onClick={() => setActiveChip(chip.key)}
              className={`shrink-0 h-9 px-4 rounded-full text-xs border cursor-pointer transition whitespace-nowrap ${
                active
                  ? 'bg-[#D8EFF8] border-[#BEE2F1] text-[#143345] dark:bg-[var(--secondary-container)] dark:border-[var(--secondary)]/50 dark:text-[var(--on-secondary-container)] font-bold'
                  : 'bg-[var(--surface-card)] border-[var(--outline-variant)]/80 text-[var(--ink)] font-semibold hover:border-[var(--primary)]/50'
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      {/* Pending Confirmation Bills */}
      {pendingConfirmationRules.length > 0 && (
        <section className="rounded-[22px] bg-[var(--tertiary-container)]/55 border border-[var(--tertiary)]/40 p-4 space-y-2.5">
          <div className="flex items-center gap-2">
            <Clock size={16} className="text-[var(--tertiary)]" />
            <h3 className="font-display text-base font-medium text-[var(--ink)]">
              Ready to Confirm ({pendingConfirmationRules.length})
            </h3>
          </div>
          {pendingConfirmationRules.map((rule) => (
            <div
              key={rule.id}
              className="rounded-2xl bg-[var(--surface-card)] border border-[var(--outline-variant)]/60 p-3 flex items-center justify-between gap-2.5"
            >
              <div className="min-w-0">
                <div className="text-sm font-bold text-[var(--ink)] truncate">{rule.title}</div>
                <div className="text-xs text-[var(--muted-ink)] tabular-nums">
                  {rule.type === 'INCOME' ? '+' : '-'}
                  {CurrencyFormatter.formatPeso(rule.amountCentavos)} •{' '}
                  {cardMap.get(rule.cardId)?.name ?? 'Wallet'}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onSkipRule(rule.id)}
                  className="h-9 px-2.5 rounded-xl bg-[var(--surface-warm)] text-xs font-bold text-[var(--muted-ink)] flex items-center gap-1 cursor-pointer"
                >
                  <SkipForward size={13} />
                  Skip
                </button>
                <button
                  type="button"
                  onClick={() => onPostRuleNow(rule.id)}
                  className="h-9 px-3 rounded-xl bg-[var(--primary)] text-[var(--on-primary)] text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Check size={13} />
                  Pay
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Bills List or Calm Empty State */}
      {displayedRules.length === 0 ? (
        <section className="rounded-[26px] bg-[var(--surface-card)] border border-[var(--outline-variant)]/75 px-6 py-8 text-center space-y-3.5 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-[#DDF2DC] dark:bg-[#243B29] text-[#1A331F] dark:text-[#A9DCA8] flex items-center justify-center mx-auto">
            <ReceiptText size={22} strokeWidth={2} />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-sm sm:text-base font-bold text-[var(--ink)]">
              {emptyCopy.title}
            </h3>
            <p className="text-xs text-[var(--muted-ink)] max-w-xs mx-auto leading-relaxed">
              {emptyCopy.body}
            </p>
          </div>
          <div className="pt-0.5">
            <button
              type="button"
              onClick={() => onAddBillClick(emptyCopy.preset)}
              className="h-10 px-6 rounded-full bg-[var(--primary)] text-[var(--on-primary)] text-xs font-bold cursor-pointer hover:brightness-95 active:scale-95 transition"
            >
              {emptyCopy.cta}
            </button>
          </div>
        </section>
      ) : (
        <div className="space-y-2.5">
          {displayedRules.map((rule) => {
            const cat = rule.categoryId ? categoryMap.get(rule.categoryId) : undefined;
            const sw = toPastelSwatch(
              rule.pastelColorKey ?? cat?.pastelColorKey ?? 'BUTTERCREAM',
            );
            const dueBadge = getDueBadge(rule);
            const isIncome = rule.type === 'INCOME';
            const kindLabel =
              rule.billKind === 'UTILITY'
                ? 'Utility'
                : rule.billKind === 'SUBSCRIPTION'
                  ? 'Subscription'
                  : rule.billKind === 'INSTALLMENT'
                    ? 'Installment'
                    : null;

            return (
              <div
                key={rule.id}
                onClick={() => onEditRuleClick(rule)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onEditRuleClick(rule);
                  }
                }}
                className={`rounded-[24px] bg-[var(--surface-card)] border border-[var(--outline-variant)]/80 p-4 space-y-3 hover:border-[var(--primary)] transition cursor-pointer shadow-xs ${
                  rule.isActive ? '' : 'opacity-60'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span
                      className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border border-black/5"
                      style={{ backgroundColor: sw.pillBg, color: sw.pillInk }}
                    >
                      <IconBadgeGlyph
                        iconKey={cat?.iconKey ?? (isIncome ? 'SALARY' : 'UTILITIES')}
                        size={20}
                      />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-display text-[15px] font-medium text-[var(--ink)] truncate">
                          {rule.title}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${dueBadge.className}`}
                        >
                          {dueBadge.label}
                        </span>
                      </div>

                      <div className="text-[11px] text-[var(--muted-ink)] mt-0.5 flex items-center gap-1.5 flex-wrap">
                        <span>{RECURRING_FREQUENCY_LABELS[rule.frequency]}</span>
                        {kindLabel && (
                          <>
                            <span>•</span>
                            <span>{kindLabel}</span>
                          </>
                        )}
                        <span>•</span>
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Calendar size={11} className="text-[var(--primary)]" />
                          {PayCycleCalculator.formatFullDate(rule.nextDueDateMillis)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-base font-bold tabular-nums text-[var(--ink)]">
                      {rule.isVariableAmount && rule.amountCentavos === 0
                        ? 'Variable'
                        : CurrencyFormatter.formatPeso(rule.amountCentavos)}
                    </div>
                    <div className="text-[10px] font-medium text-[var(--muted-ink)] mt-0.5">
                      {rule.isVariableAmount ? 'Varies each bill' : rule.autoPost ? 'Auto-post' : 'Manual pay'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[var(--outline-variant)]/40">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={rule.isActive}
                    aria-label={`Toggle ${rule.title} active`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleRuleActive(rule.id);
                    }}
                    className="inline-flex items-center gap-2 cursor-pointer group"
                  >
                    <span
                      className={`relative w-9 h-5 rounded-full border transition ${
                        rule.isActive
                          ? 'bg-[var(--primary)] border-[var(--primary)]'
                          : 'bg-[var(--surface-warm)] border-[var(--outline)]/50'
                      }`}
                    >
                      <span
                        className={`block w-3.5 h-3.5 rounded-full transition-transform mt-[2px] ${
                          rule.isActive
                            ? 'translate-x-[18px] bg-[var(--on-primary)]'
                            : 'translate-x-[2px] bg-[var(--muted-ink)]/70'
                        }`}
                      />
                    </span>
                    <span
                      className={`text-xs font-bold ${
                        rule.isActive ? 'text-[var(--ink)]' : 'text-[var(--muted-ink)]'
                      }`}
                    >
                      {rule.isActive ? 'Active' : 'Paused'}
                    </span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    {dueBadge.isUrgent && rule.isActive && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSkipRule(rule.id);
                        }}
                        className="h-8 px-3 rounded-full bg-[var(--surface-warm)] text-[11px] font-bold text-[var(--muted-ink)] flex items-center gap-1 hover:brightness-95 cursor-pointer"
                      >
                        <SkipForward size={12} />
                        <span>Skip</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPostRuleNow(rule.id);
                      }}
                      className="h-9 px-4 rounded-full bg-[var(--primary)] text-[var(--on-primary)] text-xs font-bold inline-flex items-center gap-1.5 shadow-sm hover:brightness-95 active:scale-95 transition cursor-pointer"
                    >
                      <Wallet size={13} />
                      <span>Enter &amp; Pay</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Recent Bill Payments History */}
      {recentBillPayments.length > 0 && (
        <section className="space-y-2.5 pt-1">
          <SectionHeading
            title="Recent Bill Payments"
            subtitle="Tap an entry to view or adjust"
          />
          <div className="space-y-2">
            {recentBillPayments.map((tx) => (
              <TransactionRowCard
                key={tx.id}
                transaction={tx}
                category={tx.categoryId ? categoryMap.get(tx.categoryId) : undefined}
                fromCard={cardMap.get(tx.cardId)}
                recurringRule={tx.recurringRuleId ? ruleMap.get(tx.recurringRuleId) : undefined}
                isLanternNight={isLanternNight}
                onClick={() => onTransactionClick(tx)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
