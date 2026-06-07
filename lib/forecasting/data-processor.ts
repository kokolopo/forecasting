import type { TimeSeriesPoint } from '@/types';
import { formatMonthYear } from '@/lib/utils';

/**
 * Fill gaps in monthly time series data.
 * If a month has no data between first and last data point, insert value = 0.
 */
export function fillMonthlyGaps(
  data: { month: string; total_quantity: number }[]
): TimeSeriesPoint[] {
  if (data.length === 0) return [];

  const sorted = [...data].sort((a, b) => a.month.localeCompare(b.month));
  const start = new Date(sorted[0].month + '-01');
  const end = new Date(sorted[sorted.length - 1].month + '-01');

  const dataMap = new Map(sorted.map((d) => [d.month, d.total_quantity]));
  const result: TimeSeriesPoint[] = [];

  const current = new Date(start);
  while (current <= end) {
    const yearMonth = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}`;
    result.push({
      date: yearMonth,
      value: dataMap.get(yearMonth) || 0,
      label: formatMonthYear(current),
    });
    current.setMonth(current.getMonth() + 1);
  }

  return result;
}

/**
 * Apply differencing to make a time series stationary.
 * Returns the differenced series and the last values needed for un-differencing.
 */
export function difference(series: number[], d: number = 1): { differenced: number[]; lastValues: number[] } {
  let current = [...series];
  const lastValues: number[] = [];

  for (let i = 0; i < d; i++) {
    lastValues.push(current[current.length - 1]);
    const diff: number[] = [];
    for (let j = 1; j < current.length; j++) {
      diff.push(current[j] - current[j - 1]);
    }
    current = diff;
  }

  return { differenced: current, lastValues };
}

/**
 * Reverse differencing (integrate) to restore original scale.
 */
export function undifference(forecast: number[], lastValues: number[], d: number = 1): number[] {
  let current = [...forecast];

  for (let i = d - 1; i >= 0; i--) {
    const restored: number[] = [];
    let prev = lastValues[i];
    for (const val of current) {
      prev = prev + val;
      restored.push(prev);
    }
    current = restored;
  }

  return current;
}

/**
 * Simple stationarity test using variance ratio.
 * Returns true if the series appears stationary enough for modeling.
 */
export function isStationary(series: number[]): boolean {
  if (series.length < 6) return true;

  const halfLen = Math.floor(series.length / 2);
  const firstHalf = series.slice(0, halfLen);
  const secondHalf = series.slice(halfLen);

  const mean1 = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
  const mean2 = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;

  const var1 = firstHalf.reduce((a, b) => a + (b - mean1) ** 2, 0) / firstHalf.length;
  const var2 = secondHalf.reduce((a, b) => a + (b - mean2) ** 2, 0) / secondHalf.length;

  const meanDiff = Math.abs(mean1 - mean2) / Math.max(Math.abs(mean1), Math.abs(mean2), 1);
  const varRatio = Math.max(var1, var2) / Math.max(Math.min(var1, var2), 0.001);

  // If means or variances differ significantly, series is non-stationary
  return meanDiff < 0.3 && varRatio < 3;
}

/**
 * Calculate autocorrelation at a given lag.
 */
export function autocorrelation(series: number[], lag: number): number {
  const n = series.length;
  if (lag >= n) return 0;

  const mean = series.reduce((a, b) => a + b, 0) / n;
  let numerator = 0;
  let denominator = 0;

  for (let i = 0; i < n; i++) {
    denominator += (series[i] - mean) ** 2;
    if (i >= lag) {
      numerator += (series[i] - mean) * (series[i - lag] - mean);
    }
  }

  return denominator !== 0 ? numerator / denominator : 0;
}

/**
 * Estimate optimal differencing order d (0, 1, or 2).
 */
export function estimateD(series: number[]): number {
  if (isStationary(series)) return 0;

  const { differenced: d1 } = difference(series, 1);
  if (isStationary(d1)) return 1;

  return 2;
}

/**
 * Estimate AR order p using PACF (Partial AutoCorrelation Function) approximation.
 */
export function estimateP(series: number[], maxP: number = 5): number {
  const n = series.length;
  const threshold = 1.96 / Math.sqrt(n);
  let bestP = 1;

  for (let p = 1; p <= Math.min(maxP, Math.floor(n / 3)); p++) {
    const acf = autocorrelation(series, p);
    if (Math.abs(acf) > threshold) {
      bestP = p;
    } else {
      break;
    }
  }

  return bestP;
}

/**
 * Estimate MA order q using ACF.
 */
export function estimateQ(series: number[], maxQ: number = 3): number {
  const n = series.length;
  const threshold = 1.96 / Math.sqrt(n);
  let bestQ = 1;

  for (let q = 1; q <= Math.min(maxQ, Math.floor(n / 3)); q++) {
    const acf = autocorrelation(series, q);
    if (Math.abs(acf) > threshold) {
      bestQ = q;
    } else {
      break;
    }
  }

  return bestQ;
}

/**
 * Generate future month labels starting from the last month in the data.
 */
export function generateFutureMonths(lastMonth: string, count: number): TimeSeriesPoint[] {
  const result: TimeSeriesPoint[] = [];
  const [year, month] = lastMonth.split('-').map(Number);
  const date = new Date(year, month - 1);

  for (let i = 0; i < count; i++) {
    date.setMonth(date.getMonth() + 1);
    const yearMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    result.push({
      date: yearMonth,
      value: 0,
      label: formatMonthYear(date),
    });
  }

  return result;
}
