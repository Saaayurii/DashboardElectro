"use client";

import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Download, FileText, Gauge, Play, Settings2, SlidersHorizontal, UploadCloud } from "lucide-react";
import { MiniChart, lineColors } from "@/components/decomposition-view";
import { fetchDecomposition } from "@/lib/api";
import { dictionaries } from "@/lib/i18n";
import { useAppStore } from "@/lib/store";
import type { DictionaryKey } from "@/lib/i18n";

type PageKind = "data" | "analysis" | "visualization" | "models" | "reports" | "settings";

const pageCopy: Record<PageKind, { title: DictionaryKey; subtitle: DictionaryKey }> = {
  data: { title: "dataLoadTitle", subtitle: "dataLoadSubtitle" },
  analysis: { title: "rowAnalysisTitle", subtitle: "rowAnalysisSubtitle" },
  visualization: { title: "visualizationTitle", subtitle: "visualizationSubtitle" },
  models: { title: "modelsTitle", subtitle: "modelsSubtitle" },
  reports: { title: "reportsTitle", subtitle: "reportsSubtitle" },
  settings: { title: "settingsTitle", subtitle: "settingsSubtitle" },
};

export function DashboardUtilityPage({ kind }: { kind: PageKind }) {
  const locale = useAppStore((state) => state.locale);
  const { theme, setTheme } = useAppStore();
  const t = dictionaries[locale];
  const { data } = useQuery({ queryKey: ["decomposition"], queryFn: fetchDecomposition });
  const copy = pageCopy[kind];

  return (
    <>
      <header className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <h1 className="text-2xl font-semibold leading-tight sm:text-3xl">{t[copy.title]}</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{t[copy.subtitle]}</p>
        </div>
        <button className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-medium text-white dark:bg-white dark:text-slate-950">
          <Play size={16} />
          {t.run}
        </button>
      </header>

      {kind === "data" ? <DataPage t={t} /> : null}
      {kind === "analysis" ? <AnalysisPage t={t} data={data?.points ?? []} /> : null}
      {kind === "visualization" ? <VisualizationPage t={t} data={data?.points ?? []} /> : null}
      {kind === "models" ? <ModelsPage t={t} /> : null}
      {kind === "reports" ? <ReportsPage t={t} /> : null}
      {kind === "settings" ? <SettingsPage t={t} theme={theme} setTheme={setTheme} /> : null}
    </>
  );
}

function DataPage({ t }: { t: Record<string, string> }) {
  return (
    <section className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-semibold">{t.dataLoad}</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <InfoTile icon={UploadCloud} label="SCADA import" value="load_may_2024.csv" />
          <InfoTile icon={CheckCircle2} label={t.quality} value="98.7%" />
          <InfoTile icon={Gauge} label={t.records} value="744" />
        </div>
        <Table
          rows={[
            ["SCADA A", "744", t.statusReady],
            ["Weather API", "744", t.statusReady],
            ["Calendar", "31", t.statusReady],
          ]}
          headers={[t.source, t.records, "Status"]}
        />
      </article>
      <SidePanel title={t.action} items={["Validate timestamps", "Normalize MW values", "Fill missing intervals", "Save dataset snapshot"]} />
    </section>
  );
}

function AnalysisPage({ t, data }: { t: Record<string, string>; data: Array<Record<string, string | number>> }) {
  return (
    <section className="grid gap-5 xl:grid-cols-3">
      <div className="xl:col-span-2">
        <MiniChart title={t.sourceSeries} data={data} dataKey="source" color={lineColors.source} />
      </div>
      <SidePanel title={t.rowAnalysis} items={["Mean: 2345 MW", "Std deviation: 418 MW", "Season period: 24 h", "Outliers: 3"]} />
      <InfoTile icon={Gauge} label="ACF peak" value="24 h" />
      <InfoTile icon={SlidersHorizontal} label="Trend slope" value="+38 MW/day" />
      <InfoTile icon={CheckCircle2} label={t.quality} value={t.statusReady} />
    </section>
  );
}

