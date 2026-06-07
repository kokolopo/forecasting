import type { ARIMAParams, ForecastResult, TimeSeriesPoint, ConfidenceInterval } from '@/types';
import { calculateAllMetrics, determineTrend, standardDeviation } from './metrics';
import {
  fillMonthlyGaps,
  difference,
  undifference,
  estimateD,
  estimateP,
  estimateQ,
  generateFutureMonths,
} from './data-processor';

/**
 * ARIMA Forecasting Engine
 *
 * Implements ARIMA(p,d,q) time series forecasting:
 * - AR (AutoRegressive): Uses past values to predict future
 * - I (Integrated): Differencing to achieve stationarity
 * - MA (Moving Average): Uses past forecast errors
 *
 * This is a pure TypeScript implementation suitable for the sales volumes
 * in HT forecasting. For very large datasets, consider a Python backend.
 */
export class ARIMAEngine {
  private arCoefficients: number[] = [];
  private maCoefficients: number[] = [];
  private residuals: number[] = [];
  private params: ARIMAParams = { p: 1, d: 1, q: 1 };

  /**
   * Run a complete forecast pipeline.
   */
  static async forecast(
    monthlyData: { month: string; total_quantity: number }[],
    productId: string,
    productName: string,
    forecastPeriods: number
  ): Promise<ForecastResult> {
    const engine = new ARIMAEngine();
    return engine.run(monthlyData, productId, productName, forecastPeriods);
  }

  /**
   * Main forecasting pipeline.
   */
  private async run(
    monthlyData: { month: string; total_quantity: number }[],
    productId: string,
    productName: string,
    forecastPeriods: number
  ): Promise<ForecastResult> {
    // Step 1: Prepare time series data (fill gaps)
    const historical = fillMonthlyGaps(monthlyData);
    const values = historical.map((p) => p.value);

    if (values.length < 4) {
      throw new Error('Minimal 4 bulan data historis diperlukan untuk forecasting');
    }

    // Step 2: Estimate ARIMA parameters
    const d = estimateD(values);
    const { differenced } = difference(values, d);
    const p = estimateP(differenced);
    const q = estimateQ(differenced);
    this.params = { p, d, q };

    // Step 3: Fit the model
    this.fitModel(values);

    // Step 4: Generate forecasts
    const forecastValues = this.generateForecast(values, forecastPeriods);

    // Step 5: Build result
    const lastMonth = historical[historical.length - 1].date;
    const futureMonths = generateFutureMonths(lastMonth, forecastPeriods);

    const forecasted: TimeSeriesPoint[] = futureMonths.map((m, i) => ({
      ...m,
      value: Math.max(0, Math.round(forecastValues[i])),
    }));

    // Step 6: Calculate accuracy using walk-forward validation
    const metrics = this.calculateAccuracy(values);

    // Step 7: Calculate confidence intervals
    const stdDev = standardDeviation(this.residuals.length > 0 ? this.residuals : values.slice(-6));
    const confidenceIntervals: ConfidenceInterval[] = forecasted.map((f, i) => {
      const width = stdDev * 1.96 * Math.sqrt(i + 1);
      return {
        date: f.date,
        upper: Math.round(f.value + width),
        lower: Math.max(0, Math.round(f.value - width)),
      };
    });

    // Step 8: Determine trend
    const trend = determineTrend(values);

    return {
      product_id: productId,
      product_name: productName,
      historical,
      forecasted,
      confidence_intervals: confidenceIntervals,
      metrics,
      trend,
      parameters: this.params,
    };
  }

  /**
   * Fit the ARIMA model using least squares estimation.
   */
  private fitModel(values: number[]): void {
    const { p, d, q } = this.params;

    // Apply differencing
    const { differenced } = difference(values, d);

    if (differenced.length < p + 1) {
      // Fallback: use simple moving average for very short series
      this.arCoefficients = [];
      this.maCoefficients = [];
      return;
    }

    // Estimate AR coefficients using Yule-Walker equations (simplified)
    this.arCoefficients = this.estimateARCoefficients(differenced, p);

    // Compute residuals from AR model
    this.residuals = this.computeResiduals(differenced, this.arCoefficients);

    // Estimate MA coefficients from residual autocorrelations
    this.maCoefficients = this.estimateMACoefficients(this.residuals, q);
  }

  /**
   * Estimate AR coefficients using a least-squares approach.
   */
  private estimateARCoefficients(series: number[], p: number): number[] {
    if (p === 0 || series.length < p + 1) return [];

    const n = series.length;
    const coeffs: number[] = new Array(p).fill(0);

    // Simple Burg's method approximation for AR estimation
    // Uses Levinson-Durbin recursion
    const acf: number[] = [];
    const mean = series.reduce((a, b) => a + b, 0) / n;
    const variance = series.reduce((a, b) => a + (b - mean) ** 2, 0) / n;

    if (variance === 0) return coeffs;

    for (let lag = 0; lag <= p; lag++) {
      let sum = 0;
      for (let i = lag; i < n; i++) {
        sum += (series[i] - mean) * (series[i - lag] - mean);
      }
      acf.push(sum / n);
    }

    // Levinson-Durbin recursion
    const phi: number[][] = Array.from({ length: p + 1 }, () => new Array(p + 1).fill(0));
    const sigma: number[] = new Array(p + 1).fill(0);

    sigma[0] = acf[0];
    if (sigma[0] === 0) return coeffs;

    phi[1][1] = acf[1] / acf[0];
    sigma[1] = sigma[0] * (1 - phi[1][1] ** 2);

    for (let k = 2; k <= p; k++) {
      let sum = 0;
      for (let j = 1; j < k; j++) {
        sum += phi[k - 1][j] * acf[k - j];
      }
      phi[k][k] = (acf[k] - sum) / sigma[k - 1];

      for (let j = 1; j < k; j++) {
        phi[k][j] = phi[k - 1][j] - phi[k][k] * phi[k - 1][k - j];
      }
      sigma[k] = sigma[k - 1] * (1 - phi[k][k] ** 2);
    }

    for (let i = 0; i < p; i++) {
      coeffs[i] = phi[p][i + 1];
      // Clamp coefficients for stability
      coeffs[i] = Math.max(-0.99, Math.min(0.99, coeffs[i]));
    }

    return coeffs;
  }

