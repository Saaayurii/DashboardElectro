"use client";

import { useEffect } from "react";
import { RefreshCw, TriangleAlert } from "lucide-react";

export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="grid min-h-[calc(100vh-129px)] place-items-center">
      <div className="w-full max-w-xl rounded-lg border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <TriangleAlert size={28} className="text-amber-500" />
        <p className="mt-6 text-sm font-medium text-amber-600 dark:text-amber-300">Не удалось загрузить данные</p>
        <h1 className="mt-2 text-2xl font-semibold">Раздел временно недоступен</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">Повторите попытку. Навигация и настройки остаются доступны.</p>
        <button type="button" onClick={reset} className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-medium text-white dark:bg-white dark:text-slate-950">
          <RefreshCw size={16} />
          Повторить
        </button>
      </div>
    </section>
  );
}
