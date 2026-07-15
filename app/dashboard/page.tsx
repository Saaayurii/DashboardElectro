"use client";

import { useQuery } from "@tanstack/react-query";
import { Activity, AlertTriangle, CheckCircle2, Database, Gauge, Zap } from "lucide-react";
import { MiniChart, lineColors } from "@/components/decomposition-view";
import { fetchDecomposition } from "@/lib/api";
import { dictionaries } from "@/lib/i18n";
import { useAppStore } from "@/lib/store";

export default function DashboardPage() {
  const locale = useAppStore((state) => state.locale);
  const t = dictionaries[locale];
  const { data } = useQuery({ queryKey: ["decomposition"], queryFn: fetchDecomposition });

  const cards = [
    { icon: Zap, label: t.averageLoad, value: data ? `${data.metrics.average} МВт` : "...", tone: "text-ocean" },
    { icon: Activity, label: t.peakLoad, value: data ? `${data.metrics.peak} МВт` : "...", tone: "text-mint" },
    { icon: Gauge, label: t.modelQuality, value: data ? `${data.metrics.r2}` : "...", tone: "text-violet" },
    { icon: Database, label: t.records, value: data ? `${data.points.length * 24}` : "...", tone: "text-cyan" },
  ];

  return (
    <>
      <PageHeader title={t.overviewTitle} subtitle={t.overviewSubtitle} />
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <article key={card.label} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <Icon size={22} className={card.tone} />
              <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">{card.label}</p>
              <strong className="mt-2 block text-2xl">{card.value}</strong>
            </article>
          );
        })}
      </section>

      <section className="mt-6 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <MiniChart title={t.sourceSeries} data={data?.points ?? []} dataKey="source" color={lineColors.source} />
        <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-semibold">{t.lastUpdate}</h2>
          <div className="mt-4 space-y-3">
            <StatusRow icon={CheckCircle2} label={t.dataLoad} value={t.statusReady} />
            <StatusRow icon={CheckCircle2} label={t.decomposition} value={t.statusReady} />
            <StatusRow icon={AlertTriangle} label={t.reports} value={t.statusWarning} />
          </div>
        </article>
      </section>
    </>
  );
}

function PageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="mb-6">
      <h1 className="text-2xl font-semibold leading-tight sm:text-3xl">{title}</h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
    </header>
  );
}

function StatusRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-slate-100 p-3 text-sm dark:border-slate-800">
      <span className="flex items-center gap-2">
        <Icon size={17} className="text-mint" />
        {label}
      </span>
      <strong>{value}</strong>
    </div>
  );
}
