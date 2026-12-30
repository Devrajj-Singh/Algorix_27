/** Route transition. Opacity only: a transform here would break pinned scroll scenes. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="route">{children}</div>;
}
