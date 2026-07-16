"use client";

import { useEffect } from "react";
import { RefreshCw, TriangleAlert } from "lucide-react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="ru">
      <body className="m-0 grid min-h-screen place-items-center bg-slate-950 p-6 font-sans text-slate-100">
        <main className="w-full max-w-lg rounded-lg border border-slate-700 bg-slate-900 p-8 shadow-2xl sm:p-10">
          <TriangleAlert size={28} className="text-amber-300" />
          <p className="mt-8 text-sm font-medium text-amber-300">Критическая ошибка</p>
          <h1 className="mt-2 text-3xl font-semibold">ЭнергоАналитика временно недоступна</h1>
          <p className="mt-3 text-sm leading-6 text-slate-400">Попробуйте перезагрузить приложение через несколько секунд.</p>
          <button type="button" onClick={reset} className="mt-8 inline-flex h-10 items-center gap-2 rounded-lg bg-white px-4 text-sm font-medium text-slate-950">
            <RefreshCw size={16} />
            Перезагрузить
          </button>
        </main>
      </body>
    </html>
  );
}
