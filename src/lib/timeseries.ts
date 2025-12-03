/**
 * Core time series functions
 */

import * as ss from "simple-statistics";
import ARIMA from "arima";
import type {
  ACFResult,
  PACFResult,
  DecompositionResult,
  ARIMAResult,
  SARIMAXResult,
} from "../types/index.js";
import {
  validateMinLength,
  validateFiniteNumbers,
  validatePositiveInteger,
} from "../utils/validation.js";
import { round, roundArray } from "../utils/format.js";

/**
 * Calculate autocorrelation function (ACF)
 */
export function calculateACF(data: number[], maxLag?: number): ACFResult {
  validateMinLength(data, 10, "data");
  validateFiniteNumbers(data, "data");

  const n = data.length;
  const defaultMaxLag = Math.min(n - 1, Math.floor(10 * Math.log10(n)));
  const lag = maxLag ?? defaultMaxLag;

  if (lag >= n) {
    throw new Error("maxLag must be less than data length");
  }

  const mean = ss.mean(data);
  const variance = ss.variance(data);

  // Calculate ACF values
  const acfValues: number[] = [1]; // lag 0 is always 1
  const lags: number[] = [0];

  for (let k = 1; k <= lag; k++) {
    let sum = 0;
    for (let t = k; t < n; t++) {
      sum += (data[t] - mean) * (data[t - k] - mean);
    }
    const acf = sum / (n * variance);
    acfValues.push(round(acf));
    lags.push(k);
  }

  // Confidence bounds (95% confidence interval)
  const confidenceBound = 1.96 / Math.sqrt(n);

  // Find significant lags
  const significantLags = lags.filter(
    (_, i) => i > 0 && Math.abs(acfValues[i]) > confidenceBound
  );

  return {
    lags,
    acfValues,
    confidenceBounds: {
      upper: round(confidenceBound),
      lower: round(-confidenceBound),
    },
    significantLags,
  };
}

/**
 * Calculate partial autocorrelation function (PACF) using Durbin-Levinson
 */
export function calculatePACF(data: number[], maxLag?: number): PACFResult {
  validateMinLength(data, 10, "data");
  validateFiniteNumbers(data, "data");

  const n = data.length;
  const defaultMaxLag = Math.min(n - 1, Math.floor(10 * Math.log10(n)));
  const lag = maxLag ?? defaultMaxLag;

  if (lag >= n) {
    throw new Error("maxLag must be less than data length");
  }

  // First get ACF values
  const acfResult = calculateACF(data, lag);
  const rho = acfResult.acfValues;

  // Durbin-Levinson algorithm for PACF
  const pacfValues: number[] = [1]; // lag 0
  const lags: number[] = [0];

  // Store phi values for recursion
  const phi: number[][] = [];

  for (let k = 1; k <= lag; k++) {
    phi[k] = new Array(k + 1).fill(0);

    if (k === 1) {
      phi[k][k] = rho[1];
    } else {
      let num = rho[k];
      let den = 1;

      for (let j = 1; j < k; j++) {
        num -= phi[k - 1][j] * rho[k - j];
        den -= phi[k - 1][j] * rho[j];
      }

      phi[k][k] = num / den;

      for (let j = 1; j < k; j++) {
        phi[k][j] = phi[k - 1][j] - phi[k][k] * phi[k - 1][k - j];
      }
    }

    pacfValues.push(round(phi[k][k]));
    lags.push(k);
  }

  // Confidence bounds
  const confidenceBound = 1.96 / Math.sqrt(n);

  // Suggest AR order based on significant PACF values
  let suggestedAROrder = 0;
  for (let i = 1; i < pacfValues.length; i++) {
    if (Math.abs(pacfValues[i]) > confidenceBound) {
      suggestedAROrder = i;
    } else {
      break;
    }
  }

  return {
    lags,
    pacfValues,
    confidenceBounds: {
      upper: round(confidenceBound),
      lower: round(-confidenceBound),
    },
    suggestedAROrder,
  };
}

/**
 * Seasonal decomposition using moving average
 */
