import { PayCycleConfig, PayCycleWindow, RecurringFrequency, SeasonTheme } from '../types/models';

const DAY_MS = 86_400_000;

export function resolveActiveSeason(
  pref?: SeasonTheme,
): 'SPRING' | 'SUMMER' | 'AUTUMN' | 'WINTER' {
  if (!pref) return 'SUMMER';
  if (pref !== 'AUTO') return pref;
  const month = new Date().getMonth(); // 0=Jan..11=Dec
  if (month >= 2 && month <= 4) return 'SPRING';
  if (month >= 5 && month <= 7) return 'SUMMER';
  if (month >= 8 && month <= 10) return 'AUTUMN';
  return 'WINTER';
}

export function defaultBiWeeklyAnchor(): number {
  const d = new Date();
  d.setDate(15);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function defaultPayCycleConfig(): PayCycleConfig {
  return {
    cycleType: 'SEMI_MONTHLY',
    weeklyPayDayOfWeek: 5, // Friday (JS Date.getDay(): 0=Sun..6=Sat)
    firstPayDay: 15,
    secondPayDay: 30,
    isEndOfMonthSecond: true,
    biWeeklyAnchorMillis: defaultBiWeeklyAnchor(),
    adjustForWeekends: false,
    darkModeEnabled: false,
    onboardingDismissed: false,
    notificationsEnabled: true,
    showPaydayCountdown: false,
    reminderHour: 20,
    monthlyBudgetCentavos: 0,
    seasonTheme: 'SUMMER',
    categoryLimitsCentavos: {},
  };
}

export interface DayMoment {
  key: 'MORNING' | 'AFTERNOON' | 'DUSK' | 'NIGHT';
  meadowSubtitle: string;
  lanternSubtitle: string;
  meadowWhisper: string;
  lanternWhisper: string;
  suggestLantern: boolean;
}

const DAY_MOMENTS: Record<DayMoment['key'], DayMoment> = {
  MORNING: {
    key: 'MORNING',
    meadowSubtitle: 'Morning Dew • Cozy Ledger',
    lanternSubtitle: 'Dawn Lantern • Cozy Ledger',
    meadowWhisper: 'Good morning — fresh dew on your meadow ledger.',
    lanternWhisper: 'Early morning stillness — warm lantern light before dawn.',
    suggestLantern: false,
  },
  AFTERNOON: {
    key: 'AFTERNOON',
    meadowSubtitle: 'Afternoon Sun • Cozy Ledger',
    lanternSubtitle: 'Shaded Lantern • Cozy Ledger',
    meadowWhisper: 'Sunlit afternoon — keep a gentle, steady pace today.',
    lanternWhisper: 'Cozy lantern shade for a quiet afternoon check-in.',
    suggestLantern: false,
  },
  DUSK: {
    key: 'DUSK',
    meadowSubtitle: 'Golden Dusk • Cozy Ledger',
    lanternSubtitle: 'Evening Lantern • Cozy Ledger',
    meadowWhisper: 'Evening is settling in — tap the sun above to light the lantern.',
    lanternWhisper: 'Warm evening glow — fireflies are waking outside.',
    suggestLantern: true,
  },
  NIGHT: {
    key: 'NIGHT',
    meadowSubtitle: 'Starlit Meadow • Cozy Ledger',
    lanternSubtitle: 'Lantern Sanctuary • Cozy Ledger',
    meadowWhisper: 'Late night calm — tap the sun above for warm Lantern Night.',
    lanternWhisper: 'Quiet night — Poko keeps watch over your cozy ledger.',
    suggestLantern: true,
  },
};

function daysInMonth(year: number, monthIndex0: number): number {
  return new Date(year, monthIndex0 + 1, 0).getDate();
}

function resolveDayInMonth(
  year: number,
  monthIndex0: number,
  desiredDay: number,
  isEndOfMonth: boolean,
): number {
  const maxDay = daysInMonth(year, monthIndex0);
  const actualDay = isEndOfMonth ? maxDay : Math.max(1, Math.min(maxDay, desiredDay));
  return new Date(year, monthIndex0, actualDay, 0, 0, 0, 0).getTime();
}

function shiftForWeekendIfEnabled(millis: number, adjustForWeekends: boolean): number {
  if (!adjustForWeekends) return millis;
  const d = new Date(millis);
  const dow = d.getDay();
  if (dow === 6) {
    d.setDate(d.getDate() - 1);
    return d.getTime();
  }
  if (dow === 0) {
    d.setDate(d.getDate() - 2);
    return d.getTime();
  }
  return millis;
}

export const PayCycleCalculator = {
  startOfDay(millis: number): number {
    const d = new Date(millis);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  },

  endOfDay(millis: number): number {
    const d = new Date(millis);
    d.setHours(23, 59, 59, 999);
    return d.getTime();
  },

  monthStart(millis = Date.now()): number {
    const d = new Date(millis);
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  },

  monthEnd(millis = Date.now()): number {
    const d = new Date(millis);
    const maxDay = daysInMonth(d.getFullYear(), d.getMonth());
    d.setDate(maxDay);
    d.setHours(23, 59, 59, 999);
    return d.getTime();
  },

  monthsAgoStart(monthsAgo: number, nowMillis = Date.now()): number {
    const d = new Date(nowMillis);
    d.setDate(1);
    d.setMonth(d.getMonth() - monthsAgo);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  },

  formatShortDate(millis: number): string {
    return new Date(millis).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  },

  formatFullDate(millis: number): string {
    return new Date(millis).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  },

  formatTime(millis: number): string {
    return new Date(millis).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  },

  formatDayGroupHeader(millis: number, nowMillis = Date.now()): string {
    const today = this.startOfDay(nowMillis);
    const yesterday = this.startOfDay(today - DAY_MS);
    const target = this.startOfDay(millis);
    if (target === today) return 'Today';
    if (target === yesterday) return 'Yesterday';
    return this.formatFullDate(millis);
  },

  currentDayMoment(nowMillis = Date.now()): DayMoment {
    const hour = new Date(nowMillis).getHours();
    if (hour >= 5 && hour <= 11) return DAY_MOMENTS.MORNING;
    if (hour >= 12 && hour <= 16) return DAY_MOMENTS.AFTERNOON;
    if (hour >= 17 && hour <= 20) return DAY_MOMENTS.DUSK;
    return DAY_MOMENTS.NIGHT;
  },

  computeCurrentWindow(config: PayCycleConfig, nowMillis = Date.now()): PayCycleWindow {
    const today = this.startOfDay(nowMillis);
    const todayDate = new Date(today);
    const year = todayDate.getFullYear();
    const month = todayDate.getMonth();

    switch (config.cycleType) {
      case 'SEMI_MONTHLY': {
        const candidates: number[] = [];
        for (let offset = -1; offset <= 1; offset++) {
          const c = new Date(year, month + offset, 1);
          const cy = c.getFullYear();
          const cm = c.getMonth();
          const d1 = shiftForWeekendIfEnabled(
            resolveDayInMonth(cy, cm, config.firstPayDay, false),
            config.adjustForWeekends,
          );
          const d2 = shiftForWeekendIfEnabled(
            resolveDayInMonth(cy, cm, config.secondPayDay, config.isEndOfMonthSecond),
            config.adjustForWeekends,
          );
          candidates.push(d1);
          if (d2 !== d1) candidates.push(d2);
        }
        const sorted = Array.from(new Set(candidates)).sort((a, b) => a - b);
        const lastPayday = [...sorted].reverse().find((c) => c <= today) ?? sorted[0];
        const nextPayday = sorted.find((c) => c > today) ?? sorted[sorted.length - 1];
        const daysLeft = Math.max(0, Math.round((nextPayday - today) / DAY_MS));
        return {
          startMillis: lastPayday,
          endMillis: this.endOfDay(nextPayday - DAY_MS),
          nextPaydayMillis: nextPayday,
          daysUntilNextPayday: daysLeft,
          nextPaydayLabel: `${this.formatShortDate(nextPayday)} Payday`,
          periodTitle: `${this.formatShortDate(lastPayday)} – ${this.formatShortDate(nextPayday)}`,
        };
      }

      case 'MONTHLY': {
        const candidates = [-1, 0, 1]
          .map((offset) => {
            const c = new Date(year, month + offset, 1);
            return shiftForWeekendIfEnabled(
              resolveDayInMonth(
                c.getFullYear(),
                c.getMonth(),
                config.firstPayDay,
                config.firstPayDay >= 31,
              ),
              config.adjustForWeekends,
            );
          })
          .sort((a, b) => a - b);
        const lastPayday = [...candidates].reverse().find((c) => c <= today) ?? candidates[0];
        const nextPayday = candidates.find((c) => c > today) ?? candidates[candidates.length - 1];
        const daysLeft = Math.max(0, Math.round((nextPayday - today) / DAY_MS));
        return {
          startMillis: lastPayday,
          endMillis: this.endOfDay(nextPayday - DAY_MS),
          nextPaydayMillis: nextPayday,
          daysUntilNextPayday: daysLeft,
          nextPaydayLabel: `${this.formatShortDate(nextPayday)} Payday`,
          periodTitle: `${this.formatShortDate(lastPayday)} – ${this.formatShortDate(nextPayday)}`,
        };
      }

      case 'WEEKLY': {
        const targetDow = Math.max(0, Math.min(6, config.weeklyPayDayOfWeek));
        const d = new Date(today);
        while (d.getDay() !== targetDow) {
          d.setDate(d.getDate() - 1);
        }
        const lastPayday = this.startOfDay(d.getTime());
        const nextPayday = lastPayday + 7 * DAY_MS;
        const daysLeft = Math.max(0, Math.round((nextPayday - today) / DAY_MS));
        return {
          startMillis: lastPayday,
          endMillis: this.endOfDay(nextPayday - DAY_MS),
          nextPaydayMillis: nextPayday,
          daysUntilNextPayday: daysLeft,
          nextPaydayLabel: `${this.formatShortDate(nextPayday)} Payday`,
          periodTitle: `${this.formatShortDate(lastPayday)} – ${this.formatShortDate(nextPayday)}`,
        };
      }

      case 'BI_WEEKLY': {
        const stepMillis = 14 * DAY_MS;
        let anchor = this.startOfDay(config.biWeeklyAnchorMillis);
        while (anchor > today) anchor -= stepMillis;
        while (anchor + stepMillis <= today) anchor += stepMillis;
        const nextPayday = anchor + stepMillis;
        const daysLeft = Math.max(0, Math.round((nextPayday - today) / DAY_MS));
        return {
          startMillis: anchor,
          endMillis: this.endOfDay(nextPayday - DAY_MS),
          nextPaydayMillis: nextPayday,
          daysUntilNextPayday: daysLeft,
          nextPaydayLabel: `${this.formatShortDate(nextPayday)} Payday`,
          periodTitle: `${this.formatShortDate(anchor)} – ${this.formatShortDate(nextPayday)}`,
        };
      }
    }
  },

  advanceRecurringDueDate(
    currentDueMillis: number,
    frequency: RecurringFrequency,
    dayPrimary: number,
    daySecondary: number | null | undefined,
    isEndOfMonthSecondary: boolean,
  ): number {
    const start = this.startOfDay(currentDueMillis);
    const d = new Date(start);
    switch (frequency) {
      case 'DAILY':
        d.setDate(d.getDate() + 1);
        return d.getTime();
      case 'WEEKLY':
        d.setDate(d.getDate() + 7);
        return d.getTime();
      case 'MONTHLY': {
        d.setDate(1);
        d.setMonth(d.getMonth() + 1);
        const maxDay = daysInMonth(d.getFullYear(), d.getMonth());
        d.setDate(Math.max(1, Math.min(maxDay, dayPrimary)));
        return d.getTime();
      }
      case 'YEARLY':
        d.setFullYear(d.getFullYear() + 1);
        return d.getTime();
      case 'SEMI_MONTHLY': {
        const year = d.getFullYear();
        const month = d.getMonth();
        const currentDay = d.getDate();
        const d1 = Math.max(1, Math.min(31, dayPrimary));
        const d2 = Math.max(1, Math.min(31, daySecondary ?? 30));
        const candidates: number[] = [];
        for (let offset = 0; offset <= 1; offset++) {
          const c = new Date(year, month + offset, 1);
          candidates.push(resolveDayInMonth(c.getFullYear(), c.getMonth(), d1, false));
          candidates.push(
            resolveDayInMonth(c.getFullYear(), c.getMonth(), d2, isEndOfMonthSecondary),
          );
        }
        const sorted = Array.from(new Set(candidates)).sort((a, b) => a - b);
        const found = sorted.find((c) => c > start);
        if (found !== undefined) return found;
        const nextMonth = new Date(year, month + 1, 1);
        return resolveDayInMonth(
          nextMonth.getFullYear(),
          nextMonth.getMonth(),
          Math.min(d1, currentDay),
          false,
        );
      }
    }
  },
};
