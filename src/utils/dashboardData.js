export const DEFAULT_LOCATION = {
  name: "New York City, United States",
  latitude: 40.7128,
  longitude: -74.006,
  timezone: "America/New_York",
  source: "default",
};

export const THEMES = [
  {
    id: "cosmic",
    name: "Midnight",
    description: "Deep navy surfaces with cool steel highlights.",
    themeColor: "#09111d",
  },
  {
    id: "sunrise",
    name: "Canvas",
    description: "Warm neutral cards with editorial contrast.",
    themeColor: "#efe4d7",
  },
  {
    id: "aurora",
    name: "Harbor",
    description: "Muted teal accents with a refined low-light finish.",
    themeColor: "#081614",
  },
];

export const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const MOOD_OPTIONS = [
  { id: "curious", label: "Planning" },
  { id: "reflective", label: "Review" },
  { id: "rested", label: "Clear" },
  { id: "charged", label: "High energy" },
];

export function getZodiacElementInfo(sign) {
  const elements = {
    Aries: { tone: "var(--element-fire)", element: "Fire" },
    Leo: { tone: "var(--element-fire)", element: "Fire" },
    Sagittarius: { tone: "var(--element-fire)", element: "Fire" },
    Taurus: { tone: "var(--element-earth)", element: "Earth" },
    Virgo: { tone: "var(--element-earth)", element: "Earth" },
    Capricorn: { tone: "var(--element-earth)", element: "Earth" },
    Gemini: { tone: "var(--element-air)", element: "Air" },
    Libra: { tone: "var(--element-air)", element: "Air" },
    Aquarius: { tone: "var(--element-air)", element: "Air" },
    Cancer: { tone: "var(--element-water)", element: "Water" },
    Scorpio: { tone: "var(--element-water)", element: "Water" },
    Pisces: { tone: "var(--element-water)", element: "Water" },
  };

  return elements[sign] ?? { tone: "var(--muted-strong)", element: "Unknown" };
}

export function getZodiacEmoji(sign) {
  const symbols = {
    Aries: "\u2648",
    Taurus: "\u2649",
    Gemini: "\u264A",
    Cancer: "\u264B",
    Leo: "\u264C",
    Virgo: "\u264D",
    Libra: "\u264E",
    Scorpio: "\u264F",
    Sagittarius: "\u2650",
    Capricorn: "\u2651",
    Aquarius: "\u2652",
    Pisces: "\u2653",
  };

  return symbols[sign] ?? "\u25CB";
}

export function getZodiacSignsByElement(currentSign) {
  const groups = [
    ["Aries", "Leo", "Sagittarius"],
    ["Taurus", "Virgo", "Capricorn"],
    ["Gemini", "Libra", "Aquarius"],
    ["Cancer", "Scorpio", "Pisces"],
  ];

  return groups.find((group) => group.includes(currentSign)) ?? [];
}

export function describeWeatherCode(code) {
  if (code === null || code === undefined) {
    return "Waiting for forecast";
  }

  const labels = {
    0: "Clear sky",
    1: "Mostly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Rime fog",
    51: "Light drizzle",
    53: "Drizzle",
    55: "Dense drizzle",
    56: "Freezing drizzle",
    57: "Heavy freezing drizzle",
    61: "Light rain",
    63: "Rain",
    65: "Heavy rain",
    66: "Freezing rain",
    67: "Heavy freezing rain",
    71: "Light snow",
    73: "Snow",
    75: "Heavy snow",
    77: "Snow grains",
    80: "Rain showers",
    81: "Heavy showers",
    82: "Violent showers",
    85: "Snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Storm with hail",
    99: "Severe hail storm",
  };

  return labels[code] ?? "Variable weather";
}

export function formatTemperature(value) {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "--";
  }

  return `${Math.round(value)}\u00B0C`;
}

export function formatDistanceKm(value) {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "--";
  }

  return `${Math.round(value).toLocaleString()} km`;
}

export function formatVisibilityKm(value) {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "--";
  }

  return `${value.toFixed(1)} km`;
}

export function formatCoordinate(value, positive, negative) {
  const suffix = value >= 0 ? positive : negative;
  return `${Math.abs(value).toFixed(2)}\u00B0 ${suffix}`;
}

export function getViewingScore({ snapshot, weather }) {
  let score = 48;
  const reasons = [];

  if (snapshot.times.isVisible) {
    score += 16;
    reasons.push("The moon is above the horizon right now.");
  } else {
    score -= 8;
    reasons.push("The moon is currently below the horizon.");
  }

  if (snapshot.position.altitudeDegrees > 45) {
    score += 12;
    reasons.push("Current altitude supports cleaner detail and steadier viewing.");
  } else if (snapshot.position.altitudeDegrees > 20) {
    score += 6;
    reasons.push("Altitude is workable with a clean local horizon.");
  }

  if (snapshot.illumination > 80) {
    score += 10;
    reasons.push("Strong illumination favors public viewing and surface detail.");
  } else if (snapshot.illumination < 15) {
    score -= 2;
    reasons.push("Low illumination is better suited to crescent compositions.");
  }

  if (weather?.current) {
    score -= (weather.current.cloudCover ?? 0) * 0.28;
    score -= (weather.current.windSpeed ?? 0) * 0.22;
    score += Math.min((weather.current.visibilityKm ?? 0) * 1.2, 12);

    if ((weather.current.cloudCover ?? 100) < 25) {
      reasons.push("Cloud cover is low enough for a reliable observing window.");
    } else if ((weather.current.cloudCover ?? 100) > 70) {
      reasons.push("Cloud cover is the main constraint at the moment.");
    }
  }

  const rounded = Math.max(0, Math.min(100, Math.round(score)));

  if (rounded >= 82) {
    return {
      score: rounded,
      label: "Excellent",
      summary: "Strong conditions for observing, outreach, or lunar photography.",
      reasons,
    };
  }

  if (rounded >= 66) {
    return {
      score: rounded,
      label: "Good",
      summary: "Solid conditions for most viewing sessions and quick field work.",
      reasons,
    };
  }

  if (rounded >= 45) {
    return {
      score: rounded,
      label: "Watchlist",
      summary: "Worth monitoring, though cloud or position may limit the session.",
      reasons,
    };
  }

  return {
    score: rounded,
    label: "Limited",
    summary: "Better suited to planning, note-taking, or waiting for a clearer window.",
    reasons,
  };
}

