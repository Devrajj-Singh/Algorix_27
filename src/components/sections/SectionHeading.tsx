export function SectionHeading({
  id, stage, title, steel, stroke, text, iconPattern = "cross", align = "left",
}: {
  id: string;
  stage: string;
  title: string;
  /** Optional second half rendered in muted steel (COMPUTE two-tone signature). */
  steel?: string;
  /** Optional hollow outlined display word (Optimus signature). */
  stroke?: string;
  text?: string;
  iconPattern?: "cross" | "grid" | "diag" | "corner";
  align?: "left" | "center";
}) {
  const patterns: Record<typeof iconPattern, number[]> = {
    cross: [0, 1, 0, 1, 1, 1, 0, 1, 0],
    grid: [1, 0, 1, 0, 1, 0, 1, 0, 1],
    diag: [1, 0, 0, 0, 1, 0, 0, 0, 1],
    corner: [1, 1, 1, 1, 0, 0, 1, 0, 0],
  };

  return (
    <div className={`section-heading ${align === "center" ? "text-center" : ""}`}>
      <p className={`eyebrow ${align === "center" ? "justify-center" : ""}`}>
        <span className="pixel-icon" aria-hidden>
          {patterns[iconPattern].map((on, i) => <i key={i} className={on ? "on" : undefined} />)}
        </span>
        <span aria-hidden className="eyebrow-rule" />
        {stage}
      </p>
      <h2 id={id} className="display mt-4 text-[clamp(2rem,4.6vw,3.6rem)]">
        {title}
        {steel && <> <span className="tone-steel">{steel}</span></>}
        {stroke && <> <span className="display-stroke">{stroke}</span></>}
      </h2>
      {text && <p className={`lead mt-4 ${align === "center" ? "mx-auto" : ""}`}>{text}</p>}
    </div>
  );
}
