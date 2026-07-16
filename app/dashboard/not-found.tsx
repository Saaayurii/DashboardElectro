import Link from "next/link";
import { ArrowLeft, FileQuestion } from "lucide-react";

export default function DashboardNotFound() {
  return (
    <section className="grid min-h-[calc(100vh-129px)] place-items-center">
      <div className="w-full max-w-xl rounded-lg border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <FileQuestion size={28} className="text-ocean" />
        <p className="mt-6 text-sm font-medium text-ocean">Ошибка 404</p>
        <h1 className="mt-2 text-2xl font-semibold">Раздел не найден</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">Этот раздел аналитики не существует или был перемещен.</p>
        <Link href="/dashboard" className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-medium text-white dark:bg-white dark:text-slate-950">
          <ArrowLeft size={16} />
          Вернуться к обзору
        </Link>
      </div>
    </section>
  );
}
