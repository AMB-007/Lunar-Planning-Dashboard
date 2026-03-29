import {
  startTransition,
  useDeferredValue,
  useEffect,
  useEffectEvent,
  useMemo,
  useState,
} from "react";
import { CalendarSection } from "./components/CalendarSection";
import { HeroSection } from "./components/HeroSection";
import { InfoGrid } from "./components/InfoGrid";
import {
  ActivityCard,
  MetricCard,
  PanelHeading,
  PhaseCards,
} from "./components/DashboardBits";
import {
  FavoritesSection,
  JournalSection,
  PhotographySection,
} from "./components/SidePanels";
import { fetchWeatherSnapshot, searchLocations } from "./utils/dashboardApi";
import {
  DEFAULT_LOCATION,
  MONTH_NAMES,
  MOOD_OPTIONS,
  THEMES,
  getFishingTips,
  getGardeningTips,
  getHealthTips,
  getSpiritualTips,
  getViewingScore,
} from "./utils/dashboardData";
import {
  DEFAULT_MOOD,
  buildCalendarDays,
  buildPhaseCards,
  dateFromKey,
  formatDateKey,
  getModeLabel,
  mergeDateWithTime,
  startOfMonth,
  updateJournalEntry,
  useStoredState,
} from "./utils/appHelpers";
import {
  formatDateInZone,
  formatTimeInZone,
  getEclipses2026,
  getMoonSnapshot,
  getUpcomingPhaseMilestones,
} from "./utils/moonCalculations";

const PAGES = [
  {
    id: "overview",
    label: "Home",
    navHint: "Live view",
    kicker: "Operations overview",
    title: "Current lunar conditions",
    description:
      "Review phase data, observing readiness, and location controls from one clear control surface.",
  },
  {
    id: "calendar",
    label: "Month",
    navHint: "Cycle plan",
    kicker: "Monthly schedule",
    title: "Plan the month with more clarity",
    description:
      "Scan the full cycle, identify strong viewing windows, and move directly into detail for any date.",
  },
  {
    id: "journal",
    label: "Log",
    navHint: "Notes",
    kicker: "Observation log",
    title: "Record each session in context",
    description:
      "Maintain notes, save standout nights, and keep your field history organized by date.",
  },
  {
    id: "insights",
    label: "Data",
    navHint: "Forecasts",
    kicker: "Forecast and events",
    title: "Review forecast depth and long-range events",
    description:
      "Pair weather detail, lunar placement, and eclipse planning in one reference workspace.",
  },
  {
    id: "guides",
    label: "Guide",
    navHint: "Reference",
    kicker: "Reference desk",
    title: "Use concise guidance built around the phase",
    description:
      "Keep planning notes and phase references close at hand without crowding the main dashboard.",
  },
];

