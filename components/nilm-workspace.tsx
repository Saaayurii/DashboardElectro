"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, Database, Download, LoaderCircle, Play, Plus, RefreshCw, Sparkles, Trash2, Upload } from "lucide-react";
import { BalanceChart, InferenceChart, MiningCharts, TrainingCurveChart } from "@/components/nilm-charts";
import { fetchNilmDatasets, fetchNilmModel, getNilmDownloadUrl, runMiningDetection, runNilmInference, runNilmRealInference, trainNilmModel, uploadNilmDataset } from "@/lib/api";
import { dictionaries } from "@/lib/i18n";
import { useAppStore } from "@/lib/store";
import type { NilmModelInfo } from "@/lib/types";

export type NilmWorkspaceView = "datasets" | "training" | "inference" | "model" | "mining" | "exports";

type NominalRow = { id: string; name: string; power: string };

const defaultNominals: NominalRow[] = [
  { id: "appliance-1", name: "appliance_1", power: "3000" },
  { id: "appliance-1a", name: "appliance_1a", power: "3000" },
  { id: "appliance-2", name: "appliance_2", power: "3000" },
  { id: "appliance-3", name: "appliance_3", power: "300" },
  { id: "appliance-4", name: "appliance_4", power: "240" },
  { id: "appliance-5", name: "appliance_5", power: "3000" },
  { id: "appliance-6", name: "appliance_6", power: "3000" },
  { id: "appliance-7", name: "appliance_7", power: "10000" },
  { id: "appliance-8", name: "appliance_8", power: "1500" },
  { id: "appliance-9", name: "appliance_9", power: "2000" },
];

export function NilmWorkspace({ view }: { view: NilmWorkspaceView }) {
  const locale = useAppStore((state) => state.locale);
  const t = dictionaries[locale];
  const datasets = useQuery({ queryKey: ["nilm-datasets"], queryFn: fetchNilmDatasets, retry: false });
  const model = useQuery({ queryKey: ["nilm-model"], queryFn: fetchNilmModel, retry: false });

  if (view === "datasets") return <DatasetsView t={t} datasets={datasets} />;
  if (view === "training") return <TrainingView t={t} datasets={datasets} />;
  if (view === "inference") return <InferenceView t={t} datasets={datasets} model={model.data} modelLoading={model.isLoading} />;
  if (view === "model") return <ModelView t={t} model={model.data} isLoading={model.isLoading} error={model.isError} />;
  if (view === "mining") return <MiningView t={t} datasets={datasets} model={model.data} modelLoading={model.isLoading} />;
  return <ExportsView t={t} />;
}

function PageHeader({ title, subtitle, action }: { title: string; subtitle: string; action?: React.ReactNode }) {
  return <header className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between"><div><h1 className="text-2xl font-semibold leading-tight sm:text-3xl">{title}</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500 dark:text-slate-400">{subtitle}</p></div>{action}</header>;
}

