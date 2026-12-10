import {
  BankCard,
  Category,
  GoalSplitAllocation,
  LedgerTransaction,
  PayCycleConfig,
  RecurringRule,
  SavingsGoal,
} from '../types/models';
import { defaultPayCycleConfig, PayCycleCalculator } from '../domain/payCycleCalculator';

const STORAGE_KEY = 'komorebi_budget_sanctuary_v1';

export interface PersistedLedgerData {
  nextId: number;
  cards: BankCard[];
  categories: Category[];
  transactions: LedgerTransaction[];
  goals: SavingsGoal[];
  recurringRules: RecurringRule[];
  payCycleConfig: PayCycleConfig;
}

export function defaultEmployeeCategories(startId = 1): Category[] {
  const defs: Array<Omit<Category, 'id'>> = [
    { name: 'Commute & Grab', type: 'EXPENSE', iconKey: 'COMMUTE', pastelColorKey: 'SKY_BREEZE', isDefault: true, sortOrder: 1 },
    { name: 'Lunch & Coffee', type: 'EXPENSE', iconKey: 'COFFEE', pastelColorKey: 'PEACH_HONEY', isDefault: true, sortOrder: 2 },
    { name: 'Groceries', type: 'EXPENSE', iconKey: 'GROCERIES', pastelColorKey: 'SAGE_MIST', isDefault: true, sortOrder: 3 },
    { name: 'Rent & Home', type: 'EXPENSE', iconKey: 'HOME', pastelColorKey: 'CLAY_TERRACOTTA', isDefault: true, sortOrder: 4 },
    { name: 'Electricity & Water', type: 'EXPENSE', iconKey: 'UTILITIES', pastelColorKey: 'BUTTERCREAM', isDefault: true, sortOrder: 5 },
    { name: 'Mobile & Fiber', type: 'EXPENSE', iconKey: 'MOBILE', pastelColorKey: 'LAVENDER_DEW', isDefault: true, sortOrder: 6 },
    { name: 'Work & Gear', type: 'EXPENSE', iconKey: 'WORK', pastelColorKey: 'SEAFOAM_MINT', isDefault: true, sortOrder: 7 },
    { name: 'Healthcare', type: 'EXPENSE', iconKey: 'HEALTH', pastelColorKey: 'SAKURA_BLUSH', isDefault: true, sortOrder: 8 },
    { name: 'Dining & Treats', type: 'EXPENSE', iconKey: 'DINING', pastelColorKey: 'PEACH_HONEY', isDefault: true, sortOrder: 9 },
    { name: 'Family Support', type: 'EXPENSE', iconKey: 'FAMILY', pastelColorKey: 'SAKURA_BLUSH', isDefault: true, sortOrder: 10 },
    { name: 'Shopping', type: 'EXPENSE', iconKey: 'SHOPPING', pastelColorKey: 'LAVENDER_DEW', isDefault: true, sortOrder: 11 },
    { name: 'Leisure & Films', type: 'EXPENSE', iconKey: 'LEISURE', pastelColorKey: 'SKY_BREEZE', isDefault: true, sortOrder: 12 },
    { name: 'Allowance', type: 'INCOME', iconKey: 'WALLET', pastelColorKey: 'SAGE_MIST', isDefault: true, sortOrder: 18 },
    { name: 'Card Top-Up / Refund', type: 'INCOME', iconKey: 'SPARKLE', pastelColorKey: 'SKY_BREEZE', isDefault: true, sortOrder: 19 },
    { name: 'Gift & Cash-In', type: 'INCOME', iconKey: 'BONUS', pastelColorKey: 'PEACH_HONEY', isDefault: true, sortOrder: 20 },
    { name: 'Salary', type: 'INCOME', iconKey: 'SALARY', pastelColorKey: 'BUTTERCREAM', isDefault: true, sortOrder: 21 },
    { name: 'Side Hustle', type: 'INCOME', iconKey: 'FREELANCE', pastelColorKey: 'SEAFOAM_MINT', isDefault: true, sortOrder: 22 },
  ];
  return defs.map((c, idx) => ({ ...c, id: startId + idx }));
}

