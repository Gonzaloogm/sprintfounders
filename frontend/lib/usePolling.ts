"use client";

import { useEffect, useState } from "react";

import { startPolling, type PollOptions } from "./polling";

interface PollState<T> {
  key: string;
  data?: T;
  error?: unknown;
}

/**
 * Poll `load(key)` until `isDone`. Starts again when `key` changes and stops on unmount.
 *
 * Pass functions defined outside the component (like getAnalysis): new functions on every render
 * would restart polling on every render.
 */
export function usePolling<T>(
  key: string,
  load: (key: string) => Promise<T>,
  isDone: (data: T) => boolean,
  options: Pick<PollOptions<T>, "isFatal" | "intervalMs"> = {},
): { data?: T; error?: unknown } {
  const [state, setState] = useState<PollState<T>>({ key });
  const { isFatal, intervalMs } = options;

  useEffect(
    () =>
      startPolling({
        load: () => load(key),
        isDone,
        isFatal,
        intervalMs,
        onData: (data) => setState({ key, data }),
        onError: (error) =>
          setState((previous) =>
            previous.key === key ? { ...previous, error } : { key, error },
          ),
      }),
    [key, load, isDone, isFatal, intervalMs],
  );

  // State from a previous key (before the first answer for the new one) is never shown.
  return state.key === key ? { data: state.data, error: state.error } : {};
}
