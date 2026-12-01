import React, { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  Calendar,
  ChevronDown,
  ChevronUp,
  Landmark,
  Plus,
  Smartphone,
  Trash2,
  Wallet,
} from 'lucide-react';
import {
  BankCard,
  CARD_TYPE_LABELS,
  CardType,
  Category,
  CategoryType,
  GoalSplitAllocation,
  LedgerTransaction,
  PASTEL_COLOR_KEYS,
  PastelColorKey,
  SavingsGoal,
  TransactionType,
  toPastelSwatch,
} from '../types/models';
import { CurrencyFormatter } from '../domain/currencyFormatter';
import { PayCycleCalculator } from '../domain/payCycleCalculator';
import { IconBadgeGlyph } from './IconResolver';
import { ModalContainer } from './ModalContainer';
import { GhibliSpiritMascot } from './GhibliMotion';

const DAY_MS = 86_400_000;

function toDateInputValue(millis: number): string {
  const d = new Date(millis);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function mergeDateInputKeepingTime(dateStr: string, originalMillis: number): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return originalMillis;
  const orig = new Date(originalMillis);
  const merged = new Date(y, m - 1, d, orig.getHours(), orig.getMinutes(), 0, 0);
  return merged.getTime();
}

const MiniWalletChip: React.FC<{
  card: BankCard;
  selected: boolean;
  onClick: () => void;
}> = ({ card, selected, onClick }) => {
  const swatch = toPastelSwatch(card.pastelColorKey);
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 flex items-center gap-2 rounded-2xl px-3 py-2 border transition cursor-pointer min-h-[44px] focus-visible:outline-2 focus-visible:outline-[var(--primary)] ${
        selected
          ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
          : 'bg-[var(--surface-warm)]/65 border-[var(--outline-variant)]/70 text-[var(--ink)] hover:border-[var(--primary)]/50'
      }`}
    >
      <span
        className="w-2.5 h-2.5 rounded-full shrink-0"
        style={{ backgroundColor: swatch.chartFill }}
      />
      <div className="text-left">
        <div className="text-xs font-bold leading-tight whitespace-nowrap">{card.name}</div>
        <div className="text-[10px] text-[var(--muted-ink)] tabular-nums leading-tight">
          {CurrencyFormatter.formatPesoCompact(card.balanceCentavos)}
        </div>
      </div>
    </button>
  );
};

export const TransactionEntrySheet: React.FC<{
  open: boolean;
  initialMode: TransactionType;
  initialCardId: number | null;
  editingTransaction: LedgerTransaction | null;
  cards: BankCard[];
  categories: Category[];
  goals: SavingsGoal[];
  onDismiss: () => void;
  onOpenNewCategory: (type: CategoryType, onCreated: (id: number) => void) => void;
  onSaveDeposit: (params: {
    cardId: number;
    amountCentavos: number;
    categoryId: number | null;
    note: string;
    isPaycheck: boolean;
    timestampMillis: number;
    goalSplits: GoalSplitAllocation[];
    deductSplitsFromCard: boolean;
  }) => void;
  onSaveExpense: (params: {
    cardId: number;
    amountCentavos: number;
    categoryId: number | null;
    note: string;
    timestampMillis: number;
  }) => void;
  onSaveTransfer: (params: {
    fromCardId: number;
    toCardId: number;
    amountCentavos: number;
    note: string;
    timestampMillis: number;
  }) => void;
  onUpdateExisting: (tx: LedgerTransaction) => void;
  onDeleteExisting: (txId: number) => void;
}> = ({
  open,
  initialMode,
  initialCardId,
  editingTransaction,
  cards,
  categories,
  goals,
  onDismiss,
  onOpenNewCategory,
  onSaveDeposit,
  onSaveExpense,
  onSaveTransfer,
  onUpdateExisting,
  onDeleteExisting,
}) => {
  const isEditing = editingTransaction !== null;

  const [mode, setMode] = useState<TransactionType>('EXPENSE');
  const [amountInput, setAmountInput] = useState('');
  const [selectedCardId, setSelectedCardId] = useState<number>(cards[0]?.id ?? 0);
  const [toCardId, setToCardId] = useState<number>(cards[1]?.id ?? cards[0]?.id ?? 0);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [isPaycheck, setIsPaycheck] = useState(false);
  const [timestampMillis, setTimestampMillis] = useState<number>(() => Date.now());
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [showGoalSplit, setShowGoalSplit] = useState(false);
  const [deductSplits, setDeductSplits] = useState(true);
  const [splitInputs, setSplitInputs] = useState<Record<number, string>>({});

  useEffect(() => {
    if (!open) return;
    const resolvedMode: TransactionType =
      editingTransaction?.type === 'GOAL_CONTRIBUTION'
        ? 'EXPENSE'
        : editingTransaction?.type ?? initialMode;
    setMode(resolvedMode);
    setAmountInput(
      editingTransaction
        ? CurrencyFormatter.formatCentavosToInput(editingTransaction.amountCentavos)
        : '',
    );
    const defaultFrom =
      editingTransaction?.cardId ?? initialCardId ?? cards[0]?.id ?? 0;
    setSelectedCardId(defaultFrom);
    setToCardId(
      editingTransaction?.toCardId ??
        cards.find((c) => c.id !== defaultFrom)?.id ??
        cards[0]?.id ??
        0,
    );
    setSelectedCategoryId(editingTransaction?.categoryId ?? null);
    setNote(editingTransaction?.note ?? '');
    setIsPaycheck(editingTransaction?.isPaycheck ?? false);
    setTimestampMillis(editingTransaction?.timestampMillis ?? Date.now());
    setShowAllCategories(false);
    setShowGoalSplit(false);
    setDeductSplits(true);
    setSplitInputs({});
  }, [open, editingTransaction, initialMode, initialCardId, cards]);

  const activeCategoryType: CategoryType = mode === 'INCOME' ? 'INCOME' : 'EXPENSE';
  const filteredCategories = useMemo(
    () => categories.filter((c) => c.type === activeCategoryType),
    [categories, activeCategoryType],
  );

  useEffect(() => {
    if (!open) return;
    if (
      selectedCategoryId === null ||
      !filteredCategories.some((c) => c.id === selectedCategoryId)
    ) {
      const preferred =
        mode === 'INCOME'
          ? filteredCategories.find((c) => c.name.toLowerCase().includes('salary'))
          : null;
      setSelectedCategoryId((preferred ?? filteredCategories[0])?.id ?? null);
    }
  }, [open, mode, filteredCategories, selectedCategoryId]);

  const parsedAmount = CurrencyFormatter.parsePesoToCentavos(amountInput) ?? 0;
  const activeGoals = useMemo(() => goals.filter((g) => !g.isCompleted), [goals]);

  const todayStart = PayCycleCalculator.startOfDay(Date.now());
  const selectedDayStart = PayCycleCalculator.startOfDay(timestampMillis);
  const isToday = selectedDayStart === todayStart;
  const isYesterday = selectedDayStart === PayCycleCalculator.startOfDay(todayStart - DAY_MS);

  const canSubmit =
    parsedAmount > 0 &&
    selectedCardId > 0 &&
    (mode !== 'TRANSFER' || (toCardId > 0 && toCardId !== selectedCardId));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    if (editingTransaction) {
      onUpdateExisting({
        ...editingTransaction,
        amountCentavos: parsedAmount,
        cardId: selectedCardId,
        toCardId: mode === 'TRANSFER' ? toCardId : null,
        categoryId: mode === 'TRANSFER' ? null : selectedCategoryId,
        note: note.trim(),
        timestampMillis,
        isPaycheck: mode === 'INCOME' && isPaycheck,
      });
      onDismiss();
      return;
    }

    if (mode === 'INCOME') {
      const splits: GoalSplitAllocation[] = Object.entries(splitInputs)
        .map(([gId, raw]) => ({
          goalId: Number(gId),
          amountCentavos: CurrencyFormatter.parsePesoToCentavos(raw) ?? 0,
        }))
        .filter((s) => s.amountCentavos > 0);
      onSaveDeposit({
        cardId: selectedCardId,
        amountCentavos: parsedAmount,
        categoryId: selectedCategoryId,
        note: note.trim(),
        isPaycheck,
        timestampMillis,
        goalSplits: splits,
        deductSplitsFromCard: deductSplits,
      });
    } else if (mode === 'EXPENSE') {
      onSaveExpense({
        cardId: selectedCardId,
        amountCentavos: parsedAmount,
        categoryId: selectedCategoryId,
        note: note.trim(),
        timestampMillis,
      });
    } else {
      onSaveTransfer({
        fromCardId: selectedCardId,
        toCardId,
        amountCentavos: parsedAmount,
        note: note.trim(),
        timestampMillis,
      });
    }
    onDismiss();
  };

  const sheetTitle = isEditing
    ? 'Edit Entry'
    : mode === 'INCOME'
      ? 'Add Money'
      : mode === 'EXPENSE'
        ? 'Spend'
        : 'Move Money';

  const isLanternNight =
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
  const bannerTitle = isLanternNight ? 'Lantern Ledger' : 'Meadow Ledger';
  const bannerSubtitle = isEditing
    ? 'Update this ledger entry'
    : mode === 'INCOME'
      ? 'Add income or salary to your wallet'
      : mode === 'EXPENSE'
        ? 'Record an expense from your wallet'
        : 'Move money between wallets';

  return (
    <ModalContainer open={open} onClose={onDismiss} title={isEditing ? 'Edit Entry' : ''}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Cozy Ledger Banner */}
        <div
          className={`rounded-2xl border px-3.5 py-2.5 flex items-center gap-3 ${
            isLanternNight
              ? 'bg-[#0F1B29]/90 border-[#3A4A5E]/60'
              : 'bg-gradient-to-r from-[#F2F8EE] to-[#EBF6F7] border-[#CFE2CE]'
          }`}
        >
          <GhibliSpiritMascot isLanternNight={isLanternNight} mood="HAPPY" size={34} />
          <div className="min-w-0">
            <div className="font-display text-sm font-semibold text-[var(--ink)]">
              {bannerTitle}
            </div>
            <div className="text-[11px] text-[var(--muted-ink)] truncate">{bannerSubtitle}</div>
          </div>
        </div>

        {/* 3-mode switcher */}
        {!isEditing && (
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['EXPENSE', '− Spend'],
                ['INCOME', '+ Add'],
                ['TRANSFER', '⇄ Move'],
              ] as [TransactionType, string][]
            ).map(([t, label]) => {
              const selected = mode === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setMode(t)}
                  className={`h-11 rounded-2xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-[var(--primary)] text-[var(--on-primary)] shadow-xs'
                      : 'bg-[var(--surface-warm)] text-[var(--muted-ink)] hover:text-[var(--ink)] border border-[var(--outline-variant)]/50'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}

        {/* Amount + Quick chips */}
        <div>
          <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
            Amount (₱)
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-display text-xl text-[var(--muted-ink)]">
              ₱
            </span>
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              className="w-full h-13 pl-9 pr-4 rounded-2xl bg-[var(--bg)] border border-[var(--outline-variant)] text-xl font-bold tabular-nums text-[var(--ink)] focus:outline-2 focus:outline-[var(--primary)]"
            />
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {[100, 500, 1000, 5000].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  const current = CurrencyFormatter.parsePesoToCentavos(amountInput) ?? 0;
                  setAmountInput(
                    CurrencyFormatter.formatCentavosToInput(current + preset * 100),
                  );
                }}
                className="px-3 py-1.5 rounded-xl bg-[var(--surface-warm)] text-xs font-bold text-[var(--ink)] hover:bg-[var(--primary-container)] transition cursor-pointer tabular-nums"
              >
                +₱{preset.toLocaleString()}
              </button>
            ))}
          </div>
        </div>

        {/* Date strip */}
        <div>
          <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">Date</label>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTimestampMillis(Date.now())}
              className={`h-10 px-3.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                isToday
                  ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                  : 'bg-[var(--surface-warm)]/60 border-[var(--outline-variant)] text-[var(--muted-ink)]'
              }`}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setTimestampMillis(Date.now() - DAY_MS)}
              className={`h-10 px-3.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                isYesterday
                  ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                  : 'bg-[var(--surface-warm)]/60 border-[var(--outline-variant)] text-[var(--muted-ink)]'
              }`}
            >
              Yesterday
            </button>
            <label className="relative h-10 px-3 rounded-xl bg-[var(--surface-warm)]/60 border border-[var(--outline-variant)] flex items-center gap-1.5 text-xs font-bold text-[var(--ink)] cursor-pointer hover:border-[var(--primary)]">
              <Calendar size={14} className="text-[var(--primary)]" />
              <span>{PayCycleCalculator.formatShortDate(timestampMillis)}</span>
              <input
                type="date"
                value={toDateInputValue(timestampMillis)}
                max={toDateInputValue(Date.now() + 365 * DAY_MS)}
                onChange={(e) => {
                  if (e.target.value) {
                    setTimestampMillis((prev) => mergeDateInputKeepingTime(e.target.value, prev));
                  }
                }}
                className="absolute inset-0 opacity-0 cursor-pointer"
                aria-label="Pick transaction date"
              />
            </label>
          </div>
        </div>

        {/* Source wallet */}
        <div>
          <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
            {mode === 'TRANSFER' ? 'From Wallet' : 'Wallet'}
          </label>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {cards.map((c) => (
              <MiniWalletChip
                key={c.id}
                card={c}
                selected={c.id === selectedCardId}
                onClick={() => setSelectedCardId(c.id)}
              />
            ))}
          </div>
        </div>

        {/* Destination wallet for Transfer */}
        {mode === 'TRANSFER' && (
          <div>
            <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
              To Wallet
            </label>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {cards
                .filter((c) => c.id !== selectedCardId)
                .map((c) => (
                  <MiniWalletChip
                    key={c.id}
                    card={c}
                    selected={c.id === toCardId}
                    onClick={() => setToCardId(c.id)}
                  />
                ))}
            </div>
            {cards.length < 2 && (
              <p className="text-xs text-[var(--error)] mt-1">
                Add at least two cards or cash wallets to transfer between them.
              </p>
            )}
          </div>
        )}

        {/* Category selector */}
        {mode !== 'TRANSFER' && (
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-xs font-bold text-[var(--muted-ink)]">Category</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowAllCategories((v) => !v)}
                  className="text-xs font-bold text-[var(--primary)] cursor-pointer hover:underline"
                >
                  {showAllCategories ? 'Strip View' : `All (${filteredCategories.length})`}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onOpenNewCategory(activeCategoryType, (newId) => {
                      if (newId) setSelectedCategoryId(newId);
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)] cursor-pointer hover:underline"
                >
                  <Plus size={14} />
                  New
                </button>
              </div>
            </div>

            {showAllCategories ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {filteredCategories.map((cat) => {
                  const swatch = toPastelSwatch(cat.pastelColorKey);
                  const selected = cat.id === selectedCategoryId;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategoryId(cat.id)}
                      className={`flex items-center gap-2 rounded-2xl px-2.5 py-2 border text-left cursor-pointer transition min-h-[44px] ${
                        selected
                          ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                          : 'bg-[var(--surface-warm)]/50 border-[var(--outline-variant)]/70 text-[var(--ink)]'
                      }`}
                    >
                      <span
                        className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                        style={{ backgroundColor: swatch.pillBg, color: swatch.pillInk }}
                      >
                        <IconBadgeGlyph iconKey={cat.iconKey} size={14} />
                      </span>
                      <span className="text-xs font-semibold truncate">{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                {filteredCategories.map((cat) => {
                  const swatch = toPastelSwatch(cat.pastelColorKey);
                  const selected = cat.id === selectedCategoryId;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategoryId(cat.id)}
                      className={`shrink-0 flex items-center gap-1.5 rounded-full px-3 py-2 border cursor-pointer transition min-h-[42px] whitespace-nowrap ${
                        selected
                          ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                          : 'bg-[var(--surface-warm)]/60 border-[var(--outline-variant)]/70 text-[var(--ink)]'
                      }`}
                    >
                      <span
                        className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                        style={{ backgroundColor: swatch.pillBg, color: swatch.pillInk }}
                      >
                        <IconBadgeGlyph iconKey={cat.iconKey} size={13} />
                      </span>
                      <span className="text-xs font-semibold">{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Paycheck & Split to Savings Goals */}
        {mode === 'INCOME' && (
          <div className="space-y-2.5">
            <label className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--surface-warm)]/65 px-3.5 py-2.5 cursor-pointer">
              <span className="text-xs font-bold text-[var(--ink)]">Salary Pay</span>
              <input
                type="checkbox"
                checked={isPaycheck}
                onChange={(e) => setIsPaycheck(e.target.checked)}
                className="w-5 h-5 accent-[var(--primary)] cursor-pointer"
              />
            </label>

            {!isEditing && activeGoals.length > 0 && (
              <div className="rounded-[20px] bg-[var(--surface-warm)]/50 border border-[var(--outline-variant)]/60 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowGoalSplit((v) => !v)}
                  className="w-full px-3.5 py-2.5 flex items-center justify-between text-left cursor-pointer"
                >
                  <div>
                    <div className="text-xs font-bold text-[var(--ink)]">
                      Split to Savings Goals (Optional)
                    </div>
                    <div className="text-[11px] text-[var(--muted-ink)]">
                      Auto-allocate part of this deposit toward your goals
                    </div>
                  </div>
                  {showGoalSplit ? (
                    <ChevronUp size={18} className="text-[var(--muted-ink)] shrink-0" />
                  ) : (
                    <ChevronDown size={18} className="text-[var(--muted-ink)] shrink-0" />
                  )}
                </button>

                {showGoalSplit && (
                  <div className="px-3.5 pb-3.5 pt-1 space-y-2.5 border-t border-[var(--outline-variant)]/40">
                    {activeGoals.map((goal) => (
                      <div key={goal.id} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[var(--ink)] truncate">
                              {goal.name}
                            </div>
                            <div className="text-[10px] text-[var(--muted-ink)] tabular-nums">
                              {CurrencyFormatter.formatPesoCompact(goal.currentSavedCentavos)} /{' '}
                              {CurrencyFormatter.formatPesoCompact(goal.targetAmountCentavos)}
                            </div>
                          </div>
                          <div className="relative w-28 shrink-0">
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-[var(--muted-ink)]">
                              ₱
                            </span>
                            <input
                              type="number"
                              inputMode="decimal"
                              placeholder="0"
                              value={splitInputs[goal.id] ?? ''}
                              onChange={(e) =>
                                setSplitInputs((prev) => ({
                                  ...prev,
                                  [goal.id]: e.target.value,
                                }))
                              }
                              className="w-full h-9 pl-6 pr-2 rounded-xl bg-[var(--bg)] border border-[var(--outline-variant)] text-xs font-bold tabular-nums text-[var(--ink)]"
                            />
                          </div>
                        </div>
                        {parsedAmount > 0 && (
                          <div className="flex gap-1.5">
                            {[10, 20].map((pct) => {
                              const share = Math.round((parsedAmount * pct) / 100);
                              return (
                                <button
                                  key={pct}
                                  type="button"
                                  onClick={() =>
                                    setSplitInputs((prev) => ({
                                      ...prev,
                                      [goal.id]: CurrencyFormatter.formatCentavosToInput(share),
                                    }))
                                  }
                                  className="px-2 py-1 rounded-lg bg-[var(--primary-container)]/70 text-[10px] font-bold text-[var(--on-primary-container)] cursor-pointer tabular-nums"
                                >
                                  {pct}% ({CurrencyFormatter.formatPesoCompact(share)})
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ))}

                    <label className="flex items-center gap-2 pt-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={deductSplits}
                        onChange={(e) => setDeductSplits(e.target.checked)}
                        className="w-4 h-4 accent-[var(--primary)] cursor-pointer"
                      />
                      <span className="text-[11px] font-semibold text-[var(--ink)]">
                        Set aside goal splits from spendable card balance
                      </span>
                    </label>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Note */}
        <div>
          <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
            Note (Optional)
          </label>
          <input
            type="text"
            placeholder={
              mode === 'INCOME'
                ? 'e.g., 15th cutoff salary'
                : mode === 'EXPENSE'
                  ? 'e.g., Iced coffee, Grab ride'
                  : 'e.g., Transfer to savings'
            }
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full h-11 px-3.5 rounded-2xl bg-[var(--bg)] border border-[var(--outline-variant)] text-sm text-[var(--ink)] focus:outline-2 focus:outline-[var(--primary)]"
          />
        </div>

        <button
          type="submit"
          disabled={!canSubmit}
          className="w-full h-12 rounded-2xl bg-[var(--primary)] text-[var(--on-primary)] font-bold text-sm hover:brightness-95 active:scale-[0.99] transition disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
        >
          {isEditing
            ? 'Save Changes'
            : mode === 'INCOME'
              ? 'Add Money'
              : mode === 'EXPENSE'
                ? 'Save Expense'
                : 'Move Money'}
        </button>

        {isEditing && editingTransaction && (
          <button
            type="button"
            onClick={() => {
              onDeleteExisting(editingTransaction.id);
              onDismiss();
            }}
            className="w-full h-11 rounded-2xl border border-[var(--error)]/40 text-[var(--error)] font-bold text-sm flex items-center justify-center gap-1.5 hover:bg-[var(--error-container)]/35 transition cursor-pointer"
          >
            <Trash2 size={16} />
            Delete Record
          </button>
        )}
      </form>
    </ModalContainer>
  );
};

// ---------------------------------------------------------------------------
// Bank Card / Wallet Editor Sheet
// ---------------------------------------------------------------------------

type WalletKind = 'BANK' | 'EWALLET' | 'CASH';

const PH_BANK_PRESETS = [
  'BDO',
  'BPI',
  'GoTyme',
  'MariBank',
  'UnionBank',
  'Metrobank',
  'Security Bank',
  'Landbank',
  'Custom',
];

const PH_EWALLET_PRESETS = ['GCash', 'Maya', 'MariBank', 'GoTyme', 'GrabPay', 'Custom'];

export const BankCardEditorSheet: React.FC<{
  open: boolean;
  editingCard: BankCard | null;
  onDismiss: () => void;
  onSave: (card: Omit<BankCard, 'id'> & { id?: number }) => void;
  onArchive: (cardId: number) => void;
}> = ({ open, editingCard, onDismiss, onSave, onArchive }) => {
  const [walletKind, setWalletKind] = useState<WalletKind>('BANK');
  const [name, setName] = useState('');
  const [bankLabel, setBankLabel] = useState('BPI');
  const [cardType, setCardType] = useState<CardType>('PAYROLL');
  const [lastFour, setLastFour] = useState('');
  const [balanceInput, setBalanceInput] = useState('0');
  const [colorKey, setColorKey] = useState<PastelColorKey>('SAGE_MIST');

  useEffect(() => {
    if (!open) return;
    if (editingCard) {
      setWalletKind(
        editingCard.cardType === 'CASH'
          ? 'CASH'
          : editingCard.cardType === 'EWALLET'
            ? 'EWALLET'
            : 'BANK',
      );
      setName(editingCard.name);
      setBankLabel(editingCard.bankLabel);
      setCardType(editingCard.cardType);
      setLastFour(editingCard.lastFour);
      setBalanceInput(CurrencyFormatter.formatCentavosToInput(editingCard.balanceCentavos));
      setColorKey((editingCard.pastelColorKey as PastelColorKey) || 'SAGE_MIST');
    } else {
      setWalletKind('BANK');
      setName('');
      setBankLabel('BPI');
      setCardType('PAYROLL');
      setLastFour('');
      setBalanceInput('0');
      setColorKey('SAGE_MIST');
    }
  }, [open, editingCard]);

  const handleKindChange = (kind: WalletKind) => {
    setWalletKind(kind);
    if (kind === 'CASH') {
      setCardType('CASH');
      setBankLabel('Cash');
      setLastFour('');
      if (!name.trim()) setName('Cash on Hand');
    } else if (kind === 'EWALLET') {
      setCardType('EWALLET');
      if (!PH_EWALLET_PRESETS.includes(bankLabel)) setBankLabel('GCash');
      if (name === 'Cash on Hand') setName('');
    } else {
      if (cardType === 'CASH' || cardType === 'EWALLET') setCardType('PAYROLL');
      if (!PH_BANK_PRESETS.includes(bankLabel)) setBankLabel('BPI');
      if (name === 'Cash on Hand') setName('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const balanceCentavos = CurrencyFormatter.parsePesoToCentavos(balanceInput) ?? 0;
    onSave({
      id: editingCard?.id,
      name: name.trim(),
      bankLabel: walletKind === 'CASH' ? 'Cash' : bankLabel.trim() || 'Bank',
      cardType: walletKind === 'CASH' ? 'CASH' : walletKind === 'EWALLET' ? 'EWALLET' : cardType,
      lastFour: walletKind === 'CASH' ? '' : lastFour.slice(0, 4),
      balanceCentavos,
      pastelColorKey: colorKey,
      isArchived: editingCard?.isArchived ?? false,
      createdAtMillis: editingCard?.createdAtMillis ?? Date.now(),
    });
    onDismiss();
  };

  return (
    <ModalContainer
      open={open}
      onClose={onDismiss}
      title={editingCard ? 'Edit Card or Wallet' : 'Add Card or Wallet'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Wallet Kind */}
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              ['BANK', 'Bank Card', Landmark],
              ['EWALLET', 'E-Wallet', Smartphone],
              ['CASH', 'Cash', Wallet],
            ] as [WalletKind, string, React.FC<{ size?: number }>][]
          ).map(([kind, label, Icon]) => {
            const selected = walletKind === kind;
            return (
              <button
                key={kind}
                type="button"
                onClick={() => handleKindChange(kind)}
                className={`h-11 rounded-2xl flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer transition whitespace-nowrap ${
                  selected
                    ? 'bg-[var(--primary-container)] text-[var(--on-primary-container)] border border-[var(--primary)]/50'
                    : 'bg-[var(--surface-warm)] text-[var(--muted-ink)]'
                }`}
              >
                <Icon size={14} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Provider presets */}
        {walletKind !== 'CASH' && (
          <div>
            <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
              {walletKind === 'EWALLET' ? 'E-Wallet Provider' : 'Bank'}
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {(walletKind === 'EWALLET' ? PH_EWALLET_PRESETS : PH_BANK_PRESETS).map((preset) => {
                const selected = bankLabel.toLowerCase() === preset.toLowerCase();
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      if (preset === 'Custom') {
                        setBankLabel('');
                      } else {
                        setBankLabel(preset);
                        if (!name.trim()) setName(preset);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition ${
                      selected
                        ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                        : 'bg-[var(--surface-warm)]/60 border-[var(--outline-variant)]/70 text-[var(--ink)]'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
            <input
              type="text"
              placeholder="Provider / Bank name"
              value={bankLabel}
              onChange={(e) => setBankLabel(e.target.value)}
              className="w-full h-11 px-3.5 rounded-2xl bg-[var(--bg)] border border-[var(--outline-variant)] text-sm text-[var(--ink)] focus:outline-2 focus:outline-[var(--primary)]"
            />
          </div>
        )}

        {/* Nickname */}
        <div>
          <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
            Wallet Nickname
          </label>
          <input
            type="text"
            required
            placeholder="e.g., BPI Payroll, GCash Everyday, Emergency Cash"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-11 px-3.5 rounded-2xl bg-[var(--bg)] border border-[var(--outline-variant)] text-sm text-[var(--ink)] focus:outline-2 focus:outline-[var(--primary)]"
          />
        </div>

        {/* Balance + Last 4 */}
        <div className={`grid gap-3 ${walletKind === 'CASH' ? 'grid-cols-1' : 'grid-cols-2'}`}>
          <div>
            <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
              Current Balance (₱)
            </label>
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              value={balanceInput}
              onChange={(e) => setBalanceInput(e.target.value)}
              className="w-full h-11 px-3.5 rounded-2xl bg-[var(--bg)] border border-[var(--outline-variant)] text-sm font-bold tabular-nums text-[var(--ink)] focus:outline-2 focus:outline-[var(--primary)]"
            />
          </div>

          {walletKind !== 'CASH' && (
            <div>
              <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
                Last 4 Digits (Optional)
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                placeholder="1234"
                value={lastFour}
                onChange={(e) => setLastFour(e.target.value.replace(/\D/g, '').slice(0, 4))}
                className="w-full h-11 px-3.5 rounded-2xl bg-[var(--bg)] border border-[var(--outline-variant)] text-sm tabular-nums text-[var(--ink)] focus:outline-2 focus:outline-[var(--primary)]"
              />
            </div>
          )}
        </div>

        {/* Bank Card Role */}
        {walletKind === 'BANK' && (
          <div>
            <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
              Card Type
            </label>
            <div className="flex flex-wrap gap-2">
              {(['PAYROLL', 'DEBIT', 'SAVINGS', 'CREDIT'] as CardType[]).map((ct) => {
                const selected = cardType === ct;
                return (
                  <button
                    key={ct}
                    type="button"
                    onClick={() => setCardType(ct)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition ${
                      selected
                        ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                        : 'bg-[var(--surface-warm)]/60 border-[var(--outline-variant)]/70 text-[var(--ink)]'
                    }`}
                  >
                    {CARD_TYPE_LABELS[ct]}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Pastel Color Swatches */}
        <div>
          <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
            Pastel Card Tint
          </label>
          <div className="flex flex-wrap gap-2.5">
            {PASTEL_COLOR_KEYS.map((key) => {
              const sw = toPastelSwatch(key);
              const selected = colorKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  title={sw.label}
                  aria-label={sw.label}
                  onClick={() => setColorKey(key)}
                  style={{
                    background: `linear-gradient(135deg, ${sw.gradientStart}, ${sw.gradientEnd})`,
                  }}
                  className={`w-9 h-9 rounded-full cursor-pointer transition ${
                    selected
                      ? 'ring-2 ring-offset-2 ring-[var(--primary)] scale-110'
                      : 'opacity-85 hover:opacity-100'
                  }`}
                />
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={!name.trim()}
          className="w-full h-12 rounded-2xl bg-[var(--primary)] text-[var(--on-primary)] font-bold text-sm hover:brightness-95 active:scale-[0.99] transition disabled:opacity-45 cursor-pointer"
        >
          {editingCard ? 'Save Card Changes' : 'Add to Wallet'}
        </button>

        {editingCard && (
          <button
            type="button"
            onClick={() => {
              onArchive(editingCard.id);
              onDismiss();
            }}
            className="w-full h-11 rounded-2xl border border-[var(--error)]/40 text-[var(--error)] font-bold text-sm flex items-center justify-center gap-1.5 hover:bg-[var(--error-container)]/35 transition cursor-pointer"
          >
            <Archive size={16} />
            Archive Wallet
          </button>
        )}
      </form>
    </ModalContainer>
  );
};
