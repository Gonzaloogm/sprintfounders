import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { startPolling } from "./polling";

// Fake timers: the test moves the clock by hand, so "wait 2 s" takes no real time.
beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

type Job = { status: "queued" | "analysing" | "ready" | "failed" };
const done = (job: Job) => job.status === "ready" || job.status === "failed";

/** A load() that returns each answer in turn (a value, or an Error to throw). */
function answers(...queue: (Job | Error)[]) {
  return vi.fn(async () => {
    const next = queue.shift();
    if (next === undefined) throw new Error("load() called more times than expected");
    if (next instanceof Error) throw next;
    return next;
  });
}

function setup(load: () => Promise<Job>, extra: { isFatal?: (e: unknown) => boolean } = {}) {
  const onData = vi.fn();
  const onError = vi.fn();
  const stop = startPolling({ load, isDone: done, onData, onError, ...extra });
  return { onData, onError, stop };
}

describe("startPolling", () => {
  it("asks at once, then every 2 s until the job is done", async () => {
    const load = answers({ status: "queued" }, { status: "analysing" }, { status: "ready" });
    const { onData, onError } = setup(load);

    await vi.advanceTimersByTimeAsync(0);
    expect(load).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(1999);
    expect(load).toHaveBeenCalledTimes(1); // not yet

    await vi.advanceTimersByTimeAsync(1);
    expect(load).toHaveBeenCalledTimes(2);

    await vi.advanceTimersByTimeAsync(2000);
    expect(onData.mock.calls.map(([job]) => job.status)).toEqual(["queued", "analysing", "ready"]);

    await vi.advanceTimersByTimeAsync(10_000);
    expect(load).toHaveBeenCalledTimes(3); // stopped after "ready"
    expect(onError).not.toHaveBeenCalled();
  });

  it("never sends a request while the previous one is still waiting", async () => {
    let inFlight = 0;
    let maxInFlight = 0;
    const load = vi.fn(async (): Promise<Job> => {
      inFlight += 1;
      maxInFlight = Math.max(maxInFlight, inFlight);
      await new Promise((resolve) => setTimeout(resolve, 5000)); // a slow server
      inFlight -= 1;
      return { status: "analysing" };
    });
    const { stop } = setup(load);

    await vi.advanceTimersByTimeAsync(20_000);
    stop();

    expect(maxInFlight).toBe(1);
    expect(load).toHaveBeenCalledTimes(3); // 0 s, 7 s, 14 s: answer + 2 s each time
  });

  it("stops when stop() is called, and ignores an answer that arrives later", async () => {
    let finish: (job: Job) => void = () => {};
    const load = vi.fn(() => new Promise<Job>((resolve) => (finish = resolve)));
    const { onData, stop } = setup(load);

    await vi.advanceTimersByTimeAsync(0);
    stop(); // e.g. the user left the page
    finish({ status: "ready" });
    await vi.advanceTimersByTimeAsync(10_000);

    expect(onData).not.toHaveBeenCalled();
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("survives a brief network blip", async () => {
    const load = answers(new Error("offline"), new Error("offline"), { status: "ready" });
    const { onData, onError } = setup(load);

    await vi.advanceTimersByTimeAsync(4000);

    expect(onError).not.toHaveBeenCalled();
    expect(onData).toHaveBeenCalledWith({ status: "ready" });
  });

  it("gives up after 3 failures in a row", async () => {
    const offline = new Error("offline");
    const load = answers(offline, offline, offline);
    const { onError } = setup(load);

    await vi.advanceTimersByTimeAsync(20_000);

    expect(load).toHaveBeenCalledTimes(3);
    expect(onError).toHaveBeenCalledOnce();
    expect(onError).toHaveBeenCalledWith(offline);
  });

  it("counts only failures in a row: a success resets the count", async () => {
    const e = new Error("offline");
    const load = answers(e, e, { status: "queued" }, e, e, { status: "ready" });
    const { onError, onData } = setup(load);

    await vi.advanceTimersByTimeAsync(20_000);

    expect(onError).not.toHaveBeenCalled();
    expect(onData).toHaveBeenLastCalledWith({ status: "ready" });
  });

  it("gives up at once on a fatal error such as 404", async () => {
    const notFound = new Error("404");
    const load = answers(notFound);
    const { onError } = setup(load, { isFatal: (error) => error === notFound });

    await vi.advanceTimersByTimeAsync(20_000);

    expect(load).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith(notFound);
  });
});
