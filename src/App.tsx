import React, { useState } from 'react';
import {
  BarChart3,
  Bell,
  CreditCard,
  Home,
  Leaf,
  Plus,
  ReceiptText,
  Settings,
  Sprout,
} from 'lucide-react';
import {
  BankCard,
  Category,
  CategoryType,
  LedgerTransaction,
  RecurringRule,
  SavingsGoal,
  TransactionType,
} from './types/models';
import { PayCycleCalculator, resolveActiveSeason } from './domain/payCycleCalculator';
import { useBudgetStore } from './state/useBudgetStore';
import {
  KomorebiCelebrationBurst,
  LanternLampGlowBackdrop,
  MeadowFloatingMotes,
  PokoToastPill,
  SwingingLanternToggle,
} from './components/GhibliMotion';
import {
  BankCardEditorSheet,
  TransactionDetailSheet,
  TransactionEntrySheet,
} from './components/TransactionAndCardSheets';
import {
  CategoryEditorDialog,
  CategoryManagerSheet,
  GoalContributionDialog,
  NotificationInboxSheet,
  PayBillSheet,
  PayCycleSettingsSheet,
  RecurringRuleEditorSheet,
  SavingsGoalEditorSheet,
} from './components/SanctuaryAndSettingsSheets';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { HomeMeadowScreen } from './screens/HomeMeadowScreen';
import { CardsWalletScreen } from './screens/CardsWalletScreen';
import { BillPreset, BillsScreen } from './screens/BillsScreen';
import { SanctuaryScreen } from './screens/SanctuaryScreen';
import { InsightsScreen } from './screens/InsightsScreen';
import { OfflineIndicator } from './components/PWAComponents';

type NavTab = 'CARDS' | 'BILLS' | 'HOME' | 'SANCTUARY' | 'INSIGHTS';

const MOBILE_NAV_ITEMS: { key: NavTab; label: string; Icon: React.FC<{ size?: number }> }[] = [
  { key: 'CARDS', label: 'Wallets', Icon: CreditCard },
  { key: 'BILLS', label: 'Bills', Icon: ReceiptText },
  { key: 'HOME', label: 'Meadow', Icon: Home },
  { key: 'SANCTUARY', label: 'Goals', Icon: Sprout },
  { key: 'INSIGHTS', label: 'Insights', Icon: BarChart3 },
];

const SIDEBAR_NAV_ITEMS: { key: NavTab; label: string; Icon: React.FC<{ size?: number }> }[] = [
  { key: 'HOME', label: 'Meadow', Icon: Home },
  { key: 'CARDS', label: 'Wallets', Icon: CreditCard },
  { key: 'BILLS', label: 'Bills', Icon: ReceiptText },
  { key: 'SANCTUARY', label: 'Goals', Icon: Sprout },
  { key: 'INSIGHTS', label: 'Insights', Icon: BarChart3 },
];

