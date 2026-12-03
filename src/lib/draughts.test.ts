import { describe, expect, it } from "vitest";
import { captureFaults } from "@/lib/draughts";
import type { DraughtsPosition } from "@/types/content";

// A small legal capture: the light man on 4,5 jumps the dark man on 3,4 and lands on 2,3.
const legal: DraughtsPosition = {
  light: [
    { x: 4, y: 5 },
    { x: 6, y: 7 },
  ],
  dark: [
    { x: 3, y: 4 },
    { x: 1, y: 0 },
  ],
  move: { from: { x: 4, y: 5 }, over: { x: 3, y: 4 }, to: { x: 2, y: 3 } },
};

describe("captureFaults", () => {
  it("finds nothing wrong with a legal capture", () => {
    expect(captureFaults(legal)).toEqual([]);
  });

  it("finds a piece on a light square", () => {
    const capture = { ...legal, dark: [...legal.dark, { x: 2, y: 2 }] };

    expect(captureFaults(capture)).toEqual(["2,2 is a light square"]);
  });

  it("finds a piece off the board", () => {
    const capture = { ...legal, dark: [...legal.dark, { x: 8, y: 1 }] };

    expect(captureFaults(capture)).toEqual(["8,1 is off the board"]);
  });

  it("finds two pieces on one square", () => {
    const capture = { ...legal, dark: [...legal.dark, { x: 6, y: 7 }] };

    expect(captureFaults(capture)).toEqual(["two pieces stand on 6,7"]);
  });

  it("finds a light man that captures down the board", () => {
    const capture: DraughtsPosition = {
      light: [{ x: 2, y: 3 }],
      dark: [{ x: 3, y: 4 }],
      move: { from: { x: 2, y: 3 }, over: { x: 3, y: 4 }, to: { x: 4, y: 5 } },
    };

    expect(captureFaults(capture)).toEqual([
      "the jumped man is not diagonally ahead of the light man",
    ]);
  });

  it("finds a capture of a light man, or of an empty square", () => {
    const capture: DraughtsPosition = {
      ...legal,
      light: [...legal.light, { x: 5, y: 6 }],
      move: { from: { x: 5, y: 6 }, over: { x: 4, y: 5 }, to: { x: 3, y: 4 } },
    };

    expect(captureFaults(capture)).toEqual([
      "no dark man stands on 4,5",
      "3,4 is not empty",
    ]);
  });

  it("finds a landing square that is taken, or not just beyond the jumped man", () => {
    const taken = {
      ...legal,
      dark: [...legal.dark, { x: 2, y: 3 }],
    };
    const tooFar = {
      ...legal,
      move: { ...legal.move, to: { x: 1, y: 2 } },
    };

    expect(captureFaults(taken)).toEqual(["2,3 is not empty"]);
    expect(captureFaults(tooFar)).toEqual(["the man lands on 1,2, not 2,3"]);
  });

  it("finds a move by a piece that is not there", () => {
    const capture = {
      ...legal,
      move: { ...legal.move, from: { x: 4, y: 7 } },
    };

    expect(captureFaults(capture)).toContain("no light man stands on 4,7");
  });
});
