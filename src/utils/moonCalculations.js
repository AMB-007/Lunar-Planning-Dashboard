import SunCalc from "suncalc";

const SYNODIC_MONTH_DAYS = 29.53058867;

const PHASES = [
  { name: "New Moon", emoji: "\u{1F311}", degree: 0 },
  { name: "Waxing Crescent", emoji: "\u{1F312}", degree: 45 },
  { name: "First Quarter", emoji: "\u{1F313}", degree: 90 },
  { name: "Waxing Gibbous", emoji: "\u{1F314}", degree: 135 },
  { name: "Full Moon", emoji: "\u{1F315}", degree: 180 },
  { name: "Waning Gibbous", emoji: "\u{1F316}", degree: 225 },
  { name: "Last Quarter", emoji: "\u{1F317}", degree: 270 },
  { name: "Waning Crescent", emoji: "\u{1F318}", degree: 315 },
];

const PHASE_DESCRIPTIONS = {
  "New Moon":
    "Lowest illumination. Best for dark-sky work, reset planning, and starting a fresh cycle.",
  "Waxing Crescent":
    "Early momentum builds here. Useful for light scheduling and clean crescent photography.",
  "First Quarter":
    "Contrast is strong and decision points become easier to commit to.",
  "Waxing Gibbous":
    "A refinement phase suited to preparation, calibration, and final checks.",
  "Full Moon":
    "Peak illumination supports strong visibility, public viewing, and dramatic moonrise scenes.",
  "Waning Gibbous":
    "A practical review window for follow-up sessions and sharing results.",
  "Last Quarter":
    "Good for editing, cleanup, and narrowing the next set of priorities.",
  "Waning Crescent":
    "Quiet pre-dawn light that suits reflection, field notes, and lighter planning.",
};

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function toDegrees(radians) {
  return (radians * 180) / Math.PI;
}

function normalizeDegrees(degrees) {
  const wrapped = degrees % 360;
  return wrapped < 0 ? wrapped + 360 : wrapped;
}

function phaseToDegrees(phaseFraction) {
  return normalizeDegrees(phaseFraction * 360);
}

function getPhaseIndex(phaseDegrees) {
  return Math.round(normalizeDegrees(phaseDegrees) / 45) % PHASES.length;
}

function sampleMoonTransit(date, latitude, longitude) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);

  let bestSample = null;

  for (let minute = 0; minute < 24 * 60; minute += 20) {
    const sampleTime = new Date(start.getTime() + minute * 60 * 1000);
    const samplePosition = SunCalc.getMoonPosition(
      sampleTime,
      latitude,
      longitude,
    );

    if (!bestSample || samplePosition.altitude > bestSample.altitude) {
      bestSample = {
        time: sampleTime,
        altitude: samplePosition.altitude,
      };
    }
  }

  return bestSample;
}

function getDirectionLabel(azimuthDegrees) {
  const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const index = Math.round(normalizeDegrees(azimuthDegrees) / 45) % 8;
  return directions[index];
}

export function formatTimeInZone(date, timeZone) {
  if (!date) {
    return "--:--";
  }

  try {
    return new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      timeZone,
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
    }).format(date);
  }
}

export function formatDateInZone(date, timeZone, options = {}) {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone,
      ...options,
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat("en-US", options).format(date);
  }
}

export function getMoonPhase(date) {
  const illumination = SunCalc.getMoonIllumination(date);
  return phaseToDegrees(illumination.phase);
}

export function getMoonIllumination(phaseOrDate) {
  if (phaseOrDate instanceof Date) {
    return SunCalc.getMoonIllumination(phaseOrDate).fraction * 100;
  }

  const illumination =
    ((1 - Math.cos((normalizeDegrees(phaseOrDate) * Math.PI) / 180)) / 2) * 100;

  return illumination;
}

export function getLunarCycleDay(phaseDegrees) {
  const cycleDay =
    Math.round((normalizeDegrees(phaseDegrees) / 360) * SYNODIC_MONTH_DAYS) + 1;
  return clamp(cycleDay, 1, 30);
}

export function getPhaseName(phaseDegrees) {
  return PHASES[getPhaseIndex(phaseDegrees)].name;
}

