export type PendingStatus = 'pending' | 'sending' | 'failed';

export interface PendingCommand {
  target: number;
  clientTs: number;
  status: PendingStatus;
}

export interface FetchStateResponse {
  currentTemp: number;
  targetTemp: number;
  serverTs: number;
}

export interface SetTargetResponse {
  success: boolean;
  currentTarget: number;
  serverTs: number;
  clientTs: number;
}

export interface ThermostatState {
  currentTemp: number;
  targetTemp: number;
  serverTargetTemp: number;
  isOffline: boolean;
  pendingQueue: PendingCommand[];
  lastError: string | null;
  isSyncing: boolean;
  syncInFlight: number;
  latestClientTs: number | null;
}
