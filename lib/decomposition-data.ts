import type { DecompositionResponse, LoadPoint } from "@/lib/types";

function buildPoints(): LoadPoint[] {
  return Array.from({ length: 31 }, (_, index) => {
    const day = index + 1;
    const seasonal = Math.sin(index * 1.75) * 520 + Math.sin(index * 4.2) * 180;
    const trend = 1650 + index * 38 + Math.sin(index / 2) * 140;
    const residual = Math.sin(index * 3.7) * 150 + Math.cos(index * 1.35) * 90;

    return {
      date: `${String(day).padStart(2, "0")}.05`,
      source: Math.round(trend + seasonal + residual),
      trend: Math.round(trend),
      seasonality: Math.round(seasonal),
      residual: Math.round(residual),
    };
  });
}

const decompositionData: DecompositionResponse = {
  period: "01.05.2024 - 31.05.2024",
  interval: "hourly",
  points: buildPoints(),
  metrics: {
    average: 2345,
    peak: 4782,
    minimum: 1134,
    r2: 0.84,
    mape: 12.3,
    model: "STL (Additive)",
  },
};

export function getDecompositionData(): DecompositionResponse {
  return decompositionData;
}
