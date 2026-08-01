export default function Badge({ children, tone = 'default', className = '' }) {
  const tones = {
    default: 'bg-ink/10 text-ink',
    correct: 'bg-correct/20 text-correct',
    present: 'bg-present/20 text-present',
    accent: 'bg-accent/20 text-accent',
    locked: 'bg-ink/5 text-ink/40',
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}
