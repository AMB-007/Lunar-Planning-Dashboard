import { useEffect, useEffectEvent, useState } from "react";
import { getMoonSnapshot } from "./moonCalculations";

const DEFAULT_MOOD = "reflective";

export function useStoredState(key, initialValue) {
  const [state, setState] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key);

      if (stored !== null) {
        return JSON.parse(stored);
      }
    } catch {
      return initialValue;
    }

    return initialValue;
  });

  const persistState = useEffectEvent((nextValue) => {
    try {
      window.localStorage.setItem(key, JSON.stringify(nextValue));
    } catch {
      // Ignore storage issues so the UI keeps working.
    }
  });

  useEffect(() => {
    persistState(state);
  }, [key, persistState, state]);

  return [state, setState];
}

export function formatDateKey(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function dateFromKey(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function mergeDateWithTime(date, timeSource) {
  const merged = new Date(date);
  merged.setHours(
    timeSource.getHours(),
    timeSource.getMinutes(),
    timeSource.getSeconds(),
    0,
  );
  return merged;
}

export function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function isSameCalendarDay(left, right) {
  return formatDateKey(left) === formatDateKey(right);
}

export function getModeLabel(activeDate, now, selectedDate) {
  if (!selectedDate) {
    return "Live monitoring";
  }

  if (isSameCalendarDay(activeDate, now)) {
    return "Today";
  }

  if (activeDate.getTime() > now.getTime()) {
    return "Forward look";
  }

  return "Historical";
}

export function describeMoonEvent(date, alwaysUp, alwaysDown, formatter) {
  if (alwaysUp) {
    return "Always up";
  }

  if (alwaysDown) {
    return "Below horizon";
  }

  return formatter(date);
}

export function getArcProgress(referenceDate, rise, set) {
  if (!rise || !set) {
    return null;
  }

  const day = 24 * 60 * 60 * 1000;
  let start = rise.getTime();
  let end = set.getTime();
  let point = referenceDate.getTime();

  if (end <= start) {
    end += day;

    if (point < start) {
      point += day;
    }
  }

  if (point < start || point > end) {
    return null;
  }

  return (point - start) / (end - start);
}

export function buildPhaseCards(currentPhase) {
  const cards = [
    {
      degree: 0,
      name: "New Moon",
      description: "Low-light conditions with room for reset planning.",
    },
    {
      degree: 45,
      name: "Waxing Crescent",
      description: "Slim edge light with strong twilight composition.",
    },
    {
      degree: 90,
      name: "First Quarter",
      description: "High contrast and reliable crater definition.",
    },
    {
      degree: 135,
      name: "Waxing Gibbous",
      description: "Brightening quickly with steady surface texture.",
    },
    {
      degree: 180,
      name: "Full Moon",
      description: "Maximum brightness with dramatic rises and flatter shadows.",
    },
    {
      degree: 225,
      name: "Waning Gibbous",
      description: "Still bright, but calmer after the peak window.",
    },
    {
      degree: 270,
      name: "Last Quarter",
      description: "Side lighting returns for detail-focused sessions.",
    },
    {
      degree: 315,
      name: "Waning Crescent",
      description: "Quiet pre-dawn light suited to reflective observing.",
    },
  ];

  return cards.map((card) => ({
    ...card,
    active:
      Math.abs(card.degree - currentPhase) < 23 ||
      (currentPhase > 338 && card.degree === 0),
  }));
}

export function buildCalendarDays({
  monthDate,
  now,
  location,
  favorites,
  journalEntries,
}) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDayOfWeek = firstDay.getDay();
  const daysInMonth = lastDay.getDate();
  const todayKey = formatDateKey(now);
  const days = [];

  const appendDay = (date, isCurrentMonth) => {
    const noonDate = mergeDateWithTime(
      date,
      new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12),
    );
    const snapshot = getMoonSnapshot(
      noonDate,
      location.latitude,
      location.longitude,
    );
    const dateKey = formatDateKey(noonDate);

    days.push({
      date: noonDate,
      dateKey,
      dayOfMonth: noonDate.getDate(),
      isCurrentMonth,
      isToday: dateKey === todayKey,
      isFavorite: favorites.has(dateKey),
      hasNote: Boolean(journalEntries[dateKey]?.note),
      snapshot,
    });
  };

  const previousMonthLastDay = new Date(year, month, 0).getDate();
  for (let index = startDayOfWeek - 1; index >= 0; index -= 1) {
    appendDay(new Date(year, month - 1, previousMonthLastDay - index), false);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    appendDay(new Date(year, month, day), true);
  }

  while (days.length < 42) {
    const nextDayNumber = days.length - (startDayOfWeek + daysInMonth) + 1;
    appendDay(new Date(year, month + 1, nextDayNumber), false);
  }

  return days;
}

export function updateJournalEntry(entries, dateKey, updater) {
  const nextEntries = { ...entries };
  const existingEntry = nextEntries[dateKey] ?? {
    mood: DEFAULT_MOOD,
    note: "",
  };
  const nextEntry = updater(existingEntry);

  if (!nextEntry.note.trim() && nextEntry.mood === DEFAULT_MOOD) {
    delete nextEntries[dateKey];
    return nextEntries;
  }

  nextEntries[dateKey] = nextEntry;
  return nextEntries;
}

export { DEFAULT_MOOD };
