import {
  describeWeatherCode,
  formatCoordinate,
  formatTemperature,
  formatVisibilityKm,
  getZodiacElementInfo,
  getZodiacEmoji,
  getZodiacSignsByElement,
} from "../utils/dashboardData";
import { EclipseCard } from "./EclipseCard";
import { PanelHeading } from "./DashboardBits";

export function InfoGrid({ activeSnapshot, eclipses, location, weatherState }) {
  const zodiacElement = getZodiacElementInfo(activeSnapshot.zodiac.sign);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section className="panel">
        <PanelHeading
          kicker="Forecast briefing"
          title="Next few hours"
          description="Weather from Open-Meteo, aligned to the selected location and timezone."
        />

        {weatherState.data ? (
          <div className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="mini-card">
                <p className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">
                  High / low
                </p>
                <p className="mt-2 text-lg font-semibold text-[var(--text-strong)]">
                  {formatTemperature(weatherState.data.today.high)} /{" "}
                  {formatTemperature(weatherState.data.today.low)}
                </p>
                <p className="mt-1 text-sm text-[var(--muted-strong)]">
                  Sunrise {weatherState.data.today.sunrise} | Sunset{" "}
                  {weatherState.data.today.sunset}
                </p>
              </div>
              <div className="mini-card">
                <p className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">
                  Tonight window
                </p>
                <p className="mt-2 text-lg font-semibold text-[var(--text-strong)]">
                  {Math.round(weatherState.data.tonight.cloudCover ?? 0)}% clouds
                </p>
                <p className="mt-1 text-sm text-[var(--muted-strong)]">
                  {formatVisibilityKm(weatherState.data.tonight.visibilityKm)} avg
                  visibility
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {weatherState.data.nextHours.map((hour) => (
                <div key={hour.time} className="result-row">
                  <span className="font-medium text-[var(--text-strong)]">
                    {hour.time}
                  </span>
                  <span className="text-sm text-[var(--muted-strong)]">
                    {describeWeatherCode(hour.weatherCode)} |{" "}
                    {formatTemperature(hour.temperature)} |{" "}
                    {hour.cloudCover ?? "--"}% clouds
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="mt-4 text-sm text-[var(--muted-strong)]">
            Weather data will appear here when the forecast finishes loading.
          </p>
        )}
      </section>

      <section className="panel">
        <PanelHeading
          kicker="Zodiac position"
          title={`${activeSnapshot.zodiac.symbol} ${activeSnapshot.zodiac.sign}`}
          description={activeSnapshot.zodiac.traits}
        />

        <div className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--panel-quiet)] p-4">
          <p
            className="text-2xl font-semibold"
            style={{ color: zodiacElement.tone }}
          >
            {zodiacElement.element} sign
          </p>
          <p className="mt-2 text-sm text-[var(--muted-strong)]">
            Related signs in the same element:
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            {getZodiacSignsByElement(activeSnapshot.zodiac.sign).map((sign) => (
              <div key={sign} className="mini-card">
                <p className="text-lg">{getZodiacEmoji(sign)}</p>
                <p className="mt-2 font-medium text-[var(--text-strong)]">
                  {sign}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-4 text-sm text-[var(--muted-strong)]">
            Reference site: {formatCoordinate(location.latitude, "N", "S")} |{" "}
            {formatCoordinate(location.longitude, "E", "W")}
          </p>
        </div>
      </section>

      <section className="panel">
        <PanelHeading
          kicker="Event outlook"
          title="Upcoming eclipse calendar"
          description="Keep long-range events visible while planning future observing sessions."
        />

        <div className="mt-4 space-y-3">
          {eclipses.map((eclipse) => (
            <EclipseCard key={eclipse.date} eclipse={eclipse} compact />
          ))}
        </div>
      </section>
    </div>
  );
}
