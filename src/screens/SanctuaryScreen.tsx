import React, { useMemo } from 'react';
import { Droplet, Pencil, Plus, Sprout } from 'lucide-react';
import {
  BankCard,
  PLANT_TYPE_LABELS,
  SavingsGoal,
  toPastelSwatch,
} from '../types/models';
import { CurrencyFormatter } from '../domain/currencyFormatter';
import {
  AnimatedPesoText,
  PlantPotIllustration,
  getPlantGrowthStage,
} from '../components/GhibliMotion';

export const SanctuaryScreen: React.FC<{
  goals: SavingsGoal[];
  cards: BankCard[];
  isLanternNight: boolean;
  wateringGoalId?: number | null;
  onAddGoalClick: () => void;
  onEditGoalClick: (goal: SavingsGoal) => void;
  onContributeGoalClick: (goal: SavingsGoal) => void;
}> = ({
  goals,
  cards: _cards,
  isLanternNight,
  wateringGoalId = null,
  onAddGoalClick,
  onEditGoalClick,
  onContributeGoalClick,
}) => {
  const stats = useMemo(() => {
    const totalSaved = goals.reduce((acc, g) => acc + g.currentSavedCentavos, 0);
    const fullBloomCount = goals.filter(
      (g) => g.isCompleted || g.currentSavedCentavos >= g.targetAmountCentavos,
    ).length;
    const growingCount = Math.max(0, goals.length - fullBloomCount);
    const avgGrowthPct =
      goals.length > 0
        ? Math.round(
            goals.reduce((acc, g) => {
              const ratio =
                g.targetAmountCentavos > 0
                  ? Math.min(1, g.currentSavedCentavos / g.targetAmountCentavos)
                  : 0;
              return acc + ratio * 100;
            }, 0) / goals.length,
          )
        : 0;
    return { totalSaved, fullBloomCount, growingCount, avgGrowthPct };
  }, [goals]);

  return (
    <div className="space-y-4">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-xl sm:text-2xl font-medium text-[var(--ink)] leading-tight">
            Savings Sanctuary
          </h2>
          <p className="text-[11px] sm:text-xs font-medium text-[var(--muted-ink)] mt-0.5">
            Every save helps your garden bloom
          </p>
        </div>

        <button
          type="button"
          onClick={onAddGoalClick}
          className="h-10 px-4 rounded-full bg-[var(--primary)] text-[var(--on-primary)] text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 hover:brightness-95 active:scale-95 transition whitespace-nowrap shadow-xs"
        >
          <Plus size={15} strokeWidth={2.4} />
          <span>Plant Goal</span>
        </button>
      </div>

      {/* Hero Garden Summary Card */}
      <section className="rounded-[28px] overflow-hidden bg-[var(--surface-card)] border border-[var(--outline-variant)]/75 shadow-[0_6px_24px_-10px_rgba(34,44,34,0.1)]">
        <div className="relative h-28 sm:h-32 w-full overflow-hidden">
          <img
            src="/images/img_savings_sprout.jpg"
            alt="Savings garden sprout jar illustration"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[var(--surface-card)] via-[var(--surface-card)]/65 to-transparent" />
        </div>

        <div className="px-4 sm:px-5 pb-4 pt-0.5 space-y-3">
          <div>
            <div className="text-xs font-semibold text-[var(--muted-ink)]">
              Total Nurtured in Garden
            </div>
            <AnimatedPesoText
              targetCentavos={stats.totalSaved}
              className="font-display text-[30px] sm:text-3xl font-semibold tracking-tight text-[var(--ink)] block leading-tight mt-0.5"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div
              className={`rounded-2xl px-2.5 sm:px-3 py-2 ${
                isLanternNight
                  ? 'bg-[#233728]/85 border border-[#37583F]/65'
                  : 'bg-[#DFF2DC] border border-[#C6E5C1]/85'
              }`}
            >
              <div className="text-[10px] sm:text-[11px] font-medium text-[var(--muted-ink)] truncate">
                Growing
              </div>
              <div className="text-sm font-bold text-[var(--ink)] tabular-nums mt-0.5">
                {stats.growingCount}
              </div>
            </div>

            <div
              className={`rounded-2xl px-2.5 sm:px-3 py-2 ${
                isLanternNight
                  ? 'bg-[#3A301D]/85 border border-[#5B4B2B]/65'
                  : 'bg-[#FEF3C6] border border-[#F5E19A]/85'
              }`}
            >
              <div className="text-[10px] sm:text-[11px] font-medium text-[var(--muted-ink)] truncate">
                Full Bloom
              </div>
              <div className="text-sm font-bold text-[var(--ink)] tabular-nums mt-0.5">
                {stats.fullBloomCount}
              </div>
            </div>

            <div
              className={`rounded-2xl px-2.5 sm:px-3 py-2 ${
                isLanternNight
                  ? 'bg-[#1D303C]/85 border border-[#304E61]/65'
                  : 'bg-[#E1F3FA] border border-[#C5E5F2]/85'
              }`}
            >
              <div className="text-[10px] sm:text-[11px] font-medium text-[var(--muted-ink)] truncate">
                Avg Growth
              </div>
              <div className="text-sm font-bold text-[var(--ink)] tabular-nums mt-0.5">
                {stats.avgGrowthPct}%
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Empty State or Growing Plant Cards */}
      {goals.length === 0 ? (
        <section className="rounded-[26px] bg-[var(--surface-card)] border border-[var(--outline-variant)]/75 px-6 py-8 text-center space-y-3.5 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-[#EEF7EA] dark:bg-[#233224] border border-[var(--outline-variant)]/50 flex items-center justify-center mx-auto">
            <PlantPotIllustration plantType="SUNFLOWER" progress={0.15} size={46} />
          </div>
          <div className="space-y-1">
            <div className="font-display text-lg font-medium text-[var(--ink)]">
              Plant your first savings goal
            </div>
            <p className="text-xs text-[var(--muted-ink)] max-w-xs mx-auto leading-relaxed">
              Choose from 5 flowers or 5 trees and watch your plant grow from seedling to full bloom every time you water &amp; save.
            </p>
          </div>
          <button
            type="button"
            onClick={onAddGoalClick}
            className="h-10 px-6 rounded-full bg-[var(--primary)] text-[var(--on-primary)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:brightness-95 active:scale-95 transition"
          >
            <Sprout size={15} />
            <span>Plant Goal</span>
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {goals.map((goal) => {
            const sw = toPastelSwatch(goal.pastelColorKey);
            const progress =
              goal.targetAmountCentavos > 0
                ? goal.currentSavedCentavos / goal.targetAmountCentavos
                : 0;
            const pct = Math.min(100, Math.round(progress * 100));
            const remaining = Math.max(0, goal.targetAmountCentavos - goal.currentSavedCentavos);
            const stageInfo = getPlantGrowthStage(progress);
            const isWatering = wateringGoalId === goal.id;

            const plantLabel = PLANT_TYPE_LABELS[goal.plantType ?? 'SUNFLOWER'];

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
                className="relative overflow-hidden rounded-[26px] bg-[var(--surface-card)] border border-[var(--outline-variant)]/75 p-4 space-y-3 hover:border-[var(--primary)] transition cursor-pointer shadow-[0_6px_20px_-10px_rgba(34,44,34,0.12)]"
              >
                {/* Subtle pastel ambient wash */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 -right-10 w-36 h-36 rounded-full opacity-25 dark:opacity-15"
                  style={{
                    background: `radial-gradient(circle, ${sw.gradientEnd}, transparent 72%)`,
                  }}
                />

                <div className="relative z-10 flex items-start gap-3.5">
                  {/* Sunlit Terrarium Plant Window */}
                  <div className="relative w-[86px] h-[98px] rounded-2xl border border-[var(--outline-variant)]/55 bg-gradient-to-b from-[#E9F5FA] via-[#F5FAEE] to-[#E4F0DF] dark:from-[#1B2B33] dark:via-[#222B23] dark:to-[#1C271E] flex flex-col items-center justify-center shrink-0 overflow-hidden shadow-inner">
                    {/* Soft sun glow */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-3 -left-3 w-12 h-12 rounded-full"
                      style={{
                        background: isLanternNight
                          ? 'radial-gradient(circle, rgba(245,186,98,0.28), transparent 70%)'
                          : 'radial-gradient(circle, rgba(255,244,185,0.85), transparent 70%)',
                      }}
                    />
                    {/* Gentle grassy mound */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-3 inset-x-0 h-7 rounded-t-[100%] bg-[#CFE4C6]/70 dark:bg-[#2B3D2D]/70"
                    />
                    <div className="relative z-10 -mt-1">
                      <PlantPotIllustration
                        plantType={goal.plantType ?? 'SUNFLOWER'}
                        progress={progress}
                        size={68}
                        isWatering={isWatering}
                      />
                    </div>
                    <span className="relative z-10 text-[9px] font-bold tracking-wide text-[var(--muted-ink)] -mt-1">
                      {plantLabel.split(' ')[0]}
                    </span>
                  </div>

                  {/* Goal Details */}
                  <div className="flex-1 min-w-0 space-y-1.5 pt-0.5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-display text-[17px] font-medium text-[var(--ink)] truncate leading-snug">
                        {goal.name}
                      </span>
                      <span
                        className="text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0 tabular-nums border border-black/5"
                        style={{
                          backgroundColor: isLanternNight ? 'var(--primary-container)' : sw.pillBg,
                          color: isLanternNight ? 'var(--on-primary-container)' : sw.pillInk,
                        }}
                      >
                        {stageInfo.label} • {pct}%
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between gap-2 tabular-nums">
                      <div>
                        <span className="text-sm font-bold text-[var(--primary)]">
                          {CurrencyFormatter.formatPesoCompact(goal.currentSavedCentavos)}
                        </span>{' '}
                        <span className="text-xs font-medium text-[var(--muted-ink)]">
                          / {CurrencyFormatter.formatPesoCompact(goal.targetAmountCentavos)}
                        </span>
                      </div>
                      {goal.monthlyTargetCentavos > 0 && (
                        <span className="text-[10px] font-semibold text-[var(--muted-ink)] shrink-0">
                          {CurrencyFormatter.formatPesoCompact(goal.monthlyTargetCentavos)}/mo
                        </span>
                      )}
                    </div>

                    {/* Growth Progress Bar with Stage Ticks */}
                    <div className="relative w-full h-2.5 rounded-full bg-[var(--surface-warm)] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700 ease-out"
                        style={{
                          width: `${Math.max(pct > 0 ? 4 : 0, pct)}%`,
                          background: `linear-gradient(90deg, ${sw.gradientEnd}, ${sw.chartFill})`,
                        }}
                      />
                      {[10, 35, 65].map((tick) => (
                        <span
                          key={tick}
                          aria-hidden="true"
                          style={{ left: `${tick}%` }}
                          className="absolute inset-y-0 w-px bg-[var(--surface-card)]/65"
                        />
                      ))}
                    </div>

                    <div className="text-[11px] text-[var(--muted-ink)] tabular-nums">
                      {remaining > 0
                        ? `${CurrencyFormatter.formatPesoCompact(remaining)} more to full bloom`
                        : 'In full bloom — goal reached!'}
                    </div>
                  </div>
                </div>

                {/* Footer Row */}
                <div className="relative z-10 flex items-center justify-between gap-2 pt-2.5 border-t border-[var(--outline-variant)]/35">
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--muted-ink)]">
                    <Pencil size={11} />
                    <span>Tap card to edit</span>
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onContributeGoalClick(goal);
                    }}
                    className="h-9 px-4 rounded-full bg-[#D7EEF8] dark:bg-[#213A4A] border border-[#BEE2F1] dark:border-[#32566D] text-[#133345] dark:text-[#DDF1FA] text-xs font-bold inline-flex items-center gap-1.5 hover:brightness-95 active:scale-95 transition cursor-pointer whitespace-nowrap shadow-xs"
                  >
                    <Droplet size={13} fill="currentColor" />
                    <span>Water &amp; Save</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