function VisualizationPage({ t, data }: { t: Record<string, string>; data: Array<Record<string, string | number>> }) {
  return (
    <section className="grid gap-5 lg:grid-cols-2">
      <MiniChart title={t.sourceSeries} data={data} dataKey="source" color={lineColors.source} />
      <MiniChart title={t.trend} data={data} dataKey="trend" color={lineColors.trend} />
      <MiniChart title={t.seasonality} data={data} dataKey="seasonality" color={lineColors.seasonality} />
      <MiniChart title={t.residual} data={data} dataKey="residual" color={lineColors.residual} />
    </section>
  );
}

function ModelsPage({ t }: { t: Record<string, string> }) {
  return (
    <section className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <Table
        headers={["Model", "R²", "MAPE", t.statusReady]}
        rows={[
          ["STL (Additive)", "0.84", "12.3%", t.statusReady],
          ["Moving Average", "0.78", "16.9%", t.statusReady],
          ["ETS", "0.81", "14.2%", t.statusWarning],
        ]}
      />
      <SidePanel title={t.chosenModel} items={["STL (Additive)", "Period: 24 h", "Robust mode: enabled", "Residual smoothing: low"]} />
    </section>
  );
}

function ReportsPage({ t }: { t: Record<string, string> }) {
  return (
    <section className="grid gap-5 xl:grid-cols-3">
      {["PDF Summary", "CSV Components", "Model Metrics"].map((item) => (
        <article key={item} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <FileText size={24} className="text-ocean" />
          <h2 className="mt-4 font-semibold">{item}</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">01.05.2024 - 31.05.2024</p>
          <button className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-4 text-sm dark:border-slate-700">
            <Download size={16} />
            {t.download}
          </button>
        </article>
      ))}
    </section>
  );
}

function SettingsPage({
  t,
  theme,
  setTheme,
}: {
  t: Record<string, string>;
  theme: "light" | "dark";
  setTheme: (theme: "light" | "dark") => void;
}) {
  return (
    <section className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-semibold">{t.theme}</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {(["light", "dark"] as const).map((mode) => (
            <button
              key={mode}
              className={`rounded-lg border p-4 text-left ${
                theme === mode ? "border-slate-950 bg-slate-950 text-white dark:border-white dark:bg-white dark:text-slate-950" : "border-slate-200 dark:border-slate-800"
              }`}
              onClick={() => setTheme(mode)}
            >
              <Settings2 size={20} />
              <span className="mt-3 block font-medium">{mode === "light" ? "Light" : "Dark"}</span>
            </button>
          ))}
        </div>
      </article>
      <SidePanel title={t.settings} items={["Default interval: hourly", "Language: RU / EN", "Model: STL", "Private route: enabled"]} />
    </section>
  );
}

function InfoTile({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <Icon size={22} className="text-ocean" />
      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">{label}</p>
      <strong className="mt-2 block text-xl">{value}</strong>
    </article>
  );
}

function SidePanel({ title, items }: { title: string; items: string[] }) {
  return (
    <aside className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h2 className="font-semibold">{title}</h2>
      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <div key={item} className="flex items-center gap-3 rounded-lg border border-slate-100 p-3 text-sm dark:border-slate-800">
            <CheckCircle2 size={16} className="text-mint" />
            {item}
          </div>
        ))}
      </div>
    </aside>
  );
}

function Table({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <div className="mt-5 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
      <table className="w-full min-w-[520px] text-left text-sm">
        <thead className="bg-slate-50 text-slate-500 dark:bg-slate-950 dark:text-slate-400">
          <tr>
            {headers.map((header) => (
              <th key={header} className="px-4 py-3 font-medium">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.join("-")} className="border-t border-slate-100 dark:border-slate-800">
              {row.map((cell) => (
                <td key={cell} className="px-4 py-3">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
