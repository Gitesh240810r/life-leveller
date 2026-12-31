import { useCallback, useMemo, useRef, useState, type KeyboardEvent } from 'react';

export type HeatmapDay = {
  date: string; // YYYY-MM-DD
  count: number;
  label?: string;
};

type HeatmapSkylineProps = {
  days: HeatmapDay[];
  className?: string;
};

const CELL_SIZE = 14;
const CELL_GAP = 3;

// GitHub-inspired dark heatmap palette (0 = empty, 4 = most active)
const LEVEL_COLORS = ['#161d29', '#0e4429', '#006d32', '#26a641', '#39d353'];

const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const WEEKDAY_FULL = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const WEEKDAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function getTodayLocalString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getLevel(count: number): number {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count === 2) return 2;
  if (count <= 4) return 3;
  return 4;
}

function formatTooltipDate(dateStr: string): string {
  const date = parseLocalDate(dateStr);
  return `${WEEKDAY_FULL[date.getDay()].slice(0, 3)}, ${MONTH_SHORT[date.getMonth()]} ${date.getDate()}`;
}

function formatAriaDate(dateStr: string): string {
  const date = parseLocalDate(dateStr);
  return `${WEEKDAY_FULL[date.getDay()]}, ${MONTH_SHORT[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

type ActiveDay = {
  day: HeatmapDay;
  x: number;
  y: number;
  placement: 'top' | 'bottom';
};

export default function HeatmapSkyline({
  days,
  className = '',
}: HeatmapSkylineProps) {
  const todayStr = getTodayLocalString();

  const sortedDays = useMemo(
    () => [...days].sort((a, b) => a.date.localeCompare(b.date)),
    [days]
  );

  const weeks = useMemo(() => {
    const result: HeatmapDay[][] = [];
    for (let i = 0; i < sortedDays.length; i += 7) {
      result.push(sortedDays.slice(i, i + 7));
    }
    return result;
  }, [sortedDays]);

  const monthLabels = useMemo(() => {
    let lastMonth = -1;
    const labels = weeks.map((week) => {
      const firstDay = week[0];
      if (!firstDay) return '';
      const month = parseLocalDate(firstDay.date).getMonth();
      if (month !== lastMonth) {
        lastMonth = month;
        return MONTH_SHORT[month];
      }
      return '';
    });

    // Avoid collisions when a month only spans the first partial week.
    for (let i = 0; i < labels.length; i++) {
      if (!labels[i]) continue;
      let previous = i - 1;
      while (previous >= 0 && !labels[previous]) previous--;
      if (previous >= 0 && i - previous < 2) {
        labels[previous] = '';
      }
    }
    return labels;
  }, [weeks]);

  const stats = useMemo(() => {
    const total = sortedDays.reduce(
      (sum, day) => sum + Math.max(0, day.count),
      0
    );
    const activeDays = sortedDays.filter((day) => day.count > 0).length;
    const perActiveDay = activeDays > 0 ? total / activeDays : 0;
    return {
      total,
      activeDays,
      perActiveDay:
        perActiveDay === 0
          ? '0'
          : perActiveDay % 1 === 0
          ? String(perActiveDay)
          : perActiveDay.toFixed(1),
    };
  }, [sortedDays]);

  const lastAvailableIndex = useMemo(() => {
    let last = 0;
    sortedDays.forEach((day, index) => {
      if (day.date <= todayStr) last = index;
    });
    return last;
  }, [sortedDays, todayStr]);

  const defaultFocusDate =
    sortedDays[lastAvailableIndex]?.date ?? sortedDays[0]?.date ?? '';
  const [focusDate, setFocusDate] = useState(defaultFocusDate);
  const [activeDay, setActiveDay] = useState<ActiveDay | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const showTooltip = useCallback(
    (day: HeatmapDay, element: HTMLElement) => {
      const rect = element.getBoundingClientRect();
      const x = Math.min(
        Math.max(rect.left + rect.width / 2, 96),
        window.innerWidth - 96
      );
      const placement: ActiveDay['placement'] =
        rect.top - 8 >= 56 ? 'top' : 'bottom';
      const y =
        placement === 'top' ? rect.top - 8 : rect.bottom + 8;
      setActiveDay({ day, x, y, placement });
    },
    []
  );

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    day: HeatmapDay
  ) => {
    let delta = 0;
    if (event.key === 'ArrowLeft') delta = -7;
    else if (event.key === 'ArrowRight') delta = 7;
    else if (event.key === 'ArrowUp') delta = -1;
    else if (event.key === 'ArrowDown') delta = 1;
    else return;

    event.preventDefault();
    const currentIndex = sortedDays.findIndex((d) => d.date === day.date);
    if (currentIndex < 0) return;
    const nextIndex = Math.min(
      Math.max(currentIndex + delta, 0),
      lastAvailableIndex
    );
    const target = sortedDays[nextIndex];
    if (!target) return;

    setFocusDate(target.date);
    const nextCell = cellRefs.current.get(target.date);
    if (nextCell) nextCell.focus();
  };

  const handleGridMouseLeave = () => {
    if (!gridRef.current?.contains(document.activeElement)) {
      setActiveDay(null);
    }
  };

  const weekCount = weeks.length;

  return (
    <section className={`titanium-panel p-5 sm:p-6 ${className}`}>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between mb-5">
        <div>
          <h2 className="text-lg font-display font-semibold text-titanium-50 tracking-tight">
            Last {weekCount} weeks
          </h2>
          <p className="text-sm text-titanium-400 mt-0.5">
            Every day you built your habits
          </p>
        </div>

        <div className="flex items-start gap-6 sm:gap-10">
          <div>
            <p className="text-xs text-titanium-400">Total check-ins</p>
            <p className="text-lg sm:text-xl font-display font-semibold text-titanium-50 mt-0.5">
              {stats.total}
            </p>
          </div>
          <div>
            <p className="text-xs text-titanium-400">Active days</p>
            <p className="text-lg sm:text-xl font-display font-semibold text-titanium-50 mt-0.5">
              {stats.activeDays}
            </p>
          </div>
          <div>
            <p className="text-xs text-titanium-400">Per active day</p>
            <p className="text-lg sm:text-xl font-display font-semibold text-titanium-50 mt-0.5">
              {stats.perActiveDay}
            </p>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <div ref={gridRef} className="inline-block min-w-max">
          {/* Month labels */}
          <div
            className="flex h-4"
            style={{ marginLeft: 30, gap: CELL_GAP }}
          >
            {weeks.map((_, weekIndex) => (
              <div
                key={weekIndex}
                className="relative shrink-0"
                style={{ width: CELL_SIZE }}
              >
                {monthLabels[weekIndex] && (
                  <span className="absolute left-0 top-0 text-[10px] font-mono leading-none text-titanium-400">
                    {monthLabels[weekIndex]}
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="flex mt-1.5">
            {/* Weekday labels */}
            <div className="flex flex-col shrink-0" style={{ width: 30 }}>
              {WEEKDAY_LABELS.map((label, index) => (
                <div
                  key={index}
                  className="flex items-center text-[10px] font-mono leading-none text-titanium-500"
                  style={{
                    height: CELL_SIZE,
                    marginBottom: index < 6 ? CELL_GAP : 0,
                  }}
                >
                  {label}
                </div>
              ))}
            </div>

            {/* Contribution grid: columns = weeks, rows = days */}
            <div
              className="flex"
              style={{ gap: CELL_GAP }}
              onMouseLeave={handleGridMouseLeave}
            >
              {weeks.map((week, weekIndex) => (
                <div
                  key={weekIndex}
                  className="flex flex-col shrink-0"
                  style={{ gap: CELL_GAP }}
                >
                  {week.map((day) => {
                    const isFuture = day.date > todayStr;
                    const isToday = day.date === todayStr;
                    const isActive = activeDay?.day.date === day.date;
                    const level = getLevel(day.count);
                    const countLabel =
                      day.count === 0
                        ? 'no check-ins'
                        : `${day.count} check-in${day.count === 1 ? '' : 's'}`;

                    return (
                      <button
                        key={day.date}
                        ref={(element) => {
                          if (element) {
                            cellRefs.current.set(day.date, element);
                          } else {
                            cellRefs.current.delete(day.date);
                          }
                        }}
                        type="button"
                        disabled={isFuture}
                        tabIndex={
                          !isFuture && day.date === focusDate ? 0 : -1
                        }
                        aria-label={`${formatAriaDate(day.date)}: ${countLabel}`}
                        onMouseEnter={(event) =>
                          showTooltip(day, event.currentTarget)
                        }
                        onFocus={(event) => {
                          setFocusDate(day.date);
                          showTooltip(day, event.currentTarget);
                        }}
                        onBlur={() => setActiveDay(null)}
                        onKeyDown={(event) => handleKeyDown(event, day)}
                        className={`relative rounded-[3px] transition-all duration-300 ease-smooth focus:outline-none focus:ring-2 focus:ring-systemCyan-light/80 ${
                          isFuture
                            ? 'opacity-40 cursor-default'
                            : 'hover:z-10 hover:scale-125 hover:ring-2 hover:ring-titanium-100/70 hover:brightness-110 hover:shadow-[0_0_10px_rgba(57,211,83,0.45)]'
                        } ${
                          isActive
                            ? 'z-10 scale-125 ring-2 ring-titanium-100/80 shadow-[0_0_10px_rgba(57,211,83,0.5)]'
                            : isToday && !isFuture
                            ? 'ring-1 ring-titanium-300/70'
                            : ''
                        }`}
                        style={{
                          width: CELL_SIZE,
                          height: CELL_SIZE,
                          backgroundColor: isFuture
                            ? '#0b0f17'
                            : LEVEL_COLORS[level],
                        }}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mt-4 pt-3 border-t border-slateBorder">
        <p className="text-[11px] font-mono text-titanium-500">
          Hover a day, or focus and use the arrow keys
        </p>
        <div className="flex items-center gap-1.5 text-[11px] text-titanium-400">
          <span>Less</span>
          {LEVEL_COLORS.map((color, index) => (
            <span
              key={index}
              className="inline-block rounded-[2px]"
              style={{
                width: 11,
                height: 11,
                backgroundColor: color,
              }}
            />
          ))}
          <span>More</span>
        </div>
      </div>

      {activeDay && (
        <div
          role="tooltip"
          className="fixed z-50 pointer-events-none"
          style={{
            left: activeDay.x,
            top: activeDay.y,
            transform:
              activeDay.placement === 'top'
                ? 'translate(-50%, -100%)'
                : 'translate(-50%, 0)',
          }}
        >
          <div className="animate-tooltip-in rounded-md border border-slateBorder bg-titanium-950 px-2.5 py-1.5 shadow-titanium">
            <p className="text-[11px] font-medium text-titanium-100 whitespace-nowrap">
              <span className="font-mono font-semibold text-emerald-400">
                {activeDay.day.count}
              </span>{' '}
              check-in{activeDay.day.count === 1 ? '' : 's'}
              <span className="text-titanium-400">
                {' '}
                on {formatTooltipDate(activeDay.day.date)}
              </span>
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
