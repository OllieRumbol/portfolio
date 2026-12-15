import { renderHook } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { useHydrated } from "@/hooks/useHydrated";

function Hydrated() {
  return <>{String(useHydrated())}</>;
}

describe("useHydrated", () => {
  it("is false in the pre-rendered HTML", () => {
    expect(renderToString(<Hydrated />)).toBe("false");
  });

  it("is true in the browser", () => {
    const { result } = renderHook(() => useHydrated());

    expect(result.current).toBe(true);
  });
});
