"use client";

import { Area, AreaChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { lineColors } from "@/lib/chart-colors";
import type { NilmBalanceCurve, NilmInferenceResponse, NilmMiningResponse, NilmTrainingCurve } from "@/lib/types";

const colors = [lineColors.source, lineColors.trend, lineColors.seasonality, lineColors.residual, "#f59e0b", "#db2777"];

function ChartShell({ title, children }: { title: string; children: React.ReactNode }) {
  return <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"><h2 className="font-semibold">{title}</h2><div className="mt-4 h-80">{children}</div></article>;
}

const tooltipStyle = { borderRadius: 8, border: "1px solid #e2e8f0", color: "#0f172a" };

export function TrainingCurveChart({ title, curve, trainLabel, validationLabel }: { title: string; curve: NilmTrainingCurve; trainLabel: string; validationLabel: string }) {
  const data = curve.epoch.map((epoch, index) => ({ epoch, train: curve.train_loss[index], validation: curve.validation_loss[index] }));
  return <ChartShell title={title}><ResponsiveContainer width="100%" height="100%"><LineChart data={data}><CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.12} /><XAxis dataKey="epoch" tickLine={false} axisLine={false} fontSize={12} /><YAxis tickLine={false} axisLine={false} fontSize={12} /><Tooltip contentStyle={tooltipStyle} /><Legend /><Line type="monotone" dataKey="train" name={trainLabel} stroke={lineColors.source} strokeWidth={2} dot={false} /><Line type="monotone" dataKey="validation" name={validationLabel} stroke={lineColors.seasonality} strokeWidth={2} dot={false} /></LineChart></ResponsiveContainer></ChartShell>;
}

export function BalanceChart({ title, curve, actualLabel, reconstructedLabel }: { title: string; curve: NilmBalanceCurve; actualLabel: string; reconstructedLabel: string }) {
  const data = curve.point.map((point, index) => ({ point, actual: curve.true_total_w[index], reconstructed: curve.reconstructed_total_w[index] }));
  return <ChartShell title={title}><ResponsiveContainer width="100%" height="100%"><LineChart data={data}><CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.12} /><XAxis dataKey="point" tickLine={false} axisLine={false} fontSize={12} /><YAxis tickLine={false} axisLine={false} fontSize={12} /><Tooltip contentStyle={tooltipStyle} /><Legend /><Line type="monotone" dataKey="actual" name={actualLabel} stroke={lineColors.source} strokeWidth={2} dot={false} /><Line type="monotone" dataKey="reconstructed" name={reconstructedLabel} stroke={lineColors.trend} strokeWidth={2} dot={false} /></LineChart></ResponsiveContainer></ChartShell>;
}

export function InferenceChart({ title, data }: { title: string; data: NilmInferenceResponse }) {
  const chartData = data.points.map((point, index) => Object.fromEntries([["point", point], ["time", data.datetime[index]], ["aggregate", data.aggregate_power_w[index]], ...Object.entries(data.appliance_power_w).map(([name, values]) => [name, values[index]])]));
  return <ChartShell title={title}><ResponsiveContainer width="100%" height="100%"><LineChart data={chartData}><CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.12} /><XAxis dataKey="point" tickLine={false} axisLine={false} fontSize={12} /><YAxis tickLine={false} axisLine={false} fontSize={12} /><Tooltip contentStyle={tooltipStyle} labelFormatter={(_, payload) => payload[0]?.payload?.time ?? ""} /><Legend /><Line type="monotone" dataKey="aggregate" name="Суммарная мощность" stroke="#0f172a" strokeWidth={2.5} dot={false} />{Object.keys(data.appliance_power_w).map((name, index) => <Line key={name} type="monotone" dataKey={name} name={name} stroke={colors[index % colors.length]} strokeWidth={1.8} dot={false} />)}</LineChart></ResponsiveContainer></ChartShell>;
}

export function MiningCharts({ lineTitle, pieTitle, data }: { lineTitle: string; pieTitle: string; data: NilmMiningResponse }) {
  const lineData = data.points.map((point, index) => Object.fromEntries([["point", point], ["time", data.datetime[index]], ...Object.entries(data.appliance_power_w).map(([name, values]) => [name, values[index]])]));
  const pieData = data.pie_chart.labels.map((name, index) => ({ name, value: data.pie_chart.values_percent[index] }));
  return <section className="grid gap-5 xl:grid-cols-[1.35fr_.65fr]"><ChartShell title={lineTitle}><ResponsiveContainer width="100%" height="100%"><LineChart data={lineData}><CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.12} /><XAxis dataKey="point" tickLine={false} axisLine={false} fontSize={12} /><YAxis tickLine={false} axisLine={false} fontSize={12} /><Tooltip contentStyle={tooltipStyle} labelFormatter={(_, payload) => payload[0]?.payload?.time ?? ""} /><Legend />{Object.keys(data.appliance_power_w).map((name, index) => <Line key={name} type="monotone" dataKey={name} name={name} stroke={colors[index % colors.length]} strokeWidth={2} dot={false} />)}</LineChart></ResponsiveContainer></ChartShell><ChartShell title={pieTitle}><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={pieData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={3}>{pieData.map((entry, index) => <Cell key={entry.name} fill={colors[index]} />)}</Pie><Tooltip contentStyle={tooltipStyle} formatter={(value: number) => [`${value.toFixed(1)}%`, ""]} /><Legend /></PieChart></ResponsiveContainer></ChartShell></section>;
}

export function LoadAreaChart({ title, values }: { title: string; values: number[] }) {
  const data = values.map((value, point) => ({ point, value }));
  return <ChartShell title={title}><ResponsiveContainer width="100%" height="100%"><AreaChart data={data}><defs><linearGradient id="nilm-load" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={lineColors.source} stopOpacity={0.34} /><stop offset="95%" stopColor={lineColors.source} stopOpacity={0.02} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.12} /><XAxis dataKey="point" tickLine={false} axisLine={false} fontSize={12} /><YAxis tickLine={false} axisLine={false} fontSize={12} /><Tooltip contentStyle={tooltipStyle} /><Area type="monotone" dataKey="value" stroke={lineColors.source} fill="url(#nilm-load)" strokeWidth={2} /></AreaChart></ResponsiveContainer></ChartShell>;
}
