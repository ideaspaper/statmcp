/**
 * Core inferential statistics functions
 */

import * as ss from "simple-statistics";
import * as jstat from "jstat";
import type {
  TTestResult,
  TTestPairedResult,
  AnovaResult,
  ChiSquareResult,
  CorrelationResult,
} from "../types/index.js";
import {
  validateMinLength,
  validateFiniteNumbers,
  validateSameLength,
  validateGroups,
  validateAlpha,
} from "../utils/validation.js";
import {
  round,
  interpretCorrelation,
  createTestInterpretation,
} from "../utils/format.js";

/**
 * One-sample t-test
 */
export function tTestOneSample(
  data: number[],
  mu: number,
  alpha: number = 0.05
): TTestResult {
  validateMinLength(data, 2, "data");
  validateFiniteNumbers(data, "data");
  validateAlpha(alpha);

  const n = data.length;
  const mean = ss.mean(data);
  const std = ss.standardDeviation(data);
  const se = std / Math.sqrt(n);
  const df = n - 1;

  const tStatistic = (mean - mu) / se;
  const pValue = 2 * (1 - jstat.jStat.studentt.cdf(Math.abs(tStatistic), df));

  // Confidence interval
  const tCritical = jstat.jStat.studentt.inv(1 - alpha / 2, df);
  const marginOfError = tCritical * se;
  const ci: [number, number] = [mean - marginOfError, mean + marginOfError];

  const rejectNull = pValue < alpha;
  const interpretation = createTestInterpretation(
    "one-sample t-test",
    pValue,
    alpha,
    rejectNull
  );

  return {
    tStatistic: round(tStatistic),
    pValue: round(pValue),
    df,
    confidenceInterval: [round(ci[0]), round(ci[1])],
    rejectNull,
    interpretation,
  };
}

/**
 * Two-sample independent t-test (Welch's t-test by default)
 */
export function tTestTwoSample(
  data1: number[],
  data2: number[],
  alpha: number = 0.05,
  equalVariance: boolean = false
): TTestResult {
  validateMinLength(data1, 2, "data1");
  validateMinLength(data2, 2, "data2");
  validateFiniteNumbers(data1, "data1");
  validateFiniteNumbers(data2, "data2");
  validateAlpha(alpha);

  const n1 = data1.length;
  const n2 = data2.length;
  const mean1 = ss.mean(data1);
  const mean2 = ss.mean(data2);
  const var1 = ss.variance(data1);
  const var2 = ss.variance(data2);

  let tStatistic: number;
  let df: number;
  let se: number;

  if (equalVariance) {
    // Pooled variance t-test
    const pooledVar =
      ((n1 - 1) * var1 + (n2 - 1) * var2) / (n1 + n2 - 2);
    se = Math.sqrt(pooledVar * (1 / n1 + 1 / n2));
    df = n1 + n2 - 2;
  } else {
    // Welch's t-test
    se = Math.sqrt(var1 / n1 + var2 / n2);
    const numerator = Math.pow(var1 / n1 + var2 / n2, 2);
    const denominator =
      Math.pow(var1 / n1, 2) / (n1 - 1) + Math.pow(var2 / n2, 2) / (n2 - 1);
    df = numerator / denominator;
  }

  tStatistic = (mean1 - mean2) / se;
  const pValue = 2 * (1 - jstat.jStat.studentt.cdf(Math.abs(tStatistic), df));

  // Confidence interval for the difference
  const tCritical = jstat.jStat.studentt.inv(1 - alpha / 2, df);
  const marginOfError = tCritical * se;
  const diffMean = mean1 - mean2;
  const ci: [number, number] = [diffMean - marginOfError, diffMean + marginOfError];

  const rejectNull = pValue < alpha;
  const interpretation = createTestInterpretation(
    "two-sample t-test",
    pValue,
    alpha,
    rejectNull
  );

  return {
    tStatistic: round(tStatistic),
    pValue: round(pValue),
    df: round(df),
    confidenceInterval: [round(ci[0]), round(ci[1])],
    rejectNull,
    interpretation,
  };
}

/**
 * Paired t-test
 */