export default function App() {
  const store = useBudgetStore();
  const { uiState, activeToast, celebrationBurstKey } = store;
  const isLanternNight = uiState.payCycleConfig.darkModeEnabled;

  const [activeTab, setActiveTab] = useState<NavTab>('HOME');

  // Modal / Sheet states
  const [txSheetOpen, setTxSheetOpen] = useState(false);
  const [txInitialMode, setTxInitialMode] = useState<TransactionType>('EXPENSE');
  const [txInitialCardId, setTxInitialCardId] = useState<number | null>(null);
  const [txLockToCard, setTxLockToCard] = useState(false);
  const [editingTx, setEditingTx] = useState<LedgerTransaction | null>(null);
  const [viewingTx, setViewingTx] = useState<LedgerTransaction | null>(null);

  const [cardSheetOpen, setCardSheetOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<BankCard | null>(null);

  const [catManagerOpen, setCatManagerOpen] = useState(false);
  const [catEditorOpen, setCatEditorOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [catDefaultType, setCatDefaultType] = useState<CategoryType>('EXPENSE');
  const [onCategoryCreatedCb, setOnCategoryCreatedCb] = useState<((id: number) => void) | null>(
    null,
  );

  const [goalEditorOpen, setGoalEditorOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  const [contribGoal, setContribGoal] = useState<SavingsGoal | null>(null);
  const [wateringGoalId, setWateringGoalId] = useState<number | null>(null);

  const [ruleEditorOpen, setRuleEditorOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<RecurringRule | null>(null);
  const [rulePreset, setRulePreset] = useState<BillPreset | null>(null);
  const [payingRule, setPayingRule] = useState<RecurringRule | null>(null);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [inboxOpen, setInboxOpen] = useState(false);
  const [inboxReadDate, setInboxReadDate] = useState<string>(() =>
    typeof window !== 'undefined' ? window.localStorage.getItem('komorebi_inbox_read_date') ?? '' : '',
  );

  const activeSeason = resolveActiveSeason(uiState.payCycleConfig.seasonTheme);

  const todayDateKey = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  })();

  const todayStart = PayCycleCalculator.startOfDay(Date.now());
  const dueSoonBillsCount = uiState.recurringRules.filter((r) => {
    if (!r.isActive || r.type !== 'EXPENSE') return false;
    const days = Math.ceil((r.nextDueDateMillis - todayStart) / 86_400_000);
    return days <= 7;
  }).length;
  const hasMonthlyAlert =
    uiState.payCycleConfig.monthlyBudgetCentavos > 0 &&
    uiState.thisMonthExpenseCentavos >= uiState.payCycleConfig.monthlyBudgetCentavos * 0.8;
  const hasInboxAlerts = dueSoonBillsCount > 0 || hasMonthlyAlert;
  const hasUnreadInbox = hasInboxAlerts && inboxReadDate !== todayDateKey;

  const markInboxRead = () => {
    setInboxReadDate(todayDateKey);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('komorebi_inbox_read_date', todayDateKey);
    }
  };

  const openTransactionSheet = (
    mode: TransactionType,
    cardId: number | null = null,
    existing: LedgerTransaction | null = null,
    lockToCard = false,
  ) => {
    setTxInitialMode(mode);
    setTxInitialCardId(cardId);
    setTxLockToCard(lockToCard);
    setEditingTx(existing);
    setTxSheetOpen(true);
  };

  const openNewCategory = (type: CategoryType, onCreated?: (id: number) => void) => {
    setEditingCategory(null);
    setCatDefaultType(type);
    setOnCategoryCreatedCb(() => onCreated ?? null);
    setCatEditorOpen(true);
  };

  if (!uiState.payCycleConfig.onboardingDismissed) {
    return (
      <>
        <WelcomeScreen
          config={uiState.payCycleConfig}
          isLanternNight={isLanternNight}
          onToggleDarkMode={store.toggleDarkMode}
          onFinish={store.completeWelcomeSetup}
        />
        {activeToast && (
          <div className="fixed bottom-6 inset-x-4 z-50 pointer-events-none flex justify-center">
            <PokoToastPill
              message={activeToast.message}
              isCelebration={activeToast.isCelebration}
              mood={activeToast.mood}
              isLanternNight={isLanternNight}
              canUndo={activeToast.canUndo}
              onUndoClick={store.undoLastDelete}
              onDismiss={store.dismissToast}
            />
          </div>
        )}
      </>
    );
  }

  const moment = PayCycleCalculator.currentDayMoment();
  const topSubtitle = isLanternNight ? moment.lanternSubtitle : moment.meadowSubtitle;

  return (
    <div
      style={{
        background:
          'linear-gradient(165deg, var(--backdrop-from), var(--backdrop-via) 42%, var(--backdrop-to))',
      }}
      className="relative min-h-screen w-full text-[var(--ink)] flex flex-col md:flex-row"
    >
      <LanternLampGlowBackdrop isLanternNight={isLanternNight} />
      <MeadowFloatingMotes
        isLanternNight={isLanternNight}
        variant="fullscreen"
        season={activeSeason}
        className={`fixed inset-0 z-40 pointer-events-none ${isLanternNight ? 'opacity-85' : 'opacity-75'}`}
      />

      {/* Desktop Left Sanctuary Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-64 md:shrink-0 md:sticky md:top-0 md:h-screen z-20 border-r border-[var(--outline-variant)]/70 bg-[var(--surface-card)]/85 backdrop-blur-md p-5 justify-between">
        <div className="space-y-6">
          <div className="flex items-center gap-2.5 px-1">
            <img
              src="/images/ic_app_icon_fg.jpg"
              alt="Komorebi Budget"
              className="w-10 h-10 rounded-2xl object-cover border border-[var(--outline-variant)]"
            />
            <div className="min-w-0">
              <div className="font-display text-lg font-medium leading-tight text-[var(--ink)]">
                Komorebi
              </div>
              <div className="text-[11px] font-semibold text-[var(--muted-ink)] truncate">
                {isLanternNight ? 'Lantern Sanctuary' : 'Meadow Ledger'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openTransactionSheet('EXPENSE')}
            className="w-full h-11 rounded-2xl bg-[var(--primary)] text-[var(--on-primary)] font-bold text-sm flex items-center justify-center gap-2 shadow-sm hover:brightness-95 active:scale-[0.98] transition cursor-pointer"
          >
            <Plus size={17} />
            <span>Quick Entry</span>
          </button>

          <nav aria-label="Primary navigation" className="space-y-1.5">
            {SIDEBAR_NAV_ITEMS.map(({ key, label, Icon }) => {
              const active = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`w-full h-11 px-3.5 rounded-2xl flex items-center gap-3 text-sm font-bold transition cursor-pointer whitespace-nowrap ${active
                    ? 'bg-[var(--primary-container)] text-[var(--on-primary-container)]'
                    : 'text-[var(--muted-ink)] hover:bg-[var(--surface-warm)]/70 hover:text-[var(--ink)]'
                    }`}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl bg-[var(--surface-warm)]/70 border border-[var(--outline-variant)]/50 p-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--ink)]">
              <Leaf size={14} className="text-[var(--primary)]" />
              <span>{isLanternNight ? 'Lantern Night' : 'Meadow Day'}</span>
            </div>
            <SwingingLanternToggle
              isLanternNight={isLanternNight}
              onToggle={() => store.toggleDarkMode(!isLanternNight)}
              className="w-10 h-10"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setInboxOpen(true);
                markInboxRead();
              }}
              className="relative flex-1 h-11 px-3 rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-card)] text-xs font-bold text-[var(--ink)] flex items-center justify-center gap-1.5 hover:border-[var(--primary)] transition cursor-pointer"
            >
              <Bell size={15} className="text-[var(--muted-ink)]" />
              <span>Inbox</span>
              {hasUnreadInbox && (
                <span className="w-2 h-2 rounded-full bg-[var(--primary)] shrink-0" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="flex-1 h-11 px-3 rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-card)] text-xs font-bold text-[var(--ink)] flex items-center justify-center gap-1.5 hover:border-[var(--primary)] transition cursor-pointer"
            >
              <Settings size={15} className="text-[var(--muted-ink)]" />
              <span>Settings</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        {/* Top Sticky Header */}
        <header className="sticky top-0 z-30 bg-[var(--bg)]/70 backdrop-blur-md pt-[env(safe-area-inset-top)]">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h1 className="font-display text-2xl font-medium text-[var(--ink)] leading-tight truncate">
                Komorebi
              </h1>
              <p className="text-[11px] sm:text-xs font-semibold text-[var(--muted-ink)] truncate">
                {topSubtitle}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="md:hidden">
                <SwingingLanternToggle
                  isLanternNight={isLanternNight}
                  onToggle={() => store.toggleDarkMode(!isLanternNight)}
                  className="w-11 h-11"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setInboxOpen(true);
                  markInboxRead();
                }}
                aria-label="Open Sanctuary Reminders"
                className="relative w-11 h-11 rounded-full bg-[var(--surface-card)]/95 border border-[var(--outline-variant)] flex items-center justify-center text-[var(--ink)] shadow-xs hover:border-[var(--primary)] transition cursor-pointer"
              >
                <Bell size={18} />
                {hasUnreadInbox && (
                  <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[var(--primary)] ring-2 ring-[var(--surface-card)]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                aria-label="Open Sanctuary Settings"
                className="w-11 h-11 rounded-full bg-[var(--surface-card)]/95 border border-[var(--outline-variant)] flex items-center justify-center text-[var(--ink)] shadow-xs hover:border-[var(--primary)] transition cursor-pointer"
              >
                <Settings size={18} />
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable Screen Body */}
        <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-3.5 pb-[calc(7rem+env(safe-area-inset-bottom))] md:pb-10">
          {activeTab === 'HOME' && (
            <HomeMeadowScreen
              uiState={uiState}
              isLanternNight={isLanternNight}
              onAddIncomeClick={() => openTransactionSheet('INCOME')}
              onAddExpenseClick={() => openTransactionSheet('EXPENSE')}
              onTransferClick={() => openTransactionSheet('TRANSFER')}
              onNavigateToBills={() => {
                setEditingRule(null);
                setRulePreset(null);
                setRuleEditorOpen(true);
              }}
              onGoalClick={() => setActiveTab('SANCTUARY')}
              onAddGoalClick={() => {
                setEditingGoal(null);
                setGoalEditorOpen(true);
              }}
              onTransactionClick={(tx) => setViewingTx(tx)}
              onConfirmPendingRule={(ruleId) => {
                const target = uiState.recurringRules.find((r) => r.id === ruleId);
                if (target && target.type === 'EXPENSE') {
                  setPayingRule(target);
                } else {
                  store.postRecurringNow(ruleId);
                }
              }}
              onSkipPendingRule={store.skipRecurringCycle}
              onSearchChange={store.setSearchQuery}
              onTypeFilterChange={store.setTypeFilter}
              onCardFilterChange={store.setCardFilter}
              onClearFilters={store.clearLedgerFilters}
              onOpenPayCycleSettings={() => setSettingsOpen(true)}
              onNavigateToWallets={() => setActiveTab('CARDS')}
            />
          )}

          {activeTab === 'CARDS' && (
            <CardsWalletScreen
              cards={uiState.cards}
              totalLiquidBalanceCentavos={uiState.totalLiquidBalanceCentavos}
              cashBalanceCentavos={uiState.cashBalanceCentavos}
              bankCardsBalanceCentavos={uiState.bankCardsBalanceCentavos}
              isLanternNight={isLanternNight}
              onAddCardClick={() => {
                setEditingCard(null);
                setCardSheetOpen(true);
              }}
              onEditCardClick={(card) => {
                setEditingCard(card);
                setCardSheetOpen(true);
              }}
              onDepositToCardClick={(card) => openTransactionSheet('INCOME', card.id, null, true)}
              onTransferFromCardClick={(card) => openTransactionSheet('TRANSFER', card.id, null, true)}
            />
          )}

          {activeTab === 'BILLS' && (
            <BillsScreen
              recurringRules={uiState.recurringRules}
              pendingConfirmationRules={uiState.pendingConfirmationRules}
              transactions={uiState.transactions}
              cards={uiState.cards}
              categories={uiState.categories}
              payCycleWindow={uiState.payCycleWindow}
              isLanternNight={isLanternNight}
              onAddBillClick={(preset) => {
                setEditingRule(null);
                setRulePreset(preset ?? null);
                setRuleEditorOpen(true);
              }}
              onEditRuleClick={(rule) => {
                setEditingRule(rule);
                setRulePreset(null);
                setRuleEditorOpen(true);
              }}
              onToggleRuleActive={store.toggleRecurringRule}
              onPostRuleNow={(ruleId) => {
                const target = uiState.recurringRules.find((r) => r.id === ruleId);
                if (target) setPayingRule(target);
              }}
              onSkipRule={store.skipRecurringCycle}
              onTransactionClick={(tx) => setViewingTx(tx)}
            />
          )}

          {activeTab === 'SANCTUARY' && (
            <SanctuaryScreen
              goals={uiState.goals}
              cards={uiState.cards}
              isLanternNight={isLanternNight}
              wateringGoalId={wateringGoalId}
              onAddGoalClick={() => {
                setEditingGoal(null);
                setGoalEditorOpen(true);
              }}
              onEditGoalClick={(goal) => {
                setEditingGoal(goal);
                setGoalEditorOpen(true);
              }}
              onContributeGoalClick={(goal) => setContribGoal(goal)}
              onHarvestGoal={store.harvestGoal}
            />
          )}

          {activeTab === 'INSIGHTS' && (
            <InsightsScreen
              uiState={uiState}
              isLanternNight={isLanternNight}
              onSelectPeriod={store.setAnalyticsPeriod}
              onSelectCard={store.setAnalyticsCardId}
              onSetMonthlyBudget={store.setMonthlyBudgetCentavos}
              onSetCategoryLimit={store.setCategoryLimitCentavos}
            />
          )}
        </main>
      </div>

      {/* Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--outline-variant)]/75 bg-[var(--surface-card)]/96 backdrop-blur-md pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_-8px_rgba(30,40,30,0.08)]"
      >
        <div className="grid grid-cols-5 h-16 max-w-lg mx-auto px-1.5 items-end pb-1.5">
          {MOBILE_NAV_ITEMS.map(({ key, label, Icon }) => {
            const active = activeTab === key;
            const isCenterMeadow = key === 'HOME';
            if (isCenterMeadow) {
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className="flex flex-col items-center justify-end gap-0.5 cursor-pointer min-h-[44px]"
                >
                  <span
                    className={`w-12 h-11 rounded-[16px] -mt-3.5 flex items-center justify-center transition-all ${
                      active
                        ? 'bg-[var(--primary)] text-[var(--on-primary)] shadow-[0_4px_12px_-3px_rgba(62,111,73,0.4)]'
                        : 'bg-[#E1F3DD] dark:bg-[#27392A] text-[var(--on-primary-container)] border border-[#BBDAB4] dark:border-[#426047] shadow-xs'
                    }`}
                  >
                    <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" fill="currentColor">
                      <path d="M12 3.2 3.5 10.4a1 1 0 0 0-.35.76V19.5A1.5 1.5 0 0 0 4.65 21h4.6a.75.75 0 0 0 .75-.75v-4.5c0-.69.56-1.25 1.25-1.25h1.5c.69 0 1.25.56 1.25 1.25v4.5c0 .41.34.75.75.75h4.6a1.5 1.5 0 0 0 1.5-1.5v-8.34a1 1 0 0 0-.35-.76L12 3.2Z" />
                    </svg>
                  </span>
                  <span
                    className={`text-[11px] whitespace-nowrap leading-tight ${
                      active ? 'font-bold text-[var(--primary)]' : 'font-semibold text-[var(--muted-ink)]'
                    }`}
                  >
                    {label}
                  </span>
                </button>
              );
            }
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className="flex flex-col items-center justify-center gap-0.5 cursor-pointer min-h-[44px]"
              >
                <span
                  className={`px-3 py-1 rounded-full transition ${
                    active
                      ? 'bg-[var(--primary-container)] text-[var(--on-primary-container)]'
                      : 'text-[var(--muted-ink)]'
                  }`}
                >
                  <Icon size={19} />
                </span>
                <span
                  className={`text-[11px] whitespace-nowrap leading-tight ${
                    active ? 'font-bold text-[var(--ink)]' : 'font-medium text-[var(--muted-ink)]'
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals & Sheets */}
      <TransactionEntrySheet
        open={txSheetOpen}
        initialMode={txInitialMode}
        initialCardId={txInitialCardId}
        lockToCard={txLockToCard}
        editingTransaction={editingTx}
        cards={uiState.cards}
        categories={uiState.categories}
        goals={uiState.goals}
        onDismiss={() => setTxSheetOpen(false)}
        onOpenNewCategory={openNewCategory}
        onSaveDeposit={store.recordDeposit}
        onSaveExpense={store.recordExpense}
        onSaveTransfer={store.recordTransfer}
        onUpdateExisting={store.updateTransaction}
        onDeleteExisting={store.deleteTransaction}
      />

      <BankCardEditorSheet
        open={cardSheetOpen}
        editingCard={editingCard}
        onDismiss={() => setCardSheetOpen(false)}
        onSave={store.saveCard}
        onArchive={store.archiveCard}
      />

      <CategoryManagerSheet
        open={catManagerOpen}
        categories={uiState.categories}
        onDismiss={() => setCatManagerOpen(false)}
        onAddCategory={() => openNewCategory('EXPENSE')}
        onEditCategory={(cat) => {
          setEditingCategory(cat);
          setCatDefaultType(cat.type);
          setOnCategoryCreatedCb(null);
          setCatEditorOpen(true);
        }}
        onDeleteCategory={store.deleteCategory}
      />

      <CategoryEditorDialog
        open={catEditorOpen}
        editingCategory={editingCategory}
        defaultType={catDefaultType}
        onDismiss={() => setCatEditorOpen(false)}
        onSave={(params) => store.saveCategory(params, onCategoryCreatedCb ?? undefined)}
      />

      <SavingsGoalEditorSheet
        open={goalEditorOpen}
        editingGoal={editingGoal}
        cards={uiState.cards}
        onDismiss={() => setGoalEditorOpen(false)}
        onSave={store.saveGoal}
        onDelete={store.deleteGoal}
      />

      <GoalContributionDialog
        open={contribGoal !== null}
        goal={contribGoal}
        cards={uiState.cards}
        onDismiss={() => setContribGoal(null)}
        onContribute={(goalId, cardId, amountCentavos, note) => {
          const ok = store.contributeToGoal(goalId, cardId, amountCentavos, note);
          if (ok) {
            setWateringGoalId(goalId);
            window.setTimeout(() => {
              setWateringGoalId((cur) => (cur === goalId ? null : cur));
            }, 1800);
          }
        }}
        onWithdraw={store.withdrawFromGoal}
      />

      <RecurringRuleEditorSheet
        open={ruleEditorOpen}
        editingRule={editingRule}
        initialPreset={rulePreset}
        cards={uiState.cards}
        categories={uiState.categories}
        onDismiss={() => {
          setRuleEditorOpen(false);
          setRulePreset(null);
        }}
        onSave={store.saveRecurringRule}
        onDelete={store.deleteRecurringRule}
      />

      <PayBillSheet
        open={payingRule !== null}
        rule={payingRule}
        cards={uiState.cards}
        categories={uiState.categories}
        onDismiss={() => setPayingRule(null)}
        onConfirmPay={(ruleId, params) => store.postRecurringNow(ruleId, params)}
      />

      <PayCycleSettingsSheet
        open={settingsOpen}
        config={uiState.payCycleConfig}
        isLanternNight={isLanternNight}
        onDismiss={() => setSettingsOpen(false)}
        onSaveConfig={store.updatePayCycleConfig}
        onToggleDarkMode={store.toggleDarkMode}
        onOpenCategories={() => setCatManagerOpen(true)}
        onOpenWelcome={store.reopenWelcome}
        onSendTestNotification={store.sendTestNotification}
        onClearLedgerRecords={store.clearLedgerRecords}
        onResetAllSanctuaryData={store.resetAllSanctuaryData}
      />

      <TransactionDetailSheet
        open={viewingTx !== null}
        transaction={viewingTx}
        cards={uiState.cards}
        categories={uiState.categories}
        goals={uiState.goals}
        recurringRules={uiState.recurringRules}
        onDismiss={() => setViewingTx(null)}
        onDelete={store.deleteTransaction}
      />

      <NotificationInboxSheet
        open={inboxOpen}
        isLanternNight={isLanternNight}
        hasUnread={hasUnreadInbox}
        recurringRules={uiState.recurringRules}
        transactions={uiState.transactions}
        goals={uiState.goals}
        categories={uiState.categories}
        payCycleConfig={uiState.payCycleConfig}
        spentTodayCentavos={uiState.spentTodayCentavos}
        totalLiquidBalanceCentavos={uiState.totalLiquidBalanceCentavos}
        onDismiss={() => setInboxOpen(false)}
        onPayBill={(rule) => setPayingRule(rule)}
        onMarkAllRead={markInboxRead}
      />

      {/* Offline Indicator, Celebration Burst & Poko Toast */}
      <OfflineIndicator />

      <KomorebiCelebrationBurst
        triggerKey={celebrationBurstKey}
        isLanternNight={isLanternNight}
      />

      {activeToast && (
        <div className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] md:bottom-6 inset-x-4 z-50 pointer-events-none flex justify-center">
          <PokoToastPill
            message={activeToast.message}
            isCelebration={activeToast.isCelebration}
            mood={activeToast.mood}
            isLanternNight={isLanternNight}
            canUndo={activeToast.canUndo}
            onUndoClick={store.undoLastDelete}
            onDismiss={store.dismissToast}
          />
        </div>
      )}
    </div>
  );
}
