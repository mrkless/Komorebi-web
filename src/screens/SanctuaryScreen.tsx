import React, { useMemo, useState } from 'react';
import { Calendar, Play, Plus } from 'lucide-react';
import {
  BankCard,
  Category,
  RECURRING_FREQUENCY_LABELS,
  RecurringRule,
  SavingsGoal,
  toPastelSwatch,
} from '../types/models';
import { CurrencyFormatter } from '../domain/currencyFormatter';
import { PayCycleCalculator } from '../domain/payCycleCalculator';
import { SectionHeading, SproutProgressRing } from '../components/GhibliMotion';

export const SanctuaryScreen: React.FC<{
  goals: SavingsGoal[];
  recurringRules: RecurringRule[];
  cards: BankCard[];
  categories: Category[];
  isLanternNight: boolean;
  onAddGoalClick: () => void;
  onEditGoalClick: (goal: SavingsGoal) => void;
  onContributeGoalClick: (goal: SavingsGoal) => void;
  onAddRuleClick: () => void;
  onEditRuleClick: (rule: RecurringRule) => void;
  onToggleRuleActive: (ruleId: number) => void;
  onPostRuleNow: (ruleId: number) => void;
}> = ({
  goals,
  recurringRules,
  cards,
  categories,
  onAddGoalClick,
  onEditGoalClick,
  onContributeGoalClick,
  onAddRuleClick,
  onEditRuleClick,
  onToggleRuleActive,
  onPostRuleNow,
}) => {
  const [tab, setTab] = useState<'GOALS' | 'RECURRING'>('GOALS');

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

  const totalSaved = useMemo(
    () => goals.reduce((acc, g) => acc + g.currentSavedCentavos, 0),
    [goals],
  );

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-medium text-[var(--ink)]">
            Savings Sanctuary
          </h2>
          <p className="text-xs text-[var(--muted-ink)]">Nurture your monthly sprouts</p>
        </div>

        <button
          type="button"
          onClick={tab === 'GOALS' ? onAddGoalClick : onAddRuleClick}
          className="h-10 px-4 rounded-full bg-[var(--primary)] text-[var(--on-primary)] text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:brightness-95 transition whitespace-nowrap"
        >
          <Plus size={15} />
          <span>{tab === 'GOALS' ? 'New Goal' : 'Add Schedule'}</span>
        </button>
      </div>

      {/* Segmented Tabs */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setTab('GOALS')}
          className={`h-10 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition border whitespace-nowrap ${
            tab === 'GOALS'
              ? 'bg-[var(--primary-container)] text-[var(--on-primary-container)] border-[var(--primary)]/35'
              : 'bg-[var(--surface-card)] text-[var(--muted-ink)] border-[var(--outline-variant)]'
          }`}
        >
          <span>Goals ({goals.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('RECURRING')}
          className={`h-10 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition border whitespace-nowrap ${
            tab === 'RECURRING'
              ? 'bg-[var(--primary-container)] text-[var(--on-primary-container)] border-[var(--primary)]/35'
              : 'bg-[var(--surface-card)] text-[var(--muted-ink)] border-[var(--outline-variant)]'
          }`}
        >
          <span>Recurring ({recurringRules.length})</span>
        </button>
      </div>

      {tab === 'GOALS' ? (
        <div className="space-y-4">
          {goals.length === 0 ? (
            <div className="rounded-[26px] bg-[var(--surface-card)] border border-[var(--outline-variant)] p-5 text-center space-y-3 shadow-xs">
              <div className="rounded-2xl overflow-hidden h-40 w-full">
                <img
                  src="/images/img_savings_sprout.jpg"
                  alt="Savings garden sprout illustration"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="font-display text-lg font-medium text-[var(--ink)] pt-1">
                Plant your first savings goal
              </div>
              <p className="text-xs text-[var(--muted-ink)] max-w-xs mx-auto">
                Save for an emergency fund, travel, or anything special.
              </p>
              <button
                type="button"
                onClick={onAddGoalClick}
                className="h-10 px-6 rounded-full bg-[var(--primary)] text-[var(--on-primary)] text-xs font-bold cursor-pointer hover:brightness-95 transition"
              >
                New Goal
              </button>
            </div>
          ) : (
            <>
              {/* Garden Banner */}
              <div className="relative rounded-[26px] overflow-hidden border border-[var(--outline-variant)] shadow-sm">
                <img
                  src="/images/img_savings_sprout.jpg"
                  alt="Savings garden sprout illustration"
                  className="w-full h-36 object-cover"
                  referrerPolicy="no-referrer"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(95deg, rgba(16,32,20,0.84) 0%, rgba(16,32,20,0.56) 60%, rgba(16,32,20,0.28) 100%)',
                  }}
                />
                <div className="absolute inset-0 p-5 flex flex-col justify-center text-[#FFFBF2]">
                  <div className="text-xs font-bold text-[#DCEFC9]">Savings Garden</div>
                  <div className="font-display text-2xl sm:text-3xl font-semibold tabular-nums mt-0.5">
                    {CurrencyFormatter.formatPeso(totalSaved)}
                  </div>
                  <div className="text-xs text-white/85 mt-1">
                    {`${goals.filter((g) => g.isCompleted).length} of ${goals.length} goals blossomed`}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {goals.map((goal) => {
                const sw = toPastelSwatch(goal.pastelColorKey);
                const progress =
                  goal.targetAmountCentavos > 0
                    ? goal.currentSavedCentavos / goal.targetAmountCentavos
                    : 0;
                const pct = Math.min(100, Math.round(progress * 100));
                const linkedCard = goal.linkedCardId ? cardMap.get(goal.linkedCardId) : undefined;

                return (
                  <div
                    key={goal.id}
                    onClick={() => onEditGoalClick(goal)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onEditGoalClick(goal);
                      }
                    }}
                    className="rounded-[24px] bg-[var(--surface-card)] border border-[var(--outline-variant)]/80 p-4 flex items-center gap-3.5 hover:border-[var(--primary)] transition cursor-pointer"
                  >
                    <SproutProgressRing
                      progress={progress}
                      ringColor={sw.chartFill}
                      trackColor="var(--surface-warm)"
                      iconTint={sw.chartFill}
                      size={58}
                      strokeWidth={6}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-[var(--ink)] truncate">
                          {goal.name}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--primary-container)] text-[var(--on-primary-container)] tabular-nums shrink-0">
                          {pct}%
                        </span>
                      </div>
                      <div className="text-xs font-bold text-[var(--primary)] tabular-nums mt-0.5">
                        {CurrencyFormatter.formatPeso(goal.currentSavedCentavos)}{' '}
                        <span className="font-normal text-[var(--muted-ink)]">
                          / {CurrencyFormatter.formatPesoCompact(goal.targetAmountCentavos)}
                        </span>
                      </div>
                      <div className="text-[11px] text-[var(--muted-ink)] truncate mt-0.5">
                        {linkedCard ? `Linked: ${linkedCard.name}` : 'Any wallet'}
                        {goal.monthlyTargetCentavos > 0
                          ? ` • ${CurrencyFormatter.formatPesoCompact(goal.monthlyTargetCentavos)}/mo`
                          : ''}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onContributeGoalClick(goal);
                      }}
                      className="h-10 px-3.5 rounded-2xl bg-[var(--primary-container)] text-[var(--on-primary-container)] text-xs font-bold hover:brightness-95 cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      + Save
                    </button>
                  </div>
                );
              })}
            </div>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <SectionHeading
            title="Recurring Schedules"
            subtitle="Automated bills, subscriptions, and regular paychecks"
          />

          {recurringRules.length === 0 ? (
            <div className="rounded-[24px] bg-[var(--surface-card)] border border-[var(--outline-variant)] p-6 text-center space-y-3">
              <div className="font-display text-lg font-medium text-[var(--ink)]">
                No Recurring Schedules Yet
              </div>
              <p className="text-xs text-[var(--muted-ink)] max-w-xs mx-auto">
                Schedule rent, internet, subscriptions, or your 15th & 30th salary so Safe-to-Spend calculates automatically.
              </p>
              <button
                type="button"
                onClick={onAddRuleClick}
                className="h-11 px-5 rounded-2xl bg-[var(--primary)] text-[var(--on-primary)] text-xs font-bold cursor-pointer"
              >
                Create First Schedule
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {recurringRules.map((rule) => {
                const cat = rule.categoryId ? categoryMap.get(rule.categoryId) : undefined;
                const card = cardMap.get(rule.cardId);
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
                    className={`rounded-[22px] bg-[var(--surface-card)] border border-[var(--outline-variant)]/80 p-4 flex items-center justify-between gap-3 hover:border-[var(--primary)] transition cursor-pointer ${
                      rule.isActive ? '' : 'opacity-65'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[var(--ink)] truncate">
                          {rule.title}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--surface-warm)] text-[var(--muted-ink)] shrink-0">
                          {RECURRING_FREQUENCY_LABELS[rule.frequency]}
                        </span>
                      </div>
                      <div className="text-xs text-[var(--muted-ink)] mt-0.5 truncate">
                        {card?.name ?? 'Wallet'}
                        {cat ? ` • ${cat.name}` : ''} • Next:{' '}
                        <span className="inline-flex items-center gap-0.5 font-semibold">
                          <Calendar size={11} />
                          {PayCycleCalculator.formatShortDate(rule.nextDueDateMillis)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-sm font-bold tabular-nums ${
                          rule.type === 'INCOME' ? 'text-[var(--primary)]' : 'text-[var(--error)]'
                        }`}
                      >
                        {rule.type === 'INCOME' ? '+' : '-'}
                        {CurrencyFormatter.formatPeso(rule.amountCentavos)}
                      </span>

                      <button
                        type="button"
                        title="Post Now"
                        aria-label={`Post ${rule.title} now`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onPostRuleNow(rule.id);
                        }}
                        className="w-10 h-10 rounded-full bg-[var(--primary-container)] text-[var(--on-primary-container)] flex items-center justify-center hover:brightness-95 cursor-pointer"
                      >
                        <Play size={15} />
                      </button>

                      <input
                        type="checkbox"
                        checked={rule.isActive}
                        aria-label={`Toggle ${rule.title} active`}
                        onClick={(e) => e.stopPropagation()}
                        onChange={() => onToggleRuleActive(rule.id)}
                        className="w-5 h-5 accent-[var(--primary)] cursor-pointer"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