function DatasetsView({ t, datasets }: { t: Record<string, string>; datasets: ReturnType<typeof useQuery<string[]>> }) {
  const [file, setFile] = useState<File | null>(null);
  const upload = useMutation({ mutationFn: uploadNilmDataset, onSuccess: () => datasets.refetch() });

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (file) upload.mutate(file);
  }

  return <>
    <PageHeader title={t.nilmDatasetsTitle} subtitle={t.nilmDatasetsSubtitle} action={<button type="button" onClick={() => datasets.refetch()} className="inline-flex h-10 items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium dark:border-slate-800 dark:bg-slate-900"><RefreshCw size={16} />{t.nilmRefresh}</button>} />
    <section className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2"><Upload size={20} className="text-ocean" /><h2 className="font-semibold">{t.nilmUploadDataset}</h2></div>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{t.nilmUploadDatasetHint}</p>
        <form onSubmit={submit} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="block min-w-0 flex-1 text-sm font-medium">{t.nilmUploadSelectFile}<input required type="file" accept=".csv,text/csv" onChange={(event) => setFile(event.target.files?.[0] ?? null)} className="mt-2 block w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-sm file:font-medium dark:border-slate-800 dark:bg-slate-950 dark:file:bg-slate-800" /></label>
          <button disabled={!file || upload.isPending} className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-medium text-white disabled:opacity-60 dark:bg-white dark:text-slate-950"><Upload size={16} />{upload.isPending ? t.nilmUploadRunning : t.nilmUploadDataset}</button>
        </form>
        {upload.data ? <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-200"><strong>{t.nilmUploadSuccess}:</strong> {upload.data.filename} ({upload.data.rows.toLocaleString()} x {upload.data.columns})</p> : null}
        {upload.isError ? <p className="mt-4 text-sm text-rose-600 dark:text-rose-300">{extractError(upload.error, t)}</p> : null}
        <div className="mt-7 border-t border-slate-100 pt-5 dark:border-slate-800"><h2 className="font-semibold">{t.nilmAvailableDatasets}</h2>{datasets.isLoading ? <LoadingRows /> : null}{datasets.isError ? <ApiError t={t} /> : null}{datasets.data?.length === 0 ? <EmptyState title={t.nilmNoDatasets} text={t.nilmNoDatasetsHint} /> : null}<div className="mt-5 space-y-3">{datasets.data?.map((dataset) => <div key={dataset} className="flex items-center gap-3 rounded-lg border border-slate-100 p-4 dark:border-slate-800"><Database size={19} className="text-ocean" /><span className="min-w-0 flex-1 truncate font-medium">{dataset}</span><span className="text-xs text-slate-500 dark:text-slate-400">CSV</span></div>)}</div></div>
      </article>
      <InfoPanel title={t.nilmDatasetRequirements} items={[t.nilmDatasetDatetime, t.nilmDatasetPower, t.nilmDatasetAppliances, t.nilmDatasetDays]} />
    </section>
  </>;
}

