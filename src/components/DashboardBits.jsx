import { MiniMoon } from "./MoonVisual";
import { describeMoonEvent, getArcProgress } from "../utils/appHelpers";

export function PanelHeading({ kicker, title, description }) {
  return (
    <div>
      <p className="eyebrow">{kicker}</p>
      <h3 className="mt-2 text-xl font-semibold text-[var(--text-strong)]">
        {title}
      </h3>
      {description ? (
        <p className="mt-2 text-sm leading-6 text-[var(--muted-strong)]">
          {description}
        </p>
      ) : null}
    </div>
  );
}

export function MetricCard({ title, value, subtitle }) {
  return (
    <div className="metric-card">
      <p className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">
        {title}
      </p>
      <p className="mt-3 text-2xl font-semibold text-[var(--text-strong)]">
        {value}
      </p>
      <p className="mt-2 text-sm text-[var(--muted-strong)]">{subtitle}</p>
    </div>
  );
}

export function ActivityCard({ title, items }) {
  return (
    <div className="mini-card">
      <h4 className="text-base font-semibold text-[var(--text-strong)]">
        {title}
      </h4>
      <ul className="soft-list mt-3">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export function SkyArc({ snapshot, referenceDate, formatMoonEvent }) {
  const progress = getArcProgress(
    referenceDate,
    snapshot.times.rise,
    snapshot.times.set,
  );
  const dotX = progress === null ? 18 : 18 + progress * 204;
  const dotY = progress === null ? 110 : 110 - Math.sin(progress * Math.PI) * 72;

  return (
    <div className="mt-4">
      <svg
        viewBox="0 0 240 140"
        className="h-44 w-full"
        aria-label="Moon path above the horizon"
      >
        <path
          d="M 18 110 Q 120 8 222 110"
          fill="none"
          stroke="var(--border-strong)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <line
          x1="18"
          y1="110"
          x2="222"
          y2="110"
          stroke="var(--border)"
          strokeWidth="2"
          strokeDasharray="6 8"
        />
        <circle cx={dotX} cy={dotY} r="9" fill="var(--accent)" />
        <circle
          cx={dotX}
          cy={dotY}
          r="17"
          fill="none"
          stroke="var(--accent-soft)"
          strokeWidth="5"
        />
      </svg>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="mini-card">
          <p className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">
            Rise
          </p>
          <p className="mt-2 text-lg font-semibold text-[var(--text-strong)]">
            {describeMoonEvent(
              snapshot.times.rise,
              snapshot.times.alwaysUp,
              snapshot.times.alwaysDown,
              formatMoonEvent,
            )}
          </p>
        </div>
        <div className="mini-card">
          <p className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">
            Current position
          </p>
          <p className="mt-2 text-lg font-semibold text-[var(--text-strong)]">
            {snapshot.position.altitudeDegrees.toFixed(0)}{"\u00B0"} |{" "}
            {snapshot.times.direction}
          </p>
        </div>
        <div className="mini-card">
          <p className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">
            Set
          </p>
          <p className="mt-2 text-lg font-semibold text-[var(--text-strong)]">
            {describeMoonEvent(
              snapshot.times.set,
              snapshot.times.alwaysUp,
              snapshot.times.alwaysDown,
              formatMoonEvent,
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

export function PhaseCards({ cards }) {
  return (
    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.name}
          className={`mini-card ${card.active ? "ring-1 ring-[var(--accent)]" : ""}`}
        >
          <div className="mb-3 flex justify-center">
            <MiniMoon phase={card.degree} size={48} />
          </div>
          <p className="text-sm font-medium text-[var(--text-strong)]">
            {card.name}
          </p>
          <p className="mt-2 text-xs leading-5 text-[var(--muted-strong)]">
            {card.description}
          </p>
        </div>
      ))}
    </div>
  );
}
