import { DAY_NAMES } from "../utils/dashboardData";
import { PanelHeading } from "./DashboardBits";
import { MiniMoon } from "./MoonVisual";

export function CalendarSection({
  activeDateKey,
  calendarDays,
  calendarMonthLabel,
  handleSelectDate,
  navigateMonth,
  onGoLiveToday,
}) {
  return (
    <section className="panel">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PanelHeading
          kicker="Calendar view"
          title={calendarMonthLabel}
          description="Select any day to review conditions, saved notes, or pinned observing nights."
        />

        <div className="flex gap-2 no-print">
          <button
            type="button"
            className="secondary-button"
            onClick={() => navigateMonth(-1)}
          >
            Previous Month
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={onGoLiveToday}
          >
            Current Month
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={() => navigateMonth(1)}
          >
            Next Month
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {DAY_NAMES.map((day) => (
          <div
            key={day}
            className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-7 gap-2">
        {calendarDays.map((day) => (
          <button
            key={day.dateKey}
            type="button"
            className={`calendar-cell ${
              day.isCurrentMonth ? "" : "is-muted"
            } ${day.isToday ? "is-today" : ""} ${
              day.dateKey === activeDateKey ? "is-selected" : ""
            }`}
            onClick={() => handleSelectDate(day.date)}
          >
            <div className="mb-3 flex items-start justify-between gap-2 text-xs">
              <span className="font-semibold">{day.dayOfMonth}</span>
              <div className="flex items-center gap-1.5">
                {day.isFavorite ? (
                  <span className="calendar-status-dot" title="Saved night" />
                ) : null}
                {day.hasNote ? (
                  <span
                    className="calendar-status-dot is-note"
                    title="Journal entry"
                  />
                ) : null}
              </div>
            </div>
            <div className="mb-3 flex justify-center">
              <MiniMoon phase={day.snapshot.phase} size={34} />
            </div>
            <p className="line-clamp-2 text-center text-[11px] font-medium text-[var(--muted-strong)]">
              {day.snapshot.phaseName}
            </p>
            <p className="mt-1 text-center text-[11px] text-[var(--muted)]">
              {day.snapshot.illumination.toFixed(0)}% light
            </p>
          </button>
        ))}
      </div>

      <div className="calendar-legend mt-5">
        <span className="calendar-legend-item">
          <span className="calendar-status-dot" />
          Saved night
        </span>
        <span className="calendar-legend-item">
          <span className="calendar-status-dot is-note" />
          Log entry
        </span>
        <span className="calendar-legend-item">Today is outlined</span>
        <span className="calendar-legend-item">Selected date is highlighted</span>
      </div>
    </section>
  );
}
