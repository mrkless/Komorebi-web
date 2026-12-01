import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronUp,
  FolderOpen,
  Heart,
  Minus,
  Moon,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  BankCard,
  Category,
  CategoryType,
  ICON_KEYS,
  IconKey,
  PASTEL_COLOR_KEYS,
  PAY_CYCLE_TYPE_LABELS,
  PayCycleConfig,
  PayCycleType,
  PastelColorKey,
  RECURRING_FREQUENCY_LABELS,
  RecurringFrequency,
  RecurringRule,
  SavingsGoal,
  TransactionType,
  toPastelSwatch,
} from '../types/models';
import { CurrencyFormatter } from '../domain/currencyFormatter';
import { PayCycleCalculator } from '../domain/payCycleCalculator';
import { IconBadgeGlyph } from './IconResolver';
import { ModalContainer } from './ModalContainer';
import { PWAInstallButton } from './PWAComponents';

// JS Date.getDay() mapping: Mon=1 .. Sat=6, Sun=0
const WEEKDAY_CHOICES: { label: string; jsDow: number }[] = [
  { label: 'Mon', jsDow: 1 },
  { label: 'Tue', jsDow: 2 },
  { label: 'Wed', jsDow: 3 },
  { label: 'Thu', jsDow: 4 },
  { label: 'Fri', jsDow: 5 },
  { label: 'Sat', jsDow: 6 },
  { label: 'Sun', jsDow: 0 },
];

function toDateInputValue(millis: number): string {
  const d = new Date(millis);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function fromDateInputValue(dateStr: string): number | null {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d, 0, 0, 0, 0).getTime();
}

