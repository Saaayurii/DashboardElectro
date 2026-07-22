export type Locale = "ru" | "en";
export type ThemeMode = "light" | "dark";

export type LoadPoint = {
  date: string;
  source: number;
  trend: number;
  seasonality: number;
  residual: number;
};

export type Metrics = {
  average: number;
  peak: number;
  minimum: number;
  r2: number;
  mape: number;
  model: string;
};

export type DecompositionResponse = {
  period: string;
  interval: string;
  points: LoadPoint[];
  metrics: Metrics;
};

export type NilmMetrics = {
  mae_w: number;
  rmse_w: number;
  r2: number;
};

export type NilmTrainingCurve = {
  epoch: number[];
  train_loss: number[];
  validation_loss: number[];
};

export type NilmBalanceCurve = {
  point: number[];
  true_total_w: number[];
  reconstructed_total_w: number[];
};

export type NilmModelInfo = {
  trained_at: string;
  dataset_name: string;
  appliance_names: string[];
  nominal_power_w: Record<string, number>;
  feature_columns: string[];
  metrics: NilmMetrics;
  training_curve: NilmTrainingCurve;
  balance_curve: NilmBalanceCurve;
  train_points: number;
  validation_points: number;
  test_points: number;
  epochs_completed: number;
};

export type NilmInferenceSeries = {
  points: number[];
  datetime: string[];
  aggregate_power_w: number[];
  appliance_power_w: Record<string, number[]>;
};

export type NilmInferenceResponse = NilmInferenceSeries & {
  download_url: string;
};

export type NilmRealInferenceResponse = NilmInferenceSeries & {
  dataset_name: string;
  pie_chart: {
    labels: string[];
    values_percent: number[];
    values_energy_w_sum: number[];
  };
};

export type NilmUploadResponse = {
  filename: string;
  rows: number;
  columns: number;
  uploaded_at: string;
  success: boolean;
};

export type NilmMiningResponse = {
  download_url: string;
  selected_appliances: string[];
  points: number[];
  datetime: string[];
  appliance_power_w: Record<string, number[]>;
  pie_chart: {
    labels: string[];
    values_percent: number[];
    values_energy_w_sum: number[];
  };
};
