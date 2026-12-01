import React from 'react';
import {
  CategorySpendSlice,
  DailySpendPoint,
  PeriodCashflowBar,
  toPastelSwatch,
} from '../types/models';
import { CurrencyFormatter } from '../domain/currencyFormatter';

function polarToCartesian(cx: number, cy: number, r: number, angleInDegrees: number) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: cx + r * Math.cos(angleInRadians),
    y: cy + r * Math.sin(angleInRadians),
  };
}

function describeArc(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number,
) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return ['M', start.x, start.y, 'A', r, r, 0, largeArcFlag, 0, end.x, end.y].join(' ');
}

export const GhibliDonutChart: React.FC<{
  slices: CategorySpendSlice[];
  totalExpenseCentavos: number;
  selectedIndex: number | null;
  onSelectSlice: (idx: number | null) => void;
}> = ({ slices, totalExpenseCentavos, selectedIndex, onSelectSlice }) => {
  const size = 220;
  const cx = size / 2;
  const cy = size / 2;
  const baseStroke = 30;
  const selectedSlice = selectedIndex !== null ? slices[selectedIndex] ?? null : null;
  const centerLabel = selectedSlice?.categoryName ?? 'Total Spent';
  const centerAmount = selectedSlice?.amountCentavos ?? totalExpenseCentavos;

  let currentAngle = 0;
  const gapDeg = slices.length > 1 ? 2.5 : 0;

  return (
    <div className="relative flex items-center justify-center w-[220px] h-[220px] mx-auto">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible"
      >
        {slices.length === 0 || totalExpenseCentavos <= 0 ? (
          <circle
            cx={cx}
            cy={cy}
            r={cx - baseStroke / 2 - 4}
            fill="none"
            stroke="var(--surface-warm)"
            strokeWidth={baseStroke}
          />
        ) : (
          slices.map((slice, idx) => {
            const rawSweep = (slice.amountCentavos / totalExpenseCentavos) * 360;
            const startAngle = currentAngle + gapDeg / 2;
            const sweep = Math.max(1.5, rawSweep - gapDeg);
            const endAngle = startAngle + sweep;
            currentAngle += rawSweep;

            const isSelected = selectedIndex === idx;
            const strokeWidth = isSelected ? baseStroke + 7 : baseStroke;
            const radius = cx - strokeWidth / 2 - 4;
            const swatch = toPastelSwatch(slice.pastelColorKey);
            const opacity = selectedIndex === null || isSelected ? 1 : 0.42;

            return rawSweep >= 359.5 ? (
              <circle
                key={slice.categoryId ?? idx}
                cx={cx}
                cy={cy}
                r={radius}
                fill="none"
                stroke={swatch.chartFill}
                strokeWidth={strokeWidth}
                opacity={opacity}
                onClick={() => onSelectSlice(isSelected ? null : idx)}
                className="cursor-pointer transition-all duration-200"
              />
            ) : (
              <path
                key={slice.categoryId ?? idx}
                d={describeArc(cx, cy, radius, startAngle, endAngle)}
                fill="none"
                stroke={swatch.chartFill}
                strokeWidth={strokeWidth}
                opacity={opacity}
                onClick={() => onSelectSlice(isSelected ? null : idx)}
                className="cursor-pointer transition-all duration-200"
              />
            );
          })
        )}
      </svg>

      <div
        onClick={() => onSelectSlice(null)}
        className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center pointer-events-none"
      >
        <span className="text-xs font-medium text-[var(--muted-ink)] truncate max-w-[128px]">
          {centerLabel}
        </span>
        <span className="text-base font-bold text-[var(--ink)] tabular-nums mt-0.5">
          {CurrencyFormatter.formatPeso(centerAmount)}
        </span>
        {selectedSlice && (
          <span className="text-[11px] font-semibold text-[var(--primary)] mt-0.5 tabular-nums">
            {Math.round(selectedSlice.sharePercent)}% • {selectedSlice.transactionCount} tx
          </span>
        )}
      </div>
    </div>
  );
};

