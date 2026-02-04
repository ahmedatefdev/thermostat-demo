# Offline-First Thermostat Control

React Native (Expo) app demonstrating offline-first architecture with Redux, optimistic updates, conflict handling, and a performance-optimized schedules list.

## Features
- Offline-first with a coalesced pending queue
- Optimistic UI updates for target setpoint changes
- Out-of-order response safety using client timestamps
- Conflict reproduction via "Force conflict once"
- Schedules list (24 items) with toggle animation
- Performance bug demo + fix with render counters

## Architecture
- **State Management:** Redux Toolkit + Redux Thunk
- **Offline Strategy:** Pending queue with auto-flush on reconnect
- **Conflict Resolution:** Last Write Wins (client timestamp)
- **Performance Fix:** `React.memo()` + `StyleSheet.create()` for stable props

## Setup
```bash
npm install
npm run start
```

Platform shortcuts:
```bash
npm run ios
npm run android
npm run web
```

## Manual Testing
1. **Online flow:** Change target and confirm optimistic update and sync.
2. **Offline flow:** Toggle offline, change target multiple times, then toggle online to flush.
3. **Conflict test:** Tap "Force conflict once" and change target to see resolution.
4. **Out-of-order safety:** Rapidly change target twice; older response should not overwrite.
5. **Performance test:** Toggle a schedule row and check console render logs.

## Project Structure
```
/src
  /api            Mock API with latency + conflict simulation
  /components     UI components (ThermostatControl, SchedulesList)
  /hooks          Render counter hook
  /store          Redux store + slice
  /types          Shared TypeScript types
```

## Key Files
- `src/store/thermostatSlice.ts` - Offline-first state + thunks
- `src/api/api.ts` - Mock API with random latency + failures
- `src/components/ThermostatControl.tsx` - Main thermostat UI
- `src/components/SchedulesList.tsx` - Schedules list + perf optimizations
- `PERF_NOTES.md` - Performance bug notes (before/after placeholders)
- `DECISIONS.md` - Technical decisions and trade-offs
