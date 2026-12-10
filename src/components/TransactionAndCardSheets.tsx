import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  Archive,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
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
  PastelColorKey,
  RecurringRule,
  SavingsGoal,
  TRANSACTION_TYPE_LABELS,
  TransactionType,
  toPastelSwatch,
} from '../types/models';
import { CurrencyFormatter } from '../domain/currencyFormatter';
import { PayCycleCalculator } from '../domain/payCycleCalculator';
import { IconBadgeGlyph } from './IconResolver';
import { ModalContainer } from './ModalContainer';
import { GhibliSpiritMascot, PastelColorSlider } from './GhibliMotion';

const DAY_MS = 86_400_000;

export const CozyCalendarPicker: React.FC<{
  valueMillis: number;
  onSelectDate: (nextMillis: number) => void;
  onClose: () => void;
}> = ({ valueMillis, onSelectDate, onClose }) => {
  const selectedDate = new Date(valueMillis);
  const [viewYear, setViewYear] = useState(selectedDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(selectedDate.getMonth());

  const firstDayDow = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const today = new Date();
  const todayY = today.getFullYear();
  const todayM = today.getMonth();
  const todayD = today.getDate();

  const selY = selectedDate.getFullYear();
  const selM = selectedDate.getMonth();
  const selD = selectedDate.getDate();

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const pickDay = (day: number) => {
    const orig = new Date(valueMillis);
    const next = new Date(
      viewYear,
      viewMonth,
      day,
      orig.getHours(),
      orig.getMinutes(),
      0,
      0,
    ).getTime();
    onSelectDate(next);
    onClose();
  };

  const calendarCard = (
    <div
      className="fixed inset-0 z-[80] bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Choose date"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[340px] rounded-[28px] bg-[var(--surface-card)] border border-[var(--outline-variant)] p-4 shadow-2xl space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={goPrevMonth}
            aria-label="Previous month"
            className="w-9 h-9 rounded-full bg-[var(--surface-warm)]/75 flex items-center justify-center text-[var(--ink)] hover:bg-[var(--primary-container)] cursor-pointer transition"
          >
            <ChevronLeft size={18} />
          </button>
          <div className="font-display text-base font-semibold text-[var(--ink)]">{monthLabel}</div>
          <button
            type="button"
            onClick={goNextMonth}
            aria-label="Next month"
            className="w-9 h-9 rounded-full bg-[var(--surface-warm)]/75 flex items-center justify-center text-[var(--ink)] hover:bg-[var(--primary-container)] cursor-pointer transition"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center">
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((wd) => (
            <div key={wd} className="text-[11px] font-bold text-[var(--muted-ink)] py-1">
              {wd}
            </div>
          ))}

          {Array.from({ length: firstDayDow }).map((_, i) => (
            <div key={`pad-${i}`} />
          ))}

          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const day = idx + 1;
            const isSelected = viewYear === selY && viewMonth === selM && day === selD;
            const isCurrentToday = viewYear === todayY && viewMonth === todayM && day === todayD;

            return (
              <button
                key={day}
                type="button"
                onClick={() => pickDay(day)}
                className={`h-10 rounded-xl text-xs font-bold tabular-nums cursor-pointer transition flex items-center justify-center ${
                  isSelected
                    ? 'bg-[var(--primary)] text-[var(--on-primary)] shadow-xs'
                    : isCurrentToday
                      ? 'bg-[var(--primary-container)]/65 text-[var(--on-primary-container)] ring-1 ring-[var(--primary)]/50'
                      : 'text-[var(--ink)] hover:bg-[var(--surface-warm)]'
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[var(--outline-variant)]/40">
          <button
            type="button"
            onClick={() => {
              onSelectDate(Date.now());
              onClose();
            }}
            className="text-xs font-bold text-[var(--primary)] px-3 py-1.5 rounded-full hover:bg-[var(--primary-container)]/40 cursor-pointer"
          >
            Jump to Today
          </button>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-semibold text-[var(--muted-ink)] px-3 py-1.5 rounded-full hover:bg-[var(--surface-warm)] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(calendarCard, document.body);
  }
  return calendarCard;
};

const MiniWalletChip: React.FC<{
  card: BankCard;
  selected: boolean;
  disabled?: boolean;
  onClick: () => void;
}> = ({ card, selected, disabled = false, onClick }) => {
  const swatch = toPastelSwatch(card.pastelColorKey);
  const CardIcon =
    card.cardType === 'CASH' ? Wallet : card.cardType === 'EWALLET' ? Smartphone : Landmark;

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`shrink-0 min-w-[164px] max-w-[205px] rounded-2xl px-3 py-2.5 border text-left transition flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-[var(--primary)] ${
        disabled
          ? 'opacity-45 cursor-not-allowed bg-[var(--surface-card)] border-[var(--outline-variant)]/60 text-[var(--muted-ink)]'
          : selected
            ? 'cursor-pointer bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)] shadow-xs'
            : 'cursor-pointer bg-[var(--surface-card)] border-[var(--outline-variant)]/80 text-[var(--ink)] hover:border-[var(--primary)]/50'
      }`}
    >
      <span
        className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
        style={{ backgroundColor: swatch.pillBg, color: swatch.pillInk }}
      >
        <CardIcon size={15} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-1">
          <span className="text-xs font-bold leading-tight truncate">{card.name}</span>
          {selected && <Check size={12} className="shrink-0 text-[var(--primary)]" />}
        </div>
        <div className="text-[11px] font-semibold text-[var(--muted-ink)] tabular-nums leading-tight mt-0.5 truncate">
          {CurrencyFormatter.formatPeso(card.balanceCentavos)}
        </div>
      </div>
    </button>
  );
};

export const TransactionEntrySheet: React.FC<{
  open: boolean;
  initialMode: TransactionType;
  initialCardId: number | null;
  lockToCard?: boolean;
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
  lockToCard = false,
  editingTransaction,
  cards,
  categories,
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
  const [timestampMillis, setTimestampMillis] = useState<number>(() => Date.now());
  const [showCalendar, setShowCalendar] = useState(false);
  const [showAllCategories, setShowAllCategories] = useState(false);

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
    const preferredCard =
      !editingTransaction &&
      !lockToCard &&
      (resolvedMode === 'EXPENSE' || resolvedMode === 'TRANSFER')
        ? (initialCardId
            ? cards.find((c) => c.id === initialCardId && c.balanceCentavos > 0)
            : undefined) ??
          cards.find((c) => c.balanceCentavos > 0)
        : undefined;
    const defaultFrom =
      editingTransaction?.cardId ?? preferredCard?.id ?? initialCardId ?? cards[0]?.id ?? 0;
    setSelectedCardId(defaultFrom);
    setToCardId(
      editingTransaction?.toCardId ??
        cards.find((c) => c.id !== defaultFrom)?.id ??
        cards[0]?.id ??
        0,
    );
    setSelectedCategoryId(editingTransaction?.categoryId ?? null);
    setNote(editingTransaction?.note ?? '');
    setTimestampMillis(editingTransaction?.timestampMillis ?? Date.now());
    setShowCalendar(false);
    setShowAllCategories(false);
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
          ? filteredCategories.find((c) => c.name.toLowerCase().includes('allowance'))
          : null;
      setSelectedCategoryId((preferred ?? filteredCategories[0])?.id ?? null);
    }
  }, [open, mode, filteredCategories, selectedCategoryId]);

  const parsedAmount = CurrencyFormatter.parsePesoToCentavos(amountInput) ?? 0;

  useEffect(() => {
    if (!open || lockToCard) return;
    if (mode !== 'EXPENSE' && mode !== 'TRANSFER') return;
    const getEffectiveBalance = (c: BankCard) =>
      c.balanceCentavos +
      (isEditing &&
      editingTransaction !== null &&
      (editingTransaction.type === 'EXPENSE' || editingTransaction.type === 'TRANSFER') &&
      editingTransaction.cardId === c.id
        ? editingTransaction.amountCentavos
        : 0);
    const current = cards.find((c) => c.id === selectedCardId);
    const currentBal = current ? getEffectiveBalance(current) : 0;
    const needed = parsedAmount > 0 ? parsedAmount : 1;
    if (currentBal >= needed) return;
    const affordable = cards.find((c) => getEffectiveBalance(c) >= needed);
    if (affordable && affordable.id !== selectedCardId) {
      setSelectedCardId(affordable.id);
      if (mode === 'TRANSFER' && toCardId === affordable.id) {
        const other = cards.find((c) => c.id !== affordable.id);
        if (other) setToCardId(other.id);
      }
    }
  }, [open, lockToCard, mode, parsedAmount, selectedCardId, toCardId, cards, isEditing, editingTransaction]);

  const todayStart = PayCycleCalculator.startOfDay(Date.now());
  const selectedDayStart = PayCycleCalculator.startOfDay(timestampMillis);
  const isToday = selectedDayStart === todayStart;
  const isYesterday = selectedDayStart === PayCycleCalculator.startOfDay(todayStart - DAY_MS);

  const selectedCard = cards.find((c) => c.id === selectedCardId);
  const isOutgoing = mode === 'EXPENSE' || mode === 'TRANSFER';
  const sameOutgoingEditCard =
    isEditing &&
    editingTransaction !== null &&
    (editingTransaction.type === 'EXPENSE' || editingTransaction.type === 'TRANSFER') &&
    editingTransaction.cardId === selectedCardId;
  const availableCentavos =
    (selectedCard?.balanceCentavos ?? 0) +
    (sameOutgoingEditCard ? editingTransaction.amountCentavos : 0);
  const hasInsufficientFunds =
    isOutgoing && (availableCentavos <= 0 || parsedAmount > availableCentavos);

  const canSubmit =
    parsedAmount > 0 &&
    selectedCardId > 0 &&
    !hasInsufficientFunds &&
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
        isPaycheck: false,
      });
      onDismiss();
      return;
    }

    if (mode === 'INCOME') {
      onSaveDeposit({
        cardId: selectedCardId,
        amountCentavos: parsedAmount,
        categoryId: selectedCategoryId,
        note: note.trim(),
        isPaycheck: false,
        timestampMillis,
        goalSplits: [],
        deductSplitsFromCard: false,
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

  const isLanternNight =
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
  const isDirectWalletAction = lockToCard && !isEditing && selectedCard !== undefined;
  const bannerTitle = isDirectWalletAction
    ? mode === 'INCOME'
      ? `Add to ${selectedCard.name}`
      : `Move from ${selectedCard.name}`
    : isEditing
      ? 'Edit Entry'
      : mode === 'INCOME'
        ? 'Add to Wallet'
        : mode === 'EXPENSE'
          ? 'Log Expense'
          : 'Move Money';
  const bannerSubtitle = isEditing
    ? 'Update this ledger entry'
    : mode === 'INCOME'
      ? 'Tuck allowance, cash-in, or income gently'
      : mode === 'EXPENSE'
        ? 'Record an expense from your wallet'
        : 'Move money between wallets';

  return (
    <ModalContainer open={open} onClose={onDismiss} title={isEditing ? 'Edit Entry' : ''}>
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Cozy Ledger Banner */}
        <div
          className={`relative rounded-[22px] border px-4 py-3 flex items-center gap-3.5 overflow-hidden shadow-xs ${
            isLanternNight
              ? mode === 'EXPENSE'
                ? 'bg-gradient-to-r from-[#231919] via-[#1B1817] to-[#171A1E] border-[#5B3E3E]/75'
                : mode === 'TRANSFER'
                  ? 'bg-gradient-to-r from-[#131C26] via-[#161D22] to-[#1A1B16] border-[#364D63]/75'
                  : 'bg-gradient-to-r from-[#1C1A10] via-[#152018] to-[#121B1A] border-[#4A3C22]/85'
              : mode === 'EXPENSE'
                ? 'bg-gradient-to-r from-[#FDF1F0] via-[#FEF7F5] to-[#FAF3EB] border-[#F0D2CE]'
                : mode === 'TRANSFER'
                  ? 'bg-gradient-to-r from-[#EEF6FB] via-[#F3FAFC] to-[#EEF5F3] border-[#CBE1EE]'
                  : 'bg-gradient-to-r from-[#EDF7EA] via-[#F4FBF1] to-[#E7F4F2] border-[#CFE4C9]'
          }`}
        >
          {isLanternNight ? (
            <div className="pointer-events-none absolute inset-0">
              <span className="absolute top-2.5 left-14 w-1.5 h-1.5 rounded-full bg-[#FFE28A]/85 blur-[0.5px]" />
              <span className="absolute bottom-2.5 right-14 w-1.5 h-1.5 rounded-full bg-[#FFD266]/75 blur-[0.5px]" />
              <span className="absolute top-4 right-9 w-1 h-1 rounded-full bg-[#FFF3C4]/65" />
            </div>
          ) : (
            <div className="pointer-events-none absolute inset-0">
              <span className="absolute top-2.5 left-16 w-2 h-1 rounded-full bg-[#8CC589]/55 rotate-12" />
              <span className="absolute bottom-3 right-16 w-2 h-1 rounded-full bg-[#A7D397]/50 -rotate-12" />
              <span className="absolute top-3.5 right-10 w-1.5 h-1 rounded-full bg-[#F4B6A8]/55 rotate-45" />
            </div>
          )}
          <GhibliSpiritMascot
            isLanternNight={isLanternNight}
            mood={isLanternNight ? 'COZY_NIGHT' : 'HAPPY'}
            size={42}
          />
          <div className="relative min-w-0">
            <div className="font-display text-base font-medium text-[var(--ink)] leading-tight">
              {bannerTitle}
            </div>
            <div className="text-xs text-[var(--muted-ink)] mt-0.5 truncate">{bannerSubtitle}</div>
          </div>
        </div>

        {/* Unified Cozy Ledger Card */}
        <div className="rounded-[24px] bg-[var(--surface-warm)]/40 border border-[var(--outline-variant)]/55 p-4 space-y-3.5">
          {/* Amount & Quick Chips */}
          <div>
            <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
              Amount (₱)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg font-bold text-[var(--primary)]">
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
                className="w-full h-12 pl-9 pr-4 rounded-2xl bg-[var(--surface-card)] border border-[var(--outline-variant)] text-xl font-bold tabular-nums text-[var(--ink)] focus:outline-2 focus:outline-[var(--primary)]"
              />
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar mt-2 py-0.5">
              {[100, 250, 500, 1000, 5000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    const current = CurrencyFormatter.parsePesoToCentavos(amountInput) ?? 0;
                    setAmountInput(
                      CurrencyFormatter.formatCentavosToInput(current + preset * 100),
                    );
                  }}
                  className="shrink-0 px-3 py-1.5 rounded-full bg-[var(--surface-card)] border border-[var(--outline-variant)]/80 text-xs font-bold text-[var(--ink)] hover:bg-[var(--primary-container)] hover:border-[var(--primary)]/50 transition cursor-pointer tabular-nums whitespace-nowrap"
                >
                  +₱{preset.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          {/* Date strip */}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setTimestampMillis(Date.now());
                  setShowCalendar(false);
                }}
                className={`h-9 px-3.5 rounded-full text-xs font-bold border cursor-pointer transition ${
                  isToday
                    ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                    : 'bg-[var(--surface-card)] border-[var(--outline-variant)] text-[var(--muted-ink)]'
                }`}
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimestampMillis(Date.now() - DAY_MS);
                  setShowCalendar(false);
                }}
                className={`h-9 px-3.5 rounded-full text-xs font-bold border cursor-pointer transition ${
                  isYesterday
                    ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                    : 'bg-[var(--surface-card)] border-[var(--outline-variant)] text-[var(--muted-ink)]'
                }`}
              >
                Yesterday
              </button>
              <button
                type="button"
                onClick={() => setShowCalendar((v) => !v)}
                aria-expanded={showCalendar}
                aria-label="Pick transaction date"
                className={`h-9 px-3 rounded-full border flex items-center gap-1.5 text-xs font-bold cursor-pointer transition ${
                  showCalendar || (!isToday && !isYesterday)
                    ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                    : 'bg-[var(--surface-card)] border-[var(--outline-variant)] text-[var(--ink)] hover:border-[var(--primary)]'
                }`}
              >
                <Calendar size={13} className="text-[var(--primary)]" />
                <span>{PayCycleCalculator.formatFullDate(timestampMillis)}</span>
              </button>
            </div>

            {showCalendar && (
              <CozyCalendarPicker
                valueMillis={timestampMillis}
                onSelectDate={setTimestampMillis}
                onClose={() => setShowCalendar(false)}
              />
            )}
          </div>

          {/* Source wallet */}
          {!isDirectWalletAction && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-[var(--muted-ink)]">
                  {mode === 'INCOME'
                    ? 'Deposit Into'
                    : mode === 'EXPENSE'
                      ? 'Pay From'
                      : 'From Wallet'}
                </label>
                {cards.length > 2 && (
                  <span className="text-[10px] font-medium text-[var(--muted-ink)]">
                    Swipe for {cards.length} wallets
                  </span>
                )}
              </div>
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
                {cards.map((c) => {
                  const effectiveBal =
                    c.balanceCentavos +
                    (isEditing &&
                    editingTransaction !== null &&
                    (editingTransaction.type === 'EXPENSE' || editingTransaction.type === 'TRANSFER') &&
                    editingTransaction.cardId === c.id
                      ? editingTransaction.amountCentavos
                      : 0);
                  const cantPay =
                    isOutgoing &&
                    (effectiveBal <= 0 || (parsedAmount > 0 && effectiveBal < parsedAmount));
                  return (
                    <MiniWalletChip
                      key={c.id}
                      card={c}
                      selected={c.id === selectedCardId}
                      disabled={cantPay}
                      onClick={() => setSelectedCardId(c.id)}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {hasInsufficientFunds && (
            <div
              className={`rounded-xl px-3 py-2 flex items-start gap-2 text-xs border ${
                parsedAmount > 0
                  ? 'bg-[var(--error-container)]/70 border-[var(--error)]/30 text-[var(--on-error-container)]'
                  : 'bg-[var(--tertiary-container)]/60 border-[var(--tertiary)]/30 text-[var(--on-tertiary-container)]'
              }`}
            >
              <AlertTriangle size={14} className="shrink-0 mt-0.5" />
              <span>
                {availableCentavos <= 0
                  ? `${selectedCard?.name ?? 'This wallet'} has ₱0 available. Add funds or choose another wallet.`
                  : `Not enough balance in ${selectedCard?.name ?? 'this wallet'} (${CurrencyFormatter.formatPeso(availableCentavos)} available).`}
              </span>
            </div>
          )}

          {/* Destination wallet for Transfer */}
          {mode === 'TRANSFER' && (
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[var(--muted-ink)]">
                To Wallet
              </label>
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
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
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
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
                        className={`flex items-center gap-2 rounded-2xl px-2.5 py-2 border text-left cursor-pointer transition min-h-[42px] ${
                          selected
                            ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                            : 'bg-[var(--surface-card)] border-[var(--outline-variant)]/70 text-[var(--ink)]'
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
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
                  {filteredCategories.map((cat) => {
                    const swatch = toPastelSwatch(cat.pastelColorKey);
                    const selected = cat.id === selectedCategoryId;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategoryId(cat.id)}
                        className={`shrink-0 flex items-center gap-1.5 rounded-full px-3 py-1.5 border cursor-pointer transition min-h-[38px] whitespace-nowrap ${
                          selected
                            ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                            : 'bg-[var(--surface-card)] border-[var(--outline-variant)]/70 text-[var(--ink)]'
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

          {/* Note */}
          <div>
            <input
              type="text"
              placeholder={
                mode === 'INCOME'
                  ? 'Note (Optional, e.g., Allowance, Gift, Cash-In)'
                  : mode === 'EXPENSE'
                    ? 'Note (Optional, e.g., Iced coffee, Grab ride)'
                    : 'Note (Optional, e.g., Transfer to savings)'
              }
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full h-11 px-3.5 rounded-2xl bg-[var(--surface-card)] border border-[var(--outline-variant)] text-sm text-[var(--ink)] focus:outline-2 focus:outline-[var(--primary)]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={!canSubmit}
          className="w-full h-12 rounded-full bg-[var(--primary)] text-[var(--on-primary)] font-bold text-sm shadow-sm hover:brightness-95 active:scale-[0.99] transition disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed inline-flex items-center justify-center gap-1.5"
        >
          <Check size={16} />
          <span>
            {isEditing
              ? 'Save Changes'
              : mode === 'INCOME'
                ? 'Add Money'
                : mode === 'EXPENSE'
                  ? 'Save Expense'
                  : 'Move Money'}
          </span>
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
// Read-Only Log Detail Sheet
// ---------------------------------------------------------------------------

export const TransactionDetailSheet: React.FC<{
  open: boolean;
  transaction: LedgerTransaction | null;
  cards: BankCard[];
  categories: Category[];
  goals: SavingsGoal[];
  recurringRules: RecurringRule[];
  onDismiss: () => void;
  onDelete?: (txId: number) => void;
}> = ({ open, transaction, cards, categories, goals, recurringRules, onDismiss, onDelete }) => {
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setConfirmDelete(false);
  }, [open, transaction?.id]);

  if (!transaction) return null;

  const fromCard = cards.find((c) => c.id === transaction.cardId);
  const toCard = transaction.toCardId ? cards.find((c) => c.id === transaction.toCardId) : undefined;
  const category = transaction.categoryId
    ? categories.find((c) => c.id === transaction.categoryId)
    : undefined;
  const goal = transaction.goalId ? goals.find((g) => g.id === transaction.goalId) : undefined;
  const recurringRule = transaction.recurringRuleId
    ? recurringRules.find((r) => r.id === transaction.recurringRuleId)
    : undefined;

  const isGoal = transaction.type === 'GOAL_CONTRIBUTION';
  const isTransfer = transaction.type === 'TRANSFER';
  const isIncome = transaction.type === 'INCOME';

  const swatch = toPastelSwatch(
    goal?.pastelColorKey ??
      recurringRule?.pastelColorKey ??
      category?.pastelColorKey ??
      fromCard?.pastelColorKey ??
      'SAGE_MIST',
  );

  const title = isTransfer
    ? `${fromCard?.name ?? 'Wallet'} → ${toCard?.name ?? 'Wallet'}`
    : isGoal
      ? goal?.name ?? 'Savings Goal'
      : recurringRule?.title ?? category?.name ?? TRANSACTION_TYPE_LABELS[transaction.type];

  const signPrefix = isIncome ? '+' : isTransfer ? '' : '-';
  const fullTime = new Date(transaction.timestampMillis).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <ModalContainer open={open} onClose={onDismiss} title="">
      <div className="space-y-4">
        {/* Header Card */}
        <div
          className="rounded-[22px] border border-black/5 px-4 py-4 flex items-center justify-between gap-3"
          style={{ backgroundColor: swatch.pillBg }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-11 h-11 rounded-2xl bg-white/60 dark:bg-black/20 flex items-center justify-center shrink-0"
              style={{ color: swatch.pillInk }}
            >
              <IconBadgeGlyph
                iconKey={
                  isTransfer
                    ? 'TRANSFER'
                    : isGoal
                      ? 'SAVINGS'
                      : category?.iconKey ?? (isIncome ? 'WALLET' : 'SHOPPING')
                }
                size={20}
              />
            </span>
            <div className="min-w-0">
              <div
                className="text-[11px] font-bold uppercase tracking-wide opacity-80"
                style={{ color: swatch.pillInk }}
              >
                {TRANSACTION_TYPE_LABELS[transaction.type]}
              </div>
              <div
                className="font-display text-base font-semibold leading-snug break-words"
                style={{ color: swatch.pillInk }}
              >
                {title}
              </div>
            </div>
          </div>

          <div
            className="text-lg font-bold tabular-nums shrink-0"
            style={{ color: swatch.pillInk }}
          >
            {signPrefix}
            {CurrencyFormatter.formatPeso(transaction.amountCentavos)}
          </div>
        </div>

        {/* Complete Log Details */}
        <div className="rounded-[22px] bg-[var(--surface-warm)]/50 border border-[var(--outline-variant)]/60 p-4 space-y-3 text-xs">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[var(--muted-ink)] font-medium">Date &amp; Time</span>
            <span className="font-bold text-[var(--ink)] tabular-nums text-right">
              {PayCycleCalculator.formatFullDate(transaction.timestampMillis)} • {fullTime}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-[var(--muted-ink)] font-medium">
              {isTransfer ? 'From Wallet' : 'Wallet'}
            </span>
            <span className="font-bold text-[var(--ink)] text-right">
              {fromCard?.name ?? 'Wallet'}
            </span>
          </div>

          {isTransfer && (
            <div className="flex items-center justify-between gap-3">
              <span className="text-[var(--muted-ink)] font-medium">To Wallet</span>
              <span className="font-bold text-[var(--ink)] text-right">
                {toCard?.name ?? 'Wallet'}
              </span>
            </div>
          )}

          {category && !isTransfer && (
            <div className="flex items-center justify-between gap-3">
              <span className="text-[var(--muted-ink)] font-medium">Category</span>
              <span className="font-bold text-[var(--ink)] text-right">{category.name}</span>
            </div>
          )}

          {goal && (
            <div className="flex items-center justify-between gap-3">
              <span className="text-[var(--muted-ink)] font-medium">Savings Goal</span>
              <span className="font-bold text-[var(--ink)] text-right">{goal.name}</span>
            </div>
          )}

          {recurringRule && (
            <div className="flex items-center justify-between gap-3">
              <span className="text-[var(--muted-ink)] font-medium">Bill Envelope</span>
              <span className="font-bold text-[var(--ink)] text-right">{recurringRule.title}</span>
            </div>
          )}

          <div className="pt-2.5 border-t border-[var(--outline-variant)]/45 space-y-1">
            <div className="text-[var(--muted-ink)] font-medium">Note</div>
            <div className="text-sm text-[var(--ink)] leading-relaxed break-words">
              {transaction.note.trim() !== '' ? (
                transaction.note
              ) : (
                <span className="italic text-[var(--muted-ink)]">No note added</span>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="w-full h-12 rounded-full bg-[var(--primary)] text-[var(--on-primary)] font-bold text-sm shadow-sm hover:brightness-95 transition cursor-pointer"
        >
          Close
        </button>

        {onDelete && (
          confirmDelete ? (
            <div className="rounded-2xl bg-[var(--error-container)]/45 border border-[var(--error)]/35 p-3.5 space-y-2.5">
              <div className="text-xs font-semibold text-[var(--ink)]">
                Delete this log entry? Your wallet balance will be adjusted back.
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="flex-1 h-10 rounded-full bg-[var(--surface-card)] border border-[var(--outline-variant)] text-xs font-bold text-[var(--ink)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDelete(transaction.id);
                    onDismiss();
                  }}
                  className="flex-1 h-10 rounded-full bg-[var(--error)] text-white text-xs font-bold cursor-pointer hover:brightness-95"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="w-full h-10 rounded-full border border-[var(--error)]/35 text-[var(--error)] text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-[var(--error-container)]/30 transition cursor-pointer"
            >
              <Trash2 size={14} />
              <span>Void / Delete Entry</span>
            </button>
          )
        )}
      </div>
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

        {/* Pastel Color Slider */}
        <PastelColorSlider
          label="Pastel Card Tint"
          value={colorKey}
          onChange={setColorKey}
        />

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