export const GhibliDailyRhythmChart: React.FC<{
  points: DailySpendPoint[];
  calmDaysCount: number;
  isLanternNight: boolean;
}> = ({ points, calmDaysCount, isLanternNight }) => {
  const maxCentavos = Math.max(
    100_00,
    ...points.map((p) => p.expenseCentavos),
  );
  const todayExpense = points.find((p) => p.isToday)?.expenseCentavos ?? 0;
  const pastDayColor = isLanternNight ? 'rgba(127, 169, 139, 0.78)' : '#8BB896';
  const calmDotColor = isLanternNight ? '#9AC5A0' : '#5D9969';

  return (
    <div className="rounded-[24px] bg-[var(--surface-card)] border border-[var(--outline-variant)] p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-medium text-[var(--ink)]">
            This Week's Rhythm
          </h3>
          <p className="text-[11px] text-[var(--muted-ink)] tabular-nums mt-0.5">
            {todayExpense === 0
              ? 'Today is calm so far'
              : `Today: ${CurrencyFormatter.formatPesoCompact(todayExpense)}`}
          </p>
        </div>
        <span className="rounded-full bg-[var(--primary-container)] text-[var(--on-primary-container)] px-2.5 py-1 text-[11px] font-bold whitespace-nowrap">
          {calmDaysCount} calm day{calmDaysCount === 1 ? '' : 's'}
        </span>
      </div>

      <div className="relative h-28 mt-4 border-b border-[var(--outline-variant)] flex items-end justify-around">
        <div
          aria-hidden="true"
          className="absolute left-0 right-0 top-1/2 border-t border-[var(--outline-variant)]/55 pointer-events-none"
        />
        {points.map((pt, idx) => {
          const ratio = Math.min(1, Math.max(0, pt.expenseCentavos / maxCentavos));
          const heightPx = pt.expenseCentavos <= 0 ? 0 : Math.max(6, Math.round(98 * ratio));
          return (
            <div
              key={idx}
              className="relative z-10 flex-1 flex flex-col items-center justify-end h-full pb-0.5"
              title={`${pt.isToday ? 'Today' : pt.dayLabel}: ${CurrencyFormatter.formatPeso(pt.expenseCentavos)}`}
            >
              {pt.expenseCentavos <= 0 ? (
                <div
                  className="w-2 h-2 rounded-full mb-1.5 opacity-75"
                  style={{ backgroundColor: calmDotColor }}
                />
              ) : (
                <div
                  className="w-5 rounded-t-[7px] transition-all duration-300"
                  style={{
                    height: `${heightPx}px`,
                    backgroundColor: pt.isToday ? 'var(--primary)' : pastDayColor,
                  }}
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-around mt-2">
        {points.map((pt, idx) => (
          <span
            key={idx}
            className={`flex-1 text-center text-[11px] ${
              pt.isToday
                ? 'font-bold text-[var(--primary)]'
                : 'font-normal text-[var(--muted-ink)]'
            }`}
          >
            {pt.isToday ? 'Today' : pt.dayLabel}
          </span>
        ))}
      </div>
    </div>
  );
};

export const GhibliCashflowBarChart: React.FC<{
  bars: PeriodCashflowBar[];
  isLanternNight: boolean;
}> = ({ bars, isLanternNight }) => {
  const incomeColor = isLanternNight ? '#8CC597' : '#6DA679';
  const expenseColor = isLanternNight ? '#E699A0' : '#D98790';
  const maxCentavos = Math.max(
    100_00,
    ...bars.flatMap((b) => [b.incomeCentavos, b.expenseCentavos]),
  );

  return (
    <div className="rounded-[24px] bg-[var(--surface-card)] border border-[var(--outline-variant)] p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-base font-medium text-[var(--ink)]">
          6-Month Cashflow Rhythm
        </h3>
        <div className="flex items-center gap-3 text-[11px] text-[var(--muted-ink)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: incomeColor }} />
            In
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: expenseColor }} />
            Out
          </span>
        </div>
      </div>

      <div className="relative h-[150px] mt-4 border-b border-[var(--outline-variant)] flex items-end justify-around">
        <div
          aria-hidden="true"
          className="absolute left-0 right-0 top-0 border-t border-[var(--outline-variant)] pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute left-0 right-0 top-1/2 border-t border-[var(--outline-variant)] pointer-events-none"
        />
        {bars.map((bar, idx) => {
          const incRatio = Math.min(1, Math.max(0, bar.incomeCentavos / maxCentavos));
          const expRatio = Math.min(1, Math.max(0, bar.expenseCentavos / maxCentavos));
          const incH = bar.incomeCentavos > 0 ? Math.max(4, Math.round(146 * incRatio)) : 0;
          const expH = bar.expenseCentavos > 0 ? Math.max(4, Math.round(146 * expRatio)) : 0;

          return (
            <div
              key={idx}
              className="relative z-10 flex-1 flex items-end justify-center gap-1 h-full"
              title={`${bar.label}: In ${CurrencyFormatter.formatPeso(bar.incomeCentavos)} • Out ${CurrencyFormatter.formatPeso(bar.expenseCentavos)}`}
            >
              {incH > 0 && (
                <div
                  className="w-4 rounded-t-[6px] transition-all duration-300"
                  style={{ height: `${incH}px`, backgroundColor: incomeColor }}
                />
              )}
              {expH > 0 && (
                <div
                  className="w-4 rounded-t-[6px] transition-all duration-300"
                  style={{ height: `${expH}px`, backgroundColor: expenseColor }}
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-around mt-2">
        {bars.map((bar, idx) => (
          <span key={idx} className="flex-1 text-center text-[11px] text-[var(--muted-ink)]">
            {bar.label}
          </span>
        ))}
      </div>

      <div className="text-[11px] text-[var(--muted-ink)] tabular-nums mt-1.5">
        Peak scale: {CurrencyFormatter.formatPesoCompact(maxCentavos)}
      </div>
    </div>
  );
};