export function defaultCashWallet(id: number): BankCard {
  return {
    id,
    name: 'Cash on Hand',
    bankLabel: 'Cash',
    cardType: 'CASH',
    lastFour: '',
    balanceCentavos: 0,
    pastelColorKey: 'BUTTERCREAM',
    isArchived: false,
    createdAtMillis: Date.now(),
  };
}

export function createInitialLedgerData(): PersistedLedgerData {
  const categories = defaultEmployeeCategories(1);
  const cashWallet = defaultCashWallet(100);
  return {
    nextId: 101,
    cards: [cashWallet],
    categories,
    transactions: [],
    goals: [],
    recurringRules: [],
    payCycleConfig: defaultPayCycleConfig(),
  };
}

export function loadLedgerData(): PersistedLedgerData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialLedgerData();
      saveLedgerData(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<PersistedLedgerData>;
    const defaults = createInitialLedgerData();
    const loadedCategories =
      Array.isArray(parsed.categories) && parsed.categories.length > 0
        ? parsed.categories
        : defaults.categories;
    let nextIdCounter = typeof parsed.nextId === 'number' ? parsed.nextId : 1000;
    const categories = [...loadedCategories];
    if (!categories.some((c) => c.type === 'INCOME' && c.name.toLowerCase() === 'allowance')) {
      categories.push({
        id: nextIdCounter++,
        name: 'Allowance',
        type: 'INCOME',
        iconKey: 'WALLET',
        pastelColorKey: 'SAGE_MIST',
        isDefault: true,
        sortOrder: 18,
      });
    }
    if (!categories.some((c) => c.type === 'INCOME' && c.name.toLowerCase().includes('gift'))) {
      categories.push({
        id: nextIdCounter++,
        name: 'Gift & Cash-In',
        type: 'INCOME',
        iconKey: 'BONUS',
        pastelColorKey: 'PEACH_HONEY',
        isDefault: true,
        sortOrder: 20,
      });
    }
    const cards = Array.isArray(parsed.cards) ? parsed.cards : defaults.cards;
    return {
      nextId: nextIdCounter,
      cards,
      categories,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      goals: Array.isArray(parsed.goals) ? parsed.goals : [],
      recurringRules: Array.isArray(parsed.recurringRules) ? parsed.recurringRules : [],
      payCycleConfig: { ...defaultPayCycleConfig(), ...(parsed.payCycleConfig ?? {}) },
    };
  } catch {
    const initial = createInitialLedgerData();
    saveLedgerData(initial);
    return initial;
  }
}

export function saveLedgerData(data: PersistedLedgerData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota errors gracefully
  }
}

function adjustCardBalance(cards: BankCard[], cardId: number, delta: number): BankCard[] {
  return cards.map((c) =>
    c.id === cardId ? { ...c, balanceCentavos: c.balanceCentavos + delta } : c,
  );
}

function reverseTransactionImpact(
  state: PersistedLedgerData,
  tx: LedgerTransaction,
): PersistedLedgerData {
  let cards = state.cards;
  let goals = state.goals;

  switch (tx.type) {
    case 'INCOME':
      cards = adjustCardBalance(cards, tx.cardId, -tx.amountCentavos);
      if (tx.goalId) {
        goals = goals.map((g) => {
          if (g.id !== tx.goalId) return g;
          const restored = g.currentSavedCentavos + tx.amountCentavos;
          return {
            ...g,
            currentSavedCentavos: restored,
            isCompleted: restored >= g.targetAmountCentavos,
          };
        });
      }
      break;
    case 'EXPENSE':
      cards = adjustCardBalance(cards, tx.cardId, tx.amountCentavos);
      break;
    case 'TRANSFER':
      cards = adjustCardBalance(cards, tx.cardId, tx.amountCentavos);
      if (tx.toCardId) {
        cards = adjustCardBalance(cards, tx.toCardId, -tx.amountCentavos);
      }
      break;
    case 'GOAL_CONTRIBUTION':
      cards = adjustCardBalance(cards, tx.cardId, tx.amountCentavos);
      if (tx.goalId) {
        goals = goals.map((g) => {
          if (g.id !== tx.goalId) return g;
          const reverted = Math.max(0, g.currentSavedCentavos - tx.amountCentavos);
          return {
            ...g,
            currentSavedCentavos: reverted,
            isCompleted: reverted >= g.targetAmountCentavos,
          };
        });
      }
      break;
  }

  return { ...state, cards, goals };
}

