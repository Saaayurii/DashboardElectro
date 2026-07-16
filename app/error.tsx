"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw, ShieldAlert } from "lucide-react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="grid min-h-screen place-items-center bg-slate-100 p-6 text-slate-950 dark:bg-slate-950 dark:text-slate-100">
      <section className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-10">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
          <ShieldAlert size={22} />
        </div>
        <p className="mt-8 text-sm font-medium text-rose-600 dark:text-rose-300">Ошибка приложения</p>
        <h1 className="mt-2 text-3xl font-semibold">Не удалось открыть страницу</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">Попробуйте повторить операцию. Если ошибка сохранится, вернитесь к обзору.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" onClick={reset} className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-medium text-white dark:bg-white dark:text-slate-950">
            <RefreshCw size={16} />
            Повторить
          </button>
          <Link href="/dashboard" className="inline-flex h-10 items-center rounded-lg border border-slate-200 px-4 text-sm font-medium dark:border-slate-700">К обзору</Link>
        </div>
      </section>
    </main>
  );
}
