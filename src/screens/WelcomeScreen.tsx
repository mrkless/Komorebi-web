import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Leaf, Moon, Sparkles, Sun } from 'lucide-react';
import { PayCycleConfig } from '../types/models';
import { GhibliSpiritMascot, MeadowFloatingMotes } from '../components/GhibliMotion';

const CHAPTERS = [
  {
    chapterTag: 'PROLOGUE',
    title: 'Komorebi',
    etymology: '木漏れ日 · Komorebi (ko-mo-re-bi)',
    body: 'Sunlight gently filtering through swaying tree leaves—the small, peaceful moments that illuminate everyday life.',
    quote:
      'Budgeting doesn’t need harsh alarms or spreadsheets. Like dappled light on moss, quiet awareness is enough.',
    image: null as string | null,
    features: ['Offline-first privacy', 'Peso & centavo precision', 'Cozy Ghibli calm'],
  },
  {
    chapterTag: 'CHAPTER I · WALLETS',
    title: 'Every Peso in One Clear Glade',
    etymology: 'Banks • E-Wallets • Cash on Hand',
    body: 'Gather your payroll bank card, GCash or Maya e-wallet, and physical cash into pastel pocket cards that update together.',
    quote:
      'Know what is truly safe to spend before upcoming bills arrive, with zero guesswork.',
    image: '/images/img_empty_wallet.jpg',
    features: ['Payday countdown (optional)', 'Instant wallet transfers', 'Recurring bill reminders'],
  },
  {
    chapterTag: 'CHAPTER II · SAVINGS JARS',
    title: 'Plant Seeds & Watch Goals Blossom',
    etymology: 'Savings Jars • Gentle Insights',
    body: 'Split a slice of every salary deposit straight into emergency funds, trips, or quiet milestones—and watch your savings sprout.',
    quote:
      'See where your pesos go through soft category rings, daily rhythm bars, and Poko’s friendly notes.',
    image: '/images/img_savings_sprout.jpg',
    features: ['Paycheck goal splits', 'Monthly spending guide', 'Unlimited custom categories'],
  },
  {
    chapterTag: 'CHAPTER III · COTTAGE LANTERN',
    title: 'Choose Your Light',
    etymology: 'Cottage Lantern • Switch anytime above',
    body: 'Begin in sunlit Meadow Day or unwind under the cottage lantern with warm amber fireflies in Lantern Night. Your cozy ledger awaits.',
    quote: 'You can always change themes, replay this story, or customize pay cycles in Settings.',
    image: null as string | null,
    features: [],
  },
];

