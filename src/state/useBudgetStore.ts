import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AnalyticsPeriod,
  AnalyticsSnapshot,
  BankCard,
  Category,
  CategoryType,
  GoalSplitAllocation,
  KomorebiToastEvent,
  LedgerFilterState,
  LedgerTransaction,
  PayCycleConfig,
  PayCycleWindow,
  PokoMood,
  RecurringRule,
  SavingsGoal,
  TransactionType,
} from '../types/models';
import { AnalyticsEngine } from '../domain/analyticsEngine';
import { CurrencyFormatter } from '../domain/currencyFormatter';
import { PayCycleCalculator } from '../domain/payCycleCalculator';
import {
  LedgerOperations,
  loadLedgerData,
  PersistedLedgerData,
  saveLedgerData,
} from '../storage/ledgerStore';

export interface BudgetUiState {
  cards: BankCard[];
  categories: Category[];
  transactions: LedgerTransaction[];
  filteredTransactions: LedgerTransaction[];
  goals: SavingsGoal[];
  recurringRules: RecurringRule[];
  pendingConfirmationRules: RecurringRule[];
  payCycleConfig: PayCycleConfig;
  payCycleWindow: PayCycleWindow;
  totalLiquidBalanceCentavos: number;
  cashBalanceCentavos: number;
  bankCardsBalanceCentavos: number;
  upcomingRecurringExpenseBeforePaydayCentavos: number;
  safeToSpendCentavos: number;
  currentCycleIncomeCentavos: number;
  currentCycleExpenseCentavos: number;
  spentTodayCentavos: number;
  thisMonthExpenseCentavos: number;
  ledgerFilter: LedgerFilterState;
  analyticsPeriod: AnalyticsPeriod;
  analyticsCardId: number | null;
  analyticsSnapshot: AnalyticsSnapshot;
}

const DEFAULT_FILTER: LedgerFilterState = {
  searchQuery: '',
  selectedCardId: null,
  selectedCategoryId: null,
  selectedType: null,
};