export function getPhotographyTips(snapshot, weather) {
  const tips = [];

  if (snapshot.phaseName === "Full Moon") {
    tips.push("Start near 1/125s, ISO 100, and a stopped-down lens to preserve texture.");
  } else if (snapshot.phaseName.includes("Crescent")) {
    tips.push("Use blue hour or a clean silhouette to emphasize the crescent edge.");
  } else {
    tips.push("Expose for the moon first, then build the surrounding composition around it.");
  }

  if (snapshot.position.altitudeDegrees < 15) {
    tips.push("Low altitude works best with skyline, ridge, or architectural foregrounds.");
  } else {
    tips.push("Higher altitude usually means less atmospheric distortion and a cleaner disk.");
  }

  if ((weather?.current?.cloudCover ?? 0) > 50) {
    tips.push("Use moving cloud as atmosphere if the lunar edge remains readable.");
  } else {
    tips.push("Clear sky allows tighter framing and more aggressive post-processing.");
  }

  if ((weather?.current?.windSpeed ?? 0) > 18) {
    tips.push("Use a timer or remote trigger to reduce movement in gusty conditions.");
  }

  return tips.slice(0, 4);
}

export function getGardeningTips(phase) {
  if (phase < 50) {
    return ["Prepare beds", "Plant root crops", "Refresh compost systems"];
  }
  if (phase < 100) {
    return ["Transplant seedlings", "Increase watering", "Plant leafy greens"];
  }
  if (phase < 150) {
    return ["Support rapid growers", "Monitor pests", "Feed above-ground crops"];
  }
  if (phase < 200) {
    return ["Harvest mature produce", "Save seed stock", "Preserve herbs and fruit"];
  }
  if (phase < 250) {
    return ["Mulch open beds", "Review plant health", "Plan the next sowing cycle"];
  }
  if (phase < 300) {
    return ["Prune where needed", "Clear dead growth", "Turn compost piles"];
  }
  if (phase < 350) {
    return ["Plant bulbs", "Tidy root beds", "Keep harvesting light"];
  }

  return ["Reset the layout", "Order seed stock", "Sketch the next cycle"];
}

export function getFishingTips(phase) {
  if (phase < 50) {
    return ["Work deeper water", "Use dawn transitions", "Log active night windows"];
  }
  if (phase < 100) {
    return ["Target shore structure", "Use lighter presentations", "Expect stronger early bites"];
  }
  if (phase < 150) {
    return ["Cover more water", "Use live bait where allowed", "Watch for longer feeding windows"];
  }
  if (phase < 200) {
    return ["Lean into peak activity", "Fish after dark if practical", "Track current lines closely"];
  }
  if (phase < 250) {
    return ["Stay near structure", "Favor late afternoon", "Downsize if action slows"];
  }
  if (phase < 300) {
    return ["Slow retrieval pace", "Fish tighter cover", "Expect moderate activity"];
  }
  if (phase < 350) {
    return ["Prioritize short windows", "Work calmer coves", "Be patient with the bite"];
  }

  return ["Use it as a scouting day", "Monitor bait movement", "Log conditions for the next run"];
}

export function getHealthTips(phase) {
  if (phase < 50) {
    return ["Start a fresh routine", "Increase hydration", "Build energy gradually"];
  }
  if (phase < 100) {
    return ["Lean into cardio", "Protect consistency", "Schedule focused sessions"];
  }
  if (phase < 150) {
    return ["Prioritize strength work", "Increase intensity carefully", "Track performance gains"];
  }
  if (phase < 200) {
    return ["Use the energy peak well", "Balance effort with sleep", "Keep recovery visible"];
  }
  if (phase < 250) {
    return ["Shift toward mobility", "Warm up longer", "Lower intensity slightly"];
  }
  if (phase < 300) {
    return ["Prioritize recovery", "Add stretching or yoga", "Keep movement gentle"];
  }
  if (phase < 350) {
    return ["Rest more fully", "Choose restorative exercise", "Reduce overload"];
  }

  return ["Reset habits", "Simplify meals", "Give recovery more room"];
}

export function getSpiritualTips(phase) {
  if (phase < 50) {
    return ["Clarify priorities", "Write a new cycle note", "Set a simple intention"];
  }
  if (phase < 100) {
    return ["Build momentum", "Repeat key commitments", "Track emerging ideas"];
  }
  if (phase < 150) {
    return ["Make decisions", "Act with conviction", "Cut unnecessary noise"];
  }
  if (phase < 200) {
    return ["Acknowledge progress", "Practice gratitude", "Share wins with others"];
  }
  if (phase < 250) {
    return ["Share lessons", "Offer support", "Turn insight into action"];
  }
  if (phase < 300) {
    return ["Release stale routines", "Clear your space", "Forgive deliberately"];
  }
  if (phase < 350) {
    return ["Slow down", "Journal quietly", "Protect reflective time"];
  }

  return ["Go quiet", "Review without pressure", "Make room for the next cycle"];
}
