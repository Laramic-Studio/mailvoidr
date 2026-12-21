/** Renders `backticked` parts of a string as inline code. */
export function InlineText({ text }: { text: string }) {
  return (
    <>
      {text.split("`").map((part, index) =>
        index % 2 === 1 ? (
          <code key={index} className="rounded-md bg-foreground/[0.06] px-1.5 py-px text-[0.88em] text-foreground [overflow-wrap:anywhere]">
            {part}
          </code>
        ) : (
          part
        ),
      )}
    </>
  );
}
