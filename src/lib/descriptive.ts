/**
 * Core descriptive statistics functions
 */

import * as ss from "simple-statistics";
import type {
  SummaryResult,
  PercentilesResult,
  DistributionResult,
} from "../types/index.js";
import { validateMinLength, validateFiniteNumbers } from "../utils/validation.js";
import { round, roundArray } from "../utils/format.js";

/**
 * Calculate comprehensive descriptive statistics
 */
export function calculateSummary(data: number[]): SummaryResult {
  validateMinLength(data, 1, "data");
  validateFiniteNumbers(data, "data");

  const sorted = [...data].sort((a, b) => a - b);
  const n = data.length;

  const mean = ss.mean(data);
  const median = ss.median(sorted);
  const mode = ss.mode(data);
  const variance = n > 1 ? ss.variance(data) : 0;
  const std = Math.sqrt(variance);
  const min = ss.min(data);
  const max = ss.max(data);
  const range = max - min;

  // Quartiles
  const q1 = ss.quantile(sorted, 0.25);
  const q2 = ss.quantile(sorted, 0.5);
  const q3 = ss.quantile(sorted, 0.75);
  const iqr = q3 - q1;

  // Skewness and kurtosis
  const skewness = n > 2 ? ss.sampleSkewness(data) : 0;
  const kurtosis = n > 3 ? calculateKurtosis(data, mean, std) : 0;

  return {
    count: n,
    mean: round(mean),
    median: round(median),
    mode: Array.isArray(mode) ? roundArray(mode) : [round(mode)],
    std: round(std),
    variance: round(variance),
    min: round(min),
    max: round(max),
    range: round(range),
    q1: round(q1),
    q2: round(q2),
    q3: round(q3),
    iqr: round(iqr),
    skewness: round(skewness),
    kurtosis: round(kurtosis),
  };
}

/**
 * Calculate excess kurtosis (Fisher's definition)
 */
function calculateKurtosis(data: number[], mean: number, std: number): number {
  if (std === 0) return 0;
  const n = data.length;
  let sum = 0;
  for (const x of data) {
    sum += Math.pow((x - mean) / std, 4);
  }
  // Excess kurtosis (subtract 3 for normal distribution baseline)
  return (sum / n) - 3;
}

/**
 * Calculate specific percentiles
 */
export function calculatePercentiles(
  data: number[],
  percentiles: number[]
): PercentilesResult {
  validateMinLength(data, 1, "data");
  validateFiniteNumbers(data, "data");

  const sorted = [...data].sort((a, b) => a - b);
  const result: Record<number, number> = {};

  for (const p of percentiles) {
    const quantile = p / 100;
    result[p] = round(ss.quantile(sorted, quantile));
  }

  return { percentiles: result };
}

/**
 * Analyze distribution and test for normality
 */
export function analyzeDistribution(
  data: number[],
  numBins?: number
): DistributionResult {
  validateMinLength(data, 3, "data");
  validateFiniteNumbers(data, "data");

  const n = data.length;
  const mean = ss.mean(data);
  const std = ss.standardDeviation(data);

  // Skewness and kurtosis
  const skewness = ss.sampleSkewness(data);
  const kurtosis = calculateKurtosis(data, mean, std);

  // Jarque-Bera test for normality
  const jbStatistic = (n / 6) * (Math.pow(skewness, 2) + Math.pow(kurtosis, 2) / 4);
  // Chi-square distribution with 2 degrees of freedom
  // Approximate p-value using chi-square CDF
  const pValue = 1 - chiSquareCDF(jbStatistic, 2);
  const isNormal = pValue > 0.05;

  // Histogram
  const bins = numBins ?? Math.ceil(1 + Math.log2(n)); // Sturges' rule
  const min = ss.min(data);
  const max = ss.max(data);
  const binWidth = (max - min) / bins;

  const binEdges: number[] = [];
  const counts: number[] = new Array(bins).fill(0);

  for (let i = 0; i <= bins; i++) {
    binEdges.push(round(min + i * binWidth));
  }

  for (const x of data) {
    let binIndex = Math.floor((x - min) / binWidth);
    if (binIndex >= bins) binIndex = bins - 1;
    if (binIndex < 0) binIndex = 0;
    counts[binIndex]++;
  }

  return {
    skewness: round(skewness),
    kurtosis: round(kurtosis),
    normalityTest: {
      statistic: round(jbStatistic),
      pValue: round(pValue),
      isNormal,
    },
    histogram: {
      bins: binEdges,
      counts,
      binWidth: round(binWidth),
    },
  };
}

/**
 * Chi-square CDF approximation
 */
function chiSquareCDF(x: number, df: number): number {
  if (x < 0) return 0;
  return regularizedGammaP(df / 2, x / 2);
}

/**
 * Regularized incomplete gamma function P(a, x)
 * Uses series expansion for convergence
 */
function regularizedGammaP(a: number, x: number): number {
  if (x < 0 || a <= 0) return 0;
  if (x === 0) return 0;

  const EPSILON = 1e-10;
  const MAX_ITERATIONS = 200;

  // Use series expansion
  let sum = 1 / a;
  let term = 1 / a;

  for (let n = 1; n < MAX_ITERATIONS; n++) {
    term *= x / (a + n);
    sum += term;
    if (Math.abs(term) < EPSILON * Math.abs(sum)) {
      break;
    }
  }

  return Math.exp(-x + a * Math.log(x) - logGamma(a)) * sum;
}

/**
 * Log gamma function approximation (Lanczos approximation)
 */
function logGamma(x: number): number {
  const coefficients = [
    76.18009172947146, -86.50532032941677, 24.01409824083091,
    -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5,
  ];

  let y = x;
  let tmp = x + 5.5;
  tmp -= (x + 0.5) * Math.log(tmp);

  let ser = 1.000000000190015;
  for (let j = 0; j < 6; j++) {
    ser += coefficients[j] / ++y;
  }

  return -tmp + Math.log((2.5066282746310005 * ser) / x);
}
