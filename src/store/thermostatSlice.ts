import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AppDispatch, RootState } from './store';
import type { PendingCommand, ThermostatState } from '../types/types';
import { fetchState, setTarget } from '../api/api';

const DEFAULT_CURRENT_TEMP = 21;
const DEFAULT_TARGET_TEMP = 22;
const SYNC_ERROR_MESSAGE = 'Failed to sync target. Please retry.';

const initialState: ThermostatState = {
  currentTemp: DEFAULT_CURRENT_TEMP,
  targetTemp: DEFAULT_TARGET_TEMP,
  serverTargetTemp: DEFAULT_TARGET_TEMP,
  isOffline: false,
  pendingQueue: [],
  lastError: null,
  isSyncing: false,
  syncInFlight: 0,
  latestClientTs: null,
};

const thermostatSlice = createSlice({
  name: 'thermostat',
  initialState,
  reducers: {
    setOptimisticTarget: (
      state,
      action: PayloadAction<{ target: number; clientTs: number }>
    ) => {
      state.targetTemp = action.payload.target;
      state.latestClientTs = action.payload.clientTs;
      state.lastError = null;
    },
    setOffline: (state, action: PayloadAction<boolean>) => {
      state.isOffline = action.payload;
    },
    addOrCoalescePending: (state, action: PayloadAction<PendingCommand>) => {
      state.pendingQueue = [action.payload];
    },
    markPendingSending: (state, action: PayloadAction<number>) => {
      const item = state.pendingQueue.find(
        (command) => command.clientTs === action.payload
      );
      if (item) {
        item.status = 'sending';
      }
    },
    markPendingFailed: (
      state,
      action: PayloadAction<{ clientTs: number; error: string }>
    ) => {
      const item = state.pendingQueue.find(
        (command) => command.clientTs === action.payload.clientTs
      );
      if (item) {
        item.status = 'failed';
      }
      state.lastError = action.payload.error;
    },
    clearPending: (state, action: PayloadAction<number>) => {
      state.pendingQueue = state.pendingQueue.filter(
        (command) => command.clientTs !== action.payload
      );
    },
    updateFromServer: (
      state,
      action: PayloadAction<{
        currentTemp: number;
        serverTargetTemp: number;
        serverTs: number;
      }>
    ) => {
      state.currentTemp = action.payload.currentTemp;
      state.serverTargetTemp = action.payload.serverTargetTemp;
      if (state.pendingQueue.length === 0) {
        state.targetTemp = action.payload.serverTargetTemp;
      }
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.lastError = action.payload;
    },
    beginSync: (state) => {
      state.syncInFlight += 1;
      state.isSyncing = true;
    },
    endSync: (state) => {
      state.syncInFlight = Math.max(0, state.syncInFlight - 1);
      state.isSyncing = state.syncInFlight > 0;
    },
  },
});

export const {
  setOptimisticTarget,
  setOffline,
  addOrCoalescePending,
  markPendingSending,
  markPendingFailed,
  clearPending,
  updateFromServer,
  setError,
  beginSync,
  endSync,
} = thermostatSlice.actions;

const handleSetTarget = async (
  dispatch: AppDispatch,
  getState: () => RootState,
  target: number,
  clientTs: number
) => {
  dispatch(markPendingSending(clientTs));
  dispatch(beginSync());

  try {
    const response = await setTarget(target, clientTs);
    const { latestClientTs } = getState().thermostat;

    if (latestClientTs !== null && response.clientTs < latestClientTs) {
      // Out-of-order safety: never let stale responses overwrite newer intent.
      return;
    }

    if (!response.success) {
      dispatch(markPendingFailed({ clientTs, error: SYNC_ERROR_MESSAGE }));
      dispatch(setError(SYNC_ERROR_MESSAGE));
      return;
    }

    // Clear pending before updating so conflict responses can update UI target.
    dispatch(clearPending(clientTs));
    const { currentTemp } = getState().thermostat;
    dispatch(
      updateFromServer({
        currentTemp,
        serverTargetTemp: response.currentTarget,
        serverTs: response.serverTs,
      })
    );
    dispatch(setError(null));
  } catch (error) {
    dispatch(markPendingFailed({ clientTs, error: SYNC_ERROR_MESSAGE }));
    dispatch(setError(SYNC_ERROR_MESSAGE));
  } finally {
    dispatch(endSync());
  }
};

/** Fetch initial server state on app startup. */
export const initializeState = () => async (dispatch: AppDispatch) => {
  dispatch(beginSync());
  try {
    const response = await fetchState();
    dispatch(
      updateFromServer({
        currentTemp: response.currentTemp,
        serverTargetTemp: response.targetTemp,
        serverTs: response.serverTs,
      })
    );
    dispatch(setError(null));
  } catch (error) {
    dispatch(setError('Failed to fetch initial state.'));
  } finally {
    dispatch(endSync());
  }
};

/** Optimistically update target and sync with server when online. */
export const syncSetpoint = (target: number) =>
  async (dispatch: AppDispatch, getState: () => RootState) => {
    const clientTs = Date.now();
    dispatch(setOptimisticTarget({ target, clientTs }));
    dispatch(addOrCoalescePending({ target, clientTs, status: 'pending' }));

    if (getState().thermostat.isOffline) {
      return;
    }

    await handleSetTarget(dispatch, getState, target, clientTs);
  };

/** Send the latest queued command when coming back online. */
export const flushQueue = () =>
  async (dispatch: AppDispatch, getState: () => RootState) => {
    const { isOffline, pendingQueue } = getState().thermostat;
    if (isOffline || pendingQueue.length === 0) {
      return;
    }

    const latest = pendingQueue[pendingQueue.length - 1];
    await handleSetTarget(dispatch, getState, latest.target, latest.clientTs);
  };

export const retryNow = () =>
  async (dispatch: AppDispatch, getState: () => RootState) => {
    await dispatch(flushQueue());
  };

export default thermostatSlice.reducer;
