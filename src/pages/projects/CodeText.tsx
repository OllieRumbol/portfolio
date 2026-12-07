type CodeTextProps = { text: string };

// Text from a content file, where each part in `backticks` is code, such as a type name or
// a command. The code shows in the monospace font, as in projects-v3.html.
export function CodeText({ text }: CodeTextProps) {
  const pieces = text.split("`");

  // The pieces never change order, so their positions are stable keys. Every second piece
  // was inside backticks.
  return (
    <>
      {pieces.map((piece, index) =>
        index % 2 === 1 ? (
          <code key={index} className="mono">
            {piece}
          </code>
        ) : (
          piece
        ),
      )}
    </>
  );
}
