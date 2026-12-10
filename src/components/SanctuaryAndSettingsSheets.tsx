import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  BookOpen,
  Calendar,
  Check,
  CreditCard,
  Droplet,
  FolderOpen,
  Landmark,
  Minus,
  Moon,
  Pencil,
  Plus,
  ReceiptText,
  RefreshCw,
  RotateCcw,
  Smartphone,
  Sprout,
  Sun,
  Trash2,
  Wallet,
  Zap,
} from 'lucide-react';
import {
  BankCard,
  BillKind,
  Category,
  CategoryType,
  FLOWER_PLANT_TYPES,
  ICON_KEYS,
  IconKey,
  LedgerTransaction,
  PLANT_TYPE_LABELS,
  PayCycleConfig,
  PastelColorKey,
  PlantType,
  RecurringFrequency,
  RecurringRule,
  SEASON_THEME_LABELS,
  SavingsGoal,
  SeasonTheme,
  TREE_PLANT_TYPES,
  toPastelSwatch,
} from '../types/models';
import { CurrencyFormatter } from '../domain/currencyFormatter';
import { PayCycleCalculator } from '../domain/payCycleCalculator';
import { IconBadgeGlyph } from './IconResolver';
import { ModalContainer } from './ModalContainer';
import { PWAInstallButton } from './PWAComponents';
import {
  GhibliSpiritMascot,
  PastelColorSlider,
  PlantPotIllustration,
  getPlantGrowthStage,
} from './GhibliMotion';
import { CozyCalendarPicker } from './TransactionAndCardSheets';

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

        <PastelColorSlider
          label="Pastel Color"
          value={colorKey}
          onChange={setColorKey}
        />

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
  cards?: BankCard[];
  onDismiss: () => void;
  onSave: (goal: Omit<SavingsGoal, 'id'> & { id?: number }) => void;
  onDelete: (goalId: number) => void;
}> = ({ open, editingGoal, onDismiss, onSave, onDelete }) => {
  const [name, setName] = useState('');
  const [targetInput, setTargetInput] = useState('');
  const [monthlyInput, setMonthlyInput] = useState('');
  const [colorKey, setColorKey] = useState<PastelColorKey>('SAGE_MIST');
  const [plantType, setPlantType] = useState<PlantType>('SUNFLOWER');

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
      setColorKey((editingGoal.pastelColorKey as PastelColorKey) || 'SAGE_MIST');
      setPlantType(editingGoal.plantType ?? 'SUNFLOWER');
    } else {
      setName('');
      setTargetInput('');
      setMonthlyInput('');
      setColorKey('SAGE_MIST');
      setPlantType('SUNFLOWER');
    }
  }, [open, editingGoal]);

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
      linkedCardId: null,
      iconKey: editingGoal?.iconKey ?? 'SAVINGS',
      pastelColorKey: colorKey,
      plantType,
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

        <div className="space-y-2.5">
          <label className="block text-xs font-bold text-[var(--muted-ink)]">
            Choose Your Plant
          </label>

          <div>
            <div className="text-[11px] font-semibold text-[var(--muted-ink)] mb-1.5">
              Flowers
            </div>
            <div className="grid grid-cols-5 gap-2">
              {FLOWER_PLANT_TYPES.map((pt) => {
                const selected = plantType === pt;
                return (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => setPlantType(pt)}
                    className={`rounded-2xl p-2 border flex flex-col items-center gap-1 cursor-pointer transition ${
                      selected
                        ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                        : 'bg-[var(--surface-warm)]/55 border-[var(--outline-variant)]/70 text-[var(--muted-ink)] hover:border-[var(--primary)]/50'
                    }`}
                  >
                    <PlantPotIllustration plantType={pt} progress={1} size={34} />
                    <span className="text-[10px] font-bold leading-tight text-center">
                      {PLANT_TYPE_LABELS[pt]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-semibold text-[var(--muted-ink)] mb-1.5">
              Trees
            </div>
            <div className="grid grid-cols-5 gap-2">
              {TREE_PLANT_TYPES.map((pt) => {
                const selected = plantType === pt;
                const shortLabel =
                  pt === 'BONSAI'
                    ? 'Bonsai'
                    : pt === 'SAKURA'
                      ? 'Sakura'
                      : pt === 'PINE'
                        ? 'Cedar'
                        : pt === 'MAPLE'
                          ? 'Maple'
                          : 'Olive';
                return (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => setPlantType(pt)}
                    className={`rounded-2xl p-2 border flex flex-col items-center gap-1 cursor-pointer transition ${
                      selected
                        ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                        : 'bg-[var(--surface-warm)]/55 border-[var(--outline-variant)]/70 text-[var(--muted-ink)] hover:border-[var(--primary)]/50'
                    }`}
                  >
                    <PlantPotIllustration plantType={pt} progress={1} size={34} />
                    <span className="text-[10px] font-bold leading-tight text-center">
                      {shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <PastelColorSlider
          label="Pastel Jar Tint"
          value={colorKey}
          onChange={setColorKey}
        />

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

// ---------------------------------------------------------------------------
// Pay Bill Sheet (Choose Wallet, Adjust Amount & Date, Reference Note)
// ---------------------------------------------------------------------------

export const PayBillSheet: React.FC<{
  open: boolean;
  rule: RecurringRule | null;
  cards: BankCard[];
  categories: Category[];
  onDismiss: () => void;
  onConfirmPay: (
    ruleId: number,
    params: {
      cardId: number;
      amountCentavos: number;
      timestampMillis: number;
      note: string;
    },
  ) => void;
}> = ({ open, rule, cards, categories, onDismiss, onConfirmPay }) => {
  const [amountInput, setAmountInput] = useState('');
  const [cardId, setCardId] = useState<number>(cards[0]?.id ?? 0);
  const [paymentMillis, setPaymentMillis] = useState<number>(() => Date.now());
  const [showCalendar, setShowCalendar] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!open || !rule) return;
    setAmountInput(
      rule.amountCentavos > 0
        ? CurrencyFormatter.formatCentavosToInput(rule.amountCentavos)
        : '',
    );
    const ruleCard = cards.find((c) => c.id === rule.cardId);
    const fundedFallback = cards.find((c) => c.balanceCentavos > 0);
    setCardId(
      ruleCard && ruleCard.balanceCentavos > 0
        ? ruleCard.id
        : fundedFallback?.id ?? rule.cardId ?? cards[0]?.id ?? 0,
    );
    setPaymentMillis(Date.now());
    setShowCalendar(false);
    setNote('');
  }, [open, rule, cards]);

  const amountCentavos = CurrencyFormatter.parsePesoToCentavos(amountInput) ?? 0;

  useEffect(() => {
    if (!open || !rule) return;
    const current = cards.find((c) => c.id === cardId);
    const needed = amountCentavos > 0 ? amountCentavos : 1;
    if (current && current.balanceCentavos >= needed) return;
    const ruleCard = cards.find((c) => c.id === rule.cardId && c.balanceCentavos >= needed);
    const affordable = ruleCard ?? cards.find((c) => c.balanceCentavos >= needed);
    if (affordable && affordable.id !== cardId) {
      setCardId(affordable.id);
    }
  }, [open, rule, amountCentavos, cardId, cards]);

  if (!rule) return null;

  const cat = rule.categoryId ? categories.find((c) => c.id === rule.categoryId) : undefined;
  const sw = toPastelSwatch(rule.pastelColorKey ?? cat?.pastelColorKey ?? 'BUTTERCREAM');
  const selectedCard = cards.find((c) => c.id === cardId);
  const availableCentavos = selectedCard?.balanceCentavos ?? 0;
  const hasInsufficientFunds = availableCentavos <= 0 || amountCentavos > availableCentavos;
  const canPay = amountCentavos > 0 && cardId > 0 && amountCentavos <= availableCentavos;

  const isLanternNight =
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canPay) return;
    onConfirmPay(rule.id, {
      cardId,
      amountCentavos,
      timestampMillis: paymentMillis,
      note: note.trim(),
    });
    onDismiss();
  };

  return (
    <ModalContainer open={open} onClose={onDismiss} title="">
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Pastel Bill Banner */}
        <div
          className="rounded-2xl border border-[var(--outline-variant)]/65 px-3.5 py-3 flex items-center gap-3"
          style={{
            background: isLanternNight
              ? 'linear-gradient(135deg, rgba(58,48,29,0.85), rgba(40,34,27,0.9))'
              : `linear-gradient(135deg, ${sw.gradientStart}66, ${sw.gradientEnd}40)`,
          }}
        >
          <span
            className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 border border-black/5"
            style={{ backgroundColor: sw.pillBg, color: sw.pillInk }}
          >
            <IconBadgeGlyph iconKey={cat?.iconKey ?? 'UTILITIES'} size={20} />
          </span>
          <div className="min-w-0">
            <div className="font-display text-base font-semibold text-[var(--ink)] truncate">
              Pay {rule.title}
            </div>
            <div className="text-[11px] font-medium text-[var(--muted-ink)]">
              Due {PayCycleCalculator.formatFullDate(rule.nextDueDateMillis)}
            </div>
          </div>
        </div>

        {/* Main Payment Card */}
        <div className="rounded-[22px] bg-[var(--surface-warm)]/35 border border-[var(--outline-variant)]/65 p-3.5 space-y-3">
          <div>
            <label className="block text-xs font-bold text-[var(--muted-ink)] mb-1.5">
              Payment Amount (₱)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-display text-xl text-[var(--primary)]">
                ₱
              </span>
              <input
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                required
                placeholder="0.00"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full h-12 pl-9 pr-4 rounded-2xl bg-[var(--surface-card)] border border-[var(--outline-variant)] text-xl font-bold tabular-nums text-[var(--ink)] focus:outline-2 focus:outline-[var(--primary)]"
              />
            </div>
          </div>

          {/* Payment Date */}
          <div>
            <div className="h-11 px-3.5 rounded-2xl bg-[var(--surface-card)] border border-[var(--outline-variant)] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[var(--ink)] min-w-0">
                <Calendar size={15} className="text-[var(--primary)] shrink-0" />
                <span className="truncate">
                  Payment Date • {PayCycleCalculator.formatFullDate(paymentMillis)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowCalendar((v) => !v)}
                className="text-xs font-bold text-[var(--primary)] cursor-pointer hover:underline shrink-0"
              >
                {showCalendar ? 'Done' : 'Change'}
              </button>
            </div>

            {showCalendar && (
              <CozyCalendarPicker
                valueMillis={paymentMillis}
                onSelectDate={setPaymentMillis}
                onClose={() => setShowCalendar(false)}
              />
            )}
          </div>

          {/* Pay From Wallet */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <label className="text-xs font-bold text-[var(--muted-ink)]">
                Pay From Wallet
              </label>
              {cards.length > 2 && (
                <span className="text-[10px] font-semibold text-[var(--muted-ink)]">
                  Swipe for {cards.length} wallets
                </span>
              )}
            </div>
            <div
              className={
                cards.length <= 2
                  ? `grid gap-2 ${cards.length === 2 ? 'grid-cols-2' : 'grid-cols-1'}`
                  : 'flex gap-2.5 overflow-x-auto no-scrollbar pb-0.5'
              }
            >
              {cards.map((c) => {
                const cSwatch = toPastelSwatch(c.pastelColorKey);
                const selected = cardId === c.id;
                const WalletIcon =
                  c.cardType === 'CASH'
                    ? Wallet
                    : c.cardType === 'EWALLET'
                      ? Smartphone
                      : Landmark;
                const cantPay =
                  c.balanceCentavos <= 0 ||
                  (amountCentavos > 0 && c.balanceCentavos < amountCentavos);
                return (
                  <button
                    key={c.id}
                    type="button"
                    disabled={cantPay}
                    onClick={() => setCardId(c.id)}
                    className={`${
                      cards.length > 2 ? 'shrink-0 w-[160px]' : 'w-full'
                    } rounded-2xl p-3 border text-left transition flex items-center gap-2.5 ${
                      cantPay
                        ? 'opacity-45 cursor-not-allowed bg-[var(--surface-card)] border-[var(--outline-variant)]/60'
                        : selected
                          ? 'cursor-pointer bg-[var(--primary-container)]/75 border-[var(--primary)] ring-1 ring-[var(--primary)]/35'
                          : 'cursor-pointer bg-[var(--surface-card)] border-[var(--outline-variant)]/80 hover:border-[var(--primary)]/50'
                    }`}
                  >
                    <span
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: cSwatch.pillBg, color: cSwatch.pillInk }}
                    >
                      <WalletIcon size={17} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-[var(--ink)] truncate">
                          {c.name}
                        </span>
                        {selected && (
                          <Check size={13} className="text-[var(--primary)] shrink-0" />
                        )}
                      </div>
                      <div className="text-xs font-bold text-[var(--primary)] tabular-nums mt-0.5 truncate">
                        {CurrencyFormatter.formatPeso(c.balanceCentavos)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {hasInsufficientFunds && (
              <div
                className={`mt-2.5 rounded-xl px-3 py-2 flex items-start gap-2 text-xs border ${
                  amountCentavos > 0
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
          </div>

          <input
            type="text"
            placeholder="Note / Reference (Optional, e.g., Ref #123...)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full h-11 px-3.5 rounded-2xl bg-[var(--surface-card)] border border-[var(--outline-variant)] text-sm text-[var(--ink)] focus:outline-2 focus:outline-[var(--primary)]"
          />
        </div>

        <button
          type="submit"
          disabled={!canPay}
          className="w-full h-11 rounded-full bg-[var(--primary)] text-[var(--on-primary)] font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed hover:brightness-95 active:scale-[0.99] transition"
        >
          <Sprout size={15} />
          <span>
            {amountCentavos > 0
              ? `Pay ${CurrencyFormatter.formatPeso(amountCentavos)} & Log Expense`
              : 'Pay & Log Expense'}
          </span>
        </button>
      </form>
    </ModalContainer>
  );
};

function buildGoalQuickAmounts(
  monthlyTargetCentavos: number,
  targetCentavos: number,
): number[] {
  const refCentavos =
    monthlyTargetCentavos > 0 ? monthlyTargetCentavos : Math.round(targetCentavos / 4);
  const refPesos = Math.round(refCentavos / 100);
  if (refPesos <= 800) {
    return [100, 250, 500, 750, 1000];
  }
  if (refPesos <= 6000 || monthlyTargetCentavos <= 0) {
    return [500, 1000, 2500, 3500, 5000];
  }
  const roundNice = (n: number) => Math.max(500, Math.round(n / 500) * 500);
  const raw = [
    roundNice(refPesos * 0.25),
    roundNice(refPesos * 0.5),
    roundNice(refPesos * 0.75),
    roundNice(refPesos),
    roundNice(refPesos * 1.5),
  ];
  const unique = Array.from(new Set(raw)).sort((a, b) => a - b);
  while (unique.length < 5) {
    unique.push(unique[unique.length - 1] + 1000);
  }
  return unique.slice(0, 5);
}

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
    const linked = goal.linkedCardId ? cards.find((c) => c.id === goal.linkedCardId) : undefined;
    const fundedFallback = cards.find((c) => c.balanceCentavos > 0);
    setCardId(
      linked && linked.balanceCentavos > 0
        ? linked.id
        : fundedFallback?.id ?? goal.linkedCardId ?? cards[0]?.id ?? 0,
    );
    setNote('');
  }, [open, goal, cards]);

  const amountCentavos = CurrencyFormatter.parsePesoToCentavos(amountInput) ?? 0;

  useEffect(() => {
    if (!open || !goal || isWithdraw) return;
    const current = cards.find((c) => c.id === cardId);
    const needed = amountCentavos > 0 ? amountCentavos : 1;
    if (current && current.balanceCentavos >= needed) return;
    const linked = goal.linkedCardId
      ? cards.find((c) => c.id === goal.linkedCardId && c.balanceCentavos >= needed)
      : undefined;
    const affordable = linked ?? cards.find((c) => c.balanceCentavos >= needed);
    if (affordable && affordable.id !== cardId) {
      setCardId(affordable.id);
    }
  }, [open, goal, isWithdraw, amountCentavos, cardId, cards]);

  if (!goal) return null;

  const quickAmounts = buildGoalQuickAmounts(
    goal.monthlyTargetCentavos,
    goal.targetAmountCentavos,
  );
  const selectedCard = cards.find((c) => c.id === cardId);
  const availableCentavos = selectedCard?.balanceCentavos ?? 0;
  const hasInsufficientFunds = !isWithdraw && (availableCentavos <= 0 || amountCentavos > availableCentavos);
  const exceedsGoalSaved = isWithdraw && amountCentavos > goal.currentSavedCentavos;
  const canSubmit =
    amountCentavos > 0 &&
    cardId > 0 &&
    (isWithdraw ? !exceedsGoalSaved : amountCentavos <= availableCentavos);
  const currentRatio =
    goal.targetAmountCentavos > 0
      ? Math.min(1, goal.currentSavedCentavos / goal.targetAmountCentavos)
      : 0;
  const projectedSaved = isWithdraw
    ? Math.max(0, goal.currentSavedCentavos - amountCentavos)
    : goal.currentSavedCentavos + amountCentavos;
  const projectedRatio =
    goal.targetAmountCentavos > 0
      ? Math.min(1, projectedSaved / goal.targetAmountCentavos)
      : 0;
  const currentStage = getPlantGrowthStage(currentRatio);
  const projectedStage = getPlantGrowthStage(projectedRatio);
  const projectedPct = Math.min(100, Math.round(projectedRatio * 100));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    if (isWithdraw) {
      onWithdraw(goal.id, cardId, amountCentavos, note.trim());
    } else {
      onContribute(goal.id, cardId, amountCentavos, note.trim());
    }
    onDismiss();
  };

  const sw = toPastelSwatch(goal.pastelColorKey);
  const currentPct = Math.min(100, Math.round(currentRatio * 100));

  return (
    <ModalContainer open={open} onClose={onDismiss} title="">
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Hero Plant Growth Card */}
        <div className="rounded-[24px] bg-gradient-to-br from-[#EDF7FA] via-[#F6FAEE] to-[#ECF4E6] dark:from-[#1B2B33] dark:via-[#222B23] dark:to-[#1D2820] border border-[var(--outline-variant)]/70 p-3.5 flex items-center gap-3.5">
          <div className="w-16 h-16 rounded-2xl bg-white/80 dark:bg-black/20 border border-[var(--outline-variant)]/45 flex items-center justify-center shrink-0">
            <PlantPotIllustration
              plantType={goal.plantType ?? 'SUNFLOWER'}
              progress={projectedRatio}
              size={58}
              isWatering={!isWithdraw && amountCentavos > 0}
            />
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-medium text-[var(--ink)] truncate leading-tight">
                {goal.name}
              </h3>
              <span
                className="text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0 tabular-nums"
                style={{ backgroundColor: sw.pillBg, color: sw.pillInk }}
              >
                {!isWithdraw && amountCentavos > 0 && projectedStage.stage > currentStage.stage
                  ? `${currentStage.label} → ${projectedStage.label}`
                  : `${projectedStage.label} • ${projectedPct}%`}
              </span>
            </div>

            <div className="w-full h-2 rounded-full bg-white/75 dark:bg-black/25 overflow-hidden relative">
              {!isWithdraw && amountCentavos > 0 && projectedPct > currentPct && (
                <div
                  className="absolute inset-y-0 left-0 rounded-full opacity-45 transition-all duration-300"
                  style={{ width: `${projectedPct}%`, backgroundColor: sw.chartFill }}
                />
              )}
              <div
                className="relative h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.max(2, isWithdraw ? projectedPct : currentPct)}%`,
                  backgroundColor: sw.chartFill,
                }}
              />
            </div>

            <div className="text-[11px] text-[var(--muted-ink)] tabular-nums truncate">
              {!isWithdraw && amountCentavos > 0 ? (
                projectedPct >= 100 ? (
                  <span className="font-bold text-[var(--primary)]">
                    Reaches Full Bloom! ({CurrencyFormatter.formatPesoCompact(projectedSaved)})
                  </span>
                ) : (
                  <span>
                    After watering:{' '}
                    <strong className="text-[var(--ink)]">
                      {CurrencyFormatter.formatPesoCompact(projectedSaved)}
                    </strong>{' '}
                    / {CurrencyFormatter.formatPesoCompact(goal.targetAmountCentavos)} ({projectedPct}%)
                  </span>
                )
              ) : (
                <span>
                  Saved{' '}
                  <strong className="text-[var(--ink)]">
                    {CurrencyFormatter.formatPeso(goal.currentSavedCentavos)}
                  </strong>{' '}
                  of {CurrencyFormatter.formatPesoCompact(goal.targetAmountCentavos)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Mode Switcher when goal already has savings */}
        {goal.currentSavedCentavos > 0 && (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setIsWithdraw(false)}
              className={`h-10 rounded-2xl text-xs font-bold cursor-pointer transition flex items-center justify-center gap-1.5 ${
                !isWithdraw
                  ? 'bg-[var(--primary-container)] text-[var(--on-primary-container)] border border-[var(--primary)]/35'
                  : 'bg-[var(--surface-warm)]/65 text-[var(--muted-ink)] border border-[var(--outline-variant)]/50'
              }`}
            >
              <Droplet size={13} fill="currentColor" />
              <span>Water &amp; Save</span>
            </button>
            <button
              type="button"
              onClick={() => setIsWithdraw(true)}
              className={`h-10 rounded-2xl text-xs font-bold cursor-pointer transition ${
                isWithdraw
                  ? 'bg-[var(--secondary-container)] text-[var(--on-secondary-container)] border border-[var(--secondary)]/35'
                  : 'bg-[var(--surface-warm)]/65 text-[var(--muted-ink)] border border-[var(--outline-variant)]/50'
              }`}
            >
              Withdraw to Wallet
            </button>
          </div>
        )}

        {/* Main Watering Card */}
        <div className="rounded-[22px] bg-[var(--surface-warm)]/35 border border-[var(--outline-variant)]/65 p-3.5 space-y-3">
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
                required
                placeholder="0.00"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full h-12 pl-9 pr-4 rounded-2xl bg-[var(--surface-card)] border border-[var(--outline-variant)] text-xl font-bold tabular-nums text-[var(--ink)] focus:outline-2 focus:outline-[var(--primary)]"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar mt-2 py-0.5">
              {quickAmounts.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    const cur = CurrencyFormatter.parsePesoToCentavos(amountInput) ?? 0;
                    setAmountInput(CurrencyFormatter.formatCentavosToInput(cur + p * 100));
                  }}
                  className="shrink-0 px-3 py-1.5 rounded-xl bg-[var(--surface-card)] border border-[var(--outline-variant)]/70 text-xs font-bold text-[var(--ink)] hover:bg-[var(--primary-container)] cursor-pointer tabular-nums transition whitespace-nowrap"
                >
                  +₱{p.toLocaleString()}
                </button>
              ))}
              {!isWithdraw && availableCentavos > 0 && amountCentavos > availableCentavos && (
                <button
                  type="button"
                  onClick={() =>
                    setAmountInput(CurrencyFormatter.formatCentavosToInput(availableCentavos))
                  }
                  className="shrink-0 px-3 py-1.5 rounded-xl bg-[var(--secondary-container)] text-xs font-bold text-[var(--on-secondary-container)] cursor-pointer tabular-nums whitespace-nowrap"
                >
                  Max ({CurrencyFormatter.formatPesoCompact(availableCentavos)})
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
                  className="shrink-0 px-3 py-1.5 rounded-xl bg-[var(--secondary-container)] text-xs font-bold text-[var(--on-secondary-container)] cursor-pointer tabular-nums whitespace-nowrap"
                >
                  All ({CurrencyFormatter.formatPesoCompact(goal.currentSavedCentavos)})
                </button>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <label className="text-xs font-bold text-[var(--muted-ink)]">
                {isWithdraw ? 'Return to Wallet' : 'From Wallet'}
              </label>
              {cards.length > 2 && (
                <span className="text-[10px] font-semibold text-[var(--muted-ink)]">
                  Swipe for {cards.length} wallets
                </span>
              )}
            </div>
            <div
              className={
                cards.length <= 2
                  ? `grid gap-2 ${cards.length === 2 ? 'grid-cols-2' : 'grid-cols-1'}`
                  : 'flex gap-2.5 overflow-x-auto no-scrollbar pb-0.5'
              }
            >
              {cards.map((c) => {
                const cSwatch = toPastelSwatch(c.pastelColorKey);
                const selected = cardId === c.id;
                const WalletIcon =
                  c.cardType === 'CASH'
                    ? Wallet
                    : c.cardType === 'EWALLET'
                      ? Smartphone
                      : Landmark;
                const cantPay =
                  !isWithdraw &&
                  (c.balanceCentavos <= 0 ||
                    (amountCentavos > 0 && c.balanceCentavos < amountCentavos));
                return (
                  <button
                    key={c.id}
                    type="button"
                    disabled={cantPay}
                    onClick={() => setCardId(c.id)}
                    className={`${
                      cards.length > 2 ? 'shrink-0 w-[160px]' : 'w-full'
                    } rounded-2xl p-3 border text-left transition flex items-center gap-2.5 ${
                      cantPay
                        ? 'opacity-45 cursor-not-allowed bg-[var(--surface-card)] border-[var(--outline-variant)]/60'
                        : selected
                          ? 'cursor-pointer bg-[var(--primary-container)]/75 border-[var(--primary)] ring-1 ring-[var(--primary)]/35'
                          : 'cursor-pointer bg-[var(--surface-card)] border-[var(--outline-variant)]/80 hover:border-[var(--primary)]/50'
                    }`}
                  >
                    <span
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: cSwatch.pillBg, color: cSwatch.pillInk }}
                    >
                      <WalletIcon size={17} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-[var(--ink)] truncate">
                          {c.name}
                        </span>
                        {selected && (
                          <Check size={13} className="text-[var(--primary)] shrink-0" />
                        )}
                      </div>
                      <div className="text-xs font-bold text-[var(--primary)] tabular-nums mt-0.5 truncate">
                        {CurrencyFormatter.formatPeso(c.balanceCentavos)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {!isWithdraw && hasInsufficientFunds && (
              <div
                className={`mt-2.5 rounded-xl px-3 py-2 flex items-start gap-2 text-xs border ${
                  amountCentavos > 0
                    ? 'bg-[var(--error-container)]/70 border-[var(--error)]/30 text-[var(--on-error-container)]'
                    : 'bg-[var(--tertiary-container)]/60 border-[var(--tertiary)]/30 text-[var(--on-tertiary-container)]'
                }`}
              >
                <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                <span>
                  {availableCentavos <= 0
                    ? `${selectedCard?.name ?? 'This wallet'} has ₱0 available. Add money to a wallet first before watering.`
                    : `Not enough balance in ${selectedCard?.name ?? 'this wallet'} (${CurrencyFormatter.formatPeso(availableCentavos)} available).`}
                </span>
              </div>
            )}

            {exceedsGoalSaved && (
              <div className="mt-2.5 rounded-xl bg-[var(--error-container)]/75 border border-[var(--error)]/30 px-3 py-2 flex items-start gap-2 text-xs text-[var(--on-error-container)]">
                <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                <span>
                  Cannot withdraw more than saved ({CurrencyFormatter.formatPeso(goal.currentSavedCentavos)}).
                </span>
              </div>
            )}
          </div>

          <input
            type="text"
            placeholder="Note (Optional, e.g., Weekly allowance save)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full h-11 px-3.5 rounded-2xl bg-[var(--surface-card)] border border-[var(--outline-variant)] text-sm text-[var(--ink)] focus:outline-2 focus:outline-[var(--primary)]"
          />
        </div>

        <button
          type="submit"
          disabled={!canSubmit}
          className="w-full h-11 rounded-full bg-[var(--primary)] text-[var(--on-primary)] font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed hover:brightness-95 active:scale-[0.99] transition"
        >
          {!isWithdraw && <Droplet size={15} fill="currentColor" />}
          <span>{isWithdraw ? 'Return Funds to Wallet' : 'Water & Save'}</span>
        </button>
      </form>
    </ModalContainer>
  );
};



// ---------------------------------------------------------------------------
// Recurring Rule Editor Sheet
// ---------------------------------------------------------------------------

const BILL_QUICK_CHIPS: {
  title: string;
  kind: BillKind;
  categoryHint: string;
}[] = [
  { title: 'Rent', kind: 'COMMON', categoryHint: 'rent' },
  { title: 'Electricity', kind: 'UTILITY', categoryHint: 'electric' },
  { title: 'Water', kind: 'UTILITY', categoryHint: 'electric' },
  { title: 'Internet', kind: 'UTILITY', categoryHint: 'mobile' },
  { title: 'Subscription', kind: 'SUBSCRIPTION', categoryHint: 'leisure' },
];

const BILL_KIND_CARDS: {
  key: BillKind;
  label: string;
  Icon: React.FC<{ size?: number }>;
}[] = [
  { key: 'COMMON', label: 'Common', Icon: ReceiptText },
  { key: 'UTILITY', label: 'Utility', Icon: Zap },
  { key: 'SUBSCRIPTION', label: 'Sub', Icon: RefreshCw },
  { key: 'INSTALLMENT', label: 'Terms', Icon: CreditCard },
];

const BILL_FREQUENCY_OPTIONS: { key: RecurringFrequency; label: string }[] = [
  { key: 'MONTHLY', label: 'Monthly' },
  { key: 'SEMI_MONTHLY', label: 'Semi-Monthly' },
  { key: 'WEEKLY', label: 'Weekly' },
  { key: 'YEARLY', label: 'Yearly' },
];

export const RecurringRuleEditorSheet: React.FC<{
  open: boolean;
  editingRule: RecurringRule | null;
  initialPreset?: { title: string; categoryHint?: string; billKind?: BillKind } | null;
  cards: BankCard[];
  categories: Category[];
  onDismiss: () => void;
  onSave: (rule: Omit<RecurringRule, 'id'> & { id?: number }) => void;
  onDelete: (ruleId: number) => void;
}> = ({ open, editingRule, initialPreset, cards, categories, onDismiss, onSave, onDelete }) => {
  const [title, setTitle] = useState('');
  const [billKind, setBillKind] = useState<BillKind>('COMMON');
  const [amountInput, setAmountInput] = useState('');
  const [isVariableAmount, setIsVariableAmount] = useState(false);
  const [cardId, setCardId] = useState<number>(cards[0]?.id ?? 0);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [frequency, setFrequency] = useState<RecurringFrequency>('MONTHLY');
  const [dayOfMonthPrimary, setDayOfMonthPrimary] = useState<number>(() => new Date().getDate());
  const [dayOfMonthSecondary, setDayOfMonthSecondary] = useState<number>(30);
  const [nextDueMillis, setNextDueMillis] = useState<number>(() =>
    PayCycleCalculator.startOfDay(Date.now()),
  );
  const [showDueCalendar, setShowDueCalendar] = useState(false);
  const [colorKey, setColorKey] = useState<PastelColorKey>('BUTTERCREAM');

  const expenseCategories = categories.filter((c) => c.type === 'EXPENSE');

  useEffect(() => {
    if (!open) return;
    setShowDueCalendar(false);
    if (editingRule) {
      setTitle(editingRule.title);
      setBillKind(editingRule.billKind ?? 'COMMON');
      setAmountInput(
        editingRule.amountCentavos > 0
          ? CurrencyFormatter.formatCentavosToInput(editingRule.amountCentavos)
          : '',
      );
      setIsVariableAmount(editingRule.isVariableAmount ?? false);
      setCardId(editingRule.cardId || cards[0]?.id || 0);
      setCategoryId(editingRule.categoryId ?? null);
      setFrequency(editingRule.frequency);
      setDayOfMonthPrimary(editingRule.dayOfMonthPrimary);
      setDayOfMonthSecondary(editingRule.dayOfMonthSecondary ?? 30);
      setNextDueMillis(editingRule.nextDueDateMillis);
      setColorKey((editingRule.pastelColorKey as PastelColorKey) || 'BUTTERCREAM');
    } else {
      const hint = initialPreset?.categoryHint?.toLowerCase() ?? '';
      const matchedCat = hint
        ? categories.find((c) => c.type === 'EXPENSE' && c.name.toLowerCase().includes(hint))
        : undefined;
      setTitle(initialPreset?.title ?? '');
      setBillKind(initialPreset?.billKind ?? 'COMMON');
      setAmountInput('');
      setIsVariableAmount(false);
      setCardId(cards[0]?.id ?? 0);
      setCategoryId(matchedCat?.id ?? null);
      setFrequency('MONTHLY');
      const todayMillis = PayCycleCalculator.startOfDay(Date.now());
      setDayOfMonthPrimary(new Date(todayMillis).getDate());
      setDayOfMonthSecondary(30);
      setNextDueMillis(todayMillis);
      setColorKey((matchedCat?.pastelColorKey as PastelColorKey) || 'BUTTERCREAM');
    }
  }, [open, editingRule, initialPreset, cards, categories]);

  const applyQuickChip = (chip: (typeof BILL_QUICK_CHIPS)[number]) => {
    setTitle(chip.title);
    setBillKind(chip.kind);
    const matched = expenseCategories.find((c) =>
      c.name.toLowerCase().includes(chip.categoryHint),
    );
    if (matched) {
      setCategoryId(matched.id);
      setColorKey((matched.pastelColorKey as PastelColorKey) || 'BUTTERCREAM');
    }
  };

  const amountCentavos = CurrencyFormatter.parsePesoToCentavos(amountInput) ?? 0;
  const canSave = title.trim() !== '' && cardId > 0 && (isVariableAmount || amountCentavos > 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;
    const dueDateObj = new Date(nextDueMillis);
    const dueDay = dueDateObj.getDate();
    onSave({
      id: editingRule?.id,
      title: title.trim(),
      type: 'EXPENSE',
      amountCentavos,
      cardId,
      categoryId,
      billKind,
      isVariableAmount,
      pastelColorKey: colorKey,
      frequency,
      dayOfMonthPrimary:
        frequency === 'SEMI_MONTHLY'
          ? dayOfMonthPrimary
          : (editingRule?.dayOfMonthPrimary ?? dueDay),
      dayOfMonthSecondary: frequency === 'SEMI_MONTHLY' ? dayOfMonthSecondary : null,
      isEndOfMonthSecondary: false,
      nextDueDateMillis: nextDueMillis,
      autoPost: editingRule?.autoPost ?? false,
      isActive: editingRule?.isActive ?? true,
    });
    onDismiss();
  };

  const isLanternNight =
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark');

  return (
    <ModalContainer open={open} onClose={onDismiss} title="">
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Cozy Bill Envelope Banner */}
        <div
          className={`rounded-2xl border px-3.5 py-2.5 flex items-center gap-3 ${
            isLanternNight
              ? 'bg-[#2C2418]/90 border-[#5E4B2B]/60'
              : 'bg-gradient-to-r from-[#F9F9EA] to-[#EEF7EC] border-[#DCE5D5]'
          }`}
        >
          <GhibliSpiritMascot isLanternNight={isLanternNight} mood="CALM" size={34} />
          <div className="min-w-0">
            <div className="font-display text-base font-semibold text-[var(--ink)] leading-tight">
              {editingRule ? 'Edit Bill Envelope' : 'New Bill Envelope'}
            </div>
            <div className="text-[11px] text-[var(--muted-ink)] truncate">
              Keep utilities, subs &amp; plans in quiet order
            </div>
          </div>
        </div>

        {/* Quick Bill Starters */}
        {!editingRule && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <span className="text-xs font-semibold text-[var(--muted-ink)] shrink-0 mr-0.5">
              Quick:
            </span>
            {BILL_QUICK_CHIPS.map((chip) => (
              <button
                key={chip.title}
                type="button"
                onClick={() => applyQuickChip(chip)}
                className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer transition ${
                  title === chip.title
                    ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                    : 'bg-[var(--surface-card)] border-[var(--outline-variant)]/80 text-[var(--ink)] hover:border-[var(--primary)]'
                }`}
              >
                {chip.title}
              </button>
            ))}
          </div>
        )}

        {/* 4 Bill Type Cards */}
        <div className="grid grid-cols-4 gap-2">
          {BILL_KIND_CARDS.map(({ key, label, Icon }) => {
            const active = billKind === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setBillKind(key)}
                className={`rounded-2xl py-2.5 px-1 border flex flex-col items-center justify-center gap-1 cursor-pointer transition ${
                  active
                    ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                    : 'bg-[var(--surface-card)] border-[var(--outline-variant)]/70 text-[var(--muted-ink)] hover:border-[var(--primary)]/50'
                }`}
              >
                <Icon size={16} />
                <span className="text-[11px] font-bold">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Main Bill Card */}
        <div className="rounded-[22px] bg-[var(--surface-warm)]/35 border border-[var(--outline-variant)]/65 p-3.5 space-y-3">
          <input
            type="text"
            required
            placeholder="Bill Name"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full h-11 px-3.5 rounded-2xl bg-[var(--surface-card)] border border-[var(--outline-variant)] text-sm font-semibold text-[var(--ink)] focus:outline-2 focus:outline-[var(--primary)]"
          />

          <input
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            required={!isVariableAmount}
            placeholder={isVariableAmount ? 'Estimated Amount (₱, Optional)' : 'Amount Due (₱)'}
            value={amountInput}
            onChange={(e) => setAmountInput(e.target.value)}
            className="w-full h-11 px-3.5 rounded-2xl bg-[var(--surface-card)] border border-[var(--outline-variant)] text-sm font-bold tabular-nums text-[var(--ink)] focus:outline-2 focus:outline-[var(--primary)]"
          />

          {/* Due Date Row */}
          <div>
            <div className="h-11 px-3.5 rounded-2xl bg-[var(--surface-card)] border border-[var(--outline-variant)] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[var(--ink)] min-w-0">
                <Calendar size={15} className="text-[var(--primary)] shrink-0" />
                <span className="truncate">Due {PayCycleCalculator.formatFullDate(nextDueMillis)}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowDueCalendar((v) => !v)}
                className="text-xs font-bold text-[var(--primary)] cursor-pointer hover:underline shrink-0"
              >
                {showDueCalendar ? 'Done' : 'Change'}
              </button>
            </div>

            {showDueCalendar && (
              <CozyCalendarPicker
                valueMillis={nextDueMillis}
                onSelectDate={setNextDueMillis}
                onClose={() => setShowDueCalendar(false)}
              />
            )}
          </div>

          {/* Frequency Pills */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
            {BILL_FREQUENCY_OPTIONS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setFrequency(key)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition ${
                  frequency === key
                    ? 'bg-[#D8EFF8] border-[#BEE2F1] text-[#143345] dark:bg-[var(--secondary-container)] dark:border-[var(--secondary)]/50 dark:text-[var(--on-secondary-container)]'
                    : 'bg-[var(--surface-card)] border-[var(--outline-variant)]/80 text-[var(--ink)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Variable Amount Switch */}
          <label className="flex items-center justify-between gap-3 pt-1 cursor-pointer">
            <div className="min-w-0">
              <div className="text-xs font-bold text-[var(--ink)]">
                Amount changes every bill
              </div>
              <div className="text-[11px] text-[var(--muted-ink)] leading-snug">
                Turn on for electricity, water, or cards so you can enter the exact total when paying
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isVariableAmount}
              onClick={() => setIsVariableAmount((v) => !v)}
              className={`relative w-11 h-6 rounded-full border transition shrink-0 cursor-pointer ${
                isVariableAmount
                  ? 'bg-[var(--primary)] border-[var(--primary)]'
                  : 'bg-[var(--surface-warm)] border-[var(--outline)]/50'
              }`}
            >
              <span
                className={`block w-4.5 h-4.5 rounded-full transition-transform ${
                  isVariableAmount
                    ? 'translate-x-5.5 bg-[var(--on-primary)]'
                    : 'translate-x-0.5 bg-[var(--muted-ink)]/70'
                }`}
              />
            </button>
          </label>

          {/* Semi-Monthly Two Due Day Pickers */}
          {frequency === 'SEMI_MONTHLY' && (
            <div className="pt-2 border-t border-[var(--outline-variant)]/45">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--outline-variant)]/75 px-3 py-2.5 flex flex-col items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-[var(--muted-ink)]">
                    1st Due Day
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setDayOfMonthPrimary((d) => Math.max(1, d - 1))}
                      disabled={dayOfMonthPrimary <= 1}
                      aria-label="Decrease 1st due day"
                      className="w-7 h-7 rounded-full hover:bg-[var(--surface-warm)] flex items-center justify-center text-[var(--ink)] disabled:opacity-35 cursor-pointer transition"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="min-w-[24px] text-center text-sm font-bold tabular-nums text-[var(--ink)]">
                      {dayOfMonthPrimary}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDayOfMonthPrimary((d) => Math.min(31, d + 1))}
                      disabled={dayOfMonthPrimary >= 31}
                      aria-label="Increase 1st due day"
                      className="w-7 h-7 rounded-full hover:bg-[var(--surface-warm)] flex items-center justify-center text-[var(--ink)] disabled:opacity-35 cursor-pointer transition"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--outline-variant)]/75 px-3 py-2.5 flex flex-col items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-[var(--muted-ink)]">
                    2nd Due Day
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setDayOfMonthSecondary((d) => Math.max(1, d - 1))}
                      disabled={dayOfMonthSecondary <= 1}
                      aria-label="Decrease 2nd due day"
                      className="w-7 h-7 rounded-full hover:bg-[var(--surface-warm)] flex items-center justify-center text-[var(--ink)] disabled:opacity-35 cursor-pointer transition"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="min-w-[24px] text-center text-sm font-bold tabular-nums text-[var(--ink)]">
                      {dayOfMonthSecondary}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDayOfMonthSecondary((d) => Math.min(31, d + 1))}
                      disabled={dayOfMonthSecondary >= 31}
                      aria-label="Increase 2nd due day"
                      className="w-7 h-7 rounded-full hover:bg-[var(--surface-warm)] flex items-center justify-center text-[var(--ink)] disabled:opacity-35 cursor-pointer transition"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Envelope Tint Pastel Slider */}
        <PastelColorSlider
          label="Envelope Tint"
          value={colorKey}
          onChange={setColorKey}
        />

        <button
          type="submit"
          disabled={!canSave}
          className="w-full h-11 rounded-full bg-[var(--primary)] text-[var(--on-primary)] font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45 hover:brightness-95 active:scale-[0.99] transition"
        >
          <Sprout size={15} />
          <span>{editingRule ? 'Save Changes' : 'Save to Ledger'}</span>
        </button>

        {editingRule && (
          <button
            type="button"
            onClick={() => {
              onDelete(editingRule.id);
              onDismiss();
            }}
            className="w-full h-10 rounded-full border border-[var(--error)]/40 text-[var(--error)] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[var(--error-container)]/35"
          >
            <Trash2 size={15} />
            Delete Bill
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
  onSendTestNotification?: () => void;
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
  onClearLedgerRecords,
  onResetAllSanctuaryData,
}) => {
  const [draft, setDraft] = useState<PayCycleConfig>(config);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(0);

  useEffect(() => {
    if (!open) return;
    setDraft(config);
    setShowResetConfirm(false);
  }, [open, config]);

  const updateAndSave = (next: PayCycleConfig) => {
    setDraft(next);
    onSaveConfig(next);
  };

  return (
    <>
      <ModalContainer open={open} onClose={onDismiss}>
        <div className="space-y-3.5">
          {/* Poko Sanctuary Header */}
          <div
            className={`relative rounded-[22px] border px-4 py-3 flex items-center gap-3.5 overflow-hidden shadow-sm ${
              isLanternNight
                ? 'bg-gradient-to-r from-[#1F1910] via-[#1B1D21] to-[#131C26] border-[#4A3C22]/85'
                : 'bg-gradient-to-r from-[#EDF7EA] via-[#F4FBF1] to-[#E7F4F2] border-[#CFE4C9]'
            }`}
          >
            {isLanternNight && (
              <div className="pointer-events-none absolute inset-0">
                <span className="absolute top-2.5 left-14 w-1.5 h-1.5 rounded-full bg-[#FFE28A]/80 blur-[0.5px]" />
                <span className="absolute bottom-3 right-14 w-1.5 h-1.5 rounded-full bg-[#FFD266]/70 blur-[0.5px]" />
                <span className="absolute top-4 right-8 w-1 h-1 rounded-full bg-[#FFF3C4]/60" />
              </div>
            )}
            <GhibliSpiritMascot
              isLanternNight={isLanternNight}
              mood={isLanternNight ? 'COZY_NIGHT' : 'HAPPY'}
              size={42}
            />
            <div className="relative min-w-0">
              <div className="font-display text-lg font-medium text-[var(--ink)] leading-tight">
                Komorebi Settings
              </div>
              <div className="text-xs text-[var(--muted-ink)] mt-0.5">
                {isLanternNight
                  ? 'Lantern Night • Warm twilight calm'
                  : 'Meadow Day • Sunlit parchment calm'}
              </div>
            </div>
          </div>

          {/* Atmosphere & Alerts */}
          <div className="rounded-[22px] bg-[var(--surface-warm)]/65 border border-[var(--outline-variant)]/60 overflow-hidden">
            <div className="px-4 pt-3.5 pb-1 text-xs font-bold text-[var(--primary)]">
              Atmosphere &amp; Alerts
            </div>

            <div className="divide-y divide-[var(--outline-variant)]/45">
              {/* Lantern Night Switch */}
              <div
                onClick={() => {
                  const next = !isLanternNight;
                  setDraft((d) => ({ ...d, darkModeEnabled: next }));
                  onToggleDarkMode(next);
                }}
                className="flex items-center justify-between gap-3 px-4 py-3 cursor-pointer hover:bg-[var(--surface-warm)]/90 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[var(--primary-container)] text-[var(--on-primary-container)] flex items-center justify-center shrink-0">
                    {isLanternNight ? <Moon size={16} /> : <Sun size={16} />}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[var(--ink)]">Lantern Night Theme</div>
                    <div className="text-xs text-[var(--muted-ink)] leading-snug">
                      {isLanternNight
                        ? 'Glowing amber lamp & fireflies'
                        : 'Sunlit leaves & meadow breeze'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isLanternNight}
                  aria-label="Toggle Lantern Night Theme"
                  onClick={(e) => {
                    e.stopPropagation();
                    const next = !isLanternNight;
                    setDraft((d) => ({ ...d, darkModeEnabled: next }));
                    onToggleDarkMode(next);
                  }}
                  className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 border ${
                    isLanternNight
                      ? 'bg-[var(--primary)] border-[var(--primary)]'
                      : 'bg-[var(--surface-card)] border-[var(--outline-variant)]'
                  }`}
                >
                  <span
                    className={`block w-4.5 h-4.5 rounded-full transition-transform ${
                      isLanternNight
                        ? 'translate-x-5.5 bg-[var(--on-primary)]'
                        : 'translate-x-0.5 bg-[var(--muted-ink)]/70'
                    }`}
                  />
                </button>
              </div>

              {/* Phone Reminders */}
              <div className="px-4 py-3 space-y-2.5">
                <div
                  onClick={() =>
                    updateAndSave({ ...draft, notificationsEnabled: !draft.notificationsEnabled })
                  }
                  className="flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-[var(--secondary-container)] text-[var(--on-secondary-container)] flex items-center justify-center shrink-0">
                      <Bell size={16} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[var(--ink)]">Phone Reminders</div>
                      <div className="text-xs text-[var(--muted-ink)] leading-snug">
                        Bill due dates &amp; gentle check-ins
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={draft.notificationsEnabled}
                    aria-label="Toggle Phone Reminders"
                    onClick={(e) => {
                      e.stopPropagation();
                      updateAndSave({ ...draft, notificationsEnabled: !draft.notificationsEnabled });
                    }}
                    className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 border ${
                      draft.notificationsEnabled
                        ? 'bg-[var(--primary)] border-[var(--primary)]'
                        : 'bg-[var(--surface-card)] border-[var(--outline-variant)]'
                    }`}
                  >
                    <span
                      className={`block w-4.5 h-4.5 rounded-full transition-transform ${
                        draft.notificationsEnabled
                          ? 'translate-x-5.5 bg-[var(--on-primary)]'
                          : 'translate-x-0.5 bg-[var(--muted-ink)]/70'
                      }`}
                    />
                  </button>
                </div>

                {draft.notificationsEnabled && (
                  <div className="grid grid-cols-2 gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => updateAndSave({ ...draft, reminderHour: 9 })}
                      className={`py-2 px-3 rounded-full text-xs font-bold cursor-pointer border transition inline-flex items-center justify-center gap-1.5 ${
                        draft.reminderHour === 9
                          ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                          : 'bg-[var(--surface-card)] border-[var(--outline-variant)] text-[var(--muted-ink)] hover:border-[var(--primary)]/50'
                      }`}
                    >
                      <Sun size={13} />
                      <span>Morning • 9 AM</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateAndSave({ ...draft, reminderHour: 20 })}
                      className={`py-2 px-3 rounded-full text-xs font-bold cursor-pointer border transition inline-flex items-center justify-center gap-1.5 ${
                        draft.reminderHour === 20
                          ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                          : 'bg-[var(--surface-card)] border-[var(--outline-variant)] text-[var(--muted-ink)] hover:border-[var(--primary)]/50'
                      }`}
                    >
                      <Moon size={13} />
                      <span>Lantern • 8 PM</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Season Atmosphere */}
              <div className="px-4 py-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-[var(--ink)]">Season Petals</div>
                  <div className="text-[11px] text-[var(--muted-ink)]">
                    Falling leaves, sakura, maple &amp; snow
                  </div>
                </div>
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {(Object.keys(SEASON_THEME_LABELS) as SeasonTheme[]).map((key) => {
                    const active = (draft.seasonTheme ?? 'SUMMER') === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => updateAndSave({ ...draft, seasonTheme: key })}
                        className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-bold border cursor-pointer transition ${
                          active
                            ? 'bg-[var(--primary-container)] border-[var(--primary)] text-[var(--on-primary-container)]'
                            : 'bg-[var(--surface-card)] border-[var(--outline-variant)] text-[var(--muted-ink)] hover:border-[var(--primary)]/50'
                        }`}
                      >
                        {SEASON_THEME_LABELS[key]}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Sanctuary Tools */}
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => {
                onDismiss();
                onOpenCategories();
              }}
              className="flex flex-col items-center justify-center gap-2 rounded-[22px] bg-[var(--surface-warm)]/65 border border-[var(--outline-variant)]/60 py-3.5 px-2 text-xs font-bold text-[var(--ink)] hover:border-[var(--primary)] transition cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-[var(--secondary-container)] text-[var(--on-secondary-container)] flex items-center justify-center">
                <FolderOpen size={17} />
              </div>
              <span>Categories</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onDismiss();
                onOpenWelcome();
              }}
              className="flex flex-col items-center justify-center gap-2 rounded-[22px] bg-[var(--surface-warm)]/65 border border-[var(--outline-variant)]/60 py-3.5 px-2 text-xs font-bold text-[var(--ink)] hover:border-[var(--primary)] transition cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-[var(--primary-container)] text-[var(--on-primary-container)] flex items-center justify-center">
                <BookOpen size={17} />
              </div>
              <span>Summary Book</span>
            </button>
            <button
              type="button"
              onClick={() => setShowResetConfirm(true)}
              className="flex flex-col items-center justify-center gap-2 rounded-[22px] bg-[var(--error-container)]/30 border border-[var(--error)]/30 py-3.5 px-2 text-xs font-bold text-[var(--error)] hover:bg-[var(--error-container)]/50 transition cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-[var(--error-container)] text-[var(--error)] flex items-center justify-center">
                <RotateCcw size={17} />
              </div>
              <span>Start Fresh</span>
            </button>
          </div>

          <PWAInstallButton variant="card" />

          {/* Poetic Quote + Lester Bucag Tribute */}
          <button
            type="button"
            onClick={() => setQuoteIdx((i) => (i + 1) % POETIC_QUOTES.length)}
            className={`w-full text-left rounded-[22px] border p-4 cursor-pointer transition relative overflow-hidden ${
              isLanternNight
                ? 'bg-gradient-to-br from-[#1C1A16] via-[#181B20] to-[#131B22] border-[#4A3C22]/70 hover:border-[var(--primary)]/60'
                : 'bg-[var(--surface-warm)]/55 border-[var(--outline-variant)]/60 hover:border-[var(--primary)]/50'
            }`}
          >
            <p className="font-display italic text-xs text-[var(--ink)] leading-relaxed">
              “{POETIC_QUOTES[quoteIdx]}”
            </p>
            <div className="mt-2.5 pt-2 border-t border-[var(--outline-variant)]/40 flex items-center justify-between text-[11px] text-[var(--muted-ink)]">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Sprout size={13} className="text-[var(--primary)]" />
                Crafted by <strong className="text-[var(--ink)] font-bold">Lester Bucag</strong>
              </span>
              <span className="text-[10px] font-bold text-[var(--primary)]">Tap for note</span>
            </div>
          </button>

          <button
            type="button"
            onClick={onDismiss}
            className="w-full h-12 rounded-2xl bg-[var(--primary)] text-[var(--on-primary)] font-bold text-sm shadow-sm hover:brightness-95 transition cursor-pointer inline-flex items-center justify-center gap-1.5"
          >
            <Check size={16} />
            <span>Done</span>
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
            {[
              { value: 1000, label: '₱1k' },
              { value: 2500, label: '₱2,500' },
              { value: 5000, label: '₱5k' },
              { value: 10000, label: '₱10k' },
              { value: 15000, label: '₱15k' },
              { value: 20000, label: '₱20k' },
            ].map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => setInput(String(p.value))}
                className="px-3 py-1.5 rounded-full bg-[var(--surface-warm)] text-xs font-bold text-[var(--ink)] cursor-pointer tabular-nums hover:bg-[var(--primary-container)] transition"
              >
                {p.label}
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

// ---------------------------------------------------------------------------
// In-App Notification Bell / Inbox Sheet
// ---------------------------------------------------------------------------

export const NotificationInboxSheet: React.FC<{
  open: boolean;
  isLanternNight: boolean;
  hasUnread: boolean;
  recurringRules: RecurringRule[];
  transactions: LedgerTransaction[];
  goals: SavingsGoal[];
  categories: Category[];
  payCycleConfig: PayCycleConfig;
  spentTodayCentavos: number;
  totalLiquidBalanceCentavos: number;
  onDismiss: () => void;
  onPayBill: (rule: RecurringRule) => void;
  onMarkAllRead: () => void;
}> = ({
  open,
  isLanternNight,
  hasUnread,
  recurringRules,
  transactions,
  goals,
  categories,
  payCycleConfig,
  spentTodayCentavos,
  totalLiquidBalanceCentavos,
  onDismiss,
  onPayBill,
  onMarkAllRead,
}) => {
  const todayStart = PayCycleCalculator.startOfDay(Date.now());
  const upcomingBills = recurringRules
    .filter((r) => r.isActive && r.type === 'EXPENSE')
    .map((rule) => ({
      rule,
      daysUntil: Math.ceil((rule.nextDueDateMillis - todayStart) / 86_400_000),
    }))
    .filter((item) => item.daysUntil <= 7)
    .sort((a, b) => a.daysUntil - b.daysUntil);

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const thisMonthExpense = transactions
    .filter((tx) => tx.type === 'EXPENSE' && tx.timestampMillis >= monthStart)
    .reduce((acc, tx) => acc + tx.amountCentavos, 0);

  const monthByCat = new Map<number, number>();
  transactions.forEach((tx) => {
    if (tx.type === 'EXPENSE' && tx.categoryId && tx.timestampMillis >= monthStart) {
      monthByCat.set(tx.categoryId, (monthByCat.get(tx.categoryId) ?? 0) + tx.amountCentavos);
    }
  });

  const guideAlerts: { id: string; title: string; detail: string; isOver: boolean }[] = [];
  if (payCycleConfig.monthlyBudgetCentavos > 0) {
    const pct = Math.round((thisMonthExpense / payCycleConfig.monthlyBudgetCentavos) * 100);
    if (pct >= 80) {
      guideAlerts.push({
        id: 'monthly-guide',
        title: pct > 100 ? 'Monthly Spending Guide exceeded' : 'Nearing Monthly Spending Guide',
        detail: `${CurrencyFormatter.formatPesoCompact(thisMonthExpense)} of ${CurrencyFormatter.formatPesoCompact(payCycleConfig.monthlyBudgetCentavos)} (${pct}%)`,
        isOver: pct > 100,
      });
    }
  }

  const categoryLimits = payCycleConfig.categoryLimitsCentavos ?? {};
  Object.entries(categoryLimits).forEach(([catIdStr, limitCentavos]) => {
    if (!limitCentavos || limitCentavos <= 0) return;
    const catId = Number(catIdStr);
    const spent = monthByCat.get(catId) ?? 0;
    const pct = Math.round((spent / limitCentavos) * 100);
    if (pct >= 80) {
      const catName = categories.find((c) => c.id === catId)?.name ?? 'Category';
      guideAlerts.push({
        id: `cat-${catId}`,
        title: pct > 100 ? `${catName} soft cap exceeded` : `${catName} nearing soft cap`,
        detail: `${CurrencyFormatter.formatPesoCompact(spent)} of ${CurrencyFormatter.formatPesoCompact(limitCentavos)} (${pct}%)`,
        isOver: pct > 100,
      });
    }
  });

  const activeGoal = goals.find((g) => !g.isCompleted);
  const goalPct = activeGoal
    ? Math.min(
        100,
        Math.round(
          (activeGoal.currentSavedCentavos / Math.max(1, activeGoal.targetAmountCentavos)) * 100,
        ),
      )
    : null;

  return (
    <ModalContainer open={open} onClose={onDismiss} title="">
      <div className="space-y-4">
        {/* Poko Inbox Header */}
        <div
          className={`rounded-[22px] border px-4 py-3 flex items-center justify-between gap-3 ${
            isLanternNight
              ? 'bg-gradient-to-r from-[#1F1910] via-[#1B1D21] to-[#131C26] border-[#4A3C22]/85'
              : 'bg-gradient-to-r from-[#EDF7EA] via-[#F4FBF1] to-[#E7F4F2] border-[#CFE4C9]'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <GhibliSpiritMascot
              isLanternNight={isLanternNight}
              mood={isLanternNight ? 'COZY_NIGHT' : 'HAPPY'}
              size={38}
            />
            <div className="min-w-0">
              <div className="font-display text-base font-medium text-[var(--ink)]">
                Sanctuary Reminders
              </div>
              <div className="text-[11px] text-[var(--muted-ink)]">
                Bills due, spending caps &amp; daily check-in
              </div>
            </div>
          </div>
          {hasUnread && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="shrink-0 rounded-full bg-[var(--primary-container)] text-[var(--on-primary-container)] px-3 py-1 text-[11px] font-bold cursor-pointer hover:brightness-95"
            >
              Mark Read
            </button>
          )}
        </div>

        {/* Upcoming & Overdue Bills */}
        <div className="rounded-[22px] bg-[var(--surface-warm)]/50 border border-[var(--outline-variant)]/60 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--ink)] flex items-center gap-1.5">
              <ReceiptText size={14} className="text-[var(--primary)]" />
              Upcoming Bills (Next 7d)
            </span>
            <span className="text-[11px] font-bold text-[var(--muted-ink)]">
              {upcomingBills.length} item{upcomingBills.length === 1 ? '' : 's'}
            </span>
          </div>

          {upcomingBills.length === 0 ? (
            <p className="text-xs text-[var(--muted-ink)] py-1">
              Clear skies — no bills due in the next 7 days.
            </p>
          ) : (
            <div className="space-y-2">
              {upcomingBills.map(({ rule, daysUntil }) => {
                const timing =
                  daysUntil < 0
                    ? 'Overdue'
                    : daysUntil === 0
                      ? 'Due Today'
                      : daysUntil === 1
                        ? 'Tomorrow'
                        : `In ${daysUntil}d`;
                return (
                  <div
                    key={rule.id}
                    className="rounded-2xl bg-[var(--surface-card)] border border-[var(--outline-variant)]/65 px-3 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-[var(--ink)] truncate">
                          {rule.title}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            daysUntil <= 0
                              ? 'bg-[var(--error-container)] text-[var(--on-error-container)]'
                              : 'bg-[var(--tertiary-container)] text-[var(--on-tertiary-container)]'
                          }`}
                        >
                          {timing}
                        </span>
                      </div>
                      <div className="text-[11px] text-[var(--muted-ink)] tabular-nums mt-0.5">
                        {rule.isVariableAmount && rule.amountCentavos === 0
                          ? 'Variable'
                          : CurrencyFormatter.formatPeso(rule.amountCentavos)}{' '}
                        • {PayCycleCalculator.formatShortDate(rule.nextDueDateMillis)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onDismiss();
                        onPayBill(rule);
                      }}
                      className="h-8 px-3 rounded-full bg-[var(--primary)] text-[var(--on-primary)] text-[11px] font-bold shrink-0 cursor-pointer hover:brightness-95"
                    >
                      Pay
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Spending Guide Alerts */}
        {guideAlerts.length > 0 && (
          <div className="rounded-[22px] bg-[var(--surface-warm)]/50 border border-[var(--outline-variant)]/60 p-3.5 space-y-2">
            <div className="text-xs font-bold text-[var(--ink)] flex items-center gap-1.5">
              <AlertTriangle size={14} className="text-[var(--tertiary)]" />
              Spending Guide Watch
            </div>
            {guideAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`rounded-2xl px-3 py-2 border text-xs ${
                  alert.isOver
                    ? 'bg-[var(--error-container)]/45 border-[var(--error)]/30 text-[var(--ink)]'
                    : 'bg-[var(--tertiary-container)]/45 border-[var(--tertiary)]/30 text-[var(--ink)]'
                }`}
              >
                <div className="font-bold">{alert.title}</div>
                <div className="text-[11px] text-[var(--muted-ink)] tabular-nums mt-0.5">
                  {alert.detail}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Daily Check-In Snapshot */}
        <div className="rounded-[22px] bg-[var(--surface-warm)]/50 border border-[var(--outline-variant)]/60 p-3.5 space-y-2">
          <div className="text-xs font-bold text-[var(--ink)] flex items-center gap-1.5">
            <Bell size={14} className="text-[var(--primary)]" />
            Today&apos;s Calm Check-In
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl bg-[var(--surface-card)] px-3 py-2 border border-[var(--outline-variant)]/50">
              <div className="text-[10px] text-[var(--muted-ink)]">Spent Today</div>
              <div className="font-bold text-[var(--ink)] tabular-nums mt-0.5">
                {CurrencyFormatter.formatPeso(spentTodayCentavos)}
              </div>
            </div>
            <div className="rounded-xl bg-[var(--surface-card)] px-3 py-2 border border-[var(--outline-variant)]/50">
              <div className="text-[10px] text-[var(--muted-ink)]">Total Balance</div>
              <div className="font-bold text-[var(--ink)] tabular-nums mt-0.5">
                {CurrencyFormatter.formatPesoCompact(totalLiquidBalanceCentavos)}
              </div>
            </div>
          </div>
          {activeGoal && goalPct !== null && (
            <div className="text-[11px] text-[var(--muted-ink)] pt-0.5">
              Savings Garden: <strong className="text-[var(--ink)]">{activeGoal.name}</strong> is{' '}
              <strong className="text-[var(--primary)]">{goalPct}%</strong> grown.
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="w-full h-11 rounded-full bg-[var(--primary)] text-[var(--on-primary)] font-bold text-sm cursor-pointer hover:brightness-95 transition"
        >
          Close
        </button>
      </div>
    </ModalContainer>
  );
};