export const WelcomeScreen: React.FC<{
  config: PayCycleConfig;
  isLanternNight: boolean;
  onToggleDarkMode: (enabled: boolean) => void;
  onFinish: (config: PayCycleConfig) => void;
}> = ({ config, isLanternNight, onToggleDarkMode, onFinish }) => {
  const [page, setPage] = useState(0);
  const current = CHAPTERS[page];
  const isLast = page === CHAPTERS.length - 1;

  const completeWithTheme = (dark: boolean) => {
    onFinish({ ...config, darkModeEnabled: dark, onboardingDismissed: true });
  };

  return (
    <div
      style={{
        background:
          'linear-gradient(160deg, var(--backdrop-from), var(--backdrop-via), var(--backdrop-to))',
      }}
      className="relative min-h-screen w-full flex flex-col items-center justify-between px-4 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:py-10 overflow-hidden"
    >
      <MeadowFloatingMotes isLanternNight={isLanternNight} />

      {/* Top row */}
      <div className="relative z-10 w-full max-w-xl flex items-center justify-between">
        <div className="inline-flex items-center gap-2 rounded-full bg-[var(--surface-card)]/90 border border-[var(--outline-variant)] px-3 py-1.5 shadow-xs">
          <Leaf size={14} className="text-[var(--primary)]" />
          <span className="text-xs font-bold text-[var(--ink)]">Komorebi Budget</span>
        </div>

        <button
          type="button"
          onClick={() => completeWithTheme(isLanternNight)}
          className="px-3.5 py-2 rounded-full text-xs font-bold text-[var(--muted-ink)] hover:text-[var(--ink)] hover:bg-[var(--surface-card)]/70 transition cursor-pointer"
        >
          Skip Story
        </button>
      </div>

      {/* Main Story Card */}
      <main className="relative z-10 w-full max-w-xl my-auto py-4">
        <div className="rounded-[28px] bg-[var(--surface-card)]/95 border border-[var(--outline-variant)] shadow-xl overflow-hidden">
          {current.image ? (
            <div className="relative h-48 sm:h-56 w-full overflow-hidden">
              <img
                src={current.image}
                alt={current.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
              <span className="absolute bottom-3 left-4 rounded-full bg-black/55 backdrop-blur-xs text-[#FFF6DC] px-3 py-1 text-[11px] font-bold tracking-wider">
                {current.chapterTag}
              </span>
            </div>
          ) : (
            <div className="relative h-44 sm:h-48 w-full overflow-hidden">
              <img
                src={isLanternNight ? '/images/img_lantern_banner.jpg' : '/images/img_meadow_banner.jpg'}
                alt="Komorebi landscape"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/25 to-transparent flex flex-col justify-between p-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-black/50 backdrop-blur-xs text-[#FFF6DC] px-3 py-1 text-[11px] font-bold tracking-wider">
                    {current.chapterTag}
                  </span>
                  <GhibliSpiritMascot
                    isLanternNight={isLanternNight}
                    mood="HAPPY"
                    size={46}
                  />
                </div>

                {page === 0 && (
                  <div className="inline-flex items-center gap-1.5 self-start rounded-full bg-black/45 backdrop-blur-xs px-3 py-1 text-[11px] font-semibold text-[#FFF4D1]">
                    <Sparkles size={12} />
                    Crafted under sunlit leaves by Lester Bucag
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="p-5 sm:p-7 space-y-4">
            {page === 0 ? (
              <div className="rounded-2xl bg-[var(--primary-container)]/55 border border-[var(--primary)]/35 p-3.5">
                <div className="text-xs font-bold text-[var(--primary)] tracking-wide">
                  {current.etymology}
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-medium text-[var(--ink)] mt-0.5 leading-tight">
                  {current.title}
                </h1>
                <p className="text-xs text-[var(--muted-ink)] mt-1 leading-relaxed">
                  {current.body}
                </p>
              </div>
            ) : (
              <>
                <div>
                  <div className="text-xs font-bold text-[var(--primary)] tracking-wide">
                    {current.etymology}
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-medium text-[var(--ink)] mt-1 leading-tight">
                    {current.title}
                  </h1>
                </div>

                <p className="text-sm text-[var(--ink)]/90 leading-relaxed">{current.body}</p>
              </>
            )}

            <div className="rounded-2xl bg-[var(--surface-warm)]/75 border border-[var(--outline-variant)]/60 p-3.5">
              <p className="font-display italic text-xs text-[var(--muted-ink)] leading-relaxed">
                “{current.quote}”
              </p>
            </div>

            {current.features.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {current.features.map((feat) => (
                  <span
                    key={feat}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary-container)]/75 text-[var(--on-primary-container)] px-3 py-1 text-xs font-bold"
                  >
                    <Check size={12} />
                    {feat}
                  </span>
                ))}
              </div>
            )}

            {/* Theme Selector on Final Chapter */}
            {isLast && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onToggleDarkMode(false)}
                  className={`rounded-2xl p-3.5 border text-left transition cursor-pointer ${
                    !isLanternNight
                      ? 'bg-[#FBF7EE] border-[#3E6F49] ring-2 ring-[#3E6F49]/35 text-[#151F17]'
                      : 'bg-[var(--surface-warm)]/60 border-[var(--outline-variant)] text-[var(--ink)]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Sun size={20} className="text-[#D48A21]" />
                    {!isLanternNight && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#3E6F49] text-white">
                        Selected
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-bold mt-2">Meadow Day</div>
                  <div className="text-[11px] opacity-75">Sunlit cream & sage</div>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleDarkMode(true)}
                  className={`rounded-2xl p-3.5 border text-left transition cursor-pointer ${
                    isLanternNight
                      ? 'bg-[#28221B] border-[#F5BA62] ring-2 ring-[#F5BA62]/40 text-[#FBF3E4]'
                      : 'bg-[var(--surface-warm)]/60 border-[var(--outline-variant)] text-[var(--ink)]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Moon size={20} className="text-[#F5BA62]" />
                    {isLanternNight && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F5BA62] text-[#261704]">
                        Selected
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-bold mt-2">Lantern Night</div>
                  <div className="text-[11px] opacity-75">Warm twilight & amber</div>
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Bottom Controls */}
      <div className="relative z-10 w-full max-w-xl flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {CHAPTERS.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to chapter ${i + 1}`}
              onClick={() => setPage(i)}
              className={`h-2.5 rounded-full transition-all cursor-pointer ${
                i === page
                  ? 'w-7 bg-[var(--primary)]'
                  : 'w-2.5 bg-[var(--outline-variant)] hover:bg-[var(--outline)]'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          {page > 0 && (
            <button
              type="button"
              onClick={() => setPage((p) => p - 1)}
              className="h-11 px-4 rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-card)]/90 text-xs font-bold text-[var(--ink)] flex items-center gap-1.5 cursor-pointer hover:border-[var(--primary)]"
            >
              <ArrowLeft size={15} />
              Back
            </button>
          )}

          {!isLast ? (
            <button
              type="button"
              onClick={() => setPage((p) => p + 1)}
              className="h-11 px-5 rounded-2xl bg-[var(--primary)] text-[var(--on-primary)] text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:brightness-95"
            >
              Turn the Page
              <ArrowRight size={15} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => completeWithTheme(isLanternNight)}
              className="h-11 px-5 rounded-2xl bg-[var(--primary)] text-[var(--on-primary)] text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:brightness-95"
            >
              {isLanternNight ? (
                <>
                  <Moon size={15} />
                  Light the Lantern
                </>
              ) : (
                <>
                  <Leaf size={15} />
                  Enter the Meadow
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
