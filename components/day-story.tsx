"use client";

import { useMemo, useState } from "react";
import { BellRing, ChevronLeft, ChevronRight, CircleAlert, Clock3, Send, Sparkles, TrendingUp } from "lucide-react";
import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { lineColors } from "@/lib/chart-colors";
import { dictionaries } from "@/lib/i18n";
import { useAppStore } from "@/lib/store";
import type { DayStoryPoint } from "@/lib/day-story-data";

const moments = [8, 13, 19];

export function DayStory({ data }: { data: DayStoryPoint[] }) {
  const locale = useAppStore((state) => state.locale);
  const t = dictionaries[locale];
  const [selectedHour, setSelectedHour] = useState(19);
  const [notificationStatus, setNotificationStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const point = data[selectedHour];
  const isAnomaly = Math.abs(point.residual) >= 180;
  const insight = useMemo(() => {
    if (point.hour === 8) return t.dayStoryMorningInsight;
    if (point.hour === 13) return t.dayStoryDayInsight;
    if (point.hour === 19) return t.dayStoryEveningInsight;
    return isAnomaly ? t.dayStoryAnomalyInsight : t.dayStoryNormalInsight;
  }, [isAnomaly, point.hour, t]);

  const cards = [
    { label: t.dayStoryActual, value: point.source, color: lineColors.source, description: t.observedData },
    { label: t.trend, value: point.trend, color: lineColors.trend, description: t.dayStoryTrendHint },
    { label: t.seasonality, value: point.seasonality, color: lineColors.seasonality, description: t.dayStorySeasonalityHint },
    { label: t.residual, value: point.residual, color: lineColors.residual, description: t.dayStoryResidualHint },
  ];

  async function notifyAboutAnomaly() {
    setNotificationStatus("sending");
    try {
      const response = await fetch("/api/notifications/max", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "anomaly", time: point.time, load: point.source, residual: point.residual }),
      });
      if (!response.ok) throw new Error("MAX notification failed");
      setNotificationStatus("success");
    } catch {
      setNotificationStatus("error");
    }
  }

  return (
    <>
      <header className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 text-sm font-medium text-ocean">
            <Sparkles size={16} />
            {t.dayStoryBadge}
          </div>
          <h1 className="mt-2 text-2xl font-semibold leading-tight sm:text-3xl">{t.dayStoryTitle}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{t.dayStorySubtitle}</p>
        </div>
        <div className="inline-flex h-10 items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-900">
          <Clock3 size={16} className="text-ocean" />
          {t.dayStoryDate}
        </div>
      </header>

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">{t.dayStorySelectedTime}</p>
            <h2 className="mt-1 text-2xl font-semibold">{point.time}</h2>
          </div>
          <div className={`inline-flex items-center gap-2 self-start rounded-lg px-3 py-2 text-sm font-medium ${isAnomaly ? "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300" : "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"}`}>
            {isAnomaly ? <CircleAlert size={16} /> : <TrendingUp size={16} />}
            {isAnomaly ? t.dayStoryAnomaly : t.dayStoryNormal}
          </div>
        </div>

        <div className="mt-5 h-72 sm:h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 2 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.12} />
              <XAxis dataKey="time" tickLine={false} axisLine={false} fontSize={12} interval={2} />
              <YAxis tickLine={false} axisLine={false} fontSize={12} width={52} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", color: "#0f172a" }} formatter={(value: number) => [`${value.toLocaleString(locale === "ru" ? "ru-RU" : "en-US")} ${locale === "ru" ? "МВт" : "MW"}`, ""]} />
              <Legend />
              <ReferenceLine x={point.time} stroke="#f59e0b" strokeWidth={2} />
              <Line type="monotone" dataKey="source" name={t.dayStoryActual} stroke={lineColors.source} strokeWidth={2.5} dot={false} />
              <Line type="monotone" dataKey="expected" name={t.dayStoryExpected} stroke={lineColors.trend} strokeWidth={2} strokeDasharray="6 4" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-2 flex items-center gap-2">
          <button type="button" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40" onClick={() => setSelectedHour((hour) => Math.max(0, hour - 1))} disabled={selectedHour === 0} aria-label={t.dayStoryPrevious} title={t.dayStoryPrevious}>
            <ChevronLeft size={18} />
          </button>
          <input className="h-2 w-full cursor-pointer accent-ocean" type="range" min="0" max="23" value={selectedHour} onChange={(event) => setSelectedHour(Number(event.target.value))} aria-label={t.dayStorySelectedTime} />
          <button type="button" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40" onClick={() => setSelectedHour((hour) => Math.min(23, hour + 1))} disabled={selectedHour === 23} aria-label={t.dayStoryNext} title={t.dayStoryNext}>
            <ChevronRight size={18} />
          </button>
        </div>
        <div className="mt-2 flex justify-between px-1 text-xs text-slate-500 dark:text-slate-400"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>23:00</span></div>
      </section>

      <section className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <article key={card.label} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900" style={{ borderTopColor: card.color, borderTopWidth: 3 }}>
            <p className="text-sm text-slate-500 dark:text-slate-400">{card.label}</p>
            <strong className="mt-2 block text-2xl">{formatMw(card.value, locale)}</strong>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{card.description}</p>
          </article>
        ))}
      </section>

      <section className="mt-5 grid gap-5 xl:grid-cols-[1.25fr_.75fr]">
        <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-semibold">{t.dayStoryExplanation}</h2>
          <p className="mt-3 text-lg font-medium">{insight}</p>
          <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">{isAnomaly ? t.dayStoryAnomalyDescription : t.dayStoryNormalDescription}</p>
          {isAnomaly ? (
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button type="button" onClick={notifyAboutAnomaly} disabled={notificationStatus === "sending"} className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-medium text-white disabled:opacity-60 dark:bg-white dark:text-slate-950">
                {notificationStatus === "sending" ? <Send size={16} /> : <BellRing size={16} />}
                {notificationStatus === "sending" ? t.maxSending : t.maxSendAnomaly}
              </button>
              {notificationStatus === "success" ? <span className="text-sm text-mint">{t.maxNotificationSent}</span> : null}
              {notificationStatus === "error" ? <span className="text-sm text-rose-600 dark:text-rose-300">{t.maxNotificationError}</span> : null}
            </div>
          ) : null}
        </article>
        <aside className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-semibold">{t.dayStoryKeyMoments}</h2>
          <div className="mt-4 space-y-2">
            {moments.map((hour) => (
              <button key={hour} type="button" onClick={() => setSelectedHour(hour)} className={`flex w-full items-center justify-between rounded-lg border px-3 py-3 text-left text-sm transition ${selectedHour === hour ? "border-ocean bg-blue-50 text-slate-950 dark:bg-blue-500/10 dark:text-white" : "border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"}`}>
                <span className="font-medium">{data[hour].time}</span>
                <span className="text-slate-500 dark:text-slate-400">{hour === 8 ? t.dayStoryMorning : hour === 13 ? t.dayStoryDay : t.dayStoryEvening}</span>
              </button>
            ))}
          </div>
        </aside>
      </section>
    </>
  );
}

function formatMw(value: number, locale: "ru" | "en") {
  const formatted = Math.abs(value).toLocaleString(locale === "ru" ? "ru-RU" : "en-US");
  return `${value < 0 ? "−" : ""}${formatted} ${locale === "ru" ? "МВт" : "MW"}`;
}
