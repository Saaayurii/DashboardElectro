"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart as ReLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fetchDecomposition } from "@/lib/api";
import { dictionaries } from "@/lib/i18n";
import { useAppStore } from "@/lib/store";
import type { DictionaryKey } from "@/lib/i18n";

export const lineColors = {
  source: "#2563eb",
  trend: "#16a34a",
  seasonality: "#7c3aed",
  residual: "#0891b2",
};

export function DecompositionView() {
  const locale = useAppStore((state) => state.locale);
  const t = dictionaries[locale];
  const { data, isLoading } = useQuery({ queryKey: ["decomposition"], queryFn: fetchDecomposition });

  const metricCards = useMemo(() => {
    if (!data) return [];
    return [
      { label: t.averageLoad, value: `${data.metrics.average.toLocaleString("ru-RU")} МВт`, hint: "+4.2%" },
      { label: t.peakLoad, value: `${data.metrics.peak.toLocaleString("ru-RU")} МВт`, hint: "14.05.2024 19:00" },
      { label: t.minLoad, value: `${data.metrics.minimum.toLocaleString("ru-RU")} МВт`, hint: "05.05.2024 04:00" },
      { label: t.modelQuality, value: `R² = ${data.metrics.r2}`, hint: "MAPE 12.3%" },
      { label: t.chosenModel, value: data.metrics.model, hint: "STL" },
    ];
  }, [data, t]);

  return (
    <>
      <header className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="max-w-3xl">
          <h1 className="text-2xl font-semibold leading-tight sm:text-3xl">{t.title}</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{t.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-900">
            <option>{data?.period ?? "01.05.2024 - 31.05.2024"}</option>
          </select>
          <select className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-900">
            <option>{t.hourly}</option>
          </select>
          <button className="h-10 rounded-lg bg-slate-950 px-4 text-sm font-medium text-white dark:bg-white dark:text-slate-950">{t.run}</button>
        </div>
      </header>

      <section className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {metricCards.map((card) => (
          <article key={card.label} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs text-slate-500 dark:text-slate-400">{card.label}</p>
            <strong className="mt-2 block text-xl">{card.value}</strong>
            <span className="mt-2 block text-xs text-mint">{card.hint}</span>
          </article>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[280px_1fr]">
        <aside className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-semibold">{t.components}</h2>
          <div className="mt-5 space-y-4">
            {(["sourceSeries", "trend", "seasonality", "residual"] as DictionaryKey[]).map((key, index) => {
              const colors = [lineColors.source, lineColors.trend, lineColors.seasonality, lineColors.residual];
              return (
                <div key={key} className="flex items-center gap-3 rounded-lg border border-slate-100 p-3 dark:border-slate-800">
                  <span className="h-3 w-3 rounded-full" style={{ background: colors[index] }} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{t[key]}</p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {index === 0 ? "Наблюдаемые данные" : "Компонента STL"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
          <button className="mt-6 flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 text-sm dark:border-slate-700">
            <Download size={16} />
            {t.download}
          </button>
        </aside>

        <div className="space-y-6">
          <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="font-semibold">{t.decomposition}</h2>
              <button className="hidden items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 sm:flex">
                <Download size={16} />
                {t.export}
              </button>
            </div>
            <div className="h-[430px]">
              {isLoading || !data ? (
                <div className="flex h-full items-center justify-center text-sm text-slate-500">Loading...</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <ReLineChart data={data.points} margin={{ top: 10, right: 18, left: 0, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.12} />
                    <XAxis dataKey="date" tickLine={false} axisLine={false} fontSize={12} />
                    <YAxis tickLine={false} axisLine={false} fontSize={12} width={52} />
                    <Tooltip
                      contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", color: "#0f172a" }}
                      formatter={(value: number) => [`${value.toLocaleString("ru-RU")} МВт`, ""]}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="source" name={t.sourceSeries} stroke={lineColors.source} strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="trend" name={t.trend} stroke={lineColors.trend} strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="seasonality" name={t.seasonality} stroke={lineColors.seasonality} strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="residual" name={t.residual} stroke={lineColors.residual} strokeWidth={2} dot={false} />
                  </ReLineChart>
                </ResponsiveContainer>
              )}
            </div>
          </article>

          <section className="grid gap-4 lg:grid-cols-3">
            {(["trend", "seasonality", "residual"] as const).map((key) => (
              <MiniChart key={key} title={t[key]} data={data?.points ?? []} dataKey={key} color={lineColors[key]} />
            ))}
          </section>

          <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-semibold">{t.interpretation}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{t.interpretationText}</p>
          </article>
        </div>
      </section>
    </>
  );
}

export function MiniChart({
  title,
  data,
  dataKey,
  color,
}: {
  title: string;
  data: Array<Record<string, string | number>>;
  dataKey: string;
  color: string;
}) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h3 className="mb-3 text-sm font-semibold">{title}</h3>
      <div className="h-36">
        <ResponsiveContainer width="100%" height="100%">
          <ReLineChart data={data}>
            <XAxis dataKey="date" hide />
            <YAxis hide />
            <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", color: "#0f172a" }} />
            <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2} dot={false} />
          </ReLineChart>
        </ResponsiveContainer>
      </div>
    </article>
  );
}