function TrainingView({ t, datasets }: { t: Record<string, string>; datasets: ReturnType<typeof useQuery<string[]>> }) {
  const queryClient = useQueryClient();
  const [datasetName, setDatasetName] = useState("AppliancesAggData.csv");
  const [nominals, setNominals] = useState(defaultNominals);
  const [epochs, setEpochs] = useState("270");
  const [batchSize, setBatchSize] = useState("128");
  const mutation = useMutation({ mutationFn: trainNilmModel, onSuccess: (model) => queryClient.setQueryData(["nilm-model"], model) });
  const activeDataset = datasetName;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nominal_power_w = Object.fromEntries(nominals.filter((item) => item.name.trim() && Number(item.power) > 0).map((item) => [item.name.trim(), Number(item.power)]));
    mutation.mutate({ dataset_name: activeDataset, nominal_power_w, epochs: Number(epochs), batch_size: Number(batchSize) });
  }

  return <>
    <PageHeader title={t.nilmTrainingTitle} subtitle={t.nilmTrainingSubtitle} />
    <form onSubmit={submit} className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2"><Sparkles size={20} className="text-ocean" /><h2 className="font-semibold">{t.nilmTrainingConfig}</h2></div>
        <label className="mt-5 block text-sm font-medium">{t.nilmDataset}<select required value={activeDataset} onChange={(event) => setDatasetName(event.target.value)} className="mt-2 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-950"><option value={activeDataset}>{activeDataset}</option>{datasets.data?.filter((dataset) => dataset !== activeDataset).map((dataset) => <option key={dataset} value={dataset}>{dataset}</option>)}</select></label>
        <div className="mt-6 flex items-center justify-between gap-3"><h3 className="font-semibold">{t.nilmNominalPowers}</h3><button type="button" onClick={() => setNominals((items) => [...items, { id: crypto.randomUUID(), name: "", power: "" }])} className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm dark:border-slate-700"><Plus size={16} />{t.nilmAddAppliance}</button></div>
        <div className="mt-3 space-y-3">{nominals.map((item, index) => <div key={item.id} className="grid grid-cols-[minmax(0,1fr)_120px_40px] gap-2"><input required value={item.name} onChange={(event) => setNominals((items) => items.map((row, rowIndex) => rowIndex === index ? { ...row, name: event.target.value } : row))} placeholder="appliance_1" className="h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-950" /><input required min="1" type="number" value={item.power} onChange={(event) => setNominals((items) => items.map((row, rowIndex) => rowIndex === index ? { ...row, power: event.target.value } : row))} placeholder="W" className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-950" /><button type="button" disabled={nominals.length === 1} onClick={() => setNominals((items) => items.filter((_, rowIndex) => rowIndex !== index))} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-500 disabled:opacity-40 dark:border-slate-700" aria-label={t.nilmRemoveAppliance} title={t.nilmRemoveAppliance}><Trash2 size={16} /></button></div>)}</div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2"><TextNumberControl label={t.nilmEpochs} value={epochs} min={1} max={2000} setValue={setEpochs} /><TextNumberControl label={t.nilmBatchSize} value={batchSize} min={1} max={4096} setValue={setBatchSize} /></div>
        <button disabled={mutation.isPending} className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-medium text-white disabled:opacity-60 dark:bg-white dark:text-slate-950"><Play size={16} />{mutation.isPending ? t.nilmTrainingRunning : t.nilmStartTraining}</button>
        {mutation.isPending ? <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-500/20 dark:bg-blue-500/10" role="status"><div className="flex items-center gap-2 text-sm font-medium text-blue-700 dark:text-blue-200"><LoaderCircle size={18} className="animate-spin" />{t.nilmTrainingRunning}</div><p className="mt-1 text-sm text-blue-700/80 dark:text-blue-200/80">{t.nilmTrainingProgress}</p><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-blue-200/70 dark:bg-blue-950"><div className="h-full w-1/2 animate-pulse rounded-full bg-ocean" /></div></div> : null}
        {mutation.isError ? <p className="mt-4 text-sm text-rose-600 dark:text-rose-300">{extractError(mutation.error, t)}</p> : null}
      </article>
      <InfoPanel title={t.nilmTrainingFlow} items={[t.nilmTrainingFlowData, t.nilmTrainingFlowBalance, t.nilmTrainingFlowArtifacts, t.nilmTrainingFlowCharts]} />
    </form>
    {mutation.data ? <section className="mt-5 grid gap-5 xl:grid-cols-2"><TrainingCurveChart title={t.nilmTrainingCurve} curve={mutation.data.training_curve} trainLabel={t.nilmTrainLoss} validationLabel={t.nilmValidationLoss} /><BalanceChart title={t.nilmBalanceCurve} curve={mutation.data.balance_curve} actualLabel={t.nilmActualPower} reconstructedLabel={t.nilmReconstructedPower} /></section> : null}
  </>;
}

