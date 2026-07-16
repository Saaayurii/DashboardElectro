export default function Loading() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-100 p-6 dark:bg-slate-950">
      <div className="w-full max-w-lg animate-pulse space-y-4 rounded-lg border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="h-10 w-10 rounded-lg bg-slate-200 dark:bg-slate-800" />
        <div className="h-7 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-4 w-full rounded bg-slate-100 dark:bg-slate-800" />
        <div className="h-4 w-5/6 rounded bg-slate-100 dark:bg-slate-800" />
      </div>
    </main>
  );
}
