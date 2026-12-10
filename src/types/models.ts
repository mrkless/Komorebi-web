export type CardType = 'CASH' | 'PAYROLL' | 'DEBIT' | 'SAVINGS' | 'EWALLET' | 'CREDIT';

export const CARD_TYPE_LABELS: Record<CardType, string> = {
  CASH: 'Cash',
  PAYROLL: 'Payroll',
  DEBIT: 'Debit Card',
  SAVINGS: 'Savings',
  EWALLET: 'E-Wallet',
  CREDIT: 'Credit Card',
};

export type TransactionType = 'INCOME' | 'EXPENSE' | 'TRANSFER' | 'GOAL_CONTRIBUTION';

export const TRANSACTION_TYPE_LABELS: Record<TransactionType, string> = {
  INCOME: 'Deposit',
  EXPENSE: 'Expense',
  TRANSFER: 'Transfer',
  GOAL_CONTRIBUTION: 'Goal Save',
};

export type CategoryType = 'EXPENSE' | 'INCOME';

export const CATEGORY_TYPE_LABELS: Record<CategoryType, string> = {
  EXPENSE: 'Expense',
  INCOME: 'Income',
};

export type RecurringFrequency = 'DAILY' | 'WEEKLY' | 'SEMI_MONTHLY' | 'MONTHLY' | 'YEARLY';

export const RECURRING_FREQUENCY_LABELS: Record<RecurringFrequency, string> = {
  DAILY: 'Daily',
  WEEKLY: 'Weekly',
  SEMI_MONTHLY: 'Semi-Monthly',
  MONTHLY: 'Monthly',
  YEARLY: 'Yearly',
};

export type PayCycleType = 'WEEKLY' | 'BI_WEEKLY' | 'SEMI_MONTHLY' | 'MONTHLY';

export const PAY_CYCLE_TYPE_LABELS: Record<PayCycleType, string> = {
  WEEKLY: 'Weekly',
  BI_WEEKLY: 'Bi-Weekly',
  SEMI_MONTHLY: 'Semi-Monthly',
  MONTHLY: 'Monthly',
};

export type AnalyticsPeriod = 'CURRENT_PAY_CYCLE' | 'THIS_MONTH' | 'LAST_3_MONTHS' | 'ALL_TIME';

export const ANALYTICS_PERIOD_LABELS: Record<AnalyticsPeriod, string> = {
  CURRENT_PAY_CYCLE: 'This Pay Cycle',
  THIS_MONTH: 'This Month',
  LAST_3_MONTHS: 'Last 3 Months',
  ALL_TIME: 'All Time',
};

export type PastelColorKey =
  | 'SAGE_MIST'
  | 'SKY_BREEZE'
  | 'BUTTERCREAM'
  | 'SAKURA_BLUSH'
  | 'LAVENDER_DEW'
  | 'PEACH_HONEY'
  | 'SEAFOAM_MINT'
  | 'CLAY_TERRACOTTA'
  | 'MATCHA_MOSS'
  | 'PERIWINKLE_CLOUD'
  | 'ROSE_QUARTZ'
  | 'LEMON_CHIFFON'
  | 'MISTY_TEAL'
  | 'APRICOT_SUNSET';

export interface PastelSwatchColors {
  key: PastelColorKey;
  label: string;
  gradientStart: string;
  gradientEnd: string;
  pillBg: string;
  pillInk: string;
  chartFill: string;
}

