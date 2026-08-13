export function ProgressRing({ value, label }: { value: number; label: string }) {
  const clamped = Math.min(100, Math.max(0, value));
  return <div className="progress-ring" style={{ '--progress': `${clamped * 3.6}deg` } as React.CSSProperties} role="img" aria-label={`${label}: ${clamped}%`}><span>{clamped}%</span></div>;
}
