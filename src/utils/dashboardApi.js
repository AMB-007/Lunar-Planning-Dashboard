import { describeWeatherCode } from "./dashboardData";

const GEOCODING_ENDPOINT = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_ENDPOINT = "https://api.open-meteo.com/v1/forecast";

function average(values) {
  if (!values.length) {
    return null;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function toKilometers(valueInMeters) {
  if (valueInMeters === null || valueInMeters === undefined) {
    return null;
  }

  return valueInMeters / 1000;
}

function buildLocationName(result) {
  const parts = [result.name];

  if (result.admin1 && result.admin1 !== result.name) {
    parts.push(result.admin1);
  }

  if (result.country) {
    parts.push(result.country);
  }

  return parts.filter(Boolean).join(", ");
}

export async function searchLocations(query, signal) {
  const url = new URL(GEOCODING_ENDPOINT);
  url.searchParams.set("name", query);
  url.searchParams.set("count", "6");
  url.searchParams.set("language", "en");
  url.searchParams.set("format", "json");

  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error("Unable to search for that city right now.");
  }

  const data = await response.json();

  return (data.results ?? []).map((result) => ({
    name: buildLocationName(result),
    latitude: result.latitude,
    longitude: result.longitude,
    timezone: result.timezone || "auto",
    source: "search",
  }));
}

export async function fetchWeatherSnapshot(location, signal) {
  const url = new URL(WEATHER_ENDPOINT);
  url.searchParams.set("latitude", String(location.latitude));
  url.searchParams.set("longitude", String(location.longitude));
  url.searchParams.set("timezone", location.timezone || "auto");
  url.searchParams.set("forecast_days", "3");
  url.searchParams.set(
    "current",
    [
      "temperature_2m",
      "apparent_temperature",
      "weather_code",
      "cloud_cover",
      "wind_speed_10m",
      "visibility",
      "is_day",
    ].join(","),
  );
  url.searchParams.set(
    "hourly",
    [
      "cloud_cover",
      "visibility",
      "precipitation_probability",
      "weather_code",
      "temperature_2m",
    ].join(","),
  );
  url.searchParams.set(
    "daily",
    [
      "temperature_2m_max",
      "temperature_2m_min",
      "sunrise",
      "sunset",
      "precipitation_probability_max",
    ].join(","),
  );

  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error("Weather data is unavailable right now.");
  }

  const data = await response.json();
  const currentTime = data.current?.time;
  const currentIndex = Math.max(
    0,
    (data.hourly?.time ?? []).findIndex((time) => time === currentTime),
  );

  const nextHours = (data.hourly?.time ?? [])
    .slice(currentIndex, currentIndex + 6)
    .map((time, index) => ({
      time: time.slice(11, 16),
      cloudCover: data.hourly.cloud_cover?.[currentIndex + index] ?? null,
      visibilityKm: toKilometers(
        data.hourly.visibility?.[currentIndex + index] ?? null,
      ),
      precipitationProbability:
        data.hourly.precipitation_probability?.[currentIndex + index] ?? null,
      weatherCode: data.hourly.weather_code?.[currentIndex + index] ?? null,
      temperature: data.hourly.temperature_2m?.[currentIndex + index] ?? null,
    }));

  const tonightWindow = nextHours.slice(0, 4);

  return {
    current: {
      temperature: data.current?.temperature_2m ?? null,
      apparentTemperature: data.current?.apparent_temperature ?? null,
      weatherCode: data.current?.weather_code ?? null,
      summary: describeWeatherCode(data.current?.weather_code ?? null),
      cloudCover: data.current?.cloud_cover ?? null,
      windSpeed: data.current?.wind_speed_10m ?? null,
      visibilityKm: toKilometers(data.current?.visibility ?? null),
      isDay: Boolean(data.current?.is_day),
      time: currentTime,
    },
    today: {
      high: data.daily?.temperature_2m_max?.[0] ?? null,
      low: data.daily?.temperature_2m_min?.[0] ?? null,
      sunrise: data.daily?.sunrise?.[0]?.slice(11, 16) ?? "--:--",
      sunset: data.daily?.sunset?.[0]?.slice(11, 16) ?? "--:--",
      precipitationProbability:
        data.daily?.precipitation_probability_max?.[0] ?? null,
    },
    nextHours,
    tonight: {
      cloudCover: average(
        tonightWindow
          .map((hour) => hour.cloudCover)
          .filter((value) => value !== null),
      ),
      visibilityKm: average(
        tonightWindow
          .map((hour) => hour.visibilityKm)
          .filter((value) => value !== null),
      ),
      precipitationProbability: average(
        tonightWindow
          .map((hour) => hour.precipitationProbability)
          .filter((value) => value !== null),
      ),
    },
  };
}