export const PASTEL_SWATCHES: Record<PastelColorKey, PastelSwatchColors> = {
  SAGE_MIST: {
    key: 'SAGE_MIST',
    label: 'Meadow Sage',
    gradientStart: '#D4E8D0',
    gradientEnd: '#B7D7B5',
    pillBg: '#D6E9D3',
    pillInk: '#172F1C',
    chartFill: '#6DA378',
  },
  SKY_BREEZE: {
    key: 'SKY_BREEZE',
    label: 'Morning Sky',
    gradientStart: '#D2E9F7',
    gradientEnd: '#B5D8EE',
    pillBg: '#D4EAF8',
    pillInk: '#132E40',
    chartFill: '#649FC2',
  },
  BUTTERCREAM: {
    key: 'BUTTERCREAM',
    label: 'Sunlit Butter',
    gradientStart: '#FBE9BF',
    gradientEnd: '#F2D490',
    pillBg: '#F9E6BA',
    pillInk: '#3C2605',
    chartFill: '#D9A648',
  },
  SAKURA_BLUSH: {
    key: 'SAKURA_BLUSH',
    label: 'Sakura Blush',
    gradientStart: '#F9DADE',
    gradientEnd: '#EEBCC3',
    pillBg: '#F8D8DC',
    pillInk: '#43151B',
    chartFill: '#CF7B85',
  },
  LAVENDER_DEW: {
    key: 'LAVENDER_DEW',
    label: 'Lavender Mist',
    gradientStart: '#E4DDF5',
    gradientEnd: '#CCC0EA',
    pillBg: '#E6DFF7',
    pillInk: '#281C45',
    chartFill: '#9380C7',
  },
  PEACH_HONEY: {
    key: 'PEACH_HONEY',
    label: 'Peach Honey',
    gradientStart: '#FCE0CC',
    gradientEnd: '#F3C3A1',
    pillBg: '#FCE2CE',
    pillInk: '#421E0A',
    chartFill: '#D98A5C',
  },
  SEAFOAM_MINT: {
    key: 'SEAFOAM_MINT',
    label: 'Seafoam Mint',
    gradientStart: '#CDEEE7',
    gradientEnd: '#AADED3',
    pillBg: '#D0EFE8',
    pillInk: '#0E342D',
    chartFill: '#58AC9E',
  },
  CLAY_TERRACOTTA: {
    key: 'CLAY_TERRACOTTA',
    label: 'Warm Clay',
    gradientStart: '#ECDAD0',
    gradientEnd: '#DEC1B0',
    pillBg: '#EEDDD3',
    pillInk: '#3A2114',
    chartFill: '#B68062',
  },
  MATCHA_MOSS: {
    key: 'MATCHA_MOSS',
    label: 'Matcha Moss',
    gradientStart: '#DCE9C5',
    gradientEnd: '#C2D89D',
    pillBg: '#DFECC9',
    pillInk: '#233312',
    chartFill: '#7BA652',
  },
  PERIWINKLE_CLOUD: {
    key: 'PERIWINKLE_CLOUD',
    label: 'Periwinkle Cloud',
    gradientStart: '#D7E1FA',
    gradientEnd: '#B9CAEE',
    pillBg: '#DCE5FC',
    pillInk: '#1B284D',
    chartFill: '#6E87CC',
  },
  ROSE_QUARTZ: {
    key: 'ROSE_QUARTZ',
    label: 'Rose Berry',
    gradientStart: '#F7D5E4',
    gradientEnd: '#EAB4CC',
    pillBg: '#F8D8E6',
    pillInk: '#4A1830',
    chartFill: '#C96E97',
  },
  LEMON_CHIFFON: {
    key: 'LEMON_CHIFFON',
    label: 'Lemon Chiffon',
    gradientStart: '#FCF3C7',
    gradientEnd: '#F2E294',
    pillBg: '#FDF4CC',
    pillInk: '#3E3208',
    chartFill: '#D1B445',
  },
  MISTY_TEAL: {
    key: 'MISTY_TEAL',
    label: 'Misty Teal',
    gradientStart: '#CDEAEF',
    gradientEnd: '#A7D6DE',
    pillBg: '#D2EDF1',
    pillInk: '#10343B',
    chartFill: '#4F9CA8',
  },
  APRICOT_SUNSET: {
    key: 'APRICOT_SUNSET',
    label: 'Apricot Dawn',
    gradientStart: '#FCD8C7',
    gradientEnd: '#F0B59B',
    pillBg: '#FCDCCD',
    pillInk: '#471E0D',
    chartFill: '#D67B56',
  },
};

export const PASTEL_COLOR_KEYS: PastelColorKey[] = [
  'SAGE_MIST',
  'MATCHA_MOSS',
  'SEAFOAM_MINT',
  'MISTY_TEAL',
  'SKY_BREEZE',
  'PERIWINKLE_CLOUD',
  'LAVENDER_DEW',
  'BUTTERCREAM',
  'LEMON_CHIFFON',
  'PEACH_HONEY',
  'APRICOT_SUNSET',
  'SAKURA_BLUSH',
  'ROSE_QUARTZ',
  'CLAY_TERRACOTTA',
];

