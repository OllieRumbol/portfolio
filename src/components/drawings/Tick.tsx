type TickProps = {
  // The line width, in a 24 by 24 drawing.
  weight?: number;
  className?: string;
};

// The tick mark the drawings use, from d-modern-v3.html. It takes the text colour.
export function Tick({ weight = 3.5, className }: TickProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={weight}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}
