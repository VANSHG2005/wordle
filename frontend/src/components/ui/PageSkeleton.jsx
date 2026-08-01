export default function PageSkeleton() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse space-y-4 px-4 py-12">
      <div className="h-8 w-1/3 rounded-lg bg-ink/10" />
      <div className="h-4 w-2/3 rounded-lg bg-ink/10" />
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="h-32 rounded-2xl bg-ink/10" />
        <div className="h-32 rounded-2xl bg-ink/10" />
        <div className="h-32 rounded-2xl bg-ink/10" />
      </div>
    </div>
  );
}
