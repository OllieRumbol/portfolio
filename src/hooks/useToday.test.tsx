import { renderHook } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useToday } from "@/hooks/useToday";

function Today() {
  return <>{useToday()}</>;
}

describe("useToday", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("gives the reader's month in the browser", () => {
    vi.useFakeTimers({ now: new Date(2031, 4, 20) });

    const { result } = renderHook(() => useToday());

    expect(result.current).toBe("2031-05");
  });

  it("gives the build month in the pre-rendered page", () => {
    vi.useFakeTimers({ now: new Date(2031, 4, 20) });

    expect(renderToString(<Today />)).toBe(__BUILD_MONTH__);
  });
});
