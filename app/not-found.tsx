import Link from "next/link";
import { ArrowLeft, SearchX, Zap } from "lucide-react";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-100 p-6 text-slate-950 dark:bg-slate-950 dark:text-slate-100">
      <section className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-10">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-slate-950 text-white dark:bg-white dark:text-slate-950">
          <Zap size={22} />
        </div>
        <p className="mt-8 text-sm font-medium text-ocean">Ошибка 404</p>
        <h1 className="mt-2 text-3xl font-semibold">Страница не найдена</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
          Возможно, адрес изменился или у вас нет доступа к этому разделу.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-medium text-white dark:bg-white dark:text-slate-950">
            <ArrowLeft size={16} />
            На главную
          </Link>
          <Link href="/dashboard" className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-4 text-sm font-medium dark:border-slate-700">
            <SearchX size={16} />
            Открыть дашборд
          </Link>
        </div>
      </section>
    </main>
  );
}
