import { act, create } from "react-test-renderer";
import { createElement } from "react";

import { useCountdown } from "@/hooks/useCountdown";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

type Hook = ReturnType<typeof useCountdown>;

function renderCountdown(initial?: number) {
  const result: { current: Hook | null } = { current: null };

  function Probe() {
    result.current = useCountdown(initial);
    return null;
  }

  let renderer: ReturnType<typeof create>;
  act(() => {
    renderer = create(createElement(Probe));
  });

  return {
    state: () => result.current![0],
    actions: () => result.current![1],
    unmount: () => act(() => renderer.unmount()),
  };
}

const advance = (ms: number) => act(() => { jest.advanceTimersByTime(ms); });

describe("useCountdown", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 0, 1, 12, 0, 0));
  });
  afterEach(() => jest.useRealTimers());

  it("is idle (-1) until started", () => {
    const hook = renderCountdown();
    expect(hook.state()).toEqual({ countDown: -1, isStarted: false, isPaused: false });
  });

  it("counts down in whole seconds, shows 0, then -1", () => {
    const hook = renderCountdown();
    act(() => hook.actions().start(3));
    expect(hook.state().countDown).toBe(3);
    expect(hook.state().isStarted).toBe(true);

    advance(1000);
    expect(hook.state().countDown).toBe(2);
    advance(2000);
    expect(hook.state().countDown).toBe(0);
    advance(1000);
    expect(hook.state().countDown).toBe(-1);
  });

  it("stays correct after a long gap, surfacing 0 before -1", () => {
    const hook = renderCountdown();
    act(() => hook.actions().start(5));

    // Simulate JS timers suspended in the background: the clock jumps but no tick ran.
    jest.setSystemTime(Date.now() + 60_000);
    advance(250);
    expect(hook.state().countDown).toBe(0);
    advance(250);
    expect(hook.state().countDown).toBe(-1);
  });

  it("pauses and resumes without losing time", () => {
    const hook = renderCountdown();
    act(() => hook.actions().start(10));
    advance(3000);
    act(() => hook.actions().pause());
    expect(hook.state().isPaused).toBe(true);
    const paused = hook.state().countDown;

    advance(5000);
    expect(hook.state().countDown).toBe(paused);

    act(() => hook.actions().start());
    expect(hook.state().isPaused).toBe(false);
    advance(2000);
    expect(hook.state().countDown).toBe(paused - 2);
  });

  it("restarts from the same duration", () => {
    const hook = renderCountdown();
    act(() => hook.actions().start(5));
    advance(3000);
    act(() => hook.actions().start(5));
    expect(hook.state().countDown).toBe(5);
  });

  it("reset() without a value returns to idle for the default initial value", () => {
    const hook = renderCountdown();
    act(() => hook.actions().start(5));
    act(() => hook.actions().reset());
    expect(hook.state()).toEqual({ countDown: -1, isStarted: false, isPaused: false });
  });

  it("starts immediately when given an initial value", () => {
    const hook = renderCountdown(4);
    expect(hook.state().countDown).toBe(4);
    advance(1000);
    expect(hook.state().countDown).toBe(3);
  });

  it("clears its interval on unmount", () => {
    const hook = renderCountdown();
    act(() => hook.actions().start(10));
    expect(jest.getTimerCount()).toBeGreaterThan(0);
    hook.unmount();
    expect(jest.getTimerCount()).toBe(0);
  });
});
