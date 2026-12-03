import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useToday } from "@/hooks/useToday";

describe("useToday", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("gives the reader's month in the browser", () => {
    vi.useFakeTimers({ now: new Date(2031, 4, 20) });

    const { result } = renderHook(() => useToday());

    expect(result.current).toBe("2031-05");
  });
});
