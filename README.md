# Lunar Planning Dashboard

A professional lunar planning workspace for tracking moon phases, viewing conditions, weather context, and observation notes in one place.

## Why This Project Is Needed

Most moon-tracking tools focus on only one part of the experience:

- some show the current phase but do not help with planning
- some show weather but not lunar context
- some give astronomy data without a clean interface for everyday users
- some do not let users save notes, favorite dates, or review past observing sessions

This project brings those pieces together into a single dashboard so users can:

- understand the current moon phase quickly
- check whether viewing conditions are good enough
- plan future observation nights with a calendar view
- save favorite dates for later
- write personal observation notes in the same workflow

The goal is to make lunar planning simpler, more practical, and easier to use for students, hobbyists, photographers, and casual skywatchers.

## What The Project Does

- Shows the current lunar phase with a visual moon display
- Calculates illumination, rise time, set time, altitude, and zodiac position
- Provides a viewing-readiness score using moon and weather context
- Includes a monthly phase calendar for planning ahead
- Lets users save favorite nights and keep observation notes
- Shows upcoming eclipse events and additional lunar insights
- Supports installable offline use through a service worker

## Who It Is For

- Amateur astronomers
- Moon photographers
- Students learning lunar cycles
- Hobby skywatchers
- Anyone who wants a cleaner lunar planning interface

## Tech Stack

- React
- Vite
- Tailwind CSS v4
- SunCalc for lunar calculations
- Open-Meteo for weather and geocoding

## Getting Started

### Install

```bash
npm install
```

### Run In Development

```bash
npm run dev
```

### Build For Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```text
src/
  components/   UI sections and dashboard cards
  utils/        calculations, helpers, API utilities, and shared data
  App.jsx       main application structure
  index.css     global styling and theme system
public/
  sw.js         service worker for offline support
```

## Key Value

This project is needed because lunar observation is not just about knowing today's phase. People also need context, planning tools, and a place to keep their own notes. This dashboard turns isolated data points into a usable decision-making and observation workflow.
