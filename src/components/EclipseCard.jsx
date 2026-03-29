import { Clock3, MapPin, Moon, Sun } from "lucide-react";

export function EclipseCard({ eclipse, compact = false }) {
  const isLunar = eclipse.type === "Lunar";
  const isSoon = eclipse.countdown < 60;
  const progressWidth = `${Math.max(5, 100 - (eclipse.countdown / 365) * 100)}%`;

  return (
    <article
      className={`eclipse-card ${isLunar ? "is-lunar" : "is-solar"} ${
        compact ? "p-4" : "p-5"
      }`}
    >
      <div className="eclipse-card__header">
        <div className="eclipse-card__icon" aria-hidden="true">
          {isLunar ? <Moon size={20} /> : <Sun size={20} />}
        </div>

        <div className="eclipse-card__content">
          <div className="eclipse-card__title-row">
            <h4 className="eclipse-card__title">{eclipse.type} Eclipse</h4>
            <span className="eclipse-card__date">{eclipse.date}</span>
          </div>

          <div className="eclipse-card__meta-row eclipse-card__meta">
            <span className={`eclipse-card__badge ${isSoon ? "is-soon" : ""}`}>
              <Clock3 size={12} />
              {eclipse.countdown} days away
            </span>
            {eclipse.saros ? <span>{eclipse.saros}</span> : null}
          </div>

          {!compact ? (
            <p className="eclipse-card__description">{eclipse.description}</p>
          ) : null}

          <div className="eclipse-card__footer">
            <MapPin size={13} />
            <span>{eclipse.visibility}</span>
          </div>
        </div>
      </div>

      <div className="eclipse-card__progress" aria-hidden="true">
        <div
          className="eclipse-card__progress-bar"
          style={{ width: progressWidth }}
        />
      </div>
    </article>
  );
}
