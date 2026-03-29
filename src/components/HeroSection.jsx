import { MoonVisual } from "./MoonVisual";
import { MetricCard, PanelHeading, SkyArc } from "./DashboardBits";
import {
  formatCoordinate,
  formatDistanceKm,
  formatTemperature,
  formatVisibilityKm,
} from "../utils/dashboardData";
import { formatDateInZone } from "../utils/moonCalculations";
import { formatDateKey } from "../utils/appHelpers";

export function HeroSection({
  activeDate,
  activeDateKey,
  activeDateLabel,
  activeSnapshot,
  cityQuery,
  cityResults,
  citySearchState,
  favoriteSet,
  formatMoonEvent,
  location,
  locationMessage,
  phaseMilestones,
  setCityQuery,
  toggleFavorite,
  useCurrentLocation,
  viewingScore,
  weatherState,
  onApplyLocation,
  onDateInputChange,
  onGoLiveToday,
}) {
  return (
    <div className="workspace-grid workspace-grid--overview">
      <section className="panel hero-panel">
        <div className="space-y-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
            <div className="hero-moon">
              <MoonVisual phase={activeSnapshot.phase} size={188} />
            </div>
            <div className="flex-1 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-3xl">{activeSnapshot.phaseEmoji}</span>
                <h2 className="text-2xl font-semibold text-[var(--text-strong)] sm:text-3xl">
                  {activeSnapshot.phaseName}
                </h2>
                {favoriteSet.has(activeDateKey) ? (
                  <span className="tag">Saved night</span>
                ) : null}
              </div>
              <p className="max-w-2xl text-sm leading-7 text-[var(--muted-strong)] sm:text-base">
                {activeSnapshot.phaseDescription}
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="tag">
                  {activeSnapshot.illumination.toFixed(1)}% illuminated
                </span>
                <span className="tag">Cycle day {activeSnapshot.cycleDay}</span>
                <span className="tag">{formatDistanceKm(activeSnapshot.distance)}</span>
                <span className="tag">
                  {activeSnapshot.zodiac.symbol} {activeSnapshot.zodiac.sign}
                </span>
              </div>
              <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--panel-quiet)] p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="eyebrow">Active briefing</p>
                    <p className="text-lg font-medium text-[var(--text-strong)]">
                      {activeDateLabel}
                    </p>
                  </div>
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
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {phaseMilestones.map((milestone) => (
                    <div key={milestone.name} className="mini-card">
                      <p className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">
                        {milestone.name}
                      </p>
                      <p className="mt-2 text-lg font-semibold text-[var(--text-strong)]">
                        {milestone.daysAway.toFixed(1)} days
                      </p>
                      <p className="mt-1 text-sm text-[var(--muted-strong)]">
                        {formatDateInZone(milestone.date, location.timezone, {
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              title="Moonrise"
              value={
                activeSnapshot.times.alwaysUp
                  ? "Always up"
                  : activeSnapshot.times.alwaysDown
                    ? "Below horizon"
                    : formatMoonEvent(activeSnapshot.times.rise)
              }
              subtitle="Rise at the selected location"
            />
            <MetricCard
              title="Moonset"
              value={
                activeSnapshot.times.alwaysUp
                  ? "Always up"
                  : activeSnapshot.times.alwaysDown
                    ? "Below horizon"
                    : formatMoonEvent(activeSnapshot.times.set)
              }
              subtitle="Set time for the same sky"
            />
            <MetricCard
              title="Peak altitude"
              value={`${activeSnapshot.times.altitude}\u00B0`}
              subtitle={`Current altitude ${activeSnapshot.position.altitudeDegrees.toFixed(
                0,
              )}\u00B0`}
            />
            <MetricCard
              title="Transit / direction"
              value={formatMoonEvent(activeSnapshot.times.transit)}
              subtitle={`${activeSnapshot.times.direction} | azimuth ${activeSnapshot.times.azimuth}\u00B0`}
            />
          </div>
        </div>
      </section>

      <div className="stack-vertical">
        <section className="panel no-print">
          <PanelHeading
            kicker="Controls"
            title="Planning controls"
            description="Select a date, search a location, or return to the live monitoring view."
          />
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="field">
              <span className="field-label">Select date</span>
              <input
                className="input-field"
                type="date"
                value={formatDateKey(activeDate)}
                onChange={onDateInputChange}
              />
            </label>
            <div className="field">
              <span className="field-label">Quick actions</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="primary-button"
                  onClick={onGoLiveToday}
                >
                  Live View
                </button>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => toggleFavorite(activeDate)}
                >
                  {favoriteSet.has(activeDateKey) ? "Unsave" : "Save Night"}
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
            <label className="field">
              <span className="field-label">Search location</span>
              <input
                className="input-field"
                type="search"
                value={cityQuery}
                onChange={(event) => setCityQuery(event.target.value)}
                placeholder="Search by city name"
              />
            </label>
            <div className="field">
              <span className="field-label">Use device</span>
              <button
                type="button"
                className="secondary-button"
                onClick={useCurrentLocation}
              >
                Use Current Location
              </button>
            </div>
          </div>

          {citySearchState.loading ? (
            <p className="mt-3 text-sm text-[var(--muted-strong)]">
              Searching locations...
            </p>
          ) : null}
          {citySearchState.error ? (
            <p className="mt-3 text-sm text-rose-300">
              {citySearchState.error}
            </p>
          ) : null}
          {locationMessage ? (
            <p className="mt-3 text-sm text-[var(--muted-strong)]">
              {locationMessage}
            </p>
          ) : null}

          {cityResults.length ? (
            <div className="mt-4 space-y-2">
              {cityResults.map((result) => (
                <button
                  key={`${result.latitude}-${result.longitude}`}
                  type="button"
                  className="result-row"
                  onClick={() => onApplyLocation(result)}
                >
                  <span className="font-medium text-[var(--text-strong)]">
                    {result.name}
                  </span>
                  <span className="text-xs text-[var(--muted)]">
                    {formatCoordinate(result.latitude, "N", "S")} |{" "}
                    {formatCoordinate(result.longitude, "E", "W")}
                  </span>
                </button>
              ))}
            </div>
          ) : null}

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="mini-card">
              <p className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">
                Active location
              </p>
              <p className="mt-2 text-lg font-semibold text-[var(--text-strong)]">
                {location.name}
              </p>
              <p className="mt-1 text-sm text-[var(--muted-strong)]">
                {formatCoordinate(location.latitude, "N", "S")} |{" "}
                {formatCoordinate(location.longitude, "E", "W")}
              </p>
            </div>
            <div className="mini-card">
              <p className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">
                Offline access
              </p>
              <p className="mt-2 text-lg font-semibold text-[var(--text-strong)]">
                Installable workspace
              </p>
              <p className="mt-1 text-sm text-[var(--muted-strong)]">
                Install the dashboard when your browser offers the prompt.
              </p>
            </div>
          </div>
        </section>

        <div className="grid gap-3 sm:grid-cols-2">
          <section className="inset-panel">
            <PanelHeading
              kicker="Viewing readiness"
              title={`${viewingScore.score}/100 | ${viewingScore.label}`}
            />
            <p className="mt-2 text-sm text-[var(--muted-strong)]">
              {viewingScore.summary}
            </p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-[var(--meter-track)]">
              <div
                className="h-full rounded-full bg-[var(--meter-fill)] transition-all duration-700"
                style={{ width: `${viewingScore.score}%` }}
              />
            </div>
            <ul className="soft-list mt-4">
              {viewingScore.reasons.slice(0, 3).map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          </section>

          <section className="inset-panel">
            <PanelHeading
              kicker="Weather"
              title={weatherState.data?.current.summary || "Loading forecast"}
            />
            {weatherState.error ? (
              <p className="mt-2 text-sm text-rose-300">
                {weatherState.error}
              </p>
            ) : null}
            {weatherState.data ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="mini-card">
                  <p className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">
                    Current temp
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-[var(--text-strong)]">
                    {formatTemperature(weatherState.data.current.temperature)}
                  </p>
                  <p className="mt-1 text-sm text-[var(--muted-strong)]">
                    Feels like{" "}
                    {formatTemperature(
                      weatherState.data.current.apparentTemperature,
                    )}
                  </p>
                </div>
                <div className="mini-card">
                  <p className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">
                    Conditions
                  </p>
                  <p className="mt-2 text-lg font-semibold text-[var(--text-strong)]">
                    {weatherState.data.current.cloudCover ?? "--"}% clouds
                  </p>
                  <p className="mt-1 text-sm text-[var(--muted-strong)]">
                    {formatVisibilityKm(
                      weatherState.data.current.visibilityKm,
                    )}{" "}
                    visibility
                  </p>
                </div>
              </div>
            ) : null}
          </section>
        </div>

        <section className="panel">
          <PanelHeading
            kicker="Transit profile"
            title="Moon path above the horizon"
            description="A quick arc based on rise, transit, set, and the selected observation time."
          />
          <SkyArc
            snapshot={activeSnapshot}
            referenceDate={activeDate}
            formatMoonEvent={formatMoonEvent}
          />
        </section>
      </div>
    </div>
  );
}