const StepperNumber: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  suffix?: string;
  disabled?: boolean;
  onChange: (val: number) => void;
}> = ({ label, value, min, max, suffix = '', disabled = false, onChange }) => (
  <div
    className={`flex items-center justify-between gap-3 rounded-2xl bg-[var(--surface-warm)]/65 px-3.5 py-2.5 ${
      disabled ? 'opacity-50' : ''
    }`}
  >
    <span className="text-xs font-bold text-[var(--ink)]">{label}</span>
    <div className="flex items-center gap-2">
      <button
        type="button"
        disabled={disabled || value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className="w-8 h-8 rounded-full bg-[var(--surface-card)] border border-[var(--outline-variant)] flex items-center justify-center text-[var(--ink)] disabled:opacity-40 cursor-pointer"
        aria-label={`Decrease ${label}`}
      >
        <Minus size={14} />
      </button>
      <span className="min-w-[44px] text-center text-sm font-bold tabular-nums text-[var(--ink)]">
        {value}
        {suffix}
      </span>
      <button
        type="button"
        disabled={disabled || value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className="w-8 h-8 rounded-full bg-[var(--surface-card)] border border-[var(--outline-variant)] flex items-center justify-center text-[var(--ink)] disabled:opacity-40 cursor-pointer"
        aria-label={`Increase ${label}`}
      >
        <Plus size={14} />
      </button>
    </div>
  </div>
);

// ---------------------------------------------------------------------------
// Category Editor Dialog & Manager Sheet
// ---------------------------------------------------------------------------

export const CategoryEditorDialog: React.FC<{
  open: boolean;
  editingCategory: Category | null;
  defaultType: CategoryType;
  onDismiss: () => void;
  onSave: (params: {
    id?: number;
    name: string;
    type: CategoryType;
    iconKey: string;
    pastelColorKey: string;
  }) => void;
}> = ({ open, editingCategory, defaultType, onDismiss, onSave }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState<CategoryType>(defaultType);
  const [iconKey, setIconKey] = useState<IconKey>('SPARKLE');
  const [colorKey, setColorKey] = useState<PastelColorKey>('SAGE_MIST');

  useEffect(() => {
    if (!open) return;
    if (editingCategory) {
      setName(editingCategory.name);
      setType(editingCategory.type);
      setIconKey((editingCategory.iconKey as IconKey) || 'SPARKLE');
      setColorKey((editingCategory.pastelColorKey as PastelColorKey) || 'SAGE_MIST');
    } else {
      setName('');
      setType(defaultType);
      setIconKey(defaultType === 'INCOME' ? 'SALARY' : 'SPARKLE');
      setColorKey(defaultType === 'INCOME' ? 'SAGE_MIST' : 'SKY_BREEZE');
    }
  }, [open, editingCategory, defaultType]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      id: editingCategory?.id,
      name: name.trim(),
      type,
      iconKey,
      pastelColorKey: colorKey,
    });
    onDismiss();
  };

  return (
    <ModalContainer
      open={open}
      onClose={onDismiss}
      title={editingCategory ? 'Edit Category' : 'New Category'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
            Category Name
          </label>
          <input
            type="text"
            required
            placeholder="e.g., Boba Tea, Gym, Side Project"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-11 px-3.5 rounded-2xl bg-[var(--bg)] border border-[var(--outline-variant)] text-sm text-[var(--ink)] focus:outline-2 focus:outline-[var(--primary)]"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          {(['EXPENSE', 'INCOME'] as CategoryType[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`h-10 rounded-xl text-xs font-bold cursor-pointer transition ${
                type === t
                  ? 'bg-[var(--primary-container)] text-[var(--on-primary-container)] border border-[var(--primary)]/50'
                  : 'bg-[var(--surface-warm)] text-[var(--muted-ink)]'
              }`}
            >
              {t === 'EXPENSE' ? 'Expense' : 'Income'}
            </button>
          ))}
        </div>

        <div>
          <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
            Pastel Color
          </label>
          <div className="flex flex-wrap gap-2">
            {PASTEL_COLOR_KEYS.map((k) => {
              const sw = toPastelSwatch(k);
              return (
                <button
                  key={k}
                  type="button"
                  title={sw.label}
                  onClick={() => setColorKey(k)}
                  style={{ backgroundColor: sw.pillBg }}
                  className={`w-8 h-8 rounded-full border cursor-pointer transition ${
                    colorKey === k
                      ? 'ring-2 ring-offset-2 ring-[var(--primary)] border-[var(--primary)] scale-110'
                      : 'border-[var(--outline-variant)]'
                  }`}
                />
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
            Icon
          </label>
          <div className="grid grid-cols-6 gap-2 max-h-44 overflow-y-auto pr-1">
            {ICON_KEYS.map((ik) => {
              const sw = toPastelSwatch(colorKey);
              const selected = iconKey === ik;
              return (
                <button
                  key={ik}
                  type="button"
                  title={ik}
                  onClick={() => setIconKey(ik)}
                  style={
                    selected ? { backgroundColor: sw.pillBg, color: sw.pillInk } : undefined
                  }
                  className={`h-10 rounded-xl flex items-center justify-center border cursor-pointer transition ${
                    selected
                      ? 'border-[var(--primary)] scale-105'
                      : 'bg-[var(--surface-warm)]/60 border-[var(--outline-variant)]/60 text-[var(--muted-ink)]'
                  }`}
                >
                  <IconBadgeGlyph iconKey={ik} size={18} />
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={!name.trim()}
          className="w-full h-11 rounded-2xl bg-[var(--primary)] text-[var(--on-primary)] font-bold text-sm cursor-pointer disabled:opacity-45"
        >
          {editingCategory ? 'Save Category' : 'Add Category'}
        </button>
      </form>
    </ModalContainer>
  );
};

export const CategoryManagerSheet: React.FC<{
  open: boolean;
  categories: Category[];
  onDismiss: () => void;
  onAddCategory: () => void;
  onEditCategory: (cat: Category) => void;
  onDeleteCategory: (catId: number) => void;
}> = ({ open, categories, onDismiss, onAddCategory, onEditCategory, onDeleteCategory }) => {
  return (
    <ModalContainer
      open={open}
      onClose={onDismiss}
      title="Categories"
      subtitle="Unlimited custom categories for income and expenses"
    >
      <div className="space-y-3">
        <button
          type="button"
          onClick={onAddCategory}
          className="w-full h-11 rounded-2xl bg-[var(--primary-container)] text-[var(--on-primary-container)] font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer hover:brightness-95 transition"
        >
          <Plus size={16} />
          Add Custom Category
        </button>

        <div className="space-y-2 max-h-[55vh] overflow-y-auto pr-1">
          {categories.map((cat) => {
            const sw = toPastelSwatch(cat.pastelColorKey);
            return (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--surface-warm)]/55 border border-[var(--outline-variant)]/50 px-3 py-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: sw.pillBg, color: sw.pillInk }}
                  >
                    <IconBadgeGlyph iconKey={cat.iconKey} size={17} />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[var(--ink)] truncate">
                      {cat.name}
                    </div>
                    <div className="text-[11px] text-[var(--muted-ink)]">
                      {cat.type === 'INCOME' ? 'Income' : 'Expense'}
                      {cat.isDefault ? ' • Default' : ' • Custom'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label={`Edit ${cat.name}`}
                    onClick={() => onEditCategory(cat)}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--muted-ink)] hover:bg-[var(--surface-card)] cursor-pointer"
                  >
                    <Pencil size={15} />
                  </button>
                  {!cat.isDefault && (
                    <button
                      type="button"
                      aria-label={`Delete ${cat.name}`}
                      onClick={() => onDeleteCategory(cat.id)}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--error)] hover:bg-[var(--error-container)]/40 cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </ModalContainer>
  );
};

// ---------------------------------------------------------------------------
// Savings Goal Editor & Contribution Dialog
// ---------------------------------------------------------------------------

export const SavingsGoalEditorSheet: React.FC<{
  open: boolean;
  editingGoal: SavingsGoal | null;
  cards: BankCard[];
  onDismiss: () => void;
  onSave: (goal: Omit<SavingsGoal, 'id'> & { id?: number }) => void;
  onDelete: (goalId: number) => void;
}> = ({ open, editingGoal, cards, onDismiss, onSave, onDelete }) => {
  const [name, setName] = useState('');
  const [targetInput, setTargetInput] = useState('');
  const [monthlyInput, setMonthlyInput] = useState('');
  const [linkedCardId, setLinkedCardId] = useState<number | null>(cards[0]?.id ?? null);
  const [colorKey, setColorKey] = useState<PastelColorKey>('SAGE_MIST');

  useEffect(() => {
    if (!open) return;
    if (editingGoal) {
      setName(editingGoal.name);
      setTargetInput(CurrencyFormatter.formatCentavosToInput(editingGoal.targetAmountCentavos));
      setMonthlyInput(
        editingGoal.monthlyTargetCentavos > 0
          ? CurrencyFormatter.formatCentavosToInput(editingGoal.monthlyTargetCentavos)
          : '',
      );
      setLinkedCardId(editingGoal.linkedCardId ?? cards[0]?.id ?? null);
      setColorKey((editingGoal.pastelColorKey as PastelColorKey) || 'SAGE_MIST');
    } else {
      setName('');
      setTargetInput('');
      setMonthlyInput('');
      setLinkedCardId(cards[0]?.id ?? null);
      setColorKey('SAGE_MIST');
    }
  }, [open, editingGoal, cards]);

  const targetCentavos = CurrencyFormatter.parsePesoToCentavos(targetInput) ?? 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || targetCentavos <= 0) return;
    const monthlyCentavos = CurrencyFormatter.parsePesoToCentavos(monthlyInput) ?? 0;
    onSave({
      id: editingGoal?.id,
      name: name.trim(),
      targetAmountCentavos: targetCentavos,
      monthlyTargetCentavos: monthlyCentavos,
      currentSavedCentavos: editingGoal?.currentSavedCentavos ?? 0,
      linkedCardId,
      iconKey: editingGoal?.iconKey ?? 'SAVINGS',
      pastelColorKey: colorKey,
      targetDateMillis: editingGoal?.targetDateMillis ?? null,
      isCompleted: (editingGoal?.currentSavedCentavos ?? 0) >= targetCentavos,
      createdAtMillis: editingGoal?.createdAtMillis ?? Date.now(),
    });
    onDismiss();
  };

  return (
    <ModalContainer
      open={open}
      onClose={onDismiss}
      title={editingGoal ? 'Edit Savings Goal' : 'Plant Savings Goal'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
            Goal Name
          </label>
          <input
            type="text"
            required
            placeholder="e.g., Emergency Fund, Kyoto Trip, New Laptop"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-11 px-3.5 rounded-2xl bg-[var(--bg)] border border-[var(--outline-variant)] text-sm text-[var(--ink)] focus:outline-2 focus:outline-[var(--primary)]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
              Target Amount (₱)
            </label>
            <input
              type="number"
              inputMode="decimal"
              required
              placeholder="50000"
              value={targetInput}
              onChange={(e) => setTargetInput(e.target.value)}
              className="w-full h-11 px-3.5 rounded-2xl bg-[var(--bg)] border border-[var(--outline-variant)] text-sm font-bold tabular-nums text-[var(--ink)] focus:outline-2 focus:outline-[var(--primary)]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
              Monthly Target (Opt.)
            </label>
            <input
              type="number"
              inputMode="decimal"
              placeholder="5000"
              value={monthlyInput}
              onChange={(e) => setMonthlyInput(e.target.value)}
              className="w-full h-11 px-3.5 rounded-2xl bg-[var(--bg)] border border-[var(--outline-variant)] text-sm font-bold tabular-nums text-[var(--ink)] focus:outline-2 focus:outline-[var(--primary)]"
            />
          </div>
        </div>

        {cards.length > 0 && (
          <div>
            <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
              Preferred Source Wallet
            </label>
            <div className="flex flex-wrap gap-2">
              {cards.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setLinkedCardId(c.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition ${
                    linkedCardId === c.id
                      ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                      : 'bg-[var(--surface-warm)]/60 border-[var(--outline-variant)]/70 text-[var(--ink)]'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
            Pastel Jar Tint
          </label>
          <div className="flex flex-wrap gap-2">
            {PASTEL_COLOR_KEYS.map((k) => {
              const sw = toPastelSwatch(k);
              return (
                <button
                  key={k}
                  type="button"
                  title={sw.label}
                  onClick={() => setColorKey(k)}
                  style={{
                    background: `linear-gradient(135deg, ${sw.gradientStart}, ${sw.gradientEnd})`,
                  }}
                  className={`w-8 h-8 rounded-full cursor-pointer transition ${
                    colorKey === k ? 'ring-2 ring-offset-2 ring-[var(--primary)] scale-110' : ''
                  }`}
                />
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={!name.trim() || targetCentavos <= 0}
          className="w-full h-11 rounded-2xl bg-[var(--primary)] text-[var(--on-primary)] font-bold text-sm cursor-pointer disabled:opacity-45"
        >
          {editingGoal ? 'Save Goal' : 'Plant Goal'}
        </button>

        {editingGoal && (
          <button
            type="button"
            onClick={() => {
              onDelete(editingGoal.id);
              onDismiss();
            }}
            className="w-full h-10 rounded-2xl border border-[var(--error)]/40 text-[var(--error)] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[var(--error-container)]/35"
          >
            <Trash2 size={15} />
            Delete Goal
          </button>
        )}
      </form>
    </ModalContainer>
  );
};

export const GoalContributionDialog: React.FC<{
  open: boolean;
  goal: SavingsGoal | null;
  cards: BankCard[];
  onDismiss: () => void;
  onContribute: (goalId: number, cardId: number, amountCentavos: number, note: string) => void;
  onWithdraw: (goalId: number, cardId: number, amountCentavos: number, note: string) => void;
}> = ({ open, goal, cards, onDismiss, onContribute, onWithdraw }) => {
  const [isWithdraw, setIsWithdraw] = useState(false);
  const [amountInput, setAmountInput] = useState('');
  const [cardId, setCardId] = useState<number>(cards[0]?.id ?? 0);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!open || !goal) return;
    setIsWithdraw(false);
    setAmountInput(
      goal.monthlyTargetCentavos > 0
        ? CurrencyFormatter.formatCentavosToInput(goal.monthlyTargetCentavos)
        : '',
    );
    setCardId(goal.linkedCardId ?? cards[0]?.id ?? 0);
    setNote('');
  }, [open, goal, cards]);

  if (!goal) return null;

  const remaining = Math.max(0, goal.targetAmountCentavos - goal.currentSavedCentavos);
  const amountCentavos = CurrencyFormatter.parsePesoToCentavos(amountInput) ?? 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amountCentavos <= 0 || cardId <= 0) return;
    if (isWithdraw) {
      onWithdraw(goal.id, cardId, amountCentavos, note.trim());
    } else {
      onContribute(goal.id, cardId, amountCentavos, note.trim());
    }
    onDismiss();
  };

  return (
    <ModalContainer
      open={open}
      onClose={onDismiss}
      title={goal.name}
      subtitle={`Saved ${CurrencyFormatter.formatPeso(goal.currentSavedCentavos)} of ${CurrencyFormatter.formatPeso(goal.targetAmountCentavos)}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {goal.currentSavedCentavos > 0 && (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setIsWithdraw(false)}
              className={`h-10 rounded-xl text-xs font-bold cursor-pointer transition ${
                !isWithdraw
                  ? 'bg-[var(--primary-container)] text-[var(--on-primary-container)]'
                  : 'bg-[var(--surface-warm)] text-[var(--muted-ink)]'
              }`}
            >
              Save to Goal
            </button>
            <button
              type="button"
              onClick={() => setIsWithdraw(true)}
              className={`h-10 rounded-xl text-xs font-bold cursor-pointer transition ${
                isWithdraw
                  ? 'bg-[var(--secondary-container)] text-[var(--on-secondary-container)]'
                  : 'bg-[var(--surface-warm)] text-[var(--muted-ink)]'
              }`}
            >
              Withdraw to Wallet
            </button>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
            Amount (₱)
          </label>
          <input
            type="number"
            inputMode="decimal"
            step="0.01"
            required
            placeholder="0.00"
            value={amountInput}
            onChange={(e) => setAmountInput(e.target.value)}
            className="w-full h-12 px-3.5 rounded-2xl bg-[var(--bg)] border border-[var(--outline-variant)] text-lg font-bold tabular-nums text-[var(--ink)] focus:outline-2 focus:outline-[var(--primary)]"
          />
          <div className="flex flex-wrap gap-2 mt-2">
            {[100, 500, 1000].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  const cur = CurrencyFormatter.parsePesoToCentavos(amountInput) ?? 0;
                  setAmountInput(CurrencyFormatter.formatCentavosToInput(cur + p * 100));
                }}
                className="px-2.5 py-1 rounded-lg bg-[var(--surface-warm)] text-xs font-bold text-[var(--ink)] cursor-pointer tabular-nums"
              >
                +₱{p}
              </button>
            ))}
            {!isWithdraw && remaining > 0 && (
              <button
                type="button"
                onClick={() => setAmountInput(CurrencyFormatter.formatCentavosToInput(remaining))}
                className="px-2.5 py-1 rounded-lg bg-[var(--primary-container)] text-xs font-bold text-[var(--on-primary-container)] cursor-pointer tabular-nums"
              >
                Finish ({CurrencyFormatter.formatPesoCompact(remaining)})
              </button>
            )}
            {isWithdraw && goal.currentSavedCentavos > 0 && (
              <button
                type="button"
                onClick={() =>
                  setAmountInput(
                    CurrencyFormatter.formatCentavosToInput(goal.currentSavedCentavos),
                  )
                }
                className="px-2.5 py-1 rounded-lg bg-[var(--secondary-container)] text-xs font-bold text-[var(--on-secondary-container)] cursor-pointer tabular-nums"
              >
                All ({CurrencyFormatter.formatPesoCompact(goal.currentSavedCentavos)})
              </button>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
            {isWithdraw ? 'Return to Wallet' : 'From Wallet'}
          </label>
          <div className="flex flex-wrap gap-2">
            {cards.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCardId(c.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition ${
                  cardId === c.id
                    ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                    : 'bg-[var(--surface-warm)]/60 border-[var(--outline-variant)]/70 text-[var(--ink)]'
                }`}
              >
                {c.name} ({CurrencyFormatter.formatPesoCompact(c.balanceCentavos)})
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
            Note (Optional)
          </label>
          <input
            type="text"
            placeholder="e.g., Payday set-aside"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full h-10 px-3.5 rounded-2xl bg-[var(--bg)] border border-[var(--outline-variant)] text-sm text-[var(--ink)]"
          />
        </div>

        <button
          type="submit"
          disabled={amountCentavos <= 0 || cardId <= 0}
          className="w-full h-11 rounded-2xl bg-[var(--primary)] text-[var(--on-primary)] font-bold text-sm cursor-pointer disabled:opacity-45"
        >
          {isWithdraw ? 'Return Funds to Wallet' : 'Nurture Goal'}
        </button>
      </form>
    </ModalContainer>
  );
};

// ---------------------------------------------------------------------------
// Recurring Rule Editor Sheet
// ---------------------------------------------------------------------------

export const RecurringRuleEditorSheet: React.FC<{
  open: boolean;
  editingRule: RecurringRule | null;
  cards: BankCard[];
  categories: Category[];
  onDismiss: () => void;
  onSave: (rule: Omit<RecurringRule, 'id'> & { id?: number }) => void;
  onDelete: (ruleId: number) => void;
}> = ({ open, editingRule, cards, categories, onDismiss, onSave, onDelete }) => {
  const [title, setTitle] = useState('');
  const [txType, setTxType] = useState<TransactionType>('EXPENSE');
  const [amountInput, setAmountInput] = useState('');
  const [cardId, setCardId] = useState<number>(cards[0]?.id ?? 0);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [frequency, setFrequency] = useState<RecurringFrequency>('MONTHLY');
  const [dayPrimary, setDayPrimary] = useState(15);
  const [daySecondary, setDaySecondary] = useState(30);
  const [isEndOfMonthSecond, setIsEndOfMonthSecond] = useState(true);
  const [nextDueMillis, setNextDueMillis] = useState<number>(() =>
    PayCycleCalculator.startOfDay(Date.now()),
  );
  const [autoPost, setAutoPost] = useState(true);

  useEffect(() => {
    if (!open) return;
    if (editingRule) {
      setTitle(editingRule.title);
      setTxType(editingRule.type === 'INCOME' ? 'INCOME' : 'EXPENSE');
      setAmountInput(CurrencyFormatter.formatCentavosToInput(editingRule.amountCentavos));
      setCardId(editingRule.cardId || cards[0]?.id || 0);
      setCategoryId(editingRule.categoryId ?? null);
      setFrequency(editingRule.frequency);
      setDayPrimary(editingRule.dayOfMonthPrimary);
      setDaySecondary(editingRule.dayOfMonthSecondary ?? 30);
      setIsEndOfMonthSecond(editingRule.isEndOfMonthSecondary);
      setNextDueMillis(editingRule.nextDueDateMillis);
      setAutoPost(editingRule.autoPost);
    } else {
      setTitle('');
      setTxType('EXPENSE');
      setAmountInput('');
      setCardId(cards[0]?.id ?? 0);
      setCategoryId(null);
      setFrequency('MONTHLY');
      setDayPrimary(15);
      setDaySecondary(30);
      setIsEndOfMonthSecond(true);
      setNextDueMillis(PayCycleCalculator.startOfDay(Date.now()));
      setAutoPost(true);
    }
  }, [open, editingRule, cards]);

  const catType: CategoryType = txType === 'INCOME' ? 'INCOME' : 'EXPENSE';
  const filteredCategories = categories.filter((c) => c.type === catType);

  useEffect(() => {
    if (!open) return;
    if (categoryId === null || !filteredCategories.some((c) => c.id === categoryId)) {
      setCategoryId(filteredCategories[0]?.id ?? null);
    }
  }, [open, catType, filteredCategories, categoryId]);

  const amountCentavos = CurrencyFormatter.parsePesoToCentavos(amountInput) ?? 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || amountCentavos <= 0 || cardId <= 0) return;
    onSave({
      id: editingRule?.id,
      title: title.trim(),
      type: txType,
      amountCentavos,
      cardId,
      categoryId,
      frequency,
      dayOfMonthPrimary: dayPrimary,
      dayOfMonthSecondary: frequency === 'SEMI_MONTHLY' ? daySecondary : null,
      isEndOfMonthSecondary: isEndOfMonthSecond,
      nextDueDateMillis: nextDueMillis,
      autoPost,
      isActive: editingRule?.isActive ?? true,
    });
    onDismiss();
  };

  return (
    <ModalContainer
      open={open}
      onClose={onDismiss}
      title={editingRule ? 'Edit Schedule' : 'New Recurring Schedule'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setTxType('EXPENSE')}
            className={`h-10 rounded-xl text-xs font-bold cursor-pointer ${
              txType === 'EXPENSE'
                ? 'bg-[var(--error-container)] text-[var(--on-error-container)]'
                : 'bg-[var(--surface-warm)] text-[var(--muted-ink)]'
            }`}
          >
            Recurring Bill
          </button>
          <button
            type="button"
            onClick={() => setTxType('INCOME')}
            className={`h-10 rounded-xl text-xs font-bold cursor-pointer ${
              txType === 'INCOME'
                ? 'bg-[var(--primary-container)] text-[var(--on-primary-container)]'
                : 'bg-[var(--surface-warm)] text-[var(--muted-ink)]'
            }`}
          >
            Recurring Paycheck
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
              Title
            </label>
            <input
              type="text"
              required
              placeholder={txType === 'INCOME' ? 'e.g., Base Salary' : 'e.g., PLDT Fiber, Rent'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full h-11 px-3.5 rounded-2xl bg-[var(--bg)] border border-[var(--outline-variant)] text-sm text-[var(--ink)]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
              Amount (₱)
            </label>
            <input
              type="number"
              inputMode="decimal"
              required
              placeholder="0.00"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              className="w-full h-11 px-3.5 rounded-2xl bg-[var(--bg)] border border-[var(--outline-variant)] text-sm font-bold tabular-nums text-[var(--ink)]"
            />
          </div>
        </div>

        {/* Wallet */}
        <div>
          <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">Wallet</label>
          <div className="flex flex-wrap gap-2">
            {cards.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCardId(c.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                  cardId === c.id
                    ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                    : 'bg-[var(--surface-warm)]/60 border-[var(--outline-variant)] text-[var(--ink)]'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
            Category
          </label>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {filteredCategories.map((cat) => {
              const sw = toPastelSwatch(cat.pastelColorKey);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryId(cat.id)}
                  className={`shrink-0 flex items-center gap-1.5 rounded-full px-3 py-1.5 border text-xs font-semibold cursor-pointer ${
                    categoryId === cat.id
                      ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                      : 'bg-[var(--surface-warm)]/60 border-[var(--outline-variant)] text-[var(--ink)]'
                  }`}
                >
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: sw.pillBg, color: sw.pillInk }}
                  >
                    <IconBadgeGlyph iconKey={cat.iconKey} size={11} />
                  </span>
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Frequency */}
        <div>
          <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
            Frequency
          </label>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(RECURRING_FREQUENCY_LABELS) as RecurringFrequency[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFrequency(f)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                  frequency === f
                    ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                    : 'bg-[var(--surface-warm)]/60 border-[var(--outline-variant)] text-[var(--ink)]'
                }`}
              >
                {RECURRING_FREQUENCY_LABELS[f]}
              </button>
            ))}
          </div>
        </div>

        {(frequency === 'MONTHLY' || frequency === 'SEMI_MONTHLY') && (
          <div className="space-y-2">
            <StepperNumber
              label={frequency === 'SEMI_MONTHLY' ? 'First Day of Month' : 'Day of Month'}
              value={dayPrimary}
              min={1}
              max={31}
              onChange={setDayPrimary}
            />
            {frequency === 'SEMI_MONTHLY' && (
              <>
                <StepperNumber
                  label="Second Day of Month"
                  value={daySecondary}
                  min={1}
                  max={31}
                  disabled={isEndOfMonthSecond}
                  onChange={setDaySecondary}
                />
                <label className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--surface-warm)]/65 px-3.5 py-2 cursor-pointer">
                  <span className="text-xs font-bold text-[var(--ink)]">
                    Use End of Month for second date
                  </span>
                  <input
                    type="checkbox"
                    checked={isEndOfMonthSecond}
                    onChange={(e) => setIsEndOfMonthSecond(e.target.checked)}
                    className="w-4 h-4 accent-[var(--primary)] cursor-pointer"
                  />
                </label>
              </>
            )}
          </div>
        )}

        {/* First Due Date */}
        <div>
          <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
            Next Due Date
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setNextDueMillis(PayCycleCalculator.startOfDay(Date.now()))}
              className="h-9 px-3 rounded-xl bg-[var(--surface-warm)] text-xs font-bold text-[var(--ink)] cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() =>
                setNextDueMillis(
                  PayCycleCalculator.advanceRecurringDueDate(
                    Date.now(),
                    frequency,
                    dayPrimary,
                    daySecondary,
                    isEndOfMonthSecond,
                  ),
                )
              }
              className="h-9 px-3 rounded-xl bg-[var(--surface-warm)] text-xs font-bold text-[var(--ink)] cursor-pointer"
            >
              Next Scheduled Date
            </button>
            <label className="relative h-9 px-3 rounded-xl bg-[var(--bg)] border border-[var(--outline-variant)] flex items-center gap-1.5 text-xs font-bold text-[var(--ink)] cursor-pointer">
              <Calendar size={13} className="text-[var(--primary)]" />
              <span>{PayCycleCalculator.formatFullDate(nextDueMillis)}</span>
              <input
                type="date"
                value={toDateInputValue(nextDueMillis)}
                onChange={(e) => {
                  const parsed = fromDateInputValue(e.target.value);
                  if (parsed !== null) setNextDueMillis(parsed);
                }}
                className="absolute inset-0 opacity-0 cursor-pointer"
                aria-label="Pick next due date"
              />
            </label>
          </div>
        </div>

        <label className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--surface-warm)]/65 px-3.5 py-2.5 cursor-pointer">
          <div>
            <div className="text-xs font-bold text-[var(--ink)]">Auto-Post on Due Date</div>
            <div className="text-[11px] text-[var(--muted-ink)]">
              Otherwise you'll see a one-tap confirmation card on Home
            </div>
          </div>
          <input
            type="checkbox"
            checked={autoPost}
            onChange={(e) => setAutoPost(e.target.checked)}
            className="w-5 h-5 accent-[var(--primary)] cursor-pointer shrink-0"
          />
        </label>

        <button
          type="submit"
          disabled={!title.trim() || amountCentavos <= 0 || cardId <= 0}
          className="w-full h-11 rounded-2xl bg-[var(--primary)] text-[var(--on-primary)] font-bold text-sm cursor-pointer disabled:opacity-45"
        >
          {editingRule ? 'Save Schedule' : 'Create Schedule'}
        </button>

        {editingRule && (
          <button
            type="button"
            onClick={() => {
              onDelete(editingRule.id);
              onDismiss();
            }}
            className="w-full h-10 rounded-2xl border border-[var(--error)]/40 text-[var(--error)] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[var(--error-container)]/35"
          >
            <Trash2 size={15} />
            Delete Schedule
          </button>
        )}
      </form>
    </ModalContainer>
  );
};