export function tTestPaired(
  data1: number[],
  data2: number[],
  alpha: number = 0.05
): TTestPairedResult {
  validateMinLength(data1, 2, "data1");
  validateMinLength(data2, 2, "data2");
  validateSameLength(data1, data2, "data1", "data2");
  validateFiniteNumbers(data1, "data1");
  validateFiniteNumbers(data2, "data2");
  validateAlpha(alpha);

  // Calculate differences
  const differences = data1.map((x, i) => x - data2[i]);
  const n = differences.length;
  const meanDiff = ss.mean(differences);
  const stdDiff = ss.standardDeviation(differences);
  const se = stdDiff / Math.sqrt(n);
  const df = n - 1;

  const tStatistic = meanDiff / se;
  const pValue = 2 * (1 - jstat.jStat.studentt.cdf(Math.abs(tStatistic), df));

  const rejectNull = pValue < alpha;
  const interpretation = createTestInterpretation(
    "paired t-test",
    pValue,
    alpha,
    rejectNull
  );

  return {
    tStatistic: round(tStatistic),
    pValue: round(pValue),
    df,
    meanDiff: round(meanDiff),
    rejectNull,
    interpretation,
  };
}

/**
 * One-way ANOVA
 */
export function anovaOneWay(
  groups: number[][],
  alpha: number = 0.05
): AnovaResult {
  validateGroups(groups, 2, 2);
  validateAlpha(alpha);

  const k = groups.length; // Number of groups
  const allData: number[] = [];
  const groupMeans: number[] = [];
  const groupSizes: number[] = [];

  for (const group of groups) {
    allData.push(...group);
    groupMeans.push(ss.mean(group));
    groupSizes.push(group.length);
  }

  const grandMean = ss.mean(allData);
  const N = allData.length;

  // Sum of squares between groups
  let ssBetween = 0;
  for (let i = 0; i < k; i++) {
    ssBetween += groupSizes[i] * Math.pow(groupMeans[i] - grandMean, 2);
  }

  // Sum of squares within groups
  let ssWithin = 0;
  for (let i = 0; i < k; i++) {
    for (const x of groups[i]) {
      ssWithin += Math.pow(x - groupMeans[i], 2);
    }
  }

  const dfBetween = k - 1;
  const dfWithin = N - k;

  const msBetween = ssBetween / dfBetween;
  const msWithin = ssWithin / dfWithin;

  const fStatistic = msBetween / msWithin;
  const pValue = 1 - jstat.jStat.centralF.cdf(fStatistic, dfBetween, dfWithin);

  const rejectNull = pValue < alpha;
  const interpretation = createTestInterpretation(
    "one-way ANOVA",
    pValue,
    alpha,
    rejectNull
  );

  return {
    fStatistic: round(fStatistic),
    pValue: round(pValue),
    dfBetween,
    dfWithin,
    rejectNull,
    interpretation,
  };
}

/**
 * Chi-square goodness of fit test
 */
export function chiSquareTest(
  observed: number[],
  expected?: number[],
  alpha: number = 0.05
): ChiSquareResult {
  validateMinLength(observed, 2, "observed");
  validateAlpha(alpha);

  const n = observed.length;

  // If expected is not provided, assume uniform distribution
  let exp: number[];
  if (expected) {
    validateSameLength(observed, expected, "observed", "expected");
    exp = expected;
  } else {
    const total = ss.sum(observed);
    exp = new Array(n).fill(total / n);
  }

  // Calculate chi-square statistic
  let chiSquare = 0;
  for (let i = 0; i < n; i++) {
    if (exp[i] === 0) continue;
    chiSquare += Math.pow(observed[i] - exp[i], 2) / exp[i];
  }

  const df = n - 1;
  const pValue = 1 - jstat.jStat.chisquare.cdf(chiSquare, df);

  const rejectNull = pValue < alpha;
  const interpretation = createTestInterpretation(
    "chi-square test",
    pValue,
    alpha,
    rejectNull
  );

  return {
    chiSquare: round(chiSquare),
    pValue: round(pValue),
    df,
    rejectNull,
    interpretation,
  };
}

/**
 * Pearson correlation with significance test
 */
export function pearsonCorrelation(
  x: number[],
  y: number[],
  alpha: number = 0.05
): CorrelationResult {
  validateMinLength(x, 3, "x");
  validateMinLength(y, 3, "y");
  validateSameLength(x, y, "x", "y");
  validateFiniteNumbers(x, "x");
  validateFiniteNumbers(y, "y");
  validateAlpha(alpha);

  const n = x.length;
  const r = ss.sampleCorrelation(x, y);
  const rSquared = r * r;

  // t-test for correlation significance
  const tStatistic = r * Math.sqrt((n - 2) / (1 - rSquared));
  const df = n - 2;
  const pValue = 2 * (1 - jstat.jStat.studentt.cdf(Math.abs(tStatistic), df));

  const interpretation = interpretCorrelation(r);

  return {
    r: round(r),
    rSquared: round(rSquared),
    pValue: round(pValue),
    interpretation,
  };
}
