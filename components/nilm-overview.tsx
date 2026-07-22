"use client";

import { useQuery } from "@tanstack/react-query";
import { Database, Gauge, Layers3, Sparkles } from "lucide-react";
import { BalanceChart } from "@/components/nilm-charts";
import { fetchNilmModel } from "@/lib/api";
import { dictionaries } from "@/lib/i18n";
import { useAppStore } from "@/lib/store";

export function NilmOverview() {
  const locale = useAppStore((state) => state.locale);
  const t = dictionaries[locale];
  const model = useQuery({ queryKey: ["nilm-model"], queryFn: fetchNilmModel, retry: false });

  if (model.isLoading) return <OverviewSkeleton />;
  if (!model.data) return <EmptyOverview title={t.nilmOverviewTitle} text={t.nilmOverviewNoModel} action={t.nilmOverviewNoModelAction} />;

  const data = model.data;
  const cards = [
    { icon: Gauge, label: "R²", value: data.metrics.r2.toFixed(3), tone: "text-violet" },
    { icon: Sparkles, label: "MAE", value: `${data.metrics.mae_w.toFixed(1)} W`, tone: "text-ocean" },
    { icon: Layers3, label: t.nilmAppliances, value: String(data.appliance_names.length), tone: "text-mint" },
    { icon: Database, label: t.nilmDataset, value: data.dataset_name, tone: "text-cyan" },
  ];

  return <><header className="mb-6"><h1 className="text-2xl font-semibold leading-tight sm:text-3xl">{t.nilmOverviewTitle}</h1><p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{t.nilmOverviewSubtitle}</p></header><section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map((card) => { const Icon = card.icon; return <article key={card.label} className="min-w-0 rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"><Icon size={22} className={card.tone} /><p className="mt-4 text-sm text-slate-500 dark:text-slate-400">{card.label}</p><strong className="mt-2 block truncate text-2xl" title={card.value}>{card.value}</strong></article>; })}</section><section className="mt-6 grid gap-5 xl:grid-cols-[1.3fr_.7fr]"><BalanceChart title={t.nilmBalanceCurve} curve={data.balance_curve} actualLabel={t.nilmActualPower} reconstructedLabel={t.nilmReconstructedPower} /><article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"><h2 className="font-semibold">{t.nilmOverviewModel}</h2><dl className="mt-5 space-y-4 text-sm"><div className="flex justify-between gap-4"><dt className="text-slate-500 dark:text-slate-400">{t.nilmTrainedAt}</dt><dd className="text-right font-medium">{new Date(data.trained_at).toLocaleString(locale === "ru" ? "ru-RU" : "en-US")}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500 dark:text-slate-400">{t.nilmEpochs}</dt><dd className="font-medium">{data.epochs_completed}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500 dark:text-slate-400">{t.nilmSamples}</dt><dd className="font-medium">{data.train_points} / {data.validation_points} / {data.test_points}</dd></div></dl><div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800"><p className="text-xs text-slate-500 dark:text-slate-400">{t.nilmAppliances}</p><p className="mt-2 text-sm font-medium">{data.appliance_names.join(", ")}</p></div></article></section></>;
}

function OverviewSkeleton() { return <div className="animate-pulse space-y-6"><div><div className="h-9 w-80 max-w-full rounded bg-slate-200 dark:bg-slate-800" /><div className="mt-3 h-4 w-96 max-w-full rounded bg-slate-200 dark:bg-slate-800" /></div><section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }, (_, index) => <div key={index} className="h-40 rounded-lg bg-white dark:bg-slate-900" />)}</section></div>; }
function EmptyOverview({ title, text, action }: { title: string; text: string; action: string }) { return <section className="grid min-h-[60vh] place-items-center"><div className="max-w-xl rounded-lg border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900"><Database size={28} className="text-ocean" /><h1 className="mt-5 text-2xl font-semibold">{title}</h1><p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">{text}</p><a href="/dashboard/analysis" className="mt-6 inline-flex h-10 items-center rounded-lg bg-slate-950 px-4 text-sm font-medium text-white dark:bg-white dark:text-slate-950">{action}</a></div></section>; }