export function toPastelSwatch(key?: string | null): PastelSwatchColors {
  if (key && key in PASTEL_SWATCHES) {
    return PASTEL_SWATCHES[key as PastelColorKey];
  }
  return PASTEL_SWATCHES.SAGE_MIST;
}

export type IconKey =
  | 'COMMUTE'
  | 'COFFEE'
  | 'DINING'
  | 'GROCERIES'
  | 'HOME'
  | 'UTILITIES'
  | 'MOBILE'
  | 'WORK'
  | 'LAPTOP'
  | 'HEALTH'
  | 'SHOPPING'
  | 'FAMILY'
  | 'LEISURE'
  | 'TRAVEL'
  | 'EDUCATION'
  | 'PETS'
  | 'SELF_CARE'
  | 'SALARY'
  | 'BONUS'
  | 'FREELANCE'
  | 'SAVINGS'
  | 'BANK'
  | 'CARD'
  | 'WALLET'
  | 'EWALLET'
  | 'SPARKLE';

export const ICON_KEY_LABELS: Record<IconKey, string> = {
  COMMUTE: 'Commute',
  COFFEE: 'Coffee & Lunch',
  DINING: 'Dining',
  GROCERIES: 'Groceries',
  HOME: 'Rent & Home',
  UTILITIES: 'Utilities',
  MOBILE: 'Mobile & Fiber',
  WORK: 'Work & Office',
  LAPTOP: 'Tech & Gear',
  HEALTH: 'Health',
  SHOPPING: 'Shopping',
  FAMILY: 'Family',
  LEISURE: 'Leisure',
  TRAVEL: 'Travel',
  EDUCATION: 'Learning',
  PETS: 'Pets',
  SELF_CARE: 'Self Care',
  SALARY: 'Salary',
  BONUS: 'Bonus',
  FREELANCE: 'Side Hustle',
  SAVINGS: 'Savings',
  BANK: 'Bank',
  CARD: 'Card',
  WALLET: 'Wallet',
  EWALLET: 'E-Wallet',
  SPARKLE: 'Dream',
};

export const ICON_KEYS: IconKey[] = Object.keys(ICON_KEY_LABELS) as IconKey[];

export interface BankCard {
  id: number;
  name: string;
  bankLabel: string;
  cardType: CardType;
  lastFour: string;
  balanceCentavos: number;
  pastelColorKey: PastelColorKey | string;
  isArchived: boolean;
  createdAtMillis: number;
}

export interface Category {
  id: number;
  name: string;
  type: CategoryType;
  iconKey: IconKey | string;
  pastelColorKey: PastelColorKey | string;
  isDefault: boolean;
  sortOrder: number;
}

export interface LedgerTransaction {
  id: number;
  type: TransactionType;
  amountCentavos: number;
  cardId: number;
  toCardId?: number | null;
  categoryId?: number | null;
  goalId?: number | null;
  note: string;
  timestampMillis: number;
  recurringRuleId?: number | null;
  isPaycheck: boolean;
}

export type PlantType =
  | 'SUNFLOWER'
  | 'LOTUS'
  | 'TULIP'
  | 'LAVENDER'
  | 'DAISY'
  | 'SAKURA'
  | 'BONSAI'
  | 'PINE'
  | 'MAPLE'
  | 'OLIVE'
  | 'FERN';

export const FLOWER_PLANT_TYPES: PlantType[] = [
  'SUNFLOWER',
  'LOTUS',
  'TULIP',
  'LAVENDER',
  'DAISY',
];

export const TREE_PLANT_TYPES: PlantType[] = [
  'SAKURA',
  'BONSAI',
  'PINE',
  'MAPLE',
  'OLIVE',
];

export const PLANT_TYPE_LABELS: Record<PlantType, string> = {
  SUNFLOWER: 'Sunflower',
  LOTUS: 'Lotus',
  TULIP: 'Tulip',
  LAVENDER: 'Lavender',
  DAISY: 'Daisy',
  SAKURA: 'Sakura Tree',
  BONSAI: 'Cozy Bonsai',
  PINE: 'Cedar Pine',
  MAPLE: 'Autumn Maple',
  OLIVE: 'Olive Tree',
  FERN: 'Meadow Fern',
};

