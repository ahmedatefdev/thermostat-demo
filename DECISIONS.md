# Key Technical Decisions & Trade-offs

## 1. Conflict Resolution Strategy: Last Write Wins
**Decision:** When the server returns a different target than requested, the most recent client intent (based on `clientTs`) wins, and stale responses are ignored.

**Why:** Network latency is unpredictable and responses can arrive out of order. Using client timestamps ensures the UI reflects the user's latest intent instead of regressing to older values.

**Trade-off:** Requires client-side timestamp tracking and careful comparison logic. In a real system, sequence numbers or server arbitration could be more robust but require backend coordination.

## 2. Queue Coalescing: Latest Command Only
**Decision:** While offline, keep only the latest desired target in the pending queue.

**Why:** For thermostat control, intermediate changes are not meaningful; only the final setpoint matters. Coalescing reduces bandwidth and speeds up reconnection sync.

**Trade-off:** We lose the history of intermediate user inputs. If auditability were required, we'd preserve all commands and process them in order.

## 3. Offline Behavior: Queue + Auto-Flush
**Decision:** When offline, queue changes locally; on reconnect (or manual retry), flush the latest pending command to the server.

**Why:** Provides a smooth offline-first experience with optimistic UI updates and predictable recovery.

**Trade-off:** If the server is consistently rejecting a value, the queue may require explicit user intervention or backoff in a real app.

## 4. Performance Fix: React.memo + Stable Styles
**Decision:** For the schedules list, wrap rows in `React.memo()` and use `StyleSheet.create()` for stable style references.

**Why:** Inline object creation causes new references each render, defeating shallow comparison and re-rendering every row. Memo + stable styles limit updates to the toggled row.

**Trade-off:** Slightly more code and mental overhead, but a large reduction in unnecessary renders for a list of 24 items.
