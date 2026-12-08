import type { PlayState } from "@/hooks/usePlayOnView";
import styles from "@/components/drawings/ExpressionTree.module.css";

type ExpressionTreeProps = {
  // "waiting" shows the tree with its operators. "playing" solves it from the bottom up.
  // "finished" shows each operator replaced by its result.
  state: PlayState;
};

type NodeProps = {
  x: number;
  y: number;
  text: string;
  // The node's result, shown in place of its operator once it is solved.
  result?: string;
  className?: string;
};

// A circle on the tree, with its number or operator.
function TreeNode({ x, y, text, result, className }: NodeProps) {
  return (
    <g className={className}>
      <circle cx={x} cy={y} r="17" />
      <text className={result ? styles.operator : undefined} x={x} y={y}>
        {text}
      </text>
      {result && (
        <text className={styles.result} x={x} y={y}>
          {result}
        </text>
      )}
    </g>
  );
}

// The Tree Calculator drawing, from .tree in projects-v3.html: (3 + 4) × 2 as a tree. The
// tree is solved from the bottom up, as the TreeCalculator README says: first 3 + 4 = 7,
// then 7 × 2 = 14.
export function ExpressionTree({ state }: ExpressionTreeProps) {
  return (
    <svg
      className={styles.tree}
      data-play={state}
      viewBox="0 0 230 170"
      aria-hidden="true"
    >
      <text className={styles.equation} x="115" y="10">
        (3 + 4) × 2
      </text>
      <line x1="115" y1="50" x2="65" y2="100" />
      <line x1="115" y1="50" x2="165" y2="100" />
      <line x1="65" y1="100" x2="35" y2="150" />
      <line x1="65" y1="100" x2="95" y2="150" />
      <TreeNode className={styles.second} x={115} y={50} text="×" result="14" />
      <TreeNode className={styles.first} x={65} y={100} text="+" result="7" />
      <TreeNode x={165} y={100} text="2" />
      <TreeNode x={35} y={150} text="3" />
      <TreeNode x={95} y={150} text="4" />
    </svg>
  );
}