function InferenceView({ t, datasets, model, modelLoading }: { t: Record<string, string>; datasets: ReturnType<typeof useQuery<string[]>>; model?: NilmModelInfo; modelLoading: boolean }) {
  const [datasetName, setDatasetName] = useState("");
  const [realDatasetName, setRealDatasetName] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [points, setPoints] = useState(1000);
  const [seed, setSeed] = useState(42);
  const mutation = useMutation({ mutationFn: runNilmInference });
  const realMutation = useMutation({ mutationFn: runNilmRealInference });
  const activeDataset = datasetName || model?.dataset_name || datasets.data?.[0] || "";
  const activeRealDataset = realDatasetName || datasets.data?.[0] || model?.dataset_name || "";

  useEffect(() => { if (model?.appliance_names && selected.length === 0) setSelected(model.appliance_names.slice(0, Math.min(3, model.appliance_names.length))); }, [model, selected.length]);
  if (modelLoading) return <PageHeader title={t.nilmInferenceTitle} subtitle={t.nilmInferenceSubtitle} />;
  if (!model) return <ModelRequired t={t} title={t.nilmInferenceTitle} subtitle={t.nilmInferenceSubtitle} />;
  return <>
    <PageHeader title={t.nilmInferenceTitle} subtitle={t.nilmInferenceSubtitle} />
    <section className="space-y-5">
      <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-semibold">{t.nilmSyntheticInference}</h2>
        <form onSubmit={(event) => { event.preventDefault(); mutation.mutate({ dataset_name: activeDataset, appliances: selected, points, seed }); }} className="mt-5 grid gap-5 lg:grid-cols-[220px_1fr_150px_150px_auto] lg:items-end">
          <label className="block text-sm font-medium">{t.nilmDataset}<select value={activeDataset} onChange={(event) => setDatasetName(event.target.value)} className="mt-2 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-950"><option value={activeDataset}>{activeDataset}</option>{datasets.data?.filter((dataset) => dataset !== activeDataset).map((dataset) => <option key={dataset} value={dataset}>{dataset}</option>)}</select></label>
          <fieldset><legend className="text-sm font-medium">{t.nilmAppliances}</legend><div className="mt-2 flex flex-wrap gap-2">{model.appliance_names.map((name) => <label key={name} className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm ${selected.includes(name) ? "border-ocean bg-blue-50 dark:bg-blue-500/10" : "border-slate-200 dark:border-slate-800"}`}><input type="checkbox" checked={selected.includes(name)} onChange={() => setSelected((items) => items.includes(name) ? items.filter((item) => item !== name) : [...items, name])} />{name}</label>)}</div></fieldset>
          <NumberControl label={t.nilmPoints} value={points} min={1} max={10000} setValue={setPoints} />
          <NumberControl label={t.nilmSeed} value={seed} min={0} max={2147483647} setValue={setSeed} />
          <button disabled={!activeDataset || selected.length === 0 || mutation.isPending} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-medium text-white disabled:opacity-60 dark:bg-white dark:text-slate-950"><Play size={16} />{mutation.isPending ? t.nilmRunning : t.nilmRunInference}</button>
        </form>
        {mutation.isError ? <p className="mt-4 text-sm text-rose-600 dark:text-rose-300">{extractError(mutation.error, t)}</p> : null}
      </article>
      <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-semibold">{t.nilmRealInference}</h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{t.nilmRealInferenceSubtitle}</p>
        <form onSubmit={(event) => { event.preventDefault(); realMutation.mutate({ dataset_name: activeRealDataset }); }} className="mt-5 grid gap-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <label className="block text-sm font-medium">{t.nilmDataset}<select value={activeRealDataset} onChange={(event) => setRealDatasetName(event.target.value)} className="mt-2 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-950"><option value={activeRealDataset}>{activeRealDataset}</option>{datasets.data?.filter((dataset) => dataset !== activeRealDataset).map((dataset) => <option key={dataset} value={dataset}>{dataset}</option>)}</select></label>
          <button disabled={!activeRealDataset || realMutation.isPending} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-medium text-white disabled:opacity-60 dark:bg-white dark:text-slate-950"><Play size={16} />{realMutation.isPending ? t.nilmRunning : t.nilmRunRealInference}</button>
        </form>
        {realMutation.isError ? <p className="mt-4 text-sm text-rose-600 dark:text-rose-300">{extractError(realMutation.error, t)}</p> : null}
      </article>
    </section>
    {mutation.data ? <section className="mt-5 space-y-5"><InferenceChart title={t.nilmInferenceChart} data={mutation.data} /><DownloadLink t={t} href={mutation.data.download_url} /></section> : null}
    {realMutation.data ? <section className="mt-5"><InferenceChart title={t.nilmRealInferenceChart} data={realMutation.data} /></section> : null}
  </>;
}

function ModelView({ t, model, isLoading, error }: { t: Record<string, string>; model?: NilmModelInfo; isLoading: boolean; error: boolean }) {
  if (isLoading) return <PageHeader title={t.nilmModelTitle} subtitle={t.nilmModelSubtitle} />;
  if (!model) return <ModelRequired t={t} title={t.nilmModelTitle} subtitle={error ? t.nilmModelMissing : t.nilmModelSubtitle} />;
  return <><PageHeader title={t.nilmModelTitle} subtitle={t.nilmModelSubtitle} /><section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><MetricCard label="MAE" value={`${model.metrics.mae_w.toFixed(1)} W`} /><MetricCard label="RMSE" value={`${model.metrics.rmse_w.toFixed(1)} W`} /><MetricCard label="R²" value={model.metrics.r2.toFixed(3)} /><MetricCard label={t.nilmEpochs} value={String(model.epochs_completed)} /></section><section className="mt-5 grid gap-5 xl:grid-cols-[1fr_360px]"><article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"><h2 className="font-semibold">{t.nilmModelDetails}</h2><dl className="mt-5 grid gap-4 sm:grid-cols-2">{[[t.nilmDataset, model.dataset_name], [t.nilmTrainedAt, new Date(model.trained_at).toLocaleString()], [t.nilmFeatures, String(model.feature_columns.length)], [t.nilmSamples, `${model.train_points} / ${model.validation_points} / ${model.test_points}`]].map(([label, value]) => <div key={label}><dt className="text-xs text-slate-500 dark:text-slate-400">{label}</dt><dd className="mt-1 font-medium">{value}</dd></div>)}</dl></article><InfoPanel title={t.nilmNominalPowers} items={Object.entries(model.nominal_power_w).map(([name, power]) => `${name}: ${power.toLocaleString()} W`)} /></section><section className="mt-5 grid gap-5 xl:grid-cols-2"><TrainingCurveChart title={t.nilmTrainingCurve} curve={model.training_curve} trainLabel={t.nilmTrainLoss} validationLabel={t.nilmValidationLoss} /><BalanceChart title={t.nilmBalanceCurve} curve={model.balance_curve} actualLabel={t.nilmActualPower} reconstructedLabel={t.nilmReconstructedPower} /></section></>;
}

function MiningView({ t, datasets, model, modelLoading }: { t: Record<string, string>; datasets: ReturnType<typeof useQuery<string[]>>; model?: NilmModelInfo; modelLoading: boolean }) {
  const [datasetName, setDatasetName] = useState("");
  const [points, setPoints] = useState(1000);
  const [seed, setSeed] = useState(42);
  const [probability, setProbability] = useState(0.5);
  const mutation = useMutation({ mutationFn: runMiningDetection });
  const activeDataset = datasetName || model?.dataset_name || datasets.data?.[0] || "";
  if (modelLoading) return <PageHeader title={t.nilmMiningTitle} subtitle={t.nilmMiningSubtitle} />;
  if (!model) return <ModelRequired t={t} title={t.nilmMiningTitle} subtitle={t.nilmMiningSubtitle} />;
  return <><PageHeader title={t.nilmMiningTitle} subtitle={t.nilmMiningSubtitle} /><form onSubmit={(event) => { event.preventDefault(); mutation.mutate({ dataset_name: activeDataset, points, seed, additional_appliance_probability: probability }); }} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"><div className="grid gap-5 lg:grid-cols-5 lg:items-end"><label className="block text-sm font-medium">{t.nilmDataset}<select value={activeDataset} onChange={(event) => setDatasetName(event.target.value)} className="mt-2 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-950">{datasets.data?.map((dataset) => <option key={dataset} value={dataset}>{dataset}</option>)}</select></label><NumberControl label={t.nilmPoints} value={points} min={1} max={10000} setValue={setPoints} /><NumberControl label={t.nilmSeed} value={seed} min={0} max={2147483647} setValue={setSeed} /><label className="block text-sm font-medium">{t.nilmAdditionalProbability}<input type="range" min="0" max="1" step="0.05" value={probability} onChange={(event) => setProbability(Number(event.target.value))} className="mt-4 h-2 w-full accent-ocean" /><span className="mt-2 block text-sm text-slate-500 dark:text-slate-400">{Math.round(probability * 100)}%</span></label><button disabled={!activeDataset || mutation.isPending} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-medium text-white disabled:opacity-60 dark:bg-white dark:text-slate-950"><AlertTriangle size={16} />{mutation.isPending ? t.nilmRunning : t.nilmRunMining}</button></div>{mutation.isError ? <p className="mt-4 text-sm text-rose-600 dark:text-rose-300">{extractError(mutation.error, t)}</p> : null}</form>{mutation.data ? <section className="mt-5 space-y-5"><div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200"><strong>{t.nilmSelectedAppliances}:</strong> {mutation.data.selected_appliances.join(", ")}</div><MiningCharts lineTitle={t.nilmMiningCurves} pieTitle={t.nilmMiningDistribution} data={mutation.data} /><DownloadLink t={t} href={mutation.data.download_url} /></section> : null}</>;
}

function ExportsView({ t }: { t: Record<string, string> }) { return <><PageHeader title={t.nilmExportsTitle} subtitle={t.nilmExportsSubtitle} /><section className="grid gap-5 xl:grid-cols-[1fr_360px]"><article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"><Download size={24} className="text-ocean" /><h2 className="mt-4 font-semibold">{t.nilmExportsGenerated}</h2><p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{t.nilmExportsGeneratedDescription}</p><div className="mt-5 rounded-lg border border-slate-100 p-4 text-sm dark:border-slate-800"><strong>{t.nilmExportsHintTitle}</strong><p className="mt-2 text-slate-500 dark:text-slate-400">{t.nilmExportsHint}</p></div></article><InfoPanel title={t.nilmExportsContents} items={[t.nilmExportsTimes, t.nilmExportsPredictions, t.nilmExportsAggregate]} /></section></>;
}

function NumberControl({ label, value, min, max, setValue }: { label: string; value: number; min: number; max: number; setValue: (value: number) => void }) { return <label className="block text-sm font-medium">{label}<input type="number" min={min} max={max} value={value} onChange={(event) => setValue(Number(event.target.value))} className="mt-2 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-950" /></label>; }
function TextNumberControl({ label, value, min, max, setValue }: { label: string; value: string; min: number; max: number; setValue: (value: string) => void }) { return <label className="block text-sm font-medium">{label}<input required type="number" min={min} max={max} value={value} onChange={(event) => setValue(event.target.value)} className="mt-2 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-950" /></label>; }
function MetricCard({ label, value }: { label: string; value: string }) { return <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"><p className="text-sm text-slate-500 dark:text-slate-400">{label}</p><strong className="mt-2 block text-2xl">{value}</strong></article>; }
function InfoPanel({ title, items }: { title: string; items: string[] }) { return <aside className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"><h2 className="font-semibold">{title}</h2><div className="mt-4 space-y-3">{items.map((item) => <div key={item} className="flex gap-3 rounded-lg border border-slate-100 p-3 text-sm dark:border-slate-800"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-mint" />{item}</div>)}</div></aside>; }
function EmptyState({ title, text }: { title: string; text: string }) { return <div className="mt-5 rounded-lg border border-dashed border-slate-300 p-5 text-sm dark:border-slate-700"><strong>{title}</strong><p className="mt-2 text-slate-500 dark:text-slate-400">{text}</p></div>; }
function LoadingRows() { return <div className="mt-5 space-y-3 animate-pulse"><div className="h-14 rounded-lg bg-slate-100 dark:bg-slate-800" /><div className="h-14 rounded-lg bg-slate-100 dark:bg-slate-800" /></div>; }
function ApiError({ t }: { t: Record<string, string> }) { return <EmptyState title={t.nilmApiUnavailable} text={t.nilmApiUnavailableHint} />; }
function ModelRequired({ t, title, subtitle }: { t: Record<string, string>; title: string; subtitle: string }) { return <><PageHeader title={title} subtitle={subtitle} /><EmptyState title={t.nilmModelRequired} text={t.nilmModelRequiredHint} /></>; }
function DownloadLink({ t, href }: { t: Record<string, string>; href: string }) { return <a href={getNilmDownloadUrl(href)} className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-medium text-white dark:bg-white dark:text-slate-950"><Download size={16} />{t.nilmDownloadCsv}</a>; }
function extractError(error: unknown, t: Record<string, string>) { return error instanceof Error ? error.message : t.nilmRequestError; }
