import {
  AnalyticsPeriod,
  AnalyticsSnapshot,
  Category,
  CategorySpendSlice,
  DailySpendPoint,
  LedgerTransaction,
  PayCycleWindow,
  PeriodCashflowBar,
} from '../types/models';
import { PayCycleCalculator } from './payCycleCalculator';

const DAY_MS = 86_400_000;

export const AnalyticsEngine = {
  compute(
    transactions: LedgerTransaction[],
    categories: Category[],
    period: AnalyticsPeriod,
    selectedCardId: number | null,
    payCycleWindow: PayCycleWindow,
    nowMillis = Date.now(),
  ): AnalyticsSnapshot {
    const categoryMap = new Map<number, Category>();
    categories.forEach((c) => categoryMap.set(c.id, c));

    let startMillis = 0;
    let endMillis = Number.MAX_SAFE_INTEGER;
    switch (period) {
      case 'CURRENT_PAY_CYCLE':
        startMillis = payCycleWindow.startMillis;
        endMillis = payCycleWindow.endMillis;
        break;
      case 'THIS_MONTH':
        startMillis = PayCycleCalculator.monthStart(nowMillis);
        endMillis = PayCycleCalculator.monthEnd(nowMillis);
        break;
      case 'LAST_3_MONTHS':
        startMillis = PayCycleCalculator.monthsAgoStart(2, nowMillis);
        endMillis = PayCycleCalculator.monthEnd(nowMillis);
        break;
      case 'ALL_TIME':
        startMillis = 0;
        endMillis = Number.MAX_SAFE_INTEGER;
        break;
    }

    const cardFiltered = transactions.filter(
      (tx) => selectedCardId === null || tx.cardId === selectedCardId || tx.toCardId === selectedCardId,
    );

    const filtered = cardFiltered.filter(
      (tx) => tx.timestampMillis >= startMillis && tx.timestampMillis <= endMillis,
    );

    const incomeTotal = filtered
      .filter((tx) => tx.type === 'INCOME' && (tx.goalId === null || tx.goalId === undefined))
      .reduce((acc, tx) => acc + tx.amountCentavos, 0);

    const expenses = filtered.filter((tx) => tx.type === 'EXPENSE');
    const expenseTotal = expenses.reduce((acc, tx) => acc + tx.amountCentavos, 0);
    const goalSavedTotal = filtered
      .filter((tx) => tx.type === 'GOAL_CONTRIBUTION')
      .reduce((acc, tx) => acc + tx.amountCentavos, 0);

    const netCashflow = incomeTotal - expenseTotal;
    const savingsRate =
      incomeTotal > 0
        ? Math.max(0, Math.min(100, Math.trunc((Math.max(0, incomeTotal - expenseTotal) * 100) / incomeTotal)))
        : 0;

    const effectiveStart =
      period === 'ALL_TIME'
        ? filtered.reduce((min, tx) => Math.min(min, tx.timestampMillis), nowMillis)
        : startMillis;
    const spanDays = Math.max(
      1,
      Math.trunc((Math.min(nowMillis, endMillis) - effectiveStart) / DAY_MS) + 1,
    );
    const dailyBurn = Math.trunc(expenseTotal / spanDays);

    const recurringExpense = expenses
      .filter((tx) => tx.recurringRuleId !== null && tx.recurringRuleId !== undefined)
      .reduce((acc, tx) => acc + tx.amountCentavos, 0);
    const discretionaryExpense = expenseTotal - recurringExpense;

    const curMonthStart = PayCycleCalculator.monthStart(nowMillis);
    const curMonthEnd = PayCycleCalculator.monthEnd(nowMillis);
    const thisMonthExpense = cardFiltered
      .filter(
        (tx) =>
          tx.type === 'EXPENSE' &&
          tx.timestampMillis >= curMonthStart &&
          tx.timestampMillis <= curMonthEnd,
      )
      .reduce((acc, tx) => acc + tx.amountCentavos, 0);

    let previousExpenseTotal: number | null = null;
    if (period === 'THIS_MONTH') {
      const prevStart = PayCycleCalculator.monthsAgoStart(1, nowMillis);
      const prevEnd = PayCycleCalculator.monthEnd(prevStart);
      previousExpenseTotal = cardFiltered
        .filter(
          (tx) =>
            tx.type === 'EXPENSE' &&
            tx.timestampMillis >= prevStart &&
            tx.timestampMillis <= prevEnd,
        )
        .reduce((acc, tx) => acc + tx.amountCentavos, 0);
    } else if (period === 'CURRENT_PAY_CYCLE') {
      const duration = Math.max(DAY_MS, endMillis - startMillis);
      const prevStart = startMillis - duration - 1;
      const prevEnd = startMillis - 1;
      previousExpenseTotal = cardFiltered
        .filter(
          (tx) =>
            tx.type === 'EXPENSE' &&
            tx.timestampMillis >= prevStart &&
            tx.timestampMillis <= prevEnd,
        )
        .reduce((acc, tx) => acc + tx.amountCentavos, 0);
    }

    const expenseDeltaPercent =
      previousExpenseTotal !== null && previousExpenseTotal > 0
        ? Math.trunc(((expenseTotal - previousExpenseTotal) * 100) / previousExpenseTotal)
        : null;

    let biggestTx: LedgerTransaction | null = null;
    for (const tx of expenses) {
      if (!biggestTx || tx.amountCentavos > biggestTx.amountCentavos) {
        biggestTx = tx;
      }
    }
    const biggestLabel = biggestTx
      ? biggestTx.note.trim() ||
        (biggestTx.categoryId ? categoryMap.get(biggestTx.categoryId)?.name : null) ||
        'Expense'
      : null;

    const grouped = new Map<number | null, LedgerTransaction[]>();
    for (const tx of expenses) {
      const key = tx.categoryId ?? null;
      const list = grouped.get(key) ?? [];
      list.push(tx);
      grouped.set(key, list);
    }

    const categorySlices: CategorySpendSlice[] = Array.from(grouped.entries())
      .map(([catId, txs]) => {
        const cat = catId !== null ? categoryMap.get(catId) : undefined;
        const sum = txs.reduce((acc, tx) => acc + tx.amountCentavos, 0);
        const share = expenseTotal > 0 ? (sum / expenseTotal) * 100 : 0;
        return {
          categoryId: catId,
          categoryName: cat?.name ?? 'Other',
          iconKey: cat?.iconKey ?? 'SPARKLE',
          pastelColorKey: cat?.pastelColorKey ?? 'CLAY_TERRACOTTA',
          amountCentavos: sum,
          sharePercent: share,
          transactionCount: txs.length,
        };
      })
      .sort((a, b) => b.amountCentavos - a.amountCentavos);

    const dailySpendBars = computeLast7DaysBars(cardFiltered, nowMillis);
    const calmDaysInWeekCount = dailySpendBars.filter((d) => d.expenseCentavos === 0).length;
    const periodBars = computeMonthlyBars(transactions, selectedCardId, nowMillis);

    return {
      totalIncomeCentavos: incomeTotal,
      totalExpenseCentavos: expenseTotal,
      totalGoalSavedCentavos: goalSavedTotal,
      netCashflowCentavos: netCashflow,
      savingsRatePercent: savingsRate,
      dailyBurnRateCentavos: dailyBurn,
      recurringExpenseCentavos: recurringExpense,
      discretionaryExpenseCentavos: discretionaryExpense,
      thisMonthExpenseCentavos: thisMonthExpense,
      expenseDeltaPercent,
      biggestExpenseAmountCentavos: biggestTx?.amountCentavos ?? 0,
      biggestExpenseLabel: biggestLabel,
      calmDaysInWeekCount,
      categorySlices,
      dailySpendBars,
      periodBars,
      topCategory: categorySlices[0] ?? null,
    };
  },
};