function applyTransactionImpact(
  state: PersistedLedgerData,
  tx: LedgerTransaction,
): PersistedLedgerData {
  let cards = state.cards;
  let goals = state.goals;

  switch (tx.type) {
    case 'INCOME':
      cards = adjustCardBalance(cards, tx.cardId, tx.amountCentavos);
      if (tx.goalId) {
        goals = goals.map((g) => {
          if (g.id !== tx.goalId) return g;
          const updatedSaved = Math.max(0, g.currentSavedCentavos - tx.amountCentavos);
          return {
            ...g,
            currentSavedCentavos: updatedSaved,
            isCompleted: updatedSaved >= g.targetAmountCentavos,
          };
        });
      }
      break;
    case 'EXPENSE':
      cards = adjustCardBalance(cards, tx.cardId, -tx.amountCentavos);
      break;
    case 'TRANSFER':
      cards = adjustCardBalance(cards, tx.cardId, -tx.amountCentavos);
      if (tx.toCardId) {
        cards = adjustCardBalance(cards, tx.toCardId, tx.amountCentavos);
      }
      break;
    case 'GOAL_CONTRIBUTION':
      cards = adjustCardBalance(cards, tx.cardId, -tx.amountCentavos);
      if (tx.goalId) {
        goals = goals.map((g) => {
          if (g.id !== tx.goalId) return g;
          const updatedSaved = g.currentSavedCentavos + tx.amountCentavos;
          return {
            ...g,
            currentSavedCentavos: updatedSaved,
            isCompleted: updatedSaved >= g.targetAmountCentavos,
          };
        });
      }
      break;
  }

  return { ...state, cards, goals };
}

