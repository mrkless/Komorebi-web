import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, Leaf, Moon, Sun } from 'lucide-react';
import { PayCycleConfig } from '../types/models';
import { GhibliSpiritMascot, MeadowFloatingMotes } from '../components/GhibliMotion';

const CHAPTERS = [
  {
    chapterTag: 'Prologue • Sunlit Leaves',
    title: 'The Whispering Meadow',
    etymology: '木漏れ日 · Komorebi (ko-mo-re-bi)',
    etymologyNote:
      'The gentle sunlight that filters through swaying tree leaves—a quiet reminder to let everyday finances breathe in peace.',
    body: 'Beyond the cedar hills lies a quiet clearing where your pesos rest in calm order—far from hurried spreadsheets and heavy noise.',
    quote: '“Welcome, traveler! Let’s keep your coins as calm as the breeze.”',
    image: null as string | null,
    features: [],
  },
  {
    chapterTag: 'Chapter I • The Wooden Desk',
    title: 'A Pouch, A Cup of Tea',
    etymology: '',
    etymologyNote: '',
    body: 'Here on the sunlit desk, every peso in your pocket, bank card, or e-wallet rests in harmony. Log daily allowance, income, or small coffees in a single breath.',
    quote: '“Cash and digital wallets live peacefully side by side.”',
    image: '/images/img_empty_wallet.jpg',
    features: [],
  },
  {
    chapterTag: 'Chapter II • The Tied Envelopes',
    title: 'Letters Tied with Twine',
    etymology: '',
    etymologyNote: '',
    body: 'Keep rent, utilities, and subscriptions tucked in quiet order—enter exact amounts when paying, skip a cycle, or pause anytime.',
    quote: '“Due dates stay calm when every bill has its own envelope.”',
    image: '/images/img_bills_banner.jpg',
    features: [],
  },
  {
    chapterTag: 'Chapter III • The Glass Jar',
    title: 'Sprouts of Tomorrow',
    etymology: '',
    etymologyNote: '',
    body: 'Drop by drop, modest savings gather like morning dew inside a glass jar—growing quietly into green sprouts for the journeys you dream of.',
    quote: '“Even tiny seeds grow sturdy roots with patience.”',
    image: '/images/img_savings_sprout.jpg',
    features: [],
  },
  {
    chapterTag: 'Chapter IV • The Open Window',
    title: 'Breeze Through the Window',
    etymology: '',
    etymologyNote: '',
    body: 'Look out the cottage window to read your money weather, set a gentle monthly spending guide, and see where every peso flows.',
    quote: '“Clarity feels like a morning breeze over sunlit hills.”',
    image: '/images/img_insights_banner.jpg',
    features: [],
  },
  {
    chapterTag: 'Chapter V • Cottage Lantern',
    title: 'Choose Your Light',
    etymology: 'Cottage Lantern • Switch anytime above',
    etymologyNote: '',
    body: 'Begin in sunlit Meadow Day or unwind under the cottage lantern with warm amber fireflies in Lantern Night. Your cozy ledger awaits.',
    quote: 'You can always change themes or reopen this Welcome Summary Book in Settings.',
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
      className="relative min-h-screen w-full flex flex-col items-center justify-center gap-3.5 px-4 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:py-8 overflow-hidden"
    >
      <MeadowFloatingMotes isLanternNight={isLanternNight} />

      {/* Top row */}
      <div className="relative z-10 w-full max-w-[430px] flex items-center justify-between">
        <div className="inline-flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
          <BookOpen size={16} className="text-[var(--primary)]" />
          <span>Welcome Summary Book</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleDarkMode(!isLanternNight)}
            aria-label="Toggle theme"
            className="w-9 h-9 rounded-full bg-[var(--surface-card)]/90 border border-[var(--outline-variant)] flex items-center justify-center shadow-xs hover:bg-[var(--surface-card)] transition cursor-pointer"
          >
            {isLanternNight ? (
              <Moon size={16} className="text-[#F5BA62]" />
            ) : (
              <Sun size={16} className="text-[#E69D24]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => completeWithTheme(isLanternNight)}
            className="px-3 py-1.5 rounded-full text-xs font-bold text-[var(--primary)] hover:bg-[var(--surface-card)]/70 transition cursor-pointer"
          >
            Skip
          </button>
        </div>
      </div>

      {/* Main Story Card */}
      <main className="relative z-10 w-full max-w-[430px]">
        <div className="rounded-[28px] bg-[var(--surface-card)]/95 border border-[var(--outline-variant)] shadow-xl overflow-hidden">
          <div className="relative h-48 sm:h-56 w-full overflow-hidden">
            <img
              src={
                current.image ??
                (isLanternNight ? '/images/img_lantern_banner.jpg' : '/images/img_meadow_banner.jpg')
              }
              alt={current.title}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[var(--surface-card)] via-[var(--surface-card)]/40 to-transparent" />
            <span className="absolute top-3.5 left-4 rounded-full bg-white/85 backdrop-blur-xs text-[#3B4A3F] border border-black/5 px-3 py-1 text-[11px] font-bold tracking-wide shadow-xs">
              {current.chapterTag}
            </span>
          </div>

          <div className="p-5 sm:p-7 space-y-4">
            {page === 0 ? (
              <>
                <h1 className="font-display text-2xl sm:text-3xl font-medium text-[var(--ink)] leading-tight">
                  {current.title}
                </h1>
                <div className="rounded-2xl bg-[var(--primary-container)]/55 border border-[var(--primary)]/35 p-3.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)] tracking-wide">
                    <Sun size={13} />
                    {current.etymology}
                  </div>
                  <p className="text-xs italic text-[var(--muted-ink)] mt-1 leading-relaxed">
                    {current.etymologyNote}
                  </p>
                </div>
                <p className="text-sm text-[var(--muted-ink)] leading-relaxed">
                  {current.body}
                </p>
              </>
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

            <div className="rounded-2xl bg-[var(--primary-container)]/35 border border-[var(--primary)]/20 p-3.5 flex items-center gap-3">
              <div className="shrink-0">
                <GhibliSpiritMascot
                  isLanternNight={isLanternNight}
                  mood="HAPPY"
                  size={34}
                />
              </div>
              <p className="font-display italic text-xs text-[var(--ink)]/85 leading-relaxed">
                {current.quote}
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
      <div className="relative z-10 w-full max-w-[430px] flex flex-col items-center gap-4">
        <div className="flex items-center justify-center gap-2">
          {CHAPTERS.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to chapter ${i + 1}`}
              onClick={() => setPage(i)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                i === page
                  ? 'w-7 bg-[var(--primary)]'
                  : 'w-2 bg-[var(--outline-variant)] hover:bg-[var(--outline)]'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-3 w-full">
          {page > 0 && (
            <button
              type="button"
              aria-label="Previous chapter"
              onClick={() => setPage((p) => p - 1)}
              className="h-12 w-16 shrink-0 rounded-full border border-[var(--outline-variant)] bg-[var(--surface-card)]/90 text-[var(--ink)] flex items-center justify-center cursor-pointer hover:border-[var(--primary)]"
            >
              <ArrowLeft size={18} />
            </button>
          )}

          {!isLast ? (
            <button
              type="button"
              onClick={() => setPage((p) => p + 1)}
              className="flex-1 h-12 rounded-full bg-[var(--primary)] text-[var(--on-primary)] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer hover:brightness-95"
            >
              Turn the Page
              <ArrowRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => completeWithTheme(isLanternNight)}
              className="flex-1 h-12 rounded-full bg-[var(--primary)] text-[var(--on-primary)] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer hover:brightness-95"
            >
              {isLanternNight ? (
                <>
                  <Moon size={16} />
                  Light the Lantern
                </>
              ) : (
                <>
                  <Leaf size={16} />
                  Enter the Meadow
                </>
              )}
            </button>
          )}
        </div>

        {page === 0 && (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-card)]/70 border border-[var(--outline-variant)]/50 px-3 py-1 text-[11px] text-[var(--muted-ink)]">
            <Leaf size={12} className="text-[var(--primary)]" />
            <span>
              <span className="italic">Crafted under sunlit leaves by</span>{' '}
              <span className="font-semibold text-[var(--ink)]">Lester Bucag</span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
