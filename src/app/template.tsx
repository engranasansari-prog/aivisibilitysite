/**
 * Remounts on every navigation, giving each page a fade-up entrance.
 * Pure CSS (`.page-enter`), so reduced-motion users get an instant page via
 * the global media query.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
