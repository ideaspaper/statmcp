/**
 * Output formatting helpers for StatsMCP
 */

/**
 * Rounds a number to a specified number of decimal places
 */
export function round(value: number, decimals = 4): number {
  if (!Number.isFinite(value)) return value;
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

/**
 * Rounds all values in an array
 */
export function roundArray(values: number[], decimals = 4): number[] {
  return values.map((v) => round(v, decimals));
}

/**
 * Rounds all values in an object
 */
export function roundObject<T extends Record<string, unknown>>(
  obj: T,
  decimals = 4
): T {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === "number") {
      result[key] = round(value, decimals);
    } else if (Array.isArray(value)) {
      result[key] = value.map((v) =>
        typeof v === "number" ? round(v, decimals) : v
      );
    } else if (typeof value === "object" && value !== null) {
      result[key] = roundObject(value as Record<string, unknown>, decimals);
    } else {
      result[key] = value;
    }
  }
  return result as T;
}

/**
 * Formats p-value with significance indicators
 */
export function formatPValue(pValue: number): string {
  if (pValue < 0.001) return "< 0.001 (***)";
  if (pValue < 0.01) return `${round(pValue, 4)} (**)`;
  if (pValue < 0.05) return `${round(pValue, 4)} (*)`;
  return round(pValue, 4).toString();
}

/**
 * Interprets correlation strength
 */
export function interpretCorrelation(r: number): string {
  const absR = Math.abs(r);
  const direction = r >= 0 ? "positive" : "negative";

  if (absR < 0.1) return "negligible correlation";
  if (absR < 0.3) return `weak ${direction} correlation`;
  if (absR < 0.5) return `moderate ${direction} correlation`;
  if (absR < 0.7) return `strong ${direction} correlation`;
  return `very strong ${direction} correlation`;
}

/**
 * Interprets effect size (Cohen's d)
 */
export function interpretEffectSize(d: number): string {
  const absD = Math.abs(d);
  if (absD < 0.2) return "negligible effect";
  if (absD < 0.5) return "small effect";
  if (absD < 0.8) return "medium effect";
  return "large effect";
}

/**
 * Interprets R-squared value
 */
export function interpretRSquared(rSquared: number): string {
  if (rSquared < 0.1) return "very weak fit";
  if (rSquared < 0.3) return "weak fit";
  if (rSquared < 0.5) return "moderate fit";
  if (rSquared < 0.7) return "good fit";
  if (rSquared < 0.9) return "strong fit";
  return "excellent fit";
}

/**
 * Formats a linear equation
 */
export function formatLinearEquation(
  slope: number,
  intercept: number
): string {
  const slopeStr = round(slope, 4);
  const interceptSign = intercept >= 0 ? "+" : "-";
  const interceptStr = round(Math.abs(intercept), 4);
  return `y = ${slopeStr}x ${interceptSign} ${interceptStr}`;
}

/**
 * Formats a polynomial equation
 */
export function formatPolynomialEquation(coefficients: number[]): string {
  const terms: string[] = [];

  for (let i = 0; i < coefficients.length; i++) {
    const coef = round(coefficients[i], 4);
    const power = coefficients.length - 1 - i;

    if (coef === 0) continue;

    let term = "";
    if (i === 0) {
      term = coef.toString();
    } else {
      const sign = coef >= 0 ? " + " : " - ";
      term = sign + Math.abs(coef).toString();
    }

    if (power === 0) {
      terms.push(term);
    } else if (power === 1) {
      terms.push(term + "x");
    } else {
      terms.push(term + `x^${power}`);
    }
  }

  return "y = " + (terms.join("") || "0");
}

/**
 * Creates interpretation text for statistical tests
 */
export function createTestInterpretation(
  testName: string,
  pValue: number,
  alpha: number,
  rejectNull: boolean
): string {
  const significance = rejectNull
    ? `statistically significant (p = ${round(pValue, 4)} < ${alpha})`
    : `not statistically significant (p = ${round(pValue, 4)} >= ${alpha})`;

  return `The ${testName} result is ${significance}.`;
}
