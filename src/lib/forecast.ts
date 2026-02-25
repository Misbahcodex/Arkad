import * as ss from 'simple-statistics';

export interface ForecastPoint {
  index: number;
  value: number;
  isForecast: boolean;
}

export function linearForecast(
  values: number[],
  periods: number = 5
): ForecastPoint[] {
  if (values.length < 2) return values.map((v, i) => ({ index: i, value: v, isForecast: false }));

  const points = values.map((v, i) => [i, v] as [number, number]);
  const regression = ss.linearRegression(points);
  const result: ForecastPoint[] = [];

  for (let i = 0; i < values.length; i++) {
    result.push({ index: i, value: values[i], isForecast: false });
  }

  for (let i = 1; i <= periods; i++) {
    const x = values.length - 1 + i;
    const y = regression.m * x + regression.b;
    result.push({ index: x, value: Math.max(0, y), isForecast: true });
  }

  return result;
}

export function movingAverageForecast(
  values: number[],
  periods: number = 5,
  window: number = 3
): ForecastPoint[] {
  if (values.length < window) return values.map((v, i) => ({ index: i, value: v, isForecast: false }));

  const result: ForecastPoint[] = values.map((v, i) => ({ index: i, value: v, isForecast: false }));

  let lastMA = values.slice(-window).reduce((a, b) => a + b, 0) / window;

  for (let i = 1; i <= periods; i++) {
    const x = values.length - 1 + i;
    result.push({ index: x, value: Math.max(0, lastMA), isForecast: true });
    lastMA = (lastMA * (window - 1) + lastMA) / window; // Simple persistence
  }

  return result;
}