function getPageFromHash(hash) {
  const normalized = hash.replace(/^#\/?/, "").trim().toLowerCase();

  return PAGES.some((page) => page.id === normalized)
    ? normalized
    : PAGES[0].id;
}

function App() {
  const [activePage, setActivePage] = useState(() =>
    getPageFromHash(window.location.hash),
  );
  const [now, setNow] = useState(() => new Date());
  const [currentMonth, setCurrentMonth] = useState(() =>
    startOfMonth(new Date()),
  );
  const [selectedDate, setSelectedDate] = useState(null);
  const [themeId, setThemeId] = useStoredState("lunar.theme", THEMES[0].id);
  const [location, setLocation] = useStoredState(
    "lunar.location",
    DEFAULT_LOCATION,
  );
  const [favoriteDates, setFavoriteDates] = useStoredState(
    "lunar.favorites",
    [],
  );
  const [journalEntries, setJournalEntries] = useStoredState(
    "lunar.journal",
    {},
  );
  const [cityQuery, setCityQuery] = useState("");
  const deferredCityQuery = useDeferredValue(cityQuery.trim());
  const [cityResults, setCityResults] = useState([]);
  const [citySearchState, setCitySearchState] = useState({
    loading: false,
    error: "",
  });
  const [locationMessage, setLocationMessage] = useState("");
  const [weatherState, setWeatherState] = useState({
    loading: true,
    data: null,
    error: "",
  });
  const [installPrompt, setInstallPrompt] = useState(null);

  const activePageMeta =
    PAGES.find((page) => page.id === activePage) ?? PAGES[0];
  const activeDate = selectedDate ?? now;
  const activeDateKey = formatDateKey(activeDate);
  const activeDateLabel = useMemo(
    () =>
      formatDateInZone(activeDate, location.timezone, {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
    [activeDate, location.timezone],
  );
  const shortActiveDateLabel = useMemo(
    () =>
      formatDateInZone(activeDate, location.timezone, {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    [activeDate, location.timezone],
  );
  const favoriteSet = useMemo(() => new Set(favoriteDates), [favoriteDates]);
  const activeJournal = journalEntries[activeDateKey] ?? {
    mood: DEFAULT_MOOD,
    note: "",
  };
  const activeMoodLabel =
    MOOD_OPTIONS.find((mood) => mood.id === activeJournal.mood)?.label ??
    activeJournal.mood;
  const formatMoonEvent = (date) => formatTimeInZone(date, location.timezone);

  const activeSnapshot = useMemo(
    () => getMoonSnapshot(activeDate, location.latitude, location.longitude),
    [activeDate, location.latitude, location.longitude],
  );

  const calendarDays = useMemo(
    () =>
      buildCalendarDays({
        monthDate: currentMonth,
        now,
        location,
        favorites: favoriteSet,
        journalEntries,
      }),
    [currentMonth, favoriteSet, journalEntries, location, now],
  );

  const phaseMilestones = useMemo(
    () => getUpcomingPhaseMilestones(activeDate).slice(0, 4),
    [activeDate],
  );
  const viewingScore = useMemo(
    () => getViewingScore({ snapshot: activeSnapshot, weather: weatherState.data }),
    [activeSnapshot, weatherState.data],
  );

  const favoriteItems = useMemo(() => {
    return [...favoriteDates].sort().map((dateKey) => {
      const favoriteDate = dateFromKey(dateKey);
      const snapshot = getMoonSnapshot(
        favoriteDate,
        location.latitude,
        location.longitude,
      );

      return {
        dateKey,
        date: favoriteDate,
        snapshot,
        note: journalEntries[dateKey]?.note ?? "",
      };
    });
  }, [favoriteDates, journalEntries, location.latitude, location.longitude]);

  const eclipses = useMemo(() => getEclipses2026().slice(0, 4), []);
  const weatherSummary = weatherState.data?.current.summary
    ? weatherState.data.current.summary
    : weatherState.loading
      ? "Loading forecast"
      : "Forecast unavailable";
  const pageStats = useMemo(
    () => ({
      overview: [
        {
          label: "Mode",
          value: getModeLabel(activeDate, now, selectedDate),
          detail: `Active site: ${location.name}`,
        },
        {
          label: "Phase",
          value: activeSnapshot.phaseName,
          detail: `${activeSnapshot.illumination.toFixed(1)}% illuminated disk`,
        },
        {
          label: "Readiness",
          value: `${viewingScore.score}/100`,
          detail: viewingScore.label,
        },
      ],
      calendar: [
        {
          label: "Month",
          value: `${MONTH_NAMES[currentMonth.getMonth()]} ${currentMonth.getFullYear()}`,
          detail: "Move through the cycle day by day",
        },
        {
          label: "Selected date",
          value: shortActiveDateLabel,
          detail: activeSnapshot.phaseName,
        },
        {
          label: "Saved nights",
          value: `${favoriteItems.length}`,
          detail: "Pinned shortlist for fast review",
        },
      ],
      journal: [
        {
          label: "Entry status",
          value: activeJournal.note ? "Saved note" : "Ready to write",
          detail: activeJournal.note
            ? `${activeJournal.note.length} characters captured`
            : "Use this as a structured field log",
        },
        {
          label: "Mood",
          value: activeMoodLabel,
          detail: shortActiveDateLabel,
        },
        {
          label: "Saved nights",
          value: `${favoriteItems.length}`,
          detail: "Review them beside your notes",
        },
      ],
      insights: [
        {
          label: "Weather",
          value: weatherSummary,
          detail: location.timezone || "Local time",
        },
        {
          label: "Zodiac",
          value: `${activeSnapshot.zodiac.symbol} ${activeSnapshot.zodiac.sign}`,
          detail: "Lunar position for the selected date",
        },
        {
          label: "Eclipses",
          value: `${eclipses.length}`,
          detail: "Upcoming events pinned here",
        },
      ],
      guides: [
        {
          label: "Phase",
          value: activeSnapshot.phaseName,
          detail: `Cycle day ${activeSnapshot.cycleDay}`,
        },
        {
          label: "Illumination",
          value: `${activeSnapshot.illumination.toFixed(1)}%`,
          detail: "Visible portion of the moon",
        },
        {
          label: "Use case",
          value: viewingScore.label,
          detail: "Pair this with the planning guides",
        },
      ],
    }),
    [
      activeDate,
      activeJournal.note,
      activeMoodLabel,
      activeSnapshot.illumination,
      activeSnapshot.phaseName,
      activeSnapshot.zodiac.sign,
      activeSnapshot.zodiac.symbol,
      activeSnapshot.cycleDay,
      currentMonth,
      eclipses.length,
      favoriteItems.length,
      location.name,
      location.timezone,
      now,
      selectedDate,
      shortActiveDateLabel,
      viewingScore.label,
      viewingScore.score,
      weatherSummary,
    ],
  );

  const tickClock = useEffectEvent(() => {
    setNow(new Date());
  });

  useEffect(() => {
    const intervalId = window.setInterval(() => tickClock(), 1000);
    return () => window.clearInterval(intervalId);
  }, [tickClock]);

  useEffect(() => {
    const syncPageFromHash = () => {
      setActivePage(getPageFromHash(window.location.hash));
    };

    if (!window.location.hash) {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}#${PAGES[0].id}`,
      );
      syncPageFromHash();
    }

    window.addEventListener("hashchange", syncPageFromHash);
    return () => window.removeEventListener("hashchange", syncPageFromHash);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = themeId;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const selectedTheme = THEMES.find((theme) => theme.id === themeId);

    if (themeMeta && selectedTheme) {
      themeMeta.setAttribute("content", selectedTheme.themeColor);
    }
  }, [themeId]);

  useEffect(() => {
    function handleInstallPrompt(event) {
      event.preventDefault();
      setInstallPrompt(event);
    }

    function handleInstalled() {
      setInstallPrompt(null);
    }

    window.addEventListener("beforeinstallprompt", handleInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  const applyWeatherResult = useEffectEvent((weatherData) => {
    startTransition(() => {
      setWeatherState({
        loading: false,
        data: weatherData,
        error: "",
      });
    });
  });

  useEffect(() => {
    const controller = new AbortController();

    setWeatherState((current) => ({
      loading: true,
      data: current.data,
      error: "",
    }));

    fetchWeatherSnapshot(location, controller.signal)
      .then((weatherData) => applyWeatherResult(weatherData))
      .catch((error) => {
        if (error.name !== "AbortError") {
          setWeatherState((current) => ({
            loading: false,
            data: current.data,
            error: error.message,
          }));
        }
      });

    return () => controller.abort();
  }, [
    applyWeatherResult,
    location.latitude,
    location.longitude,
    location.timezone,
  ]);

  const applyCityResults = useEffectEvent((results) => {
    startTransition(() => {
      setCityResults(results);
      setCitySearchState({
        loading: false,
        error: "",
      });
    });
  });

  useEffect(() => {
    if (deferredCityQuery.length < 2) {
      setCityResults([]);
      setCitySearchState({
        loading: false,
        error: "",
      });
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => {
      setCitySearchState({
        loading: true,
        error: "",
      });

      searchLocations(deferredCityQuery, controller.signal)
        .then((results) => applyCityResults(results))
        .catch((error) => {
          if (error.name !== "AbortError") {
            setCitySearchState({
              loading: false,
              error: error.message,
            });
          }
        });
    }, 220);

    return () => {
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, [applyCityResults, deferredCityQuery]);

  function handleSelectDate(nextDate) {
    setSelectedDate(nextDate);
    setCurrentMonth(startOfMonth(nextDate));
  }

  function handleDateInputChange(event) {
    if (!event.target.value) {
      setSelectedDate(null);
      return;
    }

    handleSelectDate(mergeDateWithTime(dateFromKey(event.target.value), now));
  }

  function goToLiveToday() {
    setSelectedDate(null);
    setCurrentMonth(startOfMonth(new Date()));
  }

  function navigateMonth(direction) {
    setCurrentMonth((current) => {
      return new Date(current.getFullYear(), current.getMonth() + direction, 1);
    });
  }

  function toggleFavorite(date) {
    const dateKey = formatDateKey(date);
    setFavoriteDates((current) =>
      current.includes(dateKey)
        ? current.filter((entry) => entry !== dateKey)
        : [...current, dateKey].sort(),
    );
  }

  function updateNote(note) {
    setJournalEntries((current) =>
      updateJournalEntry(current, activeDateKey, (entry) => ({
        ...entry,
        note,
      })),
    );
  }

  function updateMood(mood) {
    setJournalEntries((current) =>
      updateJournalEntry(current, activeDateKey, (entry) => ({
        ...entry,
        mood,
      })),
    );
  }

  function clearJournalEntry() {
    setJournalEntries((current) => {
      const nextEntries = { ...current };
      delete nextEntries[activeDateKey];
      return nextEntries;
    });
  }

  function applyLocation(nextLocation) {
    setLocation(nextLocation);
    setCityQuery(nextLocation.name);
    setCityResults([]);
    setCitySearchState({
      loading: false,
      error: "",
    });
  }

  function useCurrentLocation() {
    if (!("geolocation" in navigator)) {
      setLocationMessage("Geolocation is not available in this browser.");
      return;
    }

    setLocationMessage("Finding your location...");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocationMessage("Using your current coordinates.");
        applyLocation({
          name: "Current location",
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          timezone:
            Intl.DateTimeFormat().resolvedOptions().timeZone ||
            location.timezone,
          source: "geolocation",
        });
      },
      (error) => {
        setLocationMessage(error.message || "Location permission was denied.");
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 300000,
      },
    );
  }

  function navigateToPage(pageId) {
    if (pageId === activePage) {
      return;
    }

    setActivePage(pageId);
    window.location.hash = pageId;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleInstallClick() {
    if (!installPrompt) {
      return;
    }

    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  }

  let pageContent = null;

  switch (activePage) {
    case "calendar":
      pageContent = (
        <CalendarPage
          activeDate={activeDate}
          activeDateKey={activeDateKey}
          activeDateLabel={activeDateLabel}
          activeSnapshot={activeSnapshot}
          calendarDays={calendarDays}
          calendarMonthLabel={`${MONTH_NAMES[currentMonth.getMonth()]} ${currentMonth.getFullYear()}`}
          favoriteItems={favoriteItems}
          favoriteSet={favoriteSet}
          handleSelectDate={handleSelectDate}
          navigateMonth={navigateMonth}
          onGoLiveToday={goToLiveToday}
          onOpenJournal={() => navigateToPage("journal")}
          toggleFavorite={toggleFavorite}
        />
      );
      break;
    case "journal":
      pageContent = (
        <JournalPage
          activeDate={activeDate}
          activeDateKey={activeDateKey}
          activeDateLabel={activeDateLabel}
          activeJournal={activeJournal}
          favoriteItems={favoriteItems}
          favoriteSet={favoriteSet}
          handleSelectDate={handleSelectDate}
          location={location}
          snapshot={activeSnapshot}
          toggleFavorite={toggleFavorite}
          updateMood={updateMood}
          updateNote={updateNote}
          clearJournalEntry={clearJournalEntry}
          weatherState={weatherState}
        />
      );
      break;
    case "insights":
      pageContent = (
        <div className="page-stack">
          <InfoGrid
            activeSnapshot={activeSnapshot}
            eclipses={eclipses}
            location={location}
            weatherState={weatherState}
          />
        </div>
      );
      break;
    case "guides":
      pageContent = (
        <GuidesPage
          activeSnapshot={activeSnapshot}
          weatherState={weatherState}
        />
      );
      break;
    case "overview":
    default:
      pageContent = (
        <div className="page-stack">
          <HeroSection
            activeDate={activeDate}
            activeDateKey={activeDateKey}
            activeDateLabel={activeDateLabel}
            activeSnapshot={activeSnapshot}
            cityQuery={cityQuery}
            cityResults={cityResults}
            citySearchState={citySearchState}
            favoriteSet={favoriteSet}
            formatMoonEvent={formatMoonEvent}
            location={location}
            locationMessage={locationMessage}
            phaseMilestones={phaseMilestones}
            setCityQuery={setCityQuery}
            toggleFavorite={toggleFavorite}
            useCurrentLocation={useCurrentLocation}
            viewingScore={viewingScore}
            weatherState={weatherState}
            onApplyLocation={applyLocation}
            onDateInputChange={handleDateInputChange}
            onGoLiveToday={goToLiveToday}
          />
        </div>
      );
      break;
  }

  return (
    <div className="app-shell">
      <div className="app-layout">
        <AppChrome
          activeDate={activeDate}
          activePage={activePage}
          handleInstallClick={handleInstallClick}
          installPrompt={installPrompt}
          location={location}
          navigateToPage={navigateToPage}
          now={now}
          selectedDate={selectedDate}
          setThemeId={setThemeId}
          themeId={themeId}
        />

        <main className="app-main">
          <div className="page-screen">
            <PageIntro
              page={activePageMeta}
              stats={pageStats[activePageMeta.id]}
            />
            {pageContent}
          </div>
        </main>
      </div>
    </div>
  );
}

function AppChrome({
  activeDate,
  activePage,
  handleInstallClick,
  installPrompt,
  location,
  navigateToPage,
  now,
  selectedDate,
  setThemeId,
  themeId,
}) {
  return (
    <header className="app-topbar no-print">
      <div className="chrome-shell">
        <div className="brand-row">
          <div className="brand-copy">
            <p className="eyebrow">Professional lunar planning workspace</p>
            <div className="brand-title-row">
              <h1 className="page-title app-brand-title">
                Lunar Planning Dashboard
              </h1>
              <span className="tag">
                {getModeLabel(activeDate, now, selectedDate)}
              </span>
              <span className="tag">{location.name}</span>
            </div>
            <p className="page-subtitle">
              A focused interface for moon tracking, observing readiness, and
              structured field notes.
            </p>
          </div>

          <div className="header-side">
            <div className="header-clock">
              <p className="text-sm font-medium text-[var(--text-strong)]">
                {formatDateInZone(now, location.timezone, {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                  second: "2-digit",
                })}
              </p>
              <p className="text-xs uppercase tracking-[0.32em] text-[var(--muted-strong)]">
                {location.timezone || "Local time"}
              </p>
            </div>

            <div className="header-actions">
              {THEMES.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  className={`theme-chip ${theme.id === themeId ? "is-active" : ""}`}
                  onClick={() => setThemeId(theme.id)}
                >
                  {theme.name}
                </button>
              ))}
              {installPrompt ? (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={handleInstallClick}
                >
                  Install Workspace
                </button>
              ) : null}
              <button
                type="button"
                className="secondary-button"
                onClick={() => window.print()}
              >
                Print Brief
              </button>
            </div>
          </div>
        </div>

        <nav className="app-nav" aria-label="Primary">
          {PAGES.map((page) => (
            <button
              key={page.id}
              type="button"
              className={`nav-link ${page.id === activePage ? "is-active" : ""}`}
              onClick={() => navigateToPage(page.id)}
              aria-current={page.id === activePage ? "page" : undefined}
            >
              <span className="nav-label">{page.label}</span>
              <span className="nav-copy">{page.navHint}</span>
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}

function PageIntro({ page, stats }) {
  return (
    <section className="page-intro">
      <div>
        <p className="eyebrow">{page.kicker}</p>
        <h2 className="workspace-title">{page.title}</h2>
        <p className="workspace-copy">{page.description}</p>
      </div>

      <div className="page-stat-grid">
        {stats.map((item) => (
          <div key={item.label} className="page-stat">
            <p className="page-stat-label">{item.label}</p>
            <p className="page-stat-value">{item.value}</p>
            <p className="page-stat-detail">{item.detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function CalendarPage({
  activeDate,
  activeDateKey,
  activeDateLabel,
  activeSnapshot,
  calendarDays,
  calendarMonthLabel,
  favoriteItems,
  favoriteSet,
  handleSelectDate,
  navigateMonth,
  onGoLiveToday,
  onOpenJournal,
  toggleFavorite,
}) {
  return (
    <div className="workspace-grid workspace-grid--calendar">
      <CalendarSection
        activeDateKey={activeDateKey}
        calendarDays={calendarDays}
        calendarMonthLabel={calendarMonthLabel}
        handleSelectDate={handleSelectDate}
        navigateMonth={navigateMonth}
        onGoLiveToday={onGoLiveToday}
      />

      <section className="panel">
        <PanelHeading
          kicker="Selected briefing"
          title={activeDateLabel}
          description={activeSnapshot.phaseDescription}
        />

        <div className="selected-summary mt-5">
          <div className="selected-hero">
            <div className="selected-emoji">{activeSnapshot.phaseEmoji}</div>
            <div className="selected-copy">
              <p className="text-xl font-semibold text-[var(--text-strong)]">
                {activeSnapshot.phaseName}
              </p>
              <p className="mt-2 text-sm leading-6 text-[var(--muted-strong)]">
                Review the selected date here, then move to the log when you
                want to save weather notes, gear notes, or a session summary.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="tag">
              {activeSnapshot.illumination.toFixed(1)}% illuminated
            </span>
            <span className="tag">Cycle day {activeSnapshot.cycleDay}</span>
            <span className="tag">
              {activeSnapshot.zodiac.symbol} {activeSnapshot.zodiac.sign}
            </span>
            <span className="tag">
              {favoriteSet.has(activeDateKey) ? "Saved favorite" : "Not saved yet"}
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <MetricCard
              title="Phase overview"
              value={activeSnapshot.phaseName}
              subtitle="Review the profile of this night before you log it."
            />
            <MetricCard
              title="Saved nights"
              value={`${favoriteItems.length}`}
              subtitle="Your pinned shortlist stays available across pages."
            />
          </div>

          <div className="selected-actions no-print">
            <button
              type="button"
              className="primary-button"
              onClick={() => toggleFavorite(activeDate)}
            >
              {favoriteSet.has(activeDateKey)
                ? "Remove Saved Night"
                : "Save Night"}
            </button>
            <button
              type="button"
              className="secondary-button"
              onClick={onOpenJournal}
            >
              Open Observation Log
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function JournalPage({
  activeDate,
  activeDateKey,
  activeDateLabel,
  activeJournal,
  favoriteItems,
  favoriteSet,
  handleSelectDate,
  location,
  snapshot,
  toggleFavorite,
  updateMood,
  updateNote,
  clearJournalEntry,
  weatherState,
}) {
  return (
    <div className="workspace-grid workspace-grid--journal">
      <JournalSection
        activeDate={activeDate}
        activeDateLabel={activeDateLabel}
        activeDateKey={activeDateKey}
        activeJournal={activeJournal}
        favoriteSet={favoriteSet}
        toggleFavorite={toggleFavorite}
        updateMood={updateMood}
        updateNote={updateNote}
        clearJournalEntry={clearJournalEntry}
      />

      <div className="stack-vertical">
        <FavoritesSection
          favoriteItems={favoriteItems}
          handleSelectDate={handleSelectDate}
          location={location}
        />
        <PhotographySection snapshot={snapshot} weatherState={weatherState} />
      </div>
    </div>
  );
}

function GuidesPage({ activeSnapshot, weatherState }) {
  return (
    <div className="page-stack">
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="panel">
          <PanelHeading
            kicker="Planning guide"
            title={`Recommendations for ${activeSnapshot.phaseName}`}
            description="Four practical lenses for using the lunar cycle in everyday scheduling and field prep."
          />
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <ActivityCard
              title="Garden"
              items={getGardeningTips(activeSnapshot.phase)}
            />
            <ActivityCard
              title="Fishing"
              items={getFishingTips(activeSnapshot.phase)}
            />
            <ActivityCard
              title="Wellness"
              items={getHealthTips(activeSnapshot.phase)}
            />
            <ActivityCard
              title="Reflection"
              items={getSpiritualTips(activeSnapshot.phase)}
            />
          </div>
        </section>

        <section className="panel">
          <PanelHeading
            kicker="Phase reference"
            title="Eight phases at a glance"
            description="Use the cards below as a quick visual decoder for the current cycle."
          />
          <PhaseCards cards={buildPhaseCards(activeSnapshot.phase)} />
        </section>
      </div>

      <PhotographySection snapshot={activeSnapshot} weatherState={weatherState} />
    </div>
  );
}

export default App;
