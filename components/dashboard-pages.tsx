"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, BellRing, CheckCircle2, Download, Eye, FileSpreadsheet, FileText, Gauge, Play, Send, Settings2, SlidersHorizontal, UploadCloud, X } from "lucide-react";
import {
  AreaLoadChart,
  ComponentBarChart,
  ComponentPieChart,
  ModelFitChart,
} from "@/components/decomposition-view";
import { MiniChart } from "@/components/charts/mini-chart";
import { lineColors } from "@/lib/chart-colors";
import { fetchDecomposition } from "@/lib/api";
import { dictionaries } from "@/lib/i18n";
import { useAppStore } from "@/lib/store";
import type { DictionaryKey } from "@/lib/i18n";
import type { DecompositionResponse } from "@/lib/types";
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from "recharts";

type PageKind = "data" | "analysis" | "visualization" | "models" | "reports" | "settings";

const pageCopy: Record<PageKind, { title: DictionaryKey; subtitle: DictionaryKey }> = {
  data: { title: "dataLoadTitle", subtitle: "dataLoadSubtitle" },
  analysis: { title: "rowAnalysisTitle", subtitle: "rowAnalysisSubtitle" },
  visualization: { title: "visualizationTitle", subtitle: "visualizationSubtitle" },
  models: { title: "modelsTitle", subtitle: "modelsSubtitle" },
  reports: { title: "reportsTitle", subtitle: "reportsSubtitle" },
  settings: { title: "settingsTitle", subtitle: "settingsSubtitle" },
};

export function DashboardUtilityPage({ kind, initialData }: { kind: PageKind; initialData?: DecompositionResponse }) {
  const locale = useAppStore((state) => state.locale);
  const { theme, setTheme } = useAppStore();
  const t = dictionaries[locale];
  const { data } = useQuery({ queryKey: ["decomposition"], queryFn: fetchDecomposition, initialData, staleTime: 60_000, enabled: kind !== "settings" });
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
          <InfoTile icon={UploadCloud} label={t.scadaImport} value="load_may_2024.csv" />
          <InfoTile icon={CheckCircle2} label={t.quality} value="98.7%" />
          <InfoTile icon={Gauge} label={t.records} value="744" />
        </div>
        <Table
          rows={[
            ["SCADA A", "744", t.statusReady],
            [t.weatherApi, "744", t.statusReady],
            [t.calendar, "31", t.statusReady],
          ]}
          headers={[t.source, t.records, t.status]}
        />
      </article>
      <SidePanel title={t.action} items={[t.validateTimestamps, t.normalizeMwValues, t.fillMissingIntervals, t.saveDatasetSnapshot]} />
    </section>
  );
}

function AnalysisPage({ t, data }: { t: Record<string, string>; data: Array<Record<string, string | number>> }) {
  const componentImpact = [
    { name: t.trend, value: 52 },
    { name: t.seasonality, value: 31 },
    { name: t.residual, value: 17 },
  ];

  return (
    <section className="grid gap-5 xl:grid-cols-3">
      <div className="xl:col-span-2">
        <AreaLoadChart title={t.sourceSeries} data={data} />
      </div>
      <SidePanel title={t.rowAnalysis} items={[t.meanLoad, t.stdDeviation, t.seasonPeriod, t.outliers]} />
      <InfoTile icon={Gauge} label={t.acfPeak} value="24 h" />
      <InfoTile icon={SlidersHorizontal} label={t.trendSlope} value="+38 MW/day" />
      <InfoTile icon={CheckCircle2} label={t.quality} value={t.statusReady} />
      <div className="xl:col-span-3">
        <ComponentBarChart title={t.componentImpact} data={componentImpact} />
      </div>
    </section>
  );
}

function VisualizationPage({ t, data }: { t: Record<string, string>; data: Array<Record<string, string | number>> }) {
  const varianceData = [
    { name: t.trend, value: 52, color: lineColors.trend },
    { name: t.seasonality, value: 31, color: lineColors.seasonality },
    { name: t.residual, value: 17, color: lineColors.residual },
  ];

  return (
    <section className="grid gap-5 lg:grid-cols-2">
      <div className="lg:col-span-2">
        <ModelFitChart title={t.observedVsFitted} data={data} />
      </div>
      <MiniChart title={t.sourceSeries} data={data} dataKey="source" color={lineColors.source} />
      <MiniChart title={t.trend} data={data} dataKey="trend" color={lineColors.trend} />
      <MiniChart title={t.seasonality} data={data} dataKey="seasonality" color={lineColors.seasonality} />
      <ComponentPieChart title={t.componentShare} data={varianceData} />
    </section>
  );
}

