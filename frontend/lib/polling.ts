// Polling without React, so it can be tested with fake timers.
//
// Asks once straight away, then again `intervalMs` after each answer arrives (a chain of
// setTimeout, not setInterval: a slow answer never overlaps the next request). Stops when the
// data is done, when stop() is called, or after too many failures in a row.

export interface PollOptions<T> {
  load: () => Promise<T>;
  isDone: (data: T) => boolean;
  onData: (data: T) => void;
  /** Called once, when polling gives up. */
  onError: (error: unknown) => void;
  /** Errors that will not go away by retrying (a 404): give up at once. */
  isFatal?: (error: unknown) => boolean;
  intervalMs?: number;
  /** Consecutive failures tolerated, so a brief network blip does not end polling. */
  maxFailures?: number;
}

export const DEFAULT_INTERVAL_MS = 2000;
export const DEFAULT_MAX_FAILURES = 3;

/** Start polling; returns a function that stops it. */
export function startPolling<T>({
  load,
  isDone,
  onData,
  onError,
  isFatal = () => false,
  intervalMs = DEFAULT_INTERVAL_MS,
  maxFailures = DEFAULT_MAX_FAILURES,
}: PollOptions<T>): () => void {
  let stopped = false;
  let failures = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  async function tick(): Promise<void> {
    try {
      const data = await load();
      if (stopped) return; // an answer that arrives after stop() is ignored
      failures = 0;
      onData(data);
      if (isDone(data)) return;
    } catch (error) {
      if (stopped) return;
      failures += 1;
      if (isFatal(error) || failures >= maxFailures) {
        onError(error);
        return;
      }
    }
    timer = setTimeout(() => void tick(), intervalMs);
  }

  void tick();
  return () => {
    stopped = true;
    clearTimeout(timer);
  };
}
