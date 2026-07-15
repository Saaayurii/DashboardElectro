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