export function getPhaseEmoji(phaseDegrees) {
  return PHASES[getPhaseIndex(phaseDegrees)].emoji;
}

export function getPhaseDescription(phaseDegrees) {
  return PHASE_DESCRIPTIONS[getPhaseName(phaseDegrees)] ?? "";
}

export function getMoonDistance(date, latitude = 0, longitude = 0) {
  return SunCalc.getMoonPosition(date, latitude, longitude).distance;
}

export function getMoonPosition(date, latitude, longitude) {
  const position = SunCalc.getMoonPosition(date, latitude, longitude);
  const altitudeDegrees = toDegrees(position.altitude);
  const azimuthDegrees = normalizeDegrees(toDegrees(position.azimuth) + 180);

  return {
    altitudeDegrees,
    azimuthDegrees,
    distance: position.distance,
    direction: getDirectionLabel(azimuthDegrees),
    visible: altitudeDegrees > 0,
  };
}

export function getMoonTimes(date, latitude, longitude) {
  const times = SunCalc.getMoonTimes(date, latitude, longitude);
  const currentPosition = getMoonPosition(date, latitude, longitude);
  const transit = sampleMoonTransit(date, latitude, longitude);

  return {
    rise: times.rise ?? null,
    set: times.set ?? null,
    transit: transit?.time ?? null,
    altitude: transit
      ? Math.round(toDegrees(transit.altitude))
      : Math.round(currentPosition.altitudeDegrees),
    currentAltitude: Math.round(currentPosition.altitudeDegrees),
    azimuth: Math.round(currentPosition.azimuthDegrees),
    direction: currentPosition.direction,
    isVisible: currentPosition.visible,
    alwaysUp: Boolean(times.alwaysUp),
    alwaysDown: Boolean(times.alwaysDown),
  };
}

export function getZodiacSign(date) {
  const zodiacs = [
    {
      sign: "Aries",
      element: "Fire",
      symbol: "\u2648",
      traits: "Direct, energetic, and well suited to taking initiative.",
    },
    {
      sign: "Taurus",
      element: "Earth",
      symbol: "\u2649",
      traits: "Grounded, patient, and strong for practical follow-through.",
    },
    {
      sign: "Gemini",
      element: "Air",
      symbol: "\u264A",
      traits: "Curious, social, and good for planning or learning.",
    },
    {
      sign: "Cancer",
      element: "Water",
      symbol: "\u264B",
      traits: "Protective, intuitive, and focused on comfort or home.",
    },
    {
      sign: "Leo",
      element: "Fire",
      symbol: "\u264C",
      traits: "Confident, expressive, and comfortable in the spotlight.",
    },
    {
      sign: "Virgo",
      element: "Earth",
      symbol: "\u264D",
      traits: "Analytical, tidy, and useful for detail-heavy work.",
    },
    {
      sign: "Libra",
      element: "Air",
      symbol: "\u264E",
      traits: "Balanced, diplomatic, and aware of presentation.",
    },
    {
      sign: "Scorpio",
      element: "Water",
      symbol: "\u264F",
      traits: "Focused, deep, and comfortable with long attention spans.",
    },
    {
      sign: "Sagittarius",
      element: "Fire",
      symbol: "\u2650",
      traits: "Exploratory, optimistic, and oriented toward the long view.",
    },
    {
      sign: "Capricorn",
      element: "Earth",
      symbol: "\u2651",
      traits: "Disciplined, strategic, and comfortable with structure.",
    },
    {
      sign: "Aquarius",
      element: "Air",
      symbol: "\u2652",
      traits: "Inventive, independent, and strong at systems thinking.",
    },
    {
      sign: "Pisces",
      element: "Water",
      symbol: "\u2653",
      traits: "Intuitive, empathetic, and naturally reflective.",
    },
  ];

  const daysSinceReference =
    (date.getTime() - new Date(2000, 0, 6).getTime()) / (1000 * 60 * 60 * 24);
  const zodiacIndex =
    Math.floor((daysSinceReference % (SYNODIC_MONTH_DAYS * 12)) / 2.46) % 12;

  return zodiacs[Math.abs(zodiacIndex)];
}