// ---------------------------------------------------------------------------
// Pay Cycle & Sanctuary Settings Sheet
// ---------------------------------------------------------------------------

const POETIC_QUOTES = [
  'Light filters through quiet leaves; tiny steady pesos build calm seasons.',
  'A gentle ledger keeps the mind clear, even on busy workdays.',
  'Small seeds saved today grow into tomorrow’s sunlit meadow.',
];

export const PayCycleSettingsSheet: React.FC<{
  open: boolean;
  config: PayCycleConfig;
  isLanternNight: boolean;
  onDismiss: () => void;
  onSaveConfig: (config: PayCycleConfig) => void;
  onToggleDarkMode: (enabled: boolean) => void;
  onOpenCategories: () => void;
  onOpenWelcome: () => void;
  onSendTestNotification: () => void;
  onClearLedgerRecords: () => void;
  onResetAllSanctuaryData: () => void;
}> = ({
  open,
  config,
  isLanternNight,
  onDismiss,
  onSaveConfig,
  onToggleDarkMode,
  onOpenCategories,
  onOpenWelcome,
  onSendTestNotification,
  onClearLedgerRecords,
  onResetAllSanctuaryData,
}) => {
  const [draft, setDraft] = useState<PayCycleConfig>(config);
  const [showPaydayAccordion, setShowPaydayAccordion] = useState(config.showPaydayCountdown);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(0);

  useEffect(() => {
    if (!open) return;
    setDraft(config);
    setShowPaydayAccordion(config.showPaydayCountdown);
    setShowResetConfirm(false);
  }, [open, config]);

  const updateAndSave = (next: PayCycleConfig) => {
    setDraft(next);
    onSaveConfig(next);
  };

  return (
    <>
      <ModalContainer open={open} onClose={onDismiss} title="Sanctuary Settings">
        <div className="space-y-4">
          {/* Atmospheric Banner */}
          <div className="relative h-24 rounded-2xl overflow-hidden border border-[var(--outline-variant)]">
            <img
              src={isLanternNight ? '/images/img_lantern_banner.jpg' : '/images/img_meadow_banner.jpg'}
              alt="Komorebi Sanctuary atmosphere"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent flex items-end p-3">
              <div>
                <div className="text-xs font-bold text-[#FFF3C4] flex items-center gap-1.5">
                  <Sparkles size={13} />
                  {isLanternNight ? 'Lantern Night Sanctuary' : 'Meadow Day Sanctuary'}
                </div>
                <div className="text-[11px] text-white/85">
                  Offline-first personal ledger stored quietly in your browser
                </div>
              </div>
            </div>
          </div>

          <PWAInstallButton variant="card" />

          {/* Lantern Night Switch */}
          <label className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--surface-warm)]/65 px-4 py-3 cursor-pointer">
            <div className="flex items-center gap-2.5">
              <Moon size={18} className="text-[var(--primary)] shrink-0" />
              <div>
                <div className="text-sm font-bold text-[var(--ink)]">Lantern Night Theme</div>
                <div className="text-xs text-[var(--muted-ink)]">
                  Warm amber twilight tones for quiet evening check-ins
                </div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={isLanternNight}
              onChange={(e) => {
                setDraft((d) => ({ ...d, darkModeEnabled: e.target.checked }));
                onToggleDarkMode(e.target.checked);
              }}
              className="w-5 h-5 accent-[var(--primary)] cursor-pointer shrink-0"
            />
          </label>

          {/* Phone Reminders */}
          <div className="rounded-2xl bg-[var(--surface-warm)]/65 px-4 py-3 space-y-2.5">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div className="flex items-center gap-2.5">
                <Bell size={18} className="text-[var(--primary)] shrink-0" />
                <div>
                  <div className="text-sm font-bold text-[var(--ink)]">Daily Reminders</div>
                  <div className="text-xs text-[var(--muted-ink)]">
                    Gentle check-in preview & browser notifications
                  </div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={draft.notificationsEnabled}
                onChange={(e) =>
                  updateAndSave({ ...draft, notificationsEnabled: e.target.checked })
                }
                className="w-5 h-5 accent-[var(--primary)] cursor-pointer shrink-0"
              />
            </label>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => updateAndSave({ ...draft, reminderHour: 9 })}
                className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer border ${
                  draft.reminderHour === 9
                    ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                    : 'bg-[var(--surface-card)] border-[var(--outline-variant)] text-[var(--muted-ink)]'
                }`}
              >
                Morning (9 AM)
              </button>
              <button
                type="button"
                onClick={() => updateAndSave({ ...draft, reminderHour: 20 })}
                className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer border ${
                  draft.reminderHour === 20
                    ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                    : 'bg-[var(--surface-card)] border-[var(--outline-variant)] text-[var(--muted-ink)]'
                }`}
              >
                Lantern (8 PM)
              </button>
              <button
                type="button"
                onClick={onSendTestNotification}
                className="ml-auto px-3 py-1.5 rounded-full bg-[var(--secondary-container)] text-[var(--on-secondary-container)] text-xs font-bold cursor-pointer hover:brightness-95"
              >
                Test Reminder
              </button>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                onDismiss();
                onOpenCategories();
              }}
              className="flex flex-col items-center justify-center gap-1 rounded-2xl bg-[var(--surface-warm)]/70 border border-[var(--outline-variant)]/60 py-3 px-2 text-xs font-bold text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
            >
              <FolderOpen size={17} className="text-[var(--primary)]" />
              <span>Categories</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onDismiss();
                onOpenWelcome();
              }}
              className="flex flex-col items-center justify-center gap-1 rounded-2xl bg-[var(--surface-warm)]/70 border border-[var(--outline-variant)]/60 py-3 px-2 text-xs font-bold text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
            >
              <BookOpen size={17} className="text-[var(--secondary)]" />
              <span>Story</span>
            </button>
            <button
              type="button"
              onClick={() => setShowResetConfirm(true)}
              className="flex flex-col items-center justify-center gap-1 rounded-2xl bg-[var(--error-container)]/35 border border-[var(--error)]/30 py-3 px-2 text-xs font-bold text-[var(--error)] hover:bg-[var(--error-container)]/55 cursor-pointer"
            >
              <AlertTriangle size={17} />
              <span>Start Fresh</span>
            </button>
          </div>

          {/* Payday Countdown Accordion (Optional) */}
          <div className="rounded-[22px] bg-[var(--surface-warm)]/55 border border-[var(--outline-variant)]/70 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowPaydayAccordion((v) => !v)}
              className="w-full px-4 py-3 flex items-center justify-between text-left cursor-pointer"
            >
              <div>
                <div className="text-sm font-bold text-[var(--ink)]">
                  Payday Countdown (Optional)
                </div>
                <div className="text-xs text-[var(--muted-ink)]">
                  {draft.showPaydayCountdown
                    ? `${PAY_CYCLE_TYPE_LABELS[draft.cycleType]} schedule active`
                    : 'Hidden — simple total balance mode'}
                </div>
              </div>
              {showPaydayAccordion ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>

            {showPaydayAccordion && (
              <div className="px-4 pb-4 pt-2 space-y-3 border-t border-[var(--outline-variant)]/50">
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <span className="text-xs font-bold text-[var(--ink)]">
                    Show Payday Countdown on Home
                  </span>
                  <input
                    type="checkbox"
                    checked={draft.showPaydayCountdown}
                    onChange={(e) =>
                      updateAndSave({ ...draft, showPaydayCountdown: e.target.checked })
                    }
                    className="w-4 h-4 accent-[var(--primary)] cursor-pointer"
                  />
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {(Object.keys(PAY_CYCLE_TYPE_LABELS) as PayCycleType[]).map((ct) => (
                    <button
                      key={ct}
                      type="button"
                      onClick={() => updateAndSave({ ...draft, cycleType: ct })}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border cursor-pointer ${
                        draft.cycleType === ct
                          ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                          : 'bg-[var(--surface-card)] border-[var(--outline-variant)] text-[var(--muted-ink)]'
                      }`}
                    >
                      {PAY_CYCLE_TYPE_LABELS[ct]}
                    </button>
                  ))}
                </div>

                {draft.cycleType === 'WEEKLY' && (
                  <div>
                    <div className="text-xs font-bold text-[var(--muted-ink)] mb-1.5">
                      Weekly Payday
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {WEEKDAY_CHOICES.map((w) => (
                        <button
                          key={w.jsDow}
                          type="button"
                          onClick={() =>
                            updateAndSave({ ...draft, weeklyPayDayOfWeek: w.jsDow })
                          }
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer border ${
                            draft.weeklyPayDayOfWeek === w.jsDow
                              ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                              : 'bg-[var(--surface-card)] border-[var(--outline-variant)] text-[var(--ink)]'
                          }`}
                        >
                          {w.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {draft.cycleType === 'BI_WEEKLY' && (
                  <div>
                    <div className="text-xs font-bold text-[var(--muted-ink)] mb-1.5">
                      Bi-Weekly Anchor Payday (repeats every 14 days)
                    </div>
                    <label className="relative inline-flex items-center gap-2 h-10 px-3.5 rounded-xl bg-[var(--surface-card)] border border-[var(--outline-variant)] text-xs font-bold text-[var(--ink)] cursor-pointer">
                      <Calendar size={14} className="text-[var(--primary)]" />
                      <span>{PayCycleCalculator.formatFullDate(draft.biWeeklyAnchorMillis)}</span>
                      <input
                        type="date"
                        value={toDateInputValue(draft.biWeeklyAnchorMillis)}
                        onChange={(e) => {
                          const parsed = fromDateInputValue(e.target.value);
                          if (parsed !== null) {
                            updateAndSave({ ...draft, biWeeklyAnchorMillis: parsed });
                          }
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        aria-label="Pick bi-weekly anchor date"
                      />
                    </label>
                  </div>
                )}

                {draft.cycleType === 'SEMI_MONTHLY' && (
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateAndSave({
                            ...draft,
                            firstPayDay: 15,
                            secondPayDay: 30,
                            isEndOfMonthSecond: true,
                          })
                        }
                        className="px-2.5 py-1.5 rounded-xl bg-[var(--surface-card)] border border-[var(--outline-variant)] text-xs font-bold cursor-pointer"
                      >
                        15th & EOM
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateAndSave({
                            ...draft,
                            firstPayDay: 10,
                            secondPayDay: 25,
                            isEndOfMonthSecond: false,
                          })
                        }
                        className="px-2.5 py-1.5 rounded-xl bg-[var(--surface-card)] border border-[var(--outline-variant)] text-xs font-bold cursor-pointer"
                      >
                        10th & 25th
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateAndSave({
                            ...draft,
                            firstPayDay: 5,
                            secondPayDay: 20,
                            isEndOfMonthSecond: false,
                          })
                        }
                        className="px-2.5 py-1.5 rounded-xl bg-[var(--surface-card)] border border-[var(--outline-variant)] text-xs font-bold cursor-pointer"
                      >
                        5th & 20th
                      </button>
                    </div>
                    <StepperNumber
                      label="First Payday"
                      value={draft.firstPayDay}
                      min={1}
                      max={31}
                      onChange={(v) => updateAndSave({ ...draft, firstPayDay: v })}
                    />
                    <StepperNumber
                      label="Second Payday"
                      value={draft.secondPayDay}
                      min={1}
                      max={31}
                      disabled={draft.isEndOfMonthSecond}
                      onChange={(v) => updateAndSave({ ...draft, secondPayDay: v })}
                    />
                    <label className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--surface-card)] px-3.5 py-2 cursor-pointer">
                      <span className="text-xs font-bold text-[var(--ink)]">
                        Second payday is End of Month
                      </span>
                      <input
                        type="checkbox"
                        checked={draft.isEndOfMonthSecond}
                        onChange={(e) =>
                          updateAndSave({ ...draft, isEndOfMonthSecond: e.target.checked })
                        }
                        className="w-4 h-4 accent-[var(--primary)] cursor-pointer"
                      />
                    </label>
                  </div>
                )}

                {draft.cycleType === 'MONTHLY' && (
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-1.5">
                      {[1, 15, 25, 31].map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => updateAndSave({ ...draft, firstPayDay: d })}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                            draft.firstPayDay === d
                              ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                              : 'bg-[var(--surface-card)] border-[var(--outline-variant)] text-[var(--ink)]'
                          }`}
                        >
                          {d === 31 ? 'End of Month' : `${d}th`}
                        </button>
                      ))}
                    </div>
                    <StepperNumber
                      label="Monthly Payday"
                      value={draft.firstPayDay}
                      min={1}
                      max={31}
                      onChange={(v) => updateAndSave({ ...draft, firstPayDay: v })}
                    />
                  </div>
                )}

                {(draft.cycleType === 'SEMI_MONTHLY' || draft.cycleType === 'MONTHLY') && (
                  <label className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--surface-card)] px-3.5 py-2 cursor-pointer">
                    <span className="text-xs font-bold text-[var(--ink)]">
                      Shift weekend paydays to Friday
                    </span>
                    <input
                      type="checkbox"
                      checked={draft.adjustForWeekends}
                      onChange={(e) =>
                        updateAndSave({ ...draft, adjustForWeekends: e.target.checked })
                      }
                      className="w-4 h-4 accent-[var(--primary)] cursor-pointer"
                    />
                  </label>
                )}
              </div>
            )}
          </div>

          {/* Poetic Quote + Lester Bucag Tribute */}
          <button
            type="button"
            onClick={() => setQuoteIdx((i) => (i + 1) % POETIC_QUOTES.length)}
            className="w-full text-left rounded-2xl bg-[var(--surface-warm)]/50 border border-[var(--outline-variant)]/60 p-3.5 cursor-pointer hover:border-[var(--primary)]/50 transition"
          >
            <p className="font-display italic text-xs text-[var(--ink)] leading-relaxed">
              “{POETIC_QUOTES[quoteIdx]}”
            </p>
            <div className="mt-2 pt-2 border-t border-[var(--outline-variant)]/40 flex items-center justify-between text-[11px] text-[var(--muted-ink)]">
              <span className="inline-flex items-center gap-1 font-semibold">
                <Heart size={12} className="text-[var(--error)]" />
                Crafted with calm by Lester Bucag
              </span>
              <span className="text-[10px] font-bold text-[var(--primary)]">Tap for note</span>
            </div>
          </button>

          <button
            type="button"
            onClick={onDismiss}
            className="w-full h-11 rounded-2xl bg-[var(--primary)] text-[var(--on-primary)] font-bold text-sm cursor-pointer"
          >
            Done
          </button>
        </div>
      </ModalContainer>

      {/* Start Fresh Confirmation Modal */}
      <ModalContainer
        open={showResetConfirm}
        onClose={() => setShowResetConfirm(false)}
        title="Start Fresh?"
        subtitle="Choose how much of your sanctuary ledger you want to reset."
        maxWidthClass="max-w-md"
      >
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => {
              onClearLedgerRecords();
              setShowResetConfirm(false);
              onDismiss();
            }}
            className="w-full text-left rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-warm)]/60 p-3.5 hover:border-[var(--primary)] cursor-pointer transition"
          >
            <div className="text-sm font-bold text-[var(--ink)]">Clear Transactions Only</div>
            <div className="text-xs text-[var(--muted-ink)] mt-0.5">
              Removes transaction history while keeping your cards, goals, recurring schedules, and custom categories.
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              onResetAllSanctuaryData();
              setShowResetConfirm(false);
              onDismiss();
            }}
            className="w-full text-left rounded-2xl border border-[var(--error)]/45 bg-[var(--error-container)]/35 p-3.5 hover:bg-[var(--error-container)]/55 cursor-pointer transition"
          >
            <div className="text-sm font-bold text-[var(--error)]">Full Sanctuary Reset</div>
            <div className="text-xs text-[var(--ink)] mt-0.5">
              Restores default Cash on Hand and default categories, removing all cards, goals, schedules, and records.
            </div>
          </button>

          <button
            type="button"
            onClick={() => setShowResetConfirm(false)}
            className="w-full h-10 rounded-xl bg-[var(--surface-warm)] text-xs font-bold text-[var(--ink)] cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </ModalContainer>
    </>
  );
};

// ---------------------------------------------------------------------------
// Monthly Budget Guide Dialog (Insights)
// ---------------------------------------------------------------------------

export const MonthlyBudgetGuideDialog: React.FC<{
  open: boolean;
  currentBudgetCentavos: number;
  onDismiss: () => void;
  onSave: (amountCentavos: number) => void;
}> = ({ open, currentBudgetCentavos, onDismiss, onSave }) => {
  const [input, setInput] = useState('');

  useEffect(() => {
    if (!open) return;
    setInput(
      currentBudgetCentavos > 0
        ? CurrencyFormatter.formatCentavosToInput(currentBudgetCentavos)
        : '',
    );
  }, [open, currentBudgetCentavos]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = CurrencyFormatter.parsePesoToCentavos(input) ?? 0;
    onSave(parsed);
    onDismiss();
  };

  return (
    <ModalContainer
      open={open}
      onClose={onDismiss}
      title="Monthly Spending Guide"
      subtitle="Set a gentle monthly target to pace your spending calmly."
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
            Monthly Guide (₱)
          </label>
          <input
            type="number"
            inputMode="decimal"
            placeholder="e.g., 25000"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full h-12 px-3.5 rounded-2xl bg-[var(--bg)] border border-[var(--outline-variant)] text-lg font-bold tabular-nums text-[var(--ink)]"
          />
          <div className="flex flex-wrap gap-2 mt-2">
            {[15000, 25000, 40000].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setInput(String(p))}
                className="px-3 py-1.5 rounded-xl bg-[var(--surface-warm)] text-xs font-bold text-[var(--ink)] cursor-pointer tabular-nums"
              >
                ₱{(p / 1000).toFixed(0)}k
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          {currentBudgetCentavos > 0 && (
            <button
              type="button"
              onClick={() => {
                onSave(0);
                onDismiss();
              }}
              className="h-11 px-4 rounded-2xl border border-[var(--outline-variant)] text-xs font-bold text-[var(--muted-ink)] cursor-pointer"
            >
              Clear Guide
            </button>
          )}
          <button
            type="submit"
            className="flex-1 h-11 rounded-2xl bg-[var(--primary)] text-[var(--on-primary)] font-bold text-sm cursor-pointer"
          >
            Save Guide
          </button>
        </div>
      </form>
    </ModalContainer>
  );
};