export interface SavingsGoal {
  id: number;
  name: string;
  targetAmountCentavos: number;
  monthlyTargetCentavos: number;
  currentSavedCentavos: number;
  linkedCardId?: number | null;
  iconKey: IconKey | string;
  pastelColorKey: PastelColorKey | string;
  plantType?: PlantType;
  targetDateMillis?: number | null;
  isCompleted: boolean;
  isHarvested?: boolean;
  harvestedCentavos?: number;
  createdAtMillis: number;
}

export type BillKind = 'COMMON' | 'UTILITY' | 'SUBSCRIPTION' | 'INSTALLMENT';

export interface RecurringRule {
  id: number;
  title: string;
  type: TransactionType;
  amountCentavos: number;
  cardId: number;
  categoryId?: number | null;
  billKind?: BillKind;
  isVariableAmount?: boolean;
  pastelColorKey?: PastelColorKey | string;
  frequency: RecurringFrequency;
  dayOfMonthPrimary: number;
  dayOfMonthSecondary?: number | null;
  isEndOfMonthSecondary: boolean;
  nextDueDateMillis: number;
  autoPost: boolean;
  isActive: boolean;
}

export interface GoalSplitAllocation {
  goalId: number;
  amountCentavos: number;
}

export type SeasonTheme = 'AUTO' | 'SPRING' | 'SUMMER' | 'AUTUMN' | 'WINTER';

export const SEASON_THEME_LABELS: Record<SeasonTheme, string> = {
  AUTO: 'Auto',
  SPRING: 'Sakura',
  SUMMER: 'Meadow',
  AUTUMN: 'Maple',
  WINTER: 'Snow',
};

export interface PayCycleConfig {
  cycleType: PayCycleType;
  weeklyPayDayOfWeek: number; // 0=Sun..6=Sat (JS Date.getDay)
  firstPayDay: number;
  secondPayDay: number;
  isEndOfMonthSecond: boolean;
  biWeeklyAnchorMillis: number;
  adjustForWeekends: boolean;
  darkModeEnabled: boolean;
  onboardingDismissed: boolean;
  notificationsEnabled: boolean;
  showPaydayCountdown: boolean;
  reminderHour: number;
  monthlyBudgetCentavos: number;
  seasonTheme?: SeasonTheme;
  categoryLimitsCentavos?: Record<number, number>;
}

export interface PayCycleWindow {
  startMillis: number;
  endMillis: number;
  nextPaydayMillis: number;
  daysUntilNextPayday: number;
  nextPaydayLabel: string;
  periodTitle: string;
}

export interface CategorySpendSlice {
  categoryId: number | null;
  categoryName: string;
  iconKey: string;
  pastelColorKey: string;
  amountCentavos: number;
  sharePercent: number;
  transactionCount: number;
}

export interface PeriodCashflowBar {
  label: string;
  incomeCentavos: number;
  expenseCentavos: number;
}

export interface DailySpendPoint {
  dayLabel: string;
  expenseCentavos: number;
  isToday: boolean;
}

export interface AnalyticsSnapshot {
  totalIncomeCentavos: number;
  totalExpenseCentavos: number;
  totalGoalSavedCentavos: number;
  netCashflowCentavos: number;
  savingsRatePercent: number;
  dailyBurnRateCentavos: number;
  recurringExpenseCentavos: number;
  discretionaryExpenseCentavos: number;
  thisMonthExpenseCentavos: number;
  expenseDeltaPercent: number | null;
  biggestExpenseAmountCentavos: number;
  biggestExpenseLabel: string | null;
  calmDaysInWeekCount: number;
  categorySlices: CategorySpendSlice[];
  dailySpendBars: DailySpendPoint[];
  periodBars: PeriodCashflowBar[];
  topCategory: CategorySpendSlice | null;
}

export interface LedgerFilterState {
  searchQuery: string;
  selectedCardId: number | null;
  selectedCategoryId: number | null;
  selectedType: TransactionType | null;
}

export type PokoMood = 'CALM' | 'HAPPY' | 'COZY_NIGHT';

export interface KomorebiToastEvent {
  id: number;
  message: string;
  isCelebration: boolean;
  mood: PokoMood;
  canUndo: boolean;
}