function computeLast7DaysBars(
  cardFiltered: LedgerTransaction[],
  nowMillis: number,
): DailySpendPoint[] {
  const result: DailySpendPoint[] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const dayMillis = nowMillis - offset * DAY_MS;
    const start = PayCycleCalculator.startOfDay(dayMillis);
    const end = PayCycleCalculator.endOfDay(dayMillis);
    const label = new Date(start).toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 3);
    const exp = cardFiltered
      .filter(
        (tx) =>
          tx.type === 'EXPENSE' && tx.timestampMillis >= start && tx.timestampMillis <= end,
      )
      .reduce((acc, tx) => acc + tx.amountCentavos, 0);
    result.push({
      dayLabel: label,
      expenseCentavos: exp,
      isToday: offset === 0,
    });
  }
  return result;
}

function computeMonthlyBars(
  transactions: LedgerTransaction[],
  selectedCardId: number | null,
  nowMillis: number,
): PeriodCashflowBar[] {
  const result: PeriodCashflowBar[] = [];
  for (let offset = 5; offset >= 0; offset--) {
    const d = new Date(nowMillis);
    d.setDate(1);
    d.setMonth(d.getMonth() - offset);
    const start = PayCycleCalculator.monthStart(d.getTime());
    const end = PayCycleCalculator.monthEnd(d.getTime());
    const label = new Date(start).toLocaleDateString('en-US', { month: 'short' });
    const inMonth = transactions.filter((tx) => {
      const matchesCard =
        selectedCardId === null || tx.cardId === selectedCardId || tx.toCardId === selectedCardId;
      return matchesCard && tx.timestampMillis >= start && tx.timestampMillis <= end;
    });
    const inc = inMonth
      .filter((tx) => tx.type === 'INCOME' && (tx.goalId === null || tx.goalId === undefined))
      .reduce((acc, tx) => acc + tx.amountCentavos, 0);
    const exp = inMonth
      .filter((tx) => tx.type === 'EXPENSE')
      .reduce((acc, tx) => acc + tx.amountCentavos, 0);
    result.push({ label, incomeCentavos: inc, expenseCentavos: exp });
  }
  return result;
}
