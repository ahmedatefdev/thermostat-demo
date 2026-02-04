import type { FetchStateResponse, SetTargetResponse } from '../types/types';

const BASE_CURRENT_TEMP = 21;
const BASE_TARGET_TEMP = 22;
let forceConflictNext = false;

const randomInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

type PendingResponse = {
  payload: SetTargetResponse;
  resolve: (value: SetTargetResponse) => void;
};

const pendingResponses: PendingResponse[] = [];

const resolveRandomPending = () => {
  if (pendingResponses.length === 0) {
    return;
  }
  const index = randomInt(0, pendingResponses.length - 1);
  const [entry] = pendingResponses.splice(index, 1);
  entry.resolve(entry.payload);
};

export const forceConflictOnce = () => {
  forceConflictNext = true;
};

export const fetchState = async (): Promise<FetchStateResponse> => {
  return {
    currentTemp: BASE_CURRENT_TEMP,
    targetTemp: BASE_TARGET_TEMP,
    serverTs: Date.now(),
  };
};

export const setTarget = async (
  target: number,
  clientTs: number
): Promise<SetTargetResponse> => {
  const latency = randomInt(500, 3000);
  await delay(latency);

  const failed = Math.random() < 0.2;
  const conflict = forceConflictNext;
  forceConflictNext = false;

  const payload: SetTargetResponse = {
    success: !failed,
    currentTarget: conflict ? target + 2 : target,
    serverTs: Date.now(),
    clientTs,
  };

  return new Promise((resolve) => {
    pendingResponses.push({ payload, resolve });

    const jitter = randomInt(100, 600);
    setTimeout(resolveRandomPending, jitter);
  });
};
