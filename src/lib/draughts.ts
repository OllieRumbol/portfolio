import type { DraughtsPosition, Square } from "@/types/content";

// The Draughts Game's house rules that a drawn capture must follow (spec section 6.1.5,
// plan section 7.2 test 17). Every piece in a DraughtsPosition is a man.
//
// - Pieces stand on dark squares. The drawn board has a dark square at the bottom left,
//   so a square is dark when x + y is odd.
// - Light starts at the bottom, so a light man moves up the board: y gets smaller.
// - A man captures by jumping a diagonal neighbour of the other colour, to the empty
//   square just beyond it.

const sameSquare = (a: Square, b: Square) => a.x === b.x && a.y === b.y;

const onBoard = ({ x, y }: Square) =>
  Number.isInteger(x) &&
  Number.isInteger(y) &&
  x >= 0 &&
  x < 8 &&
  y >= 0 &&
  y < 8;

const isDark = ({ x, y }: Square) => (x + y) % 2 === 1;

const name = ({ x, y }: Square) => `${x},${y}`;

// Each house rule the capture breaks, in words. An empty list means the capture is legal.
export function captureFaults(capture: DraughtsPosition): string[] {
  const { light, dark, move } = capture;
  const faults: string[] = [];

  // 1. The position.
  const pieces = [...light, ...dark];
  for (const square of pieces) {
    if (!onBoard(square)) faults.push(`${name(square)} is off the board`);
    else if (!isDark(square)) faults.push(`${name(square)} is a light square`);
  }
  pieces.forEach((square, index) => {
    if (pieces.findIndex((other) => sameSquare(other, square)) !== index) {
      faults.push(`two pieces stand on ${name(square)}`);
    }
  });

  // 2. The capture.
  if (!light.some((square) => sameSquare(square, move.from))) {
    faults.push(`no light man stands on ${name(move.from)}`);
  }
  if (!dark.some((square) => sameSquare(square, move.over))) {
    faults.push(`no dark man stands on ${name(move.over)}`);
  }

  const step = { x: move.over.x - move.from.x, y: move.over.y - move.from.y };
  if (Math.abs(step.x) !== 1 || step.y !== -1) {
    faults.push("the jumped man is not diagonally ahead of the light man");
  }

  const beyond = { x: move.over.x + step.x, y: move.over.y + step.y };
  if (!sameSquare(move.to, beyond)) {
    faults.push(`the man lands on ${name(move.to)}, not ${name(beyond)}`);
  }
  if (!onBoard(move.to)) faults.push(`${name(move.to)} is off the board`);
  if (pieces.some((square) => sameSquare(square, move.to))) {
    faults.push(`${name(move.to)} is not empty`);
  }

  return faults;
}