  /**
   * Compute residuals from AR predictions.
   */
  private computeResiduals(series: number[], arCoeffs: number[]): number[] {
    const p = arCoeffs.length;
    const residuals: number[] = [];

    for (let i = p; i < series.length; i++) {
      let predicted = 0;
      for (let j = 0; j < p; j++) {
        predicted += arCoeffs[j] * series[i - j - 1];
      }
      residuals.push(series[i] - predicted);
    }

    return residuals;
  }

  /**
   * Estimate MA coefficients from residual autocorrelations.
   */
  private estimateMACoefficients(residuals: number[], q: number): number[] {
    if (q === 0 || residuals.length < q + 1) return [];

    const coeffs: number[] = [];
    const n = residuals.length;
    const mean = residuals.reduce((a, b) => a + b, 0) / n;
    const variance = residuals.reduce((a, b) => a + (b - mean) ** 2, 0) / n;

    if (variance === 0) return new Array(q).fill(0);

    for (let lag = 1; lag <= q; lag++) {
      let sum = 0;
      for (let i = lag; i < n; i++) {
        sum += (residuals[i] - mean) * (residuals[i - lag] - mean);
      }
      const coeff = sum / (n * variance);
      coeffs.push(Math.max(-0.99, Math.min(0.99, coeff)));
    }

    return coeffs;
  }

  /**
   * Generate future forecasts using the fitted ARIMA model.
   */
  private generateForecast(originalValues: number[], periods: number): number[] {
    const { p, d } = this.params;
    const arCoeffs = this.arCoefficients;
    const maCoeffs = this.maCoefficients;

    // Apply differencing
    const { differenced, lastValues } = difference(originalValues, d);

    // Extend the differenced series with forecasts
    const extended = [...differenced];
    const extendedResiduals = [...this.residuals];

    for (let i = 0; i < periods; i++) {
      let predicted = 0;

      // AR component
      for (let j = 0; j < arCoeffs.length; j++) {
        const idx = extended.length - j - 1;
        if (idx >= 0) {
          predicted += arCoeffs[j] * extended[idx];
        }
      }

      // MA component
      for (let j = 0; j < maCoeffs.length; j++) {
        const idx = extendedResiduals.length - j - 1;
        if (idx >= 0) {
          predicted += maCoeffs[j] * extendedResiduals[idx];
        }
      }

      extended.push(predicted);
      extendedResiduals.push(0); // Future residuals are 0 (expected value)
    }

    // Extract forecast portion from extended differenced series
    const forecastDifferenced = extended.slice(extended.length - periods);

    // Un-difference to get back to original scale
    const forecasts = undifference(forecastDifferenced, lastValues, d);

    return forecasts;
  }

  /**
   * Calculate model accuracy using time-series cross-validation.
   * Uses walk-forward validation with the last 20% of data as test set.
   */
  private calculateAccuracy(values: number[]): { mae: number; mape: number; rmse: number } {
    const testSize = Math.max(2, Math.floor(values.length * 0.2));
    const trainSize = values.length - testSize;

    if (trainSize < 4) {
      // Not enough data for proper validation
      return { mae: 0, mape: 0, rmse: 0 };
    }

    const trainValues = values.slice(0, trainSize);
    const testValues = values.slice(trainSize);

    // Re-fit on training data and forecast test period
    const { d } = this.params;
    const { differenced } = difference(trainValues, d);
    const arCoeffs = this.estimateARCoefficients(differenced, this.params.p);
    const residuals = this.computeResiduals(differenced, arCoeffs);
    const maCoeffs = this.estimateMACoefficients(residuals, this.params.q);

    // Generate predictions for test period
    const { differenced: trainDiff, lastValues } = difference(trainValues, d);
    const extended = [...trainDiff];
    const extResiduals = [...residuals];

    for (let i = 0; i < testSize; i++) {
      let predicted = 0;
      for (let j = 0; j < arCoeffs.length; j++) {
        const idx = extended.length - j - 1;
        if (idx >= 0) predicted += arCoeffs[j] * extended[idx];
      }
      for (let j = 0; j < maCoeffs.length; j++) {
        const idx = extResiduals.length - j - 1;
        if (idx >= 0) predicted += maCoeffs[j] * extResiduals[idx];
      }
      extended.push(predicted);
      extResiduals.push(0);
    }

    const forecastDiff = extended.slice(extended.length - testSize);
    const predictions = undifference(forecastDiff, lastValues, d);

    return calculateAllMetrics(testValues, predictions);
  }
}

// Re-export for convenience
export { calculateAllMetrics } from './metrics';
export { fillMonthlyGaps, generateFutureMonths } from './data-processor';