export const LedgerOperations = {
  saveBankCard(state: PersistedLedgerData, card: Omit<BankCard, 'id'> & { id?: number }): PersistedLedgerData {
    if (!card.id || card.id === 0) {
      const id = state.nextId;
      const newCard: BankCard = { ...card, id };
      return { ...state, nextId: id + 1, cards: [...state.cards, newCard] };
    }
    return {
      ...state,
      cards: state.cards.map((c) => (c.id === card.id ? { ...card, id: card.id } : c)),
    };
  },

  archiveCard(state: PersistedLedgerData, cardId: number): PersistedLedgerData {
    return {
      ...state,
      cards: state.cards.map((c) => (c.id === cardId ? { ...c, isArchived: true } : c)),
    };
  },

  saveCategory(
    state: PersistedLedgerData,
    cat: Omit<Category, 'id'> & { id?: number },
  ): { nextState: PersistedLedgerData; savedId: number } {
    if (!cat.id || cat.id === 0) {
      const id = state.nextId;
      const created: Category = { ...cat, id };
      return {
        nextState: { ...state, nextId: id + 1, categories: [...state.categories, created] },
        savedId: id,
      };
    }
    return {
      nextState: {
        ...state,
        categories: state.categories.map((c) => (c.id === cat.id ? { ...cat, id: cat.id } : c)),
      },
      savedId: cat.id,
    };
  },

  deleteCategory(state: PersistedLedgerData, categoryId: number): PersistedLedgerData {
    return {
      ...state,
      categories: state.categories.filter((c) => c.id !== categoryId),
    };
  },

  recordDeposit(
    state: PersistedLedgerData,
    params: {
      cardId: number;
      amountCentavos: number;
      categoryId: number | null;
      note: string;
      isPaycheck: boolean;
      timestampMillis: number;
      goalSplits?: GoalSplitAllocation[];
      deductSplitsFromCard?: boolean;
    },
  ): PersistedLedgerData {
    if (params.amountCentavos <= 0) return state;
    let nextId = state.nextId;
    let cards = adjustCardBalance(state.cards, params.cardId, params.amountCentavos);
    const newTxs: LedgerTransaction[] = [
      {
        id: nextId++,
        type: 'INCOME',
        amountCentavos: params.amountCentavos,
        cardId: params.cardId,
        categoryId: params.categoryId,
        note: params.note.trim(),
        timestampMillis: params.timestampMillis,
        isPaycheck: params.isPaycheck,
      },
    ];

    let goals = state.goals;
    const deduct = params.deductSplitsFromCard ?? true;
    for (const split of params.goalSplits ?? []) {
      if (split.amountCentavos <= 0) continue;
      const goal = goals.find((g) => g.id === split.goalId);
      if (!goal) continue;
      if (deduct) {
        const currentCardBalance =
          cards.find((c) => c.id === params.cardId)?.balanceCentavos ?? 0;
        if (currentCardBalance < split.amountCentavos) continue;
        cards = adjustCardBalance(cards, params.cardId, -split.amountCentavos);
      }
      const newSaved = goal.currentSavedCentavos + split.amountCentavos;
      goals = goals.map((g) =>
        g.id === goal.id
          ? {
              ...g,
              currentSavedCentavos: newSaved,
              isCompleted: newSaved >= g.targetAmountCentavos,
            }
          : g,
      );
      newTxs.push({
        id: nextId++,
        type: 'GOAL_CONTRIBUTION',
        amountCentavos: split.amountCentavos,
        cardId: params.cardId,
        goalId: goal.id,
        note: params.note.trim()
          ? `${params.note.trim()} · ${goal.name}`
          : `Payday split to ${goal.name}`,
        timestampMillis: params.timestampMillis,
        isPaycheck: params.isPaycheck,
      });
    }

    return {
      ...state,
      nextId,
      cards,
      goals,
      transactions: [...newTxs.reverse(), ...state.transactions].sort(
        (a, b) => b.timestampMillis - a.timestampMillis,
      ),
    };
  },

  recordExpense(
    state: PersistedLedgerData,
    params: {
      cardId: number;
      amountCentavos: number;
      categoryId: number | null;
      note: string;
      timestampMillis: number;
    },
  ): PersistedLedgerData {
    if (params.amountCentavos <= 0) return state;
    const card = state.cards.find((c) => c.id === params.cardId);
    if (!card || card.balanceCentavos < params.amountCentavos) return state;
    const id = state.nextId;
    const tx: LedgerTransaction = {
      id,
      type: 'EXPENSE',
      amountCentavos: params.amountCentavos,
      cardId: params.cardId,
      categoryId: params.categoryId,
      note: params.note.trim(),
      timestampMillis: params.timestampMillis,
      isPaycheck: false,
    };
    return {
      ...state,
      nextId: id + 1,
      cards: adjustCardBalance(state.cards, params.cardId, -params.amountCentavos),
      transactions: [tx, ...state.transactions].sort(
        (a, b) => b.timestampMillis - a.timestampMillis,
      ),
    };
  },

  recordTransfer(
    state: PersistedLedgerData,
    params: {
      fromCardId: number;
      toCardId: number;
      amountCentavos: number;
      note: string;
      timestampMillis: number;
    },
  ): PersistedLedgerData {
    if (params.amountCentavos <= 0 || params.fromCardId === params.toCardId) return state;
    const fromCard = state.cards.find((c) => c.id === params.fromCardId);
    const toCard = state.cards.find((c) => c.id === params.toCardId);
    if (!fromCard || !toCard || fromCard.balanceCentavos < params.amountCentavos) return state;
    const id = state.nextId;
    let cards = adjustCardBalance(state.cards, params.fromCardId, -params.amountCentavos);
    cards = adjustCardBalance(cards, params.toCardId, params.amountCentavos);
    const tx: LedgerTransaction = {
      id,
      type: 'TRANSFER',
      amountCentavos: params.amountCentavos,
      cardId: params.fromCardId,
      toCardId: params.toCardId,
      note: params.note.trim(),
      timestampMillis: params.timestampMillis,
      isPaycheck: false,
    };
    return {
      ...state,
      nextId: id + 1,
      cards,
      transactions: [tx, ...state.transactions].sort(
        (a, b) => b.timestampMillis - a.timestampMillis,
      ),
    };
  },

  updateTransaction(state: PersistedLedgerData, updated: LedgerTransaction): PersistedLedgerData {
    if (updated.amountCentavos <= 0) return state;
    const previous = state.transactions.find((t) => t.id === updated.id);
    if (!previous) return state;
    const reverted = reverseTransactionImpact(state, previous);
    const applied = applyTransactionImpact(reverted, updated);
    return {
      ...applied,
      transactions: applied.transactions
        .map((t) => (t.id === updated.id ? updated : t))
        .sort((a, b) => b.timestampMillis - a.timestampMillis),
    };
  },

  deleteTransaction(
    state: PersistedLedgerData,
    transactionId: number,
  ): { nextState: PersistedLedgerData; deleted: LedgerTransaction | null } {
    const existing = state.transactions.find((t) => t.id === transactionId);
    if (!existing) return { nextState: state, deleted: null };
    const reverted = reverseTransactionImpact(state, existing);
    return {
      nextState: {
        ...reverted,
        transactions: reverted.transactions.filter((t) => t.id !== transactionId),
      },
      deleted: existing,
    };
  },

  restoreTransaction(state: PersistedLedgerData, tx: LedgerTransaction): PersistedLedgerData {
    const applied = applyTransactionImpact(state, tx);
    return {
      ...applied,
      transactions: [tx, ...applied.transactions].sort(
        (a, b) => b.timestampMillis - a.timestampMillis,
      ),
    };
  },

  saveGoal(state: PersistedLedgerData, goal: Omit<SavingsGoal, 'id'> & { id?: number }): PersistedLedgerData {
    const normalizedCompleted = goal.currentSavedCentavos >= goal.targetAmountCentavos;
    if (!goal.id || goal.id === 0) {
      const id = state.nextId;
      const created: SavingsGoal = { ...goal, id, isCompleted: normalizedCompleted };
      return { ...state, nextId: id + 1, goals: [...state.goals, created] };
    }
    return {
      ...state,
      goals: state.goals.map((g) =>
        g.id === goal.id ? { ...goal, id: goal.id, isCompleted: normalizedCompleted } : g,
      ),
    };
  },

  deleteGoal(state: PersistedLedgerData, goalId: number): PersistedLedgerData {
    return { ...state, goals: state.goals.filter((g) => g.id !== goalId) };
  },

  contributeToGoal(
    state: PersistedLedgerData,
    goalId: number,
    cardId: number,
    amountCentavos: number,
    note: string,
    timestampMillis = Date.now(),
  ): PersistedLedgerData {
    if (amountCentavos <= 0) return state;
    const goal = state.goals.find((g) => g.id === goalId);
    if (!goal) return state;
    const card = state.cards.find((c) => c.id === cardId);
    if (!card || card.balanceCentavos < amountCentavos) return state;
    const id = state.nextId;
    const newSaved = goal.currentSavedCentavos + amountCentavos;
    const tx: LedgerTransaction = {
      id,
      type: 'GOAL_CONTRIBUTION',
      amountCentavos,
      cardId,
      goalId,
      note: note.trim() || `Saved for ${goal.name}`,
      timestampMillis,
      isPaycheck: false,
    };
    return {
      ...state,
      nextId: id + 1,
      cards: adjustCardBalance(state.cards, cardId, -amountCentavos),
      goals: state.goals.map((g) =>
        g.id === goalId
          ? {
              ...g,
              currentSavedCentavos: newSaved,
              isCompleted: newSaved >= g.targetAmountCentavos,
            }
          : g,
      ),
      transactions: [tx, ...state.transactions].sort(
        (a, b) => b.timestampMillis - a.timestampMillis,
      ),
    };
  },

  withdrawFromGoal(
    state: PersistedLedgerData,
    goalId: number,
    cardId: number,
    amountCentavos: number,
    note: string,
    timestampMillis = Date.now(),
  ): { nextState: PersistedLedgerData; withdrawn: number } {
    if (amountCentavos <= 0) return { nextState: state, withdrawn: 0 };
    const goal = state.goals.find((g) => g.id === goalId);
    if (!goal) return { nextState: state, withdrawn: 0 };
    const actual = Math.min(amountCentavos, goal.currentSavedCentavos);
    if (actual <= 0) return { nextState: state, withdrawn: 0 };
    const id = state.nextId;
    const newSaved = Math.max(0, goal.currentSavedCentavos - actual);
    const tx: LedgerTransaction = {
      id,
      type: 'INCOME',
      amountCentavos: actual,
      cardId,
      goalId,
      note: note.trim() || `Used from ${goal.name}`,
      timestampMillis,
      isPaycheck: false,
    };
    return {
      nextState: {
        ...state,
        nextId: id + 1,
        cards: adjustCardBalance(state.cards, cardId, actual),
        goals: state.goals.map((g) =>
          g.id === goalId
            ? {
                ...g,
                currentSavedCentavos: newSaved,
                isCompleted: newSaved >= g.targetAmountCentavos,
              }
            : g,
        ),
        transactions: [tx, ...state.transactions].sort(
          (a, b) => b.timestampMillis - a.timestampMillis,
        ),
      },
      withdrawn: actual,
    };
  },

  harvestGoal(
    state: PersistedLedgerData,
    goalId: number,
    cardId: number,
    note = '',
    timestampMillis = Date.now(),
  ): { nextState: PersistedLedgerData; harvested: number } {
    const goal = state.goals.find((g) => g.id === goalId);
    if (!goal || goal.currentSavedCentavos <= 0) {
      return { nextState: state, harvested: 0 };
    }
    const actual = goal.currentSavedCentavos;
    const id = state.nextId;
    const tx: LedgerTransaction = {
      id,
      type: 'INCOME',
      amountCentavos: actual,
      cardId,
      goalId,
      note: note.trim() || `Harvested "${goal.name}"`,
      timestampMillis,
      isPaycheck: false,
    };
    return {
      nextState: {
        ...state,
        nextId: id + 1,
        cards: adjustCardBalance(state.cards, cardId, actual),
        goals: state.goals.map((g) =>
          g.id === goalId
            ? {
                ...g,
                currentSavedCentavos: 0,
                isCompleted: true,
                isHarvested: true,
                harvestedCentavos: (g.harvestedCentavos ?? 0) + actual,
              }
            : g,
        ),
        transactions: [tx, ...state.transactions].sort(
          (a, b) => b.timestampMillis - a.timestampMillis,
        ),
      },
      harvested: actual,
    };
  },

  saveRecurringRule(
    state: PersistedLedgerData,
    rule: Omit<RecurringRule, 'id'> & { id?: number },
  ): PersistedLedgerData {
    if (!rule.id || rule.id === 0) {
      const id = state.nextId;
      return {
        ...state,
        nextId: id + 1,
        recurringRules: [...state.recurringRules, { ...rule, id }],
      };
    }
    return {
      ...state,
      recurringRules: state.recurringRules.map((r) =>
        r.id === rule.id ? { ...rule, id: rule.id } : r,
      ),
    };
  },

  toggleRecurringRule(state: PersistedLedgerData, ruleId: number): PersistedLedgerData {
    return {
      ...state,
      recurringRules: state.recurringRules.map((r) =>
        r.id === ruleId ? { ...r, isActive: !r.isActive } : r,
      ),
    };
  },

  deleteRecurringRule(state: PersistedLedgerData, ruleId: number): PersistedLedgerData {
    return {
      ...state,
      recurringRules: state.recurringRules.filter((r) => r.id !== ruleId),
    };
  },

  postRecurringRuleNow(
    state: PersistedLedgerData,
    ruleId: number,
    overrides?: {
      cardId?: number;
      amountCentavos?: number;
      timestampMillis?: number;
      note?: string;
    },
  ): PersistedLedgerData {
    const rule = state.recurringRules.find((r) => r.id === ruleId);
    if (!rule) return state;
    const resolvedAmount = overrides?.amountCentavos ?? rule.amountCentavos;
    if (resolvedAmount <= 0) return state;
    const resolvedCardId = overrides?.cardId ?? rule.cardId;
    const resolvedTimestamp = overrides?.timestampMillis ?? Date.now();
    const trimmedExtra = overrides?.note?.trim() ?? '';
    const resolvedNote = trimmedExtra ? `${rule.title} • ${trimmedExtra}` : rule.title;

    const id = state.nextId;
    const delta = rule.type === 'INCOME' ? resolvedAmount : -resolvedAmount;
    const tx: LedgerTransaction = {
      id,
      type: rule.type,
      amountCentavos: resolvedAmount,
      cardId: resolvedCardId,
      categoryId: rule.categoryId ?? null,
      note: resolvedNote,
      timestampMillis: resolvedTimestamp,
      recurringRuleId: rule.id,
      isPaycheck: rule.type === 'INCOME',
    };
    const nextDue = PayCycleCalculator.advanceRecurringDueDate(
      rule.nextDueDateMillis,
      rule.frequency,
      rule.dayOfMonthPrimary,
      rule.dayOfMonthSecondary,
      rule.isEndOfMonthSecondary,
    );
    return {
      ...state,
      nextId: id + 1,
      cards: adjustCardBalance(state.cards, resolvedCardId, delta),
      transactions: [tx, ...state.transactions].sort(
        (a, b) => b.timestampMillis - a.timestampMillis,
      ),
      recurringRules: state.recurringRules.map((r) =>
        r.id === rule.id ? { ...r, nextDueDateMillis: nextDue } : r,
      ),
    };
  },

  skipRecurringRuleCycle(state: PersistedLedgerData, ruleId: number): PersistedLedgerData {
    return {
      ...state,
      recurringRules: state.recurringRules.map((r) => {
        if (r.id !== ruleId) return r;
        const nextDue = PayCycleCalculator.advanceRecurringDueDate(
          r.nextDueDateMillis,
          r.frequency,
          r.dayOfMonthPrimary,
          r.dayOfMonthSecondary,
          r.isEndOfMonthSecondary,
        );
        return { ...r, nextDueDateMillis: nextDue };
      }),
    };
  },

  processAutoPostRecurringRules(
    state: PersistedLedgerData,
    nowMillis = Date.now(),
  ): { nextState: PersistedLedgerData; postedCount: number } {
    const endOfToday = PayCycleCalculator.endOfDay(nowMillis);
    let nextId = state.nextId;
    let cards = state.cards;
    const newTxs: LedgerTransaction[] = [];
    let postedCount = 0;

    const updatedRules = state.recurringRules.map((rule) => {
      if (!rule.isActive || !rule.autoPost || rule.nextDueDateMillis > endOfToday) {
        return rule;
      }
      let cursorDue = rule.nextDueDateMillis;
      let guard = 0;
      while (cursorDue <= endOfToday && guard < 24) {
        const delta = rule.type === 'INCOME' ? rule.amountCentavos : -rule.amountCentavos;
        cards = adjustCardBalance(cards, rule.cardId, delta);
        newTxs.push({
          id: nextId++,
          type: rule.type,
          amountCentavos: rule.amountCentavos,
          cardId: rule.cardId,
          categoryId: rule.categoryId ?? null,
          note: rule.title,
          timestampMillis: cursorDue,
          recurringRuleId: rule.id,
          isPaycheck: rule.type === 'INCOME',
        });
        cursorDue = PayCycleCalculator.advanceRecurringDueDate(
          cursorDue,
          rule.frequency,
          rule.dayOfMonthPrimary,
          rule.dayOfMonthSecondary,
          rule.isEndOfMonthSecondary,
        );
        postedCount++;
        guard++;
      }
      return { ...rule, nextDueDateMillis: cursorDue };
    });

    if (postedCount === 0) {
      return { nextState: state, postedCount: 0 };
    }

    return {
      nextState: {
        ...state,
        nextId,
        cards,
        recurringRules: updatedRules,
        transactions: [...newTxs, ...state.transactions].sort(
          (a, b) => b.timestampMillis - a.timestampMillis,
        ),
      },
      postedCount,
    };
  },

  clearLedgerRecords(state: PersistedLedgerData): PersistedLedgerData {
    return {
      ...state,
      transactions: [],
      cards: state.cards.map((c) => ({ ...c, balanceCentavos: 0 })),
      goals: state.goals.map((g) => ({ ...g, currentSavedCentavos: 0, isCompleted: false })),
    };
  },

  resetAllSanctuaryData(state: PersistedLedgerData): PersistedLedgerData {
    const categories = defaultEmployeeCategories(1);
    const cashWallet = defaultCashWallet(100);
    return {
      nextId: 101,
      cards: [cashWallet],
      categories,
      transactions: [],
      goals: [],
      recurringRules: [],
      payCycleConfig: { ...state.payCycleConfig, monthlyBudgetCentavos: 0 },
    };
  },
};