export function decompose(
  data: number[],
  period: number,
  model: "additive" | "multiplicative" = "additive"
): DecompositionResult {
  validateMinLength(data, period * 2, "data");
  validateFiniteNumbers(data, "data");
  validatePositiveInteger(period, "period");

  const n = data.length;

  // Calculate trend using centered moving average
  const trend: number[] = new Array(n).fill(NaN);
  const halfPeriod = Math.floor(period / 2);

  for (let i = halfPeriod; i < n - halfPeriod; i++) {
    let sum = 0;
    for (let j = -halfPeriod; j <= halfPeriod; j++) {
      sum += data[i + j];
    }
    // For even periods, average the endpoints
    if (period % 2 === 0) {
      sum = (sum - data[i - halfPeriod] / 2 - data[i + halfPeriod] / 2);
      trend[i] = sum / period;
    } else {
      trend[i] = sum / period;
    }
  }

  // Calculate detrended series
  const detrended: number[] = new Array(n).fill(NaN);
  for (let i = 0; i < n; i++) {
    if (!isNaN(trend[i])) {
      if (model === "additive") {
        detrended[i] = data[i] - trend[i];
      } else {
        detrended[i] = data[i] / trend[i];
      }
    }
  }

  // Calculate seasonal component
  const seasonalAverages: number[] = new Array(period).fill(0);
  const seasonalCounts: number[] = new Array(period).fill(0);

  for (let i = 0; i < n; i++) {
    if (!isNaN(detrended[i])) {
      const seasonIndex = i % period;
      seasonalAverages[seasonIndex] += detrended[i];
      seasonalCounts[seasonIndex]++;
    }
  }

  for (let i = 0; i < period; i++) {
    if (seasonalCounts[i] > 0) {
      seasonalAverages[i] /= seasonalCounts[i];
    }
  }

  // Normalize seasonal component
  const seasonalMean = ss.mean(seasonalAverages.filter((x) => !isNaN(x)));
  const seasonal: number[] = new Array(n);
  for (let i = 0; i < n; i++) {
    if (model === "additive") {
      seasonal[i] = seasonalAverages[i % period] - seasonalMean;
    } else {
      seasonal[i] = seasonalAverages[i % period] / seasonalMean;
    }
  }

  // Calculate residual
  const residual: number[] = new Array(n);
  for (let i = 0; i < n; i++) {
    if (isNaN(trend[i])) {
      residual[i] = NaN;
    } else if (model === "additive") {
      residual[i] = data[i] - trend[i] - seasonal[i];
    } else {
      residual[i] = data[i] / (trend[i] * seasonal[i]);
    }
  }

  return {
    trend: trend.map((v) => (isNaN(v) ? 0 : round(v))),
    seasonal: roundArray(seasonal),
    residual: residual.map((v) => (isNaN(v) ? 0 : round(v))),
  };
}

/**
 * ARIMA forecasting
 */
export function arimaForecast(
  data: number[],
  p: number,
  d: number,
  q: number,
  forecastPeriods: number = 10
): ARIMAResult {
  validateMinLength(data, 20, "data");
  validateFiniteNumbers(data, "data");

  const arima = new ARIMA({
    p,
    d,
    q,
    verbose: false,
  });

  arima.train(data);

  const [forecast, errors] = arima.predict(forecastPeriods);

  // Calculate fitted values (one-step ahead predictions)
  const fitted: number[] = [];
  for (let i = 0; i < data.length; i++) {
    if (i < Math.max(p, q)) {
      fitted.push(data[i]); // Use actual for initial values
    } else {
      const tempArima = new ARIMA({ p, d, q, verbose: false });
      tempArima.train(data.slice(0, i));
      const [pred] = tempArima.predict(1);
      fitted.push(pred[0]);
    }
  }

  // Calculate AIC (approximate)
  const residuals = data.map((v, i) => v - fitted[i]);
  const sigma2 = ss.variance(residuals);
  const n = data.length;
  const k = p + q + 1;
  const aic = n * Math.log(sigma2) + 2 * k;

  // Confidence intervals (95%)
  const z = 1.96;
  const lower: number[] = [];
  const upper: number[] = [];

  for (let i = 0; i < forecastPeriods; i++) {
    const se = errors[i] || Math.sqrt(sigma2 * (i + 1));
    lower.push(round(forecast[i] - z * se));
    upper.push(round(forecast[i] + z * se));
  }

  return {
    fitted: roundArray(fitted),
    forecast: roundArray(forecast),
    confidenceIntervals: {
      lower,
      upper,
    },
    aic: round(aic),
  };
}

/**
 * SARIMAX (Seasonal ARIMA) forecasting
 */
export function sarimaxForecast(
  data: number[],
  p: number,
  d: number,
  q: number,
  seasonalP: number,
  seasonalD: number,
  seasonalQ: number,
  seasonalPeriod: number,
  forecastPeriods: number = 10
): SARIMAXResult {
  validateMinLength(data, seasonalPeriod * 2, "data");
  validateFiniteNumbers(data, "data");

  // The arima package supports seasonal components
  const arima = new ARIMA({
    p,
    d,
    q,
    P: seasonalP,
    D: seasonalD,
    Q: seasonalQ,
    s: seasonalPeriod,
    verbose: false,
  });

  arima.train(data);

  const [forecast, errors] = arima.predict(forecastPeriods);

  // Calculate fitted values
  const fitted: number[] = [];
  const startIndex = Math.max(p + seasonalP * seasonalPeriod, q + seasonalQ * seasonalPeriod);

  for (let i = 0; i < data.length; i++) {
    if (i < startIndex) {
      fitted.push(data[i]);
    } else {
      const tempArima = new ARIMA({
        p, d, q,
        P: seasonalP, D: seasonalD, Q: seasonalQ, s: seasonalPeriod,
        verbose: false,
      });
      tempArima.train(data.slice(0, i));
      const [pred] = tempArima.predict(1);
      fitted.push(pred[0]);
    }
  }

  // Calculate AIC
  const residuals = data.map((v, i) => v - fitted[i]);
  const sigma2 = ss.variance(residuals);
  const n = data.length;
  const k = p + q + seasonalP + seasonalQ + 1;
  const aic = n * Math.log(sigma2) + 2 * k;

  // Confidence intervals
  const z = 1.96;
  const lower: number[] = [];
  const upper: number[] = [];

  for (let i = 0; i < forecastPeriods; i++) {
    const se = errors[i] || Math.sqrt(sigma2 * (i + 1));
    lower.push(round(forecast[i] - z * se));
    upper.push(round(forecast[i] + z * se));
  }

  return {
    fitted: roundArray(fitted),
    forecast: roundArray(forecast),
    confidenceIntervals: {
      lower,
      upper,
    },
    aic: round(aic),
  };
}
