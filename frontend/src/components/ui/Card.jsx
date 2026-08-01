export default function Card({ className = '', children, glass = false, ...props }) {
  return (
    <div
      className={`rounded-2xl border border-ink/10 shadow-sm ${glass ? 'glass' : 'bg-surface'} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