export function useBudgetStore() {
  const [data, setData] = useState<PersistedLedgerData>(() => {
    const loaded = loadLedgerData();
    const { nextState } = LedgerOperations.processAutoPostRecurringRules(loaded);
    if (nextState !== loaded) saveLedgerData(nextState);
    return nextState;
  });

  const [filter, setFilter] = useState<LedgerFilterState>(DEFAULT_FILTER);
  const [analyticsPeriod, setAnalyticsPeriod] = useState<AnalyticsPeriod>('CURRENT_PAY_CYCLE');
  const [analyticsCardId, setAnalyticsCardId] = useState<number | null>(null);
  const [activeToast, setActiveToast] = useState<KomorebiToastEvent | null>(null);
  const [celebrationBurstKey, setCelebrationBurstKey] = useState(0);
  const lastDeletedTxRef = useRef<LedgerTransaction | null>(null);
  const toastIdRef = useRef(1);
  const toastTimerRef = useRef<number | null>(null);

  const emitToast = useCallback(
    (
      message: string,
      options?: { isCelebration?: boolean; mood?: PokoMood; canUndo?: boolean },
    ) => {
      const id = toastIdRef.current++;
      const isCelebration = options?.isCelebration ?? false;
      const mood = options?.mood ?? 'CALM';
      const canUndo = options?.canUndo ?? false;

      setActiveToast({ id, message, isCelebration, mood, canUndo });
      if (isCelebration) {
        setCelebrationBurstKey((k) => k + 1);
      }

      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        setActiveToast((cur) => (cur?.id === id ? null : cur));
      }, canUndo ? 4500 : 2800);
    },
    [],
  );

  const dismissToast = useCallback(() => {
    setActiveToast(null);
  }, []);

  // Persist whenever data changes
  useEffect(() => {
    saveLedgerData(data);
  }, [data]);

  // Sync `.dark` class on <html> and <meta name="theme-color"> for Lantern Night / iOS Safari
  useEffect(() => {
    const root = document.documentElement;
    if (data.payCycleConfig.darkModeEnabled) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        data.payCycleConfig.darkModeEnabled ? '#111319' : '#FBF7EE',
      );
    }
  }, [data.payCycleConfig.darkModeEnabled]);

  const updateData = useCallback((updater: (prev: PersistedLedgerData) => PersistedLedgerData) => {
    setData((prev) => updater(prev));
  }, []);

  const uiState: BudgetUiState = useMemo(() => {
    const now = Date.now();
    const endOfToday = PayCycleCalculator.endOfDay(now);
    const activeCards = data.cards.filter((c) => !c.isArchived);
    const config = data.payCycleConfig;
    const window = PayCycleCalculator.computeCurrentWindow(config, now);

    const liquidCardsTotal = activeCards.reduce((acc, c) => acc + c.balanceCentavos, 0);
    const cashTotal = activeCards
      .filter((c) => c.cardType === 'CASH')
      .reduce((acc, c) => acc + c.balanceCentavos, 0);
    const bankTotal = liquidCardsTotal - cashTotal;

    const pendingConfirm = data.recurringRules.filter(
      (r) => r.isActive && !r.autoPost && r.nextDueDateMillis <= endOfToday,
    );

    const upcomingBillsBeforePayday = data.recurringRules
      .filter(
        (r) =>
          r.isActive && r.type === 'EXPENSE' && r.nextDueDateMillis <= window.nextPaydayMillis,
      )
      .reduce((acc, r) => acc + r.amountCentavos, 0);

    const safeToSpend = Math.max(0, liquidCardsTotal - upcomingBillsBeforePayday);

    const startOfToday = PayCycleCalculator.startOfDay(now);
    const spentToday = data.transactions
      .filter(
        (tx) =>
          tx.type === 'EXPENSE' &&
          tx.timestampMillis >= startOfToday &&
          tx.timestampMillis <= endOfToday,
      )
      .reduce((acc, tx) => acc + tx.amountCentavos, 0);

    const monthStart = PayCycleCalculator.monthStart(now);
    const monthEnd = PayCycleCalculator.monthEnd(now);
    const thisMonthExpense = data.transactions
      .filter(
        (tx) =>
          tx.type === 'EXPENSE' &&
          tx.timestampMillis >= monthStart &&
          tx.timestampMillis <= monthEnd,
      )
      .reduce((acc, tx) => acc + tx.amountCentavos, 0);

    const cycleTxs = data.transactions.filter(
      (tx) => tx.timestampMillis >= window.startMillis && tx.timestampMillis <= window.endMillis,
    );
    const cycleIncome = cycleTxs
      .filter((tx) => tx.type === 'INCOME' && !tx.goalId)
      .reduce((acc, tx) => acc + tx.amountCentavos, 0);
    const cycleExpense = cycleTxs
      .filter((tx) => tx.type === 'EXPENSE')
      .reduce((acc, tx) => acc + tx.amountCentavos, 0);

    const categoryMap = new Map<number, Category>();
    data.categories.forEach((c) => categoryMap.set(c.id, c));
    const cardMap = new Map<number, BankCard>();
    activeCards.forEach((c) => cardMap.set(c.id, c));

    const query = filter.searchQuery.trim().toLowerCase();
    const filteredTransactions = data.transactions.filter((tx) => {
      const matchesCard =
        filter.selectedCardId === null ||
        tx.cardId === filter.selectedCardId ||
        tx.toCardId === filter.selectedCardId;
      const matchesCat =
        filter.selectedCategoryId === null || tx.categoryId === filter.selectedCategoryId;
      const matchesType = filter.selectedType === null || tx.type === filter.selectedType;
      const catName = tx.categoryId ? categoryMap.get(tx.categoryId)?.name.toLowerCase() ?? '' : '';
      const cardName = cardMap.get(tx.cardId)?.name.toLowerCase() ?? '';
      const matchesQuery =
        !query ||
        tx.note.toLowerCase().includes(query) ||
        catName.includes(query) ||
        cardName.includes(query);
      return matchesCard && matchesCat && matchesType && matchesQuery;
    });

    const sortedCategories = [...data.categories].sort(
      (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name),
    );

    const snapshot = AnalyticsEngine.compute(
      data.transactions,
      sortedCategories,
      analyticsPeriod,
      analyticsCardId,
      window,
      now,
    );

    return {
      cards: activeCards,
      categories: sortedCategories,
      transactions: data.transactions,
      filteredTransactions,
      goals: data.goals,
      recurringRules: data.recurringRules,
      pendingConfirmationRules: pendingConfirm,
      payCycleConfig: config,
      payCycleWindow: window,
      totalLiquidBalanceCentavos: liquidCardsTotal,
      cashBalanceCentavos: cashTotal,
      bankCardsBalanceCentavos: bankTotal,
      upcomingRecurringExpenseBeforePaydayCentavos: upcomingBillsBeforePayday,
      safeToSpendCentavos: safeToSpend,
      currentCycleIncomeCentavos: cycleIncome,
      currentCycleExpenseCentavos: cycleExpense,
      spentTodayCentavos: spentToday,
      thisMonthExpenseCentavos: thisMonthExpense,
      ledgerFilter: filter,
      analyticsPeriod,
      analyticsCardId,
      analyticsSnapshot: snapshot,
    };
  }, [data, filter, analyticsPeriod, analyticsCardId]);

  const setSearchQuery = useCallback((searchQuery: string) => {
    setFilter((f) => ({ ...f, searchQuery }));
  }, []);

  const setCardFilter = useCallback((selectedCardId: number | null) => {
    setFilter((f) => ({ ...f, selectedCardId }));
  }, []);

  const setCategoryFilter = useCallback((selectedCategoryId: number | null) => {
    setFilter((f) => ({ ...f, selectedCategoryId }));
  }, []);

  const setTypeFilter = useCallback((selectedType: TransactionType | null) => {
    setFilter((f) => ({ ...f, selectedType }));
  }, []);

  const clearLedgerFilters = useCallback(() => {
    setFilter(DEFAULT_FILTER);
  }, []);

  const saveCard = useCallback(
    (card: Omit<BankCard, 'id'> & { id?: number }) => {
      updateData((prev) => LedgerOperations.saveBankCard(prev, card));
      emitToast(!card.id ? `Added ${card.name}` : `Updated ${card.name}`, { mood: 'HAPPY' });
    },
    [updateData, emitToast],
  );

  const archiveCard = useCallback(
    (cardId: number) => {
      updateData((prev) => LedgerOperations.archiveCard(prev, cardId));
      emitToast('Card archived');
    },
    [updateData, emitToast],
  );

  const saveCategory = useCallback(
    (
      params: {
        id?: number;
        name: string;
        type: CategoryType;
        iconKey: string;
        pastelColorKey: string;
      },
      onSaved?: (savedId: number) => void,
    ) => {
      let createdId = params.id ?? 0;
      setData((prev) => {
        const res = LedgerOperations.saveCategory(prev, {
          id: params.id ?? 0,
          name: params.name.trim(),
          type: params.type,
          iconKey: params.iconKey,
          pastelColorKey: params.pastelColorKey,
          isDefault: false,
          sortOrder: 100,
        });
        createdId = res.savedId;
        return res.nextState;
      });
      window.setTimeout(() => onSaved?.(createdId), 0);
      emitToast(!params.id ? `Category "${params.name}" added` : `Updated "${params.name}"`);
    },
    [emitToast],
  );

  const deleteCategory = useCallback(
    (categoryId: number) => {
      updateData((prev) => LedgerOperations.deleteCategory(prev, categoryId));
      emitToast('Category removed');
    },
    [updateData, emitToast],
  );

  const recordDeposit = useCallback(
    (params: {
      cardId: number;
      amountCentavos: number;
      categoryId: number | null;
      note: string;
      isPaycheck: boolean;
      timestampMillis: number;
      goalSplits: GoalSplitAllocation[];
      deductSplitsFromCard: boolean;
    }) => {
      const goalsBefore = new Map(uiState.goals.map((g) => [g.id, g]));
      updateData((prev) => LedgerOperations.recordDeposit(prev, params));
      const completedGoalName = params.goalSplits.find((split) => {
        const g = goalsBefore.get(split.goalId);
        return (
          g &&
          !g.isCompleted &&
          g.currentSavedCentavos + split.amountCentavos >= g.targetAmountCentavos
        );
      });
      const completedGoal = completedGoalName
        ? goalsBefore.get(completedGoalName.goalId)?.name
        : null;
      const formatted = CurrencyFormatter.formatPeso(params.amountCentavos);
      const splitSuffix =
        params.goalSplits.length > 0 ? ` with ${params.goalSplits.length} goal split(s)` : '';

      if (completedGoal) {
        emitToast(`${completedGoal} goal blossomed to 100%!`, {
          isCelebration: true,
          mood: 'HAPPY',
        });
      } else if (params.isPaycheck) {
        emitToast(`Salary logged: ${formatted}${splitSuffix}`, {
          isCelebration: true,
          mood: 'HAPPY',
        });
      } else {
        emitToast(`Added ${formatted}${splitSuffix}`, {
          isCelebration: params.goalSplits.length > 0,
          mood: 'HAPPY',
        });
      }
    },
    [uiState.goals, updateData, emitToast],
  );

  const recordExpense = useCallback(
    (params: {
      cardId: number;
      amountCentavos: number;
      categoryId: number | null;
      note: string;
      timestampMillis: number;
    }) => {
      updateData((prev) => LedgerOperations.recordExpense(prev, params));
      emitToast(`Logged ${CurrencyFormatter.formatPeso(params.amountCentavos)} expense`);
    },
    [updateData, emitToast],
  );

  const recordTransfer = useCallback(
    (params: {
      fromCardId: number;
      toCardId: number;
      amountCentavos: number;
      note: string;
      timestampMillis: number;
    }) => {
      updateData((prev) => LedgerOperations.recordTransfer(prev, params));
      emitToast(`Moved ${CurrencyFormatter.formatPeso(params.amountCentavos)}`);
    },
    [updateData, emitToast],
  );

  const updateTransaction = useCallback(
    (updated: LedgerTransaction) => {
      updateData((prev) => LedgerOperations.updateTransaction(prev, updated));
      emitToast('Entry updated');
    },
    [updateData, emitToast],
  );

  const deleteTransaction = useCallback(
    (transactionId: number) => {
      let deletedTx: LedgerTransaction | null = null;
      setData((prev) => {
        const res = LedgerOperations.deleteTransaction(prev, transactionId);
        deletedTx = res.deleted;
        return res.nextState;
      });
      window.setTimeout(() => {
        if (deletedTx) {
          lastDeletedTxRef.current = deletedTx;
          emitToast('Entry removed', { mood: 'CALM', canUndo: true });
        }
      }, 0);
    },
    [emitToast],
  );

  const undoLastDelete = useCallback(() => {
    const toRestore = lastDeletedTxRef.current;
    if (!toRestore) return;
    lastDeletedTxRef.current = null;
    updateData((prev) => LedgerOperations.restoreTransaction(prev, toRestore));
    emitToast('Entry restored!', { mood: 'HAPPY' });
  }, [updateData, emitToast]);

  const saveGoal = useCallback(
    (goal: Omit<SavingsGoal, 'id'> & { id?: number }) => {
      updateData((prev) => LedgerOperations.saveGoal(prev, goal));
      emitToast(
        !goal.id ? `Goal "${goal.name}" planted` : `Updated ${goal.name}`,
        { mood: !goal.id ? 'HAPPY' : 'CALM' },
      );
    },
    [updateData, emitToast],
  );

  const deleteGoal = useCallback(
    (goalId: number) => {
      updateData((prev) => LedgerOperations.deleteGoal(prev, goalId));
      emitToast('Goal removed');
    },
    [updateData, emitToast],
  );

  const contributeToGoal = useCallback(
    (goalId: number, cardId: number, amountCentavos: number, note: string): boolean => {
      const goalBefore = uiState.goals.find((g) => g.id === goalId);
      const sourceCard = uiState.cards.find((c) => c.id === cardId);
      if (!sourceCard || sourceCard.balanceCentavos < amountCentavos) {
        emitToast(
          `Not enough balance in ${sourceCard?.name ?? 'wallet'} (${CurrencyFormatter.formatPeso(Math.max(0, sourceCard?.balanceCentavos ?? 0))} available).`,
          { mood: 'CALM' },
        );
        return false;
      }
      updateData((prev) =>
        LedgerOperations.contributeToGoal(prev, goalId, cardId, amountCentavos, note),
      );
      const justCompleted =
        goalBefore &&
        !goalBefore.isCompleted &&
        goalBefore.currentSavedCentavos + amountCentavos >= goalBefore.targetAmountCentavos;
      const stageOf = (saved: number, target: number) => {
        const r = target > 0 ? saved / target : 0;
        if (r >= 1) return 'Full Bloom';
        if (r >= 0.65) return 'Budding';
        if (r >= 0.35) return 'Growing';
        if (r >= 0.1) return 'Sprout';
        return 'Seedling';
      };
      const prevStage = goalBefore
        ? stageOf(goalBefore.currentSavedCentavos, goalBefore.targetAmountCentavos)
        : 'Seedling';
      const nextStage = goalBefore
        ? stageOf(goalBefore.currentSavedCentavos + amountCentavos, goalBefore.targetAmountCentavos)
        : 'Seedling';
      if (justCompleted && goalBefore) {
        emitToast(`${goalBefore.name} reached Full Bloom! Well nurtured.`, {
          isCelebration: true,
          mood: 'HAPPY',
        });
      } else if (goalBefore && nextStage !== prevStage) {
        emitToast(`Watered ${goalBefore.name} — grew to ${nextStage}!`, {
          isCelebration: true,
          mood: 'HAPPY',
        });
      } else {
        emitToast(`Watered goal with ${CurrencyFormatter.formatPeso(amountCentavos)}`, {
          mood: 'HAPPY',
        });
      }
      return true;
    },
    [uiState.goals, uiState.cards, updateData, emitToast],
  );

  const withdrawFromGoal = useCallback(
    (goalId: number, cardId: number, amountCentavos: number, note: string) => {
      const goalName = uiState.goals.find((g) => g.id === goalId)?.name ?? 'goal';
      let withdrawn = 0;
      setData((prev) => {
        const res = LedgerOperations.withdrawFromGoal(prev, goalId, cardId, amountCentavos, note);
        withdrawn = res.withdrawn;
        return res.nextState;
      });
      window.setTimeout(() => {
        if (withdrawn > 0) {
          emitToast(
            `Moved ${CurrencyFormatter.formatPeso(withdrawn)} from ${goalName} to wallet`,
            { mood: 'CALM' },
          );
        }
      }, 0);
    },
    [uiState.goals, emitToast],
  );

  const saveRecurringRule = useCallback(
    (rule: Omit<RecurringRule, 'id'> & { id?: number }) => {
      updateData((prev) => LedgerOperations.saveRecurringRule(prev, rule));
      emitToast(!rule.id ? `Scheduled "${rule.title}"` : `Updated ${rule.title}`);
    },
    [updateData, emitToast],
  );

  const toggleRecurringRule = useCallback(
    (ruleId: number) => {
      updateData((prev) => LedgerOperations.toggleRecurringRule(prev, ruleId));
    },
    [updateData],
  );

  const deleteRecurringRule = useCallback(
    (ruleId: number) => {
      updateData((prev) => LedgerOperations.deleteRecurringRule(prev, ruleId));
      emitToast('Schedule deleted');
    },
    [updateData, emitToast],
  );

  const postRecurringNow = useCallback(
    (
      ruleId: number,
      overrides?: {
        cardId?: number;
        amountCentavos?: number;
        timestampMillis?: number;
        note?: string;
      },
    ) => {
      updateData((prev) => LedgerOperations.postRecurringRuleNow(prev, ruleId, overrides));
      emitToast(
        overrides?.amountCentavos
          ? `Paid ${CurrencyFormatter.formatPeso(overrides.amountCentavos)}`
          : 'Posted scheduled entry',
        { mood: 'HAPPY' },
      );
    },
    [updateData, emitToast],
  );

  const skipRecurringCycle = useCallback(
    (ruleId: number) => {
      updateData((prev) => LedgerOperations.skipRecurringRuleCycle(prev, ruleId));
      emitToast('Skipped to next due date');
    },
    [updateData, emitToast],
  );

  const updatePayCycleConfig = useCallback(
    (config: PayCycleConfig) => {
      updateData((prev) => ({ ...prev, payCycleConfig: config }));
      emitToast('Settings saved', { mood: 'HAPPY' });
    },
    [updateData, emitToast],
  );

  const completeWelcomeSetup = useCallback(
    (config: PayCycleConfig) => {
      updateData((prev) => ({
        ...prev,
        payCycleConfig: { ...config, onboardingDismissed: true },
      }));
    },
    [updateData],
  );

  const toggleDarkMode = useCallback(
    (enabled: boolean) => {
      updateData((prev) => ({
        ...prev,
        payCycleConfig: { ...prev.payCycleConfig, darkModeEnabled: enabled },
      }));
    },
    [updateData],
  );

  const setNotificationsEnabled = useCallback(
    (enabled: boolean) => {
      updateData((prev) => ({
        ...prev,
        payCycleConfig: { ...prev.payCycleConfig, notificationsEnabled: enabled },
      }));
    },
    [updateData],
  );

  const setMonthlyBudgetCentavos = useCallback(
    (amountCentavos: number) => {
      const clamped = Math.max(0, amountCentavos);
      updateData((prev) => ({
        ...prev,
        payCycleConfig: { ...prev.payCycleConfig, monthlyBudgetCentavos: clamped },
      }));
      emitToast(
        clamped > 0
          ? `Monthly guide set to ${CurrencyFormatter.formatPesoCompact(clamped)}`
          : 'Monthly budget guide cleared',
        { mood: 'HAPPY' },
      );
    },
    [updateData, emitToast],
  );

  const sendTestNotification = useCallback(async () => {
    const config = uiState.payCycleConfig;
    const msg = config.showPaydayCountdown
      ? uiState.payCycleWindow.daysUntilNextPayday === 0
        ? `Today is ${uiState.payCycleWindow.nextPaydayLabel}! Safe to Spend: ${CurrencyFormatter.formatPeso(uiState.safeToSpendCentavos)}.`
        : `${uiState.payCycleWindow.daysUntilNextPayday}d until ${uiState.payCycleWindow.nextPaydayLabel}. Safe to Spend: ${CurrencyFormatter.formatPeso(uiState.safeToSpendCentavos)}.`
      : `Safe to Spend: ${CurrencyFormatter.formatPeso(uiState.safeToSpendCentavos)} • Cash & Cards: ${CurrencyFormatter.formatPeso(uiState.totalLiquidBalanceCentavos)}.`;

    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        let perm = Notification.permission;
        if (perm === 'default') {
          perm = await Notification.requestPermission();
        }
        if (perm === 'granted') {
          new Notification('Komorebi Budget Reminder', {
            body: msg,
            icon: '/images/ic_app_icon_fg.jpg',
          });
          emitToast('Browser reminder notification sent!', { mood: 'HAPPY' });
          return;
        }
      } catch {
        // Fallback to in-app reminder toast
      }
    }
    emitToast(`Reminder preview: ${msg}`, { mood: 'CALM' });
  }, [uiState, emitToast]);

  const reopenWelcome = useCallback(() => {
    updateData((prev) => ({
      ...prev,
      payCycleConfig: { ...prev.payCycleConfig, onboardingDismissed: false },
    }));
  }, [updateData]);

  const clearLedgerRecords = useCallback(() => {
    lastDeletedTxRef.current = null;
    setFilter(DEFAULT_FILTER);
    setAnalyticsCardId(null);
    updateData((prev) => LedgerOperations.clearLedgerRecords(prev));
    emitToast('Records cleared — ready for a fresh start!', { mood: 'CALM' });
  }, [updateData, emitToast]);

  const resetAllSanctuaryData = useCallback(() => {
    lastDeletedTxRef.current = null;
    setFilter(DEFAULT_FILTER);
    setAnalyticsCardId(null);
    updateData((prev) => LedgerOperations.resetAllSanctuaryData(prev));
    emitToast('Sanctuary reset to a clean slate!', { mood: 'CALM' });
  }, [updateData, emitToast]);

  return {
    uiState,
    activeToast,
    celebrationBurstKey,
    dismissToast,
    setSearchQuery,
    setCardFilter,
    setCategoryFilter,
    setTypeFilter,
    clearLedgerFilters,
    setAnalyticsPeriod,
    setAnalyticsCardId,
    saveCard,
    archiveCard,
    saveCategory,
    deleteCategory,
    recordDeposit,
    recordExpense,
    recordTransfer,
    updateTransaction,
    deleteTransaction,
    undoLastDelete,
    saveGoal,
    deleteGoal,
    contributeToGoal,
    withdrawFromGoal,
    saveRecurringRule,
    toggleRecurringRule,
    deleteRecurringRule,
    postRecurringNow,
    skipRecurringCycle,
    updatePayCycleConfig,
    completeWelcomeSetup,
    toggleDarkMode,
    setNotificationsEnabled,
    setMonthlyBudgetCentavos,
    sendTestNotification,
    reopenWelcome,
    clearLedgerRecords,
    resetAllSanctuaryData,
  };
}
