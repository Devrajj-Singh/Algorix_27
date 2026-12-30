export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={`wordmark ${className ?? ""}`}>
      <span className="sr-only">ALGORIX&apos;27</span>
      <span aria-hidden>
        ALGORIX<span className="wordmark-year">&apos;27</span>
      </span>
    </span>
  );
}

export function Tagline({ className }: { className?: string }) {
  return <p className={`tagline ${className ?? ""}`}>Beyond the algorithm.</p>;
}
