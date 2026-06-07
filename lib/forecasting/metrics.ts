import type { ForecastMetrics, TrendDirection } from '@/types';

/**
 * Calculate Mean Absolute Error (MAE).
 */
export function calculateMAE(actual: number[], predicted: number[]): number {
  if (actual.length === 0 || actual.length !== predicted.length) return 0;
  const sum = actual.reduce((acc, val, i) => acc + Math.abs(val - predicted[i]), 0);
  return sum / actual.length;
}

/**
 * Calculate Mean Absolute Percentage Error (MAPE) as a percentage.
 */
export function calculateMAPE(actual: number[], predicted: number[]): number {
  if (actual.length === 0 || actual.length !== predicted.length) return 0;
  const nonZero = actual.filter((v) => v !== 0);
  if (nonZero.length === 0) return 0;

  const sum = actual.reduce((acc, val, i) => {
    if (val === 0) return acc;
    return acc + Math.abs((val - predicted[i]) / val);
  }, 0);

  return (sum / nonZero.length) * 100;
}

/**
 * Calculate Root Mean Square Error (RMSE).
 */
export function calculateRMSE(actual: number[], predicted: number[]): number {
  if (actual.length === 0 || actual.length !== predicted.length) return 0;
  const sum = actual.reduce((acc, val, i) => acc + Math.pow(val - predicted[i], 2), 0);
  return Math.sqrt(sum / actual.length);
}

/**
 * Calculate all forecast accuracy metrics.
 */
export function calculateAllMetrics(actual: number[], predicted: number[]): ForecastMetrics {
  return {
    mae: calculateMAE(actual, predicted),
    mape: calculateMAPE(actual, predicted),
    rmse: calculateRMSE(actual, predicted),
  };
}

/**
 * Determine trend direction from a time series.
 */
export function determineTrend(values: number[]): TrendDirection {
  if (values.length < 3) return 'stable';

  // Use simple linear regression to determine trend
  const n = values.length;
  const xMean = (n - 1) / 2;
  const yMean = values.reduce((a, b) => a + b, 0) / n;

  let numerator = 0;
  let denominator = 0;

  for (let i = 0; i < n; i++) {
    numerator += (i - xMean) * (values[i] - yMean);
    denominator += (i - xMean) * (i - xMean);
  }

  const slope = denominator !== 0 ? numerator / denominator : 0;
  const relativeSlope = yMean !== 0 ? slope / yMean : 0;

  // Thresholds for trend classification
  if (relativeSlope > 0.02) return 'increasing';
  if (relativeSlope < -0.02) return 'decreasing';
  return 'stable';
}

/**
 * Calculate standard deviation.
 */
export function standardDeviation(values: number[]): number {
  if (values.length === 0) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const squaredDiffs = values.map((v) => Math.pow(v - mean, 2));
  return Math.sqrt(squaredDiffs.reduce((a, b) => a + b, 0) / values.length);
}
