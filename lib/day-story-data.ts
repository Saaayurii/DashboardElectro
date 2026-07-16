export type DayStoryPoint = {
  hour: number;
  time: string;
  source: number;
  trend: number;
  seasonality: number;
  residual: number;
  expected: number;
};

export function getDayStoryData(): DayStoryPoint[] {
  return Array.from({ length: 24 }, (_, hour) => {
    const trend = 2120 + hour * 7;
    const seasonality = Math.round(Math.sin(((hour - 7) / 24) * Math.PI * 2) * 520 + Math.sin(((hour - 15) / 24) * Math.PI * 4) * 155);
    const residual = hour === 8 ? 285 : hour === 19 ? 410 : hour === 13 ? -190 : Math.round(Math.sin(hour * 2.3) * 68 + Math.cos(hour * 0.8) * 42);
    const expected = trend + seasonality;

    return {
      hour,
      time: `${String(hour).padStart(2, "0")}:00`,
      source: expected + residual,
      trend,
      seasonality,
      residual,
      expected,
    };
  });
}