export function getMoonSnapshot(date, latitude, longitude) {
  const phase = getMoonPhase(date);
  const illumination = getMoonIllumination(date);
  const times = getMoonTimes(date, latitude, longitude);
  const position = getMoonPosition(date, latitude, longitude);

  return {
    date,
    phase,
    phaseName: getPhaseName(phase),
    phaseEmoji: getPhaseEmoji(phase),
    phaseDescription: getPhaseDescription(phase),
    illumination,
    cycleDay: getLunarCycleDay(phase),
    distance: position.distance,
    zodiac: getZodiacSign(date),
    times,
    position,
    isSpecialDay: illumination <= 2 || Math.abs(illumination - 100) <= 2,
    specialDayName:
      illumination <= 2
        ? "New Moon"
        : Math.abs(illumination - 100) <= 2
          ? "Full Moon"
          : "",
  };
}

export function getUpcomingPhaseMilestones(date) {
  const phase = getMoonPhase(date);
  const milestones = [
    { name: "New Moon", degree: 0 },
    { name: "First Quarter", degree: 90 },
    { name: "Full Moon", degree: 180 },
    { name: "Last Quarter", degree: 270 },
  ]
    .map((milestone) => {
      const distance = normalizeDegrees(milestone.degree - phase);
      const daysAway = (distance / 360) * SYNODIC_MONTH_DAYS;
      const eventDate = new Date(
        date.getTime() + daysAway * 24 * 60 * 60 * 1000,
      );

      return {
        ...milestone,
        date: eventDate,
        daysAway: Math.max(0, Math.round(daysAway * 10) / 10),
      };
    })
    .sort((left, right) => left.daysAway - right.daysAway);

  return milestones;
}

export function getEclipses2026() {
  const today = new Date();

  const eclipses = [
    {
      date: "March 3, 2026",
      type: "Lunar",
      visibility: "Americas, Europe, Africa, and Asia",
      description:
        "A total lunar eclipse with the full moon completely inside Earth's shadow.",
      saros: "Saros 124",
      countdown: Math.ceil(
        (new Date(2026, 2, 3).getTime() - today.getTime()) /
          (1000 * 60 * 60 * 24),
      ),
    },
    {
      date: "August 12, 2026",
      type: "Solar",
      visibility: "Arctic, Europe, and North America",
      description:
        "A partial solar eclipse where the sun presents as a bright crescent.",
      saros: "Saros 155",
      countdown: Math.ceil(
        (new Date(2026, 7, 12).getTime() - today.getTime()) /
          (1000 * 60 * 60 * 24),
      ),
    },
    {
      date: "February 20, 2027",
      type: "Lunar",
      visibility: "Americas, Europe, Africa, and the Middle East",
      description:
        "A penumbral lunar eclipse with a softer dimming across the lunar face.",
      saros: "Saros 114",
      countdown: Math.ceil(
        (new Date(2027, 1, 20).getTime() - today.getTime()) /
          (1000 * 60 * 60 * 24),
      ),
    },
    {
      date: "August 2, 2027",
      type: "Solar",
      visibility: "Africa, Europe, the Middle East, and Asia",
      description:
        "An annular solar eclipse that creates a classic ring-of-fire view.",
      saros: "Saros 145",
      countdown: Math.ceil(
        (new Date(2027, 7, 2).getTime() - today.getTime()) /
          (1000 * 60 * 60 * 24),
      ),
    },
    {
      date: "January 12, 2028",
      type: "Lunar",
      visibility: "Americas, Europe, and Africa",
      description:
        "A partial lunar eclipse with a pronounced section of the moon in shadow.",
      saros: "Saros 124",
      countdown: Math.ceil(
        (new Date(2028, 0, 12).getTime() - today.getTime()) /
          (1000 * 60 * 60 * 24),
      ),
    },
    {
      date: "July 6, 2028",
      type: "Lunar",
      visibility: "Europe, Africa, Asia, and Australia",
      description:
        "A total lunar eclipse that is especially well placed for the Eastern Hemisphere.",
      saros: "Saros 139",
      countdown: Math.ceil(
        (new Date(2028, 6, 6).getTime() - today.getTime()) /
          (1000 * 60 * 60 * 24),
      ),
    },
  ];

  return eclipses.sort((left, right) => left.countdown - right.countdown);
}
