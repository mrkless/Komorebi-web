import React, { useMemo, useState } from 'react';
import { Award, Check, Droplet, Landmark, Pencil, Plus, Smartphone, Sprout, Wallet } from 'lucide-react';
import {
  BankCard,
  PLANT_TYPE_LABELS,
  SavingsGoal,
  toPastelSwatch,
} from '../types/models';
import { CurrencyFormatter } from '../domain/currencyFormatter';
import { PayCycleCalculator } from '../domain/payCycleCalculator';
import {
  AnimatedPesoText,
  GhibliSpiritMascot,
  PlantPotIllustration,
  getPlantGrowthStage,
} from '../components/GhibliMotion';
import { ModalContainer } from '../components/ModalContainer';

export const SanctuaryScreen: React.FC<{
  goals: SavingsGoal[];
  cards: BankCard[];
  isLanternNight: boolean;
  wateringGoalId?: number | null;
  onAddGoalClick: () => void;
  onEditGoalClick: (goal: SavingsGoal) => void;
  onContributeGoalClick: (goal: SavingsGoal) => void;
  onHarvestGoal?: (goalId: number, cardId: number, note: string) => void;
}> = ({
  goals,
  cards,
  isLanternNight,
  wateringGoalId = null,
  onAddGoalClick,
  onEditGoalClick,
  onContributeGoalClick,
  onHarvestGoal,
}) => {
  const [harvestTarget, setHarvestTarget] = useState<SavingsGoal | null>(null);
  const [harvestCardId, setHarvestCardId] = useState<number>(cards[0]?.id ?? 0);
  const [harvestNote, setHarvestNote] = useState('');
  const [bloomSummaryGoal, setBloomSummaryGoal] = useState<SavingsGoal | null>(null);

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
                g.isCompleted || g.isHarvested
                  ? 1
                  : g.targetAmountCentavos > 0
                    ? Math.min(1, g.currentSavedCentavos / g.targetAmountCentavos)
                    : 0;
              return acc + ratio * 100;
            }, 0) / goals.length,
          )
        : 0;
    return { totalSaved, fullBloomCount, growingCount, avgGrowthPct };
  }, [goals]);

  const activeGoals = useMemo(
    () =>
      goals.filter(
        (g) => !(g.isCompleted || g.currentSavedCentavos >= g.targetAmountCentavos),
      ),
    [goals],
  );

  const bloomedGoals = useMemo(
    () =>
      goals.filter(
        (g) => g.isCompleted || g.currentSavedCentavos >= g.targetAmountCentavos,
      ),
    [goals],
  );

  const gardenStatusBadge = useMemo(() => {
    if (goals.length === 0) return { icon: '🌱', label: 'Sleeping Soil' };
    if (stats.fullBloomCount === goals.length) return { icon: '🌸', label: 'Eternal Spring' };
    if (stats.fullBloomCount > 0) return { icon: '🌺', label: 'Sunlit Blossom' };
    if (stats.avgGrowthPct >= 75) return { icon: '🌷', label: 'Morning Dew' };
    if (stats.avgGrowthPct >= 30) return { icon: '🌿', label: 'Lush Canopy' };
    if (stats.totalSaved > 0) return { icon: '💧', label: 'Soft Drizzle' };
    return { icon: '🪴', label: 'Quiet Sprout' };
  }, [goals.length, stats]);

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
          <span
            className={`absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold shadow-sm backdrop-blur-sm border ${
              isLanternNight
                ? 'bg-[#2C2416]/85 border-[#5A4828]/70 text-[#FFE8A3]'
                : 'bg-[#FFF5D6]/92 border-[#EAD89C] text-[#5B4414]'
            }`}
          >
            <span>{gardenStatusBadge.icon}</span>
            <span>{gardenStatusBadge.label}</span>
          </span>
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
        <div className="space-y-5">
          {activeGoals.length === 0 ? (
            <section className="rounded-[24px] bg-[var(--surface-card)] border border-[var(--outline-variant)]/75 px-5 py-6 text-center space-y-2.5 shadow-xs">
              <div className="font-display text-base font-medium text-[var(--ink)]">
                Every planted goal has reached full bloom!
              </div>
              <p className="text-xs text-[var(--muted-ink)]">
                Plant a new dream whenever you&apos;re ready to grow the next one.
              </p>
              <button
                type="button"
                onClick={onAddGoalClick}
                className="h-9 px-5 rounded-full bg-[var(--primary)] text-[var(--on-primary)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:brightness-95 transition"
              >
                <Sprout size={14} />
                <span>Plant New Goal</span>
              </button>
            </section>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {activeGoals.map((goal) => {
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

          {/* Garden Harvest • Bloomed Trophy Shelf */}
          {bloomedGoals.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-xl bg-[#FEF3C6] dark:bg-[#3A301D] text-[#8B6215] dark:text-[#FFE08A] flex items-center justify-center shrink-0">
                    <Award size={15} />
                  </span>
                  <div>
                    <h3 className="font-display text-base font-medium text-[var(--ink)] leading-tight">
                      Garden Harvest • Bloomed Shelf
                    </h3>
                    <p className="text-[11px] text-[var(--muted-ink)]">
                      {bloomedGoals.length} dream{bloomedGoals.length === 1 ? '' : 's'} brought to full bloom
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {bloomedGoals.map((goal) => {
                  const sw = toPastelSwatch(goal.pastelColorKey);
                  const canHarvest = goal.currentSavedCentavos > 0 && Boolean(onHarvestGoal);
                  return (
                    <div
                      key={goal.id}
                      onClick={() => setBloomSummaryGoal(goal)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setBloomSummaryGoal(goal);
                        }
                      }}
                      className="rounded-[24px] bg-[var(--surface-card)] border border-[#E7CFA0]/80 dark:border-[#5C4B2A]/80 p-3.5 space-y-2.5 cursor-pointer hover:border-[var(--primary)] transition shadow-xs"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-16 h-16 rounded-2xl border border-[var(--outline-variant)]/55 bg-gradient-to-b from-[#FAF7EA] to-[#E9F3E4] dark:from-[#262319] dark:to-[#1E261E] flex items-center justify-center shrink-0">
                          <PlantPotIllustration
                            plantType={goal.plantType ?? 'SUNFLOWER'}
                            progress={1}
                            size={54}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 justify-between">
                            <span className="font-display text-base font-medium text-[var(--ink)] truncate">
                              {goal.name}
                            </span>
                            <span
                              className="text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0"
                              style={{ backgroundColor: sw.pillBg, color: sw.pillInk }}
                            >
                              {goal.isHarvested && goal.currentSavedCentavos === 0
                                ? 'Harvested ✓'
                                : 'Full Bloom 🌸'}
                            </span>
                          </div>
                          <div className="text-xs font-bold text-[var(--primary)] tabular-nums mt-0.5">
                            {goal.isHarvested && goal.currentSavedCentavos === 0
                              ? `${CurrencyFormatter.formatPeso(goal.harvestedCentavos ?? goal.targetAmountCentavos)} harvested`
                              : `${CurrencyFormatter.formatPeso(goal.currentSavedCentavos)} ready to harvest`}
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-[var(--outline-variant)]/35 flex items-center justify-between gap-2">
                        <span className="text-[10px] text-[var(--muted-ink)]">Tap to view bloom</span>
                        {canHarvest && cards.length > 0 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              const defaultCard =
                                (goal.linkedCardId && cards.some((c) => c.id === goal.linkedCardId)
                                  ? goal.linkedCardId
                                  : cards[0]?.id) ?? 0;
                              setHarvestTarget(goal);
                              setHarvestCardId(defaultCard);
                              setHarvestNote('');
                            }}
                            className="h-8 px-3.5 rounded-full bg-[var(--primary-container)]/75 border border-[var(--primary)]/35 text-[var(--on-primary-container)] text-[11px] font-bold inline-flex items-center gap-1.5 hover:brightness-95 active:scale-95 transition cursor-pointer"
                          >
                            <Wallet size={12} />
                            <span>Harvest to Wallet</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Harvest Goal to Preferred Wallet Modal */}
      {harvestTarget && (
        <ModalContainer
          open={harvestTarget !== null}
          onClose={() => setHarvestTarget(null)}
          title=""
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!harvestTarget || harvestCardId <= 0 || !onHarvestGoal) return;
              onHarvestGoal(harvestTarget.id, harvestCardId, harvestNote);
              setHarvestTarget(null);
            }}
            className="space-y-4"
          >
            <div className="rounded-[22px] border border-[#E7CFA0]/80 dark:border-[#5C4B2A]/80 bg-gradient-to-r from-[#FAF7EA] via-[#F2F9ED] to-[#EDF6EE] dark:from-[#262319] dark:via-[#1F251E] dark:to-[#19221C] px-4 py-3.5 flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-white/75 dark:bg-black/20 flex items-center justify-center shrink-0">
                <PlantPotIllustration
                  plantType={harvestTarget.plantType ?? 'SUNFLOWER'}
                  progress={1}
                  size={48}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-bold text-[var(--primary)]">
                  Full Bloom Harvest 🌸
                </div>
                <div className="font-display text-base font-medium text-[var(--ink)] truncate">
                  {harvestTarget.name}
                </div>
                <div className="text-sm font-bold text-[var(--ink)] tabular-nums mt-0.5">
                  {CurrencyFormatter.formatPeso(harvestTarget.currentSavedCentavos)} ready
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-[var(--muted-ink)]">
                  Harvest Into Wallet
                </label>
                {cards.length > 2 && (
                  <span className="text-[10px] font-medium text-[var(--muted-ink)]">
                    Swipe for {cards.length} wallets
                  </span>
                )}
              </div>
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
                {cards.map((c) => {
                  const sw = toPastelSwatch(c.pastelColorKey);
                  const selected = c.id === harvestCardId;
                  const CardIcon =
                    c.cardType === 'CASH'
                      ? Wallet
                      : c.cardType === 'EWALLET'
                        ? Smartphone
                        : Landmark;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setHarvestCardId(c.id)}
                      className={`shrink-0 min-w-[164px] max-w-[205px] rounded-2xl px-3 py-2.5 border text-left transition cursor-pointer flex items-center gap-2.5 ${
                        selected
                          ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)] shadow-xs'
                          : 'bg-[var(--surface-card)] border-[var(--outline-variant)]/80 text-[var(--ink)] hover:border-[var(--primary)]/50'
                      }`}
                    >
                      <span
                        className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: sw.pillBg, color: sw.pillInk }}
                      >
                        <CardIcon size={15} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold leading-tight truncate">{c.name}</span>
                          {selected && <Check size={12} className="shrink-0 text-[var(--primary)]" />}
                        </div>
                        <div className="text-[11px] font-semibold text-[var(--muted-ink)] tabular-nums mt-0.5 truncate">
                          {CurrencyFormatter.formatPeso(c.balanceCentavos)}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <input
              type="text"
              placeholder="Note (Optional, e.g., Booked flights!)"
              value={harvestNote}
              onChange={(e) => setHarvestNote(e.target.value)}
              className="w-full h-11 px-3.5 rounded-2xl bg-[var(--bg)] border border-[var(--outline-variant)] text-sm text-[var(--ink)] focus:outline-2 focus:outline-[var(--primary)]"
            />

            <button
              type="submit"
              disabled={harvestCardId <= 0 || harvestTarget.currentSavedCentavos <= 0}
              className="w-full h-12 rounded-full bg-[var(--primary)] text-[var(--on-primary)] font-bold text-sm shadow-sm hover:brightness-95 transition cursor-pointer disabled:opacity-45 inline-flex items-center justify-center gap-1.5"
            >
              <Wallet size={15} />
              <span>
                Harvest {CurrencyFormatter.formatPeso(harvestTarget.currentSavedCentavos)} to{' '}
                {cards.find((c) => c.id === harvestCardId)?.name ?? 'Wallet'}
              </span>
            </button>
          </form>
        </ModalContainer>
      )}

      {/* Read-Only Full Bloom Trophy Showcase */}
      {bloomSummaryGoal && (() => {
        const sw = toPastelSwatch(bloomSummaryGoal.pastelColorKey);
        const plantLabel = PLANT_TYPE_LABELS[bloomSummaryGoal.plantType ?? 'SUNFLOWER'];
        const isAlreadyHarvested =
          Boolean(bloomSummaryGoal.isHarvested) && bloomSummaryGoal.currentSavedCentavos === 0;
        const canHarvestNow = bloomSummaryGoal.currentSavedCentavos > 0 && Boolean(onHarvestGoal);

        return (
          <ModalContainer
            open={bloomSummaryGoal !== null}
            onClose={() => setBloomSummaryGoal(null)}
            title=""
          >
            <div className="space-y-4">
              {/* Showcase Banner */}
              <div
                className="relative overflow-hidden rounded-[24px] border border-[#E7CFA0]/80 dark:border-[#5C4B2A]/80 p-5 flex flex-col items-center text-center gap-2.5"
                style={{
                  background: isLanternNight
                    ? 'linear-gradient(180deg, rgba(46,38,24,0.85), rgba(28,36,29,0.9))'
                    : `linear-gradient(180deg, ${sw.pillBg}, #FAFDF7)`,
                }}
              >
                <div className="flex items-center gap-1.5 rounded-full bg-white/80 dark:bg-black/30 border border-black/5 px-3 py-1 text-[11px] font-bold text-[var(--ink)]">
                  <Award size={13} className="text-[#B8862D]" />
                  <span>{isAlreadyHarvested ? 'Harvested Bloom ✓' : 'Full Bloom Achieved 🌸'}</span>
                </div>

                <div className="py-1">
                  <PlantPotIllustration
                    plantType={bloomSummaryGoal.plantType ?? 'SUNFLOWER'}
                    progress={1}
                    size={96}
                  />
                </div>

                <div>
                  <h3 className="font-display text-xl font-medium text-[var(--ink)]">
                    {bloomSummaryGoal.name}
                  </h3>
                  <p className="text-xs font-medium text-[var(--muted-ink)] mt-0.5">
                    {plantLabel}
                  </p>
                </div>
              </div>

              {/* Poko Note */}
              <div className="rounded-2xl bg-[var(--surface-warm)]/50 border border-[var(--outline-variant)]/55 px-3.5 py-2.5 flex items-center gap-3">
                <GhibliSpiritMascot isLanternNight={isLanternNight} mood="HAPPY" size={34} />
                <p className="text-xs text-[var(--ink)] leading-relaxed italic font-display">
                  {isAlreadyHarvested
                    ? '“Every drop of patience blossomed and returned safely to your wallet.”'
                    : '“Your little seed reached full bloom! Harvest it into your preferred wallet whenever you’re ready.”'}
                </p>
              </div>

              {/* Achievement Details */}
              <div className="rounded-[22px] bg-[var(--surface-warm)]/45 border border-[var(--outline-variant)]/55 p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[var(--muted-ink)] font-medium">Goal Target</span>
                  <span className="font-bold text-[var(--ink)] tabular-nums">
                    {CurrencyFormatter.formatPeso(bloomSummaryGoal.targetAmountCentavos)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[var(--muted-ink)] font-medium">
                    {isAlreadyHarvested ? 'Total Harvested' : 'Saved & Ready'}
                  </span>
                  <span className="font-bold text-[var(--primary)] tabular-nums">
                    {CurrencyFormatter.formatPeso(
                      isAlreadyHarvested
                        ? bloomSummaryGoal.harvestedCentavos ?? bloomSummaryGoal.targetAmountCentavos
                        : bloomSummaryGoal.currentSavedCentavos,
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[var(--muted-ink)] font-medium">Planted On</span>
                  <span className="font-bold text-[var(--ink)] tabular-nums">
                    {PayCycleCalculator.formatFullDate(bloomSummaryGoal.createdAtMillis)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                {canHarvestNow && cards.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = bloomSummaryGoal;
                      const defaultCard =
                        (target.linkedCardId && cards.some((c) => c.id === target.linkedCardId)
                          ? target.linkedCardId
                          : cards[0]?.id) ?? 0;
                      setBloomSummaryGoal(null);
                      setHarvestTarget(target);
                      setHarvestCardId(defaultCard);
                      setHarvestNote('');
                    }}
                    className="w-full h-11 rounded-full bg-[var(--primary)] text-[var(--on-primary)] font-bold text-sm inline-flex items-center justify-center gap-1.5 hover:brightness-95 transition cursor-pointer"
                  >
                    <Wallet size={15} />
                    <span>Harvest to Wallet</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setBloomSummaryGoal(null)}
                  className={`w-full h-11 rounded-full font-bold text-sm transition cursor-pointer ${
                    canHarvestNow && cards.length > 0
                      ? 'bg-[var(--surface-warm)] border border-[var(--outline-variant)] text-[var(--ink)]'
                      : 'bg-[var(--primary)] text-[var(--on-primary)]'
                  }`}
                >
                  Close
                </button>
              </div>
            </div>
          </ModalContainer>
        );
      })()}
    </div>
  );
};