function ModelsPage({ t }: { t: Record<string, string> }) {
  return (
    <section className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <Table
        headers={[t.model, "R²", "MAPE", t.status]}
        rows={[
          ["STL (Additive)", "0.84", "12.3%", t.statusReady],
          [t.movingAverage, "0.78", "16.9%", t.statusReady],
          ["ETS", "0.81", "14.2%", t.statusWarning],
        ]}
      />
      <ModelRadarChart t={t} />
      <div className="xl:col-span-2">
        <SidePanel title={t.chosenModel} items={["STL (Additive)", t.period24h, t.robustModeEnabled, t.residualSmoothingLow]} />
      </div>
    </section>
  );
}

function ReportsPage({ t }: { t: Record<string, string> }) {
  const [selectedReport, setSelectedReport] = useState<"pdf" | "csv" | "metrics" | null>(null);
  const reports = [
    { id: "pdf" as const, title: t.pdfSummary, icon: FileText },
    { id: "csv" as const, title: t.csvComponents, icon: FileSpreadsheet },
    { id: "metrics" as const, title: t.modelMetrics, icon: BarChart3 },
  ];

  return (
    <>
      <section className="grid gap-5 xl:grid-cols-3">
        {reports.map((report) => {
          const Icon = report.icon;
          return (
            <article key={report.id} className="flex min-h-64 flex-col rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <Icon size={24} className="text-ocean" />
              <h2 className="mt-4 font-semibold">{report.title}</h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">01.05.2024 - 31.05.2024</p>
              <div className="mt-auto flex flex-wrap gap-2 pt-5">
                <button
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-4 text-sm transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                  onClick={() => setSelectedReport(report.id)}
                  aria-label={`${t.openPreview}: ${report.title}`}
                >
                  <Eye size={16} />
                  {t.preview}
                </button>
                <button className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-950 px-4 text-sm text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200">
                  <Download size={16} />
                  {t.download}
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {selectedReport ? <ReportPreview report={selectedReport} t={t} onClose={() => setSelectedReport(null)} /> : null}
    </>
  );
}

function ReportPreview({
  report,
  t,
  onClose,
}: {
  report: "pdf" | "csv" | "metrics";
  t: Record<string, string>;
  onClose: () => void;
}) {
  const titles = { pdf: t.pdfSummary, csv: t.csvComponents, metrics: t.modelMetrics };

  return (
    <div className="fixed inset-0 z-40 flex items-end bg-slate-950/45 p-0 sm:items-center sm:justify-center sm:p-6" role="dialog" aria-modal="true" aria-label={`${t.preview}: ${titles[report]}`}>
      <button type="button" className="absolute inset-0" aria-label={t.closePreview} onClick={onClose} />
      <section className="relative max-h-[92vh] w-full overflow-y-auto rounded-t-lg bg-white p-5 shadow-2xl dark:bg-slate-900 sm:max-w-4xl sm:rounded-lg sm:p-6">
        <header className="flex items-start justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
          <div>
            <p className="text-xs font-medium uppercase text-slate-500 dark:text-slate-400">{t.preview}</p>
            <h2 className="mt-1 text-xl font-semibold">{titles[report]}</h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{t.reportPeriod}: 01.05.2024 - 31.05.2024</p>
          </div>
          <button type="button" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700" onClick={onClose} aria-label={t.closePreview} title={t.closePreview}>
            <X size={18} />
          </button>
        </header>

        <div className="py-6">
          {report === "pdf" ? <PdfPreview t={t} /> : null}
          {report === "csv" ? <CsvPreview t={t} /> : null}
          {report === "metrics" ? <MetricsPreview t={t} /> : null}
        </div>

        <footer className="flex justify-end border-t border-slate-200 pt-5 dark:border-slate-800">
          <button className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-medium text-white dark:bg-white dark:text-slate-950">
            <Download size={16} />
            {t.download}
          </button>
        </footer>
      </section>
    </div>
  );
}

function PdfPreview({ t }: { t: Record<string, string> }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <PreviewMetric label={t.averageLoad} value="2 345 МВт" />
        <PreviewMetric label={t.peakLoad} value="4 782 МВт" />
        <PreviewMetric label={t.modelQuality} value="R2 = 0.84" />
      </div>
      <PreviewTextSection title={t.reportOverview} text={t.reportSummaryText} />
      <PreviewTextSection title={t.reportRecommendation} text={t.reportRecommendationText} />
    </div>
  );
}

function CsvPreview({ t }: { t: Record<string, string> }) {
  const rows = [
    ["01.05.2024 00:00", "2 438", "1 972", "418", "48"],
    ["01.05.2024 06:00", "2 180", "2 014", "-624", "-42"],
    ["01.05.2024 12:00", "2 964", "2 058", "864", "42"],
    ["01.05.2024 18:00", "4 312", "2 126", "2 148", "38"],
  ];

  return (
    <div>
      <h3 className="font-semibold">{t.componentData}</h3>
      <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
        <table className="w-full min-w-[660px] text-left text-sm">
          <thead className="bg-slate-50 text-slate-500 dark:bg-slate-950 dark:text-slate-400">
            <tr>{[t.reportDate, t.sourceSeries, t.trend, t.seasonality, t.residual].map((header) => <th key={header} className="px-4 py-3 font-medium">{header}</th>)}</tr>
          </thead>
          <tbody>{rows.map((row) => <tr key={row[0]} className="border-t border-slate-100 dark:border-slate-800">{row.map((cell) => <td key={cell} className="px-4 py-3">{cell}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}

function MetricsPreview({ t }: { t: Record<string, string> }) {
  const rows = [
    ["STL (Additive)", "0.84", "12.3%", t.statusReady],
    [t.movingAverage, "0.78", "16.9%", t.statusReady],
    ["ETS", "0.81", "14.2%", t.statusWarning],
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <PreviewMetric label={t.dataCoverage} value="98.7%" />
        <PreviewMetric label={t.seasonalityStrength} value={t.high} />
        <PreviewMetric label={t.trendDirection} value="+2.4%" />
      </div>
      <div>
        <h3 className="font-semibold">{t.modelComparison}</h3>
        <Table headers={[t.model, "R2", "MAPE", t.status]} rows={rows} />
      </div>
      <PreviewTextSection title={t.reportConclusion} text={t.reportSummaryText} />
    </div>
  );
}

function PreviewMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-l-2 border-ocean bg-slate-50 px-4 py-3 dark:bg-slate-950">
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
      <strong className="mt-1 block text-lg">{value}</strong>
    </div>
  );
}

function PreviewTextSection({ title, text }: { title: string; text: string }) {
  return (
    <section>
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{text}</p>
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
              <span className="mt-3 block font-medium">{mode === "light" ? t.lightTheme : t.darkTheme}</span>
            </button>
          ))}
        </div>
      </article>
      <SidePanel title={t.settings} items={[t.defaultIntervalHourly, t.languageRuEn, t.modelStl, t.privateRouteEnabled]} />
      <div className="xl:col-span-2">
        <MaxNotificationSettings t={t} />
      </div>
    </section>
  );
}

function MaxNotificationSettings({ t }: { t: Record<string, string> }) {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  async function sendTest() {
    setStatus("sending");

    try {
      const response = await fetch("/api/notifications/max", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "test" }),
      });

      if (!response.ok) throw new Error("MAX notification failed");
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-ocean"><BellRing size={20} /><h2 className="font-semibold text-slate-950 dark:text-slate-100">{t.maxNotifications}</h2></div>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">{t.maxNotificationsDescription}</p>
        </div>
        <button type="button" onClick={sendTest} disabled={status === "sending"} className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-medium text-white disabled:opacity-60 dark:bg-white dark:text-slate-950">
          <Send size={16} />
          {status === "sending" ? t.maxSending : t.maxTestNotification}
        </button>
      </div>
      {status === "success" ? <p className="mt-4 text-sm text-mint">{t.maxNotificationSent}</p> : null}
      {status === "error" ? <p className="mt-4 text-sm text-rose-600 dark:text-rose-300">{t.maxNotificationError}</p> : null}
    </article>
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

function ModelRadarChart({ t }: { t: Record<string, string> }) {
  const data = [
    { metric: t.r2Metric, STL: 84, ETS: 81, MA: 78 },
    { metric: t.stability, STL: 88, ETS: 76, MA: 71 },
    { metric: t.speed, STL: 72, ETS: 82, MA: 94 },
    { metric: t.mapeMetric, STL: 78, ETS: 70, MA: 62 },
    { metric: t.residualsMetric, STL: 81, ETS: 74, MA: 68 },
  ];

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h2 className="font-semibold">{t.modelScoreRadar}</h2>
      <div className="mt-4 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data}>
            <PolarGrid stroke="currentColor" opacity={0.18} />
            <PolarAngleAxis dataKey="metric" fontSize={12} />
            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
            <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", color: "#0f172a" }} />
            <Radar name="STL" dataKey="STL" stroke={lineColors.source} fill={lineColors.source} fillOpacity={0.22} />
            <Radar name="ETS" dataKey="ETS" stroke={lineColors.trend} fill={lineColors.trend} fillOpacity={0.14} />
            <Radar name="MA" dataKey="MA" stroke={lineColors.seasonality} fill={lineColors.seasonality} fillOpacity={0.12} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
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
