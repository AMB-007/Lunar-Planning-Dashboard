import { getPhotographyTips, MOOD_OPTIONS } from "../utils/dashboardData";
import { formatDateInZone } from "../utils/moonCalculations";
import { PanelHeading } from "./DashboardBits";
import { MiniMoon } from "./MoonVisual";

export function JournalSection({
  activeDate,
  activeDateLabel,
  activeDateKey,
  activeJournal,
  favoriteSet,
  toggleFavorite,
  updateMood,
  updateNote,
  clearJournalEntry,
}) {
  return (
    <section className="panel">
      <PanelHeading
        kicker="Observation log"
        title={activeDateLabel}
        description="Your notes, status tags, and observations are stored locally in this browser."
      />

      <div className="mt-4 flex flex-wrap gap-2">
        {MOOD_OPTIONS.map((mood) => (
          <button
            key={mood.id}
            type="button"
            className={`theme-chip ${activeJournal.mood === mood.id ? "is-active" : ""}`}
            onClick={() => updateMood(mood.id)}
          >
            {mood.label}
          </button>
        ))}
      </div>

      <label className="field mt-4">
        <span className="field-label">Session note</span>
        <textarea
          className="input-field min-h-36 resize-y"
          value={activeJournal.note}
          onChange={(event) => updateNote(event.target.value)}
          placeholder="Capture sky conditions, equipment choices, outcomes, or anything worth keeping with this date."
        />
      </label>

      <div className="mt-4 flex flex-wrap gap-2 no-print">
        <button
          type="button"
          className="secondary-button"
          onClick={clearJournalEntry}
        >
          Clear Note
        </button>
        <button
          type="button"
          className="ghost-button"
          onClick={() => toggleFavorite(activeDate)}
        >
          {favoriteSet.has(activeDateKey)
            ? "Remove Saved Night"
            : "Save Night"}
        </button>
      </div>
    </section>
  );
}

export function FavoritesSection({ favoriteItems, handleSelectDate, location }) {
  return (
    <section className="panel">
      <PanelHeading
        kicker="Saved nights"
        title={
          favoriteItems.length
            ? `${favoriteItems.length} saved night${favoriteItems.length === 1 ? "" : "s"}`
            : "No saved nights yet"
        }
        description="Keep strong observing dates easy to reopen from a single list."
      />

      {favoriteItems.length ? (
        <div className="mt-4 space-y-3">
          {favoriteItems.map((item) => (
            <button
              key={item.dateKey}
              type="button"
              className="result-row text-left"
              onClick={() => handleSelectDate(item.date)}
            >
              <div className="flex items-center gap-3">
                <MiniMoon phase={item.snapshot.phase} size={34} />
                <div>
                  <p className="font-medium text-[var(--text-strong)]">
                    {formatDateInZone(item.date, location.timezone, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                  <p className="text-sm text-[var(--muted-strong)]">
                    {item.snapshot.phaseName} |{" "}
                    {item.snapshot.illumination.toFixed(0)}% light
                  </p>
                  {item.note ? (
                    <p className="mt-1 line-clamp-2 text-xs text-[var(--muted)]">
                      {item.note}
                    </p>
                  ) : null}
                </div>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <p className="mt-4 text-sm text-[var(--muted-strong)]">
          Save a night from the overview or calendar page to build a shortlist
          for follow-up notes and planning.
        </p>
      )}
    </section>
  );
}

export function PhotographySection({ snapshot, weatherState }) {
  return (
    <section className="panel">
      <PanelHeading
        kicker="Field prep"
        title="Clear, practical shooting prompts"
        description="Suggestions are based on the current phase, sky position, and forecast."
      />

      <ul className="soft-list mt-4">
        {getPhotographyTips(snapshot, weatherState.data).map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>
    </section>
  );
}
