# Performance Bug & Fix

## The Issue
**What:** Inline style object creation for each schedule row (e.g., `{ backgroundColor: enabled ? ... }`).
**Why it caused jank:** New object references were created on every render, which defeats shallow prop comparisons and causes unnecessary re-renders of all 24 rows.

## The Fix
**What changed:** Moved row styles into `StyleSheet.create()` and wrapped `ScheduleRow` in `React.memo()` with memoized callbacks.
**Why it works:** `StyleSheet` returns stable references and `React.memo()` avoids re-rendering rows when props are unchanged.

## Proof of Improvement
### Before Fix:
- **Interaction:** Toggle schedule row #5
- **Result:** All 24 `ScheduleRow` components re-rendered
- **Evidence:** Console logs showed `ScheduleRow-schedule-0` through `ScheduleRow-schedule-23` rendering again after a single toggle (plus `SchedulesList`).
- **Screenshot:** /Users/ahmedatef/Desktop/work/tasks_jobs/react_native_Palm/thermostat-demo/screenshots/Screenshot_1770207302.png

### After Fix:
- **Interaction:** Toggle schedule row #5
- **Result:** Only schedule row #5 re-rendered
- **Evidence:** Console logs showed `ScheduleRow-schedule-5` re-rendering while other rows stayed idle (only `SchedulesList` updated alongside it).
- **Screenshot:** /Users/ahmedatef/Desktop/work/tasks_jobs/react_native_Palm/thermostat-demo/screenshots/Screenshot_1770206987.png

**Improvement:** 96% reduction in unnecessary renders (1/24 instead of 24/24)
