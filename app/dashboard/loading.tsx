export default function DashboardLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div>
        <div className="h-9 w-80 max-w-full rounded bg-slate-200 dark:bg-slate-800" />
        <div className="mt-3 h-4 w-96 max-w-full rounded bg-slate-200 dark:bg-slate-800" />
      </div>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => <div key={index} className="h-44 rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />)}
      </section>
      <section className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <div className="h-72 rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
        <div className="h-72 rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
      </section>
    </div>
  );
}
