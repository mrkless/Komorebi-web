import React, { useState } from 'react';
import {
  BarChart3,
  CreditCard,
  Home,
  Leaf,
  Plus,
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
import { PayCycleCalculator } from './domain/payCycleCalculator';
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
  TransactionEntrySheet,
} from './components/TransactionAndCardSheets';
import {
  CategoryEditorDialog,
  CategoryManagerSheet,
  GoalContributionDialog,
  PayCycleSettingsSheet,
  RecurringRuleEditorSheet,
  SavingsGoalEditorSheet,
} from './components/SanctuaryAndSettingsSheets';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { HomeMeadowScreen } from './screens/HomeMeadowScreen';
import { CardsWalletScreen } from './screens/CardsWalletScreen';
import { SanctuaryScreen } from './screens/SanctuaryScreen';
import { InsightsScreen } from './screens/InsightsScreen';
import { OfflineIndicator, PWAInstallButton } from './components/PWAComponents';

type NavTab = 'HOME' | 'CARDS' | 'SANCTUARY' | 'INSIGHTS';

const NAV_ITEMS: { key: NavTab; label: string; Icon: React.FC<{ size?: number }> }[] = [
  { key: 'HOME', label: 'Meadow', Icon: Home },
  { key: 'CARDS', label: 'Wallets', Icon: CreditCard },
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
  const [editingTx, setEditingTx] = useState<LedgerTransaction | null>(null);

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

  const [ruleEditorOpen, setRuleEditorOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<RecurringRule | null>(null);

  const [settingsOpen, setSettingsOpen] = useState(false);

  const openTransactionSheet = (
    mode: TransactionType,
    cardId: number | null = null,
    existing: LedgerTransaction | null = null,
  ) => {
    setTxInitialMode(mode);
    setTxInitialCardId(cardId);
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
  const topSubtitle = uiState.payCycleConfig.showPaydayCountdown
    ? `${isLanternNight ? moment.lanternSubtitle : moment.meadowSubtitle} • ${
        uiState.payCycleWindow.daysUntilNextPayday === 0
          ? 'Payday Today'
          : `${uiState.payCycleWindow.daysUntilNextPayday}d to Payday`
      }`
    : isLanternNight
      ? moment.lanternSubtitle
      : moment.meadowSubtitle;

  return (
    <div
      style={{
        background:
          'linear-gradient(165deg, var(--backdrop-from), var(--backdrop-via) 42%, var(--backdrop-to))',
      }}
      className="relative min-h-screen w-full text-[var(--ink)] flex flex-col md:flex-row"
    >
      <LanternLampGlowBackdrop isLanternNight={isLanternNight} />
      <MeadowFloatingMotes isLanternNight={isLanternNight} className="fixed inset-0 z-0 opacity-45" />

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
            {NAV_ITEMS.map(({ key, label, Icon }) => {
              const active = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`w-full h-11 px-3.5 rounded-2xl flex items-center gap-3 text-sm font-bold transition cursor-pointer whitespace-nowrap ${
                    active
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

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="w-full h-11 px-3.5 rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-card)] text-xs font-bold text-[var(--ink)] flex items-center gap-2.5 hover:border-[var(--primary)] transition cursor-pointer"
          >
            <Settings size={16} className="text-[var(--muted-ink)]" />
            <span>Sanctuary Settings</span>
          </button>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        {/* Top Sticky Header */}
        <header className="sticky top-0 z-30 border-b border-[var(--outline-variant)]/60 bg-[var(--bg)]/85 backdrop-blur-md pt-[env(safe-area-inset-top)]">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h1 className="font-display text-xl sm:text-2xl font-medium text-[var(--ink)] leading-tight truncate">
                Komorebi
              </h1>
              <p className="text-[11px] sm:text-xs font-semibold text-[var(--muted-ink)] truncate">
                {topSubtitle}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <PWAInstallButton variant="compact" />
              <div className="md:hidden">
                <SwingingLanternToggle
                  isLanternNight={isLanternNight}
                  onToggle={() => store.toggleDarkMode(!isLanternNight)}
                  className="w-11 h-11"
                />
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                aria-label="Open Sanctuary Settings"
                className="w-11 h-11 rounded-full bg-[var(--surface-card)]/90 border border-[var(--outline-variant)] flex items-center justify-center text-[var(--ink)] hover:border-[var(--primary)] transition cursor-pointer"
              >
                <Settings size={18} />
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable Screen Body */}
        <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-5 pb-[calc(7rem+env(safe-area-inset-bottom))] md:pb-10">
          {activeTab === 'HOME' && (
            <HomeMeadowScreen
              uiState={uiState}
              isLanternNight={isLanternNight}
              onAddIncomeClick={() => openTransactionSheet('INCOME')}
              onAddExpenseClick={() => openTransactionSheet('EXPENSE')}
              onTransferClick={() => openTransactionSheet('TRANSFER')}
              onGoalClick={(g) => setContribGoal(g)}
              onAddGoalClick={() => {
                setEditingGoal(null);
                setGoalEditorOpen(true);
              }}
              onTransactionClick={(tx) => openTransactionSheet(tx.type, tx.cardId, tx)}
              onConfirmPendingRule={store.postRecurringNow}
              onSkipPendingRule={store.skipRecurringCycle}
              onSearchChange={store.setSearchQuery}
              onTypeFilterChange={store.setTypeFilter}
              onCardFilterChange={store.setCardFilter}
              onClearFilters={store.clearLedgerFilters}
              onOpenPayCycleSettings={() => setSettingsOpen(true)}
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
              onDepositToCardClick={(card) => openTransactionSheet('INCOME', card.id)}
              onTransferFromCardClick={(card) => openTransactionSheet('TRANSFER', card.id)}
            />
          )}

          {activeTab === 'SANCTUARY' && (
            <SanctuaryScreen
              goals={uiState.goals}
              recurringRules={uiState.recurringRules}
              cards={uiState.cards}
              categories={uiState.categories}
              isLanternNight={isLanternNight}
              onAddGoalClick={() => {
                setEditingGoal(null);
                setGoalEditorOpen(true);
              }}
              onEditGoalClick={(goal) => {
                setEditingGoal(goal);
                setGoalEditorOpen(true);
              }}
              onContributeGoalClick={(goal) => setContribGoal(goal)}
              onAddRuleClick={() => {
                setEditingRule(null);
                setRuleEditorOpen(true);
              }}
              onEditRuleClick={(rule) => {
                setEditingRule(rule);
                setRuleEditorOpen(true);
              }}
              onToggleRuleActive={store.toggleRecurringRule}
              onPostRuleNow={store.postRecurringNow}
            />
          )}

          {activeTab === 'INSIGHTS' && (
            <InsightsScreen
              uiState={uiState}
              isLanternNight={isLanternNight}
              onSelectPeriod={store.setAnalyticsPeriod}
              onSelectCard={store.setAnalyticsCardId}
              onSetMonthlyBudget={store.setMonthlyBudgetCentavos}
            />
          )}
        </main>
      </div>

      {/* Mobile Floating Quick Log (Meadow tab only) + Bottom Navigation Bar */}
      {activeTab === 'HOME' && (
        <button
          type="button"
          onClick={() => openTransactionSheet('EXPENSE')}
          aria-label="Quick entry"
          className="md:hidden fixed right-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-30 w-14 h-14 rounded-2xl bg-[var(--primary)] text-[var(--on-primary)] shadow-lg flex items-center justify-center active:scale-95 transition cursor-pointer"
        >
          <Plus size={24} />
        </button>
      )}

      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--outline-variant)] bg-[var(--surface-card)]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-4 h-18 max-w-lg mx-auto px-2">
          {NAV_ITEMS.map(({ key, label, Icon }) => {
            const active = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className="flex flex-col items-center justify-center gap-1 cursor-pointer min-h-[44px]"
              >
                <span
                  className={`px-4 py-1 rounded-full transition ${
                    active
                      ? 'bg-[var(--primary-container)] text-[var(--on-primary-container)]'
                      : 'text-[var(--muted-ink)]'
                  }`}
                >
                  <Icon size={19} />
                </span>
                <span
                  className={`text-[11px] whitespace-nowrap ${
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
        onContribute={store.contributeToGoal}
        onWithdraw={store.withdrawFromGoal}
      />

      <RecurringRuleEditorSheet
        open={ruleEditorOpen}
        editingRule={editingRule}
        cards={uiState.cards}
        categories={uiState.categories}
        onDismiss={() => setRuleEditorOpen(false)}
        onSave={store.saveRecurringRule}
        onDelete={store.deleteRecurringRule}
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
