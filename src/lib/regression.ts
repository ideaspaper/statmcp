/**
 * Core regression functions
 */

import * as ss from "simple-statistics";
import { Matrix, inverse, solve } from "ml-matrix";
import type {
  LinearRegressionResult,
  MultipleRegressionResult,
  PolynomialRegressionResult,
  LogisticRegressionResult,
} from "../types/index.js";
import {
  validateMinLength,
  validateFiniteNumbers,
  validateSameLength,
  validateMatrix,
  validateBinary,
  validatePositiveInteger,
} from "../utils/validation.js";
import {
  round,
  roundArray,
  formatLinearEquation,
  formatPolynomialEquation,
} from "../utils/format.js";

/**
 * Simple linear regression
 */
export function linearRegression(
  x: number[],
  y: number[]
): LinearRegressionResult {
  validateMinLength(x, 2, "x");
  validateMinLength(y, 2, "y");
  validateSameLength(x, y, "x", "y");
  validateFiniteNumbers(x, "x");
  validateFiniteNumbers(y, "y");

  const regression = ss.linearRegression(
    x.map((xi, i) => [xi, y[i]])
  );

  const slope = regression.m;
  const intercept = regression.b;

  // Calculate R-squared
  const yMean = ss.mean(y);
  const ssTotal = y.reduce((sum, yi) => sum + Math.pow(yi - yMean, 2), 0);
  const ssResidual = x.reduce((sum, xi, i) => {
    const predicted = slope * xi + intercept;
    return sum + Math.pow(y[i] - predicted, 2);
  }, 0);
  const rSquared = 1 - ssResidual / ssTotal;

  return {
    slope: round(slope),
    intercept: round(intercept),
    rSquared: round(rSquared),
    equation: formatLinearEquation(slope, intercept),
  };
}

/**
 * Multiple linear regression using least squares
 */
export function multipleRegression(
  X: number[][],
  y: number[]
): MultipleRegressionResult {
  validateMatrix(X, "X");
  validateMinLength(y, 2, "y");
  validateFiniteNumbers(y, "y");

  const n = X.length;
  const p = X[0].length;

  if (n !== y.length) {
    throw new Error("Number of rows in X must match length of y");
  }

  // Add intercept column (column of ones)
  const XWithIntercept = X.map((row) => [1, ...row]);

  // Convert to matrices
  const XMatrix = new Matrix(XWithIntercept);
  const YMatrix = Matrix.columnVector(y);

  // Normal equation: (X'X)^(-1) X'Y
  const Xt = XMatrix.transpose();
  const XtX = Xt.mmul(XMatrix);
  const XtY = Xt.mmul(YMatrix);

  let coefficientsMatrix: Matrix;
  try {
    const XtXInv = inverse(XtX);
    coefficientsMatrix = XtXInv.mmul(XtY);
  } catch {
    // If matrix is singular, use pseudo-inverse via solve
    coefficientsMatrix = solve(XtX, XtY);
  }

  const coefficients = coefficientsMatrix.getColumn(0);
  const intercept = coefficients[0];
  const betas = coefficients.slice(1);

  // Calculate predictions and residuals
  const predictions = X.map((row) => {
    return intercept + row.reduce((sum, xi, i) => sum + xi * betas[i], 0);
  });
  const residuals = y.map((yi, i) => yi - predictions[i]);

  // R-squared
  const yMean = ss.mean(y);
  const ssTotal = y.reduce((sum, yi) => sum + Math.pow(yi - yMean, 2), 0);
  const ssResidual = residuals.reduce((sum, r) => sum + r * r, 0);
  const rSquared = 1 - ssResidual / ssTotal;

  // Adjusted R-squared
  const adjustedRSquared = 1 - ((1 - rSquared) * (n - 1)) / (n - p - 1);

  return {
    coefficients: roundArray(betas),
    intercept: round(intercept),
    rSquared: round(rSquared),
    adjustedRSquared: round(adjustedRSquared),
    residuals: roundArray(residuals),
  };
}

/**
 * Polynomial regression
 */
export function polynomialRegression(
  x: number[],
  y: number[],
  degree: number = 2
): PolynomialRegressionResult {
  validateMinLength(x, 2, "x");
  validateMinLength(y, 2, "y");
  validateSameLength(x, y, "x", "y");
  validateFiniteNumbers(x, "x");
  validateFiniteNumbers(y, "y");
  validatePositiveInteger(degree, "degree");

  if (degree > 10) {
    throw new Error("Polynomial degree must be 10 or less");
  }

  // Create polynomial features matrix
  const X = x.map((xi) => {
    const row: number[] = [];
    for (let d = 1; d <= degree; d++) {
      row.push(Math.pow(xi, d));
    }
    return row;
  });

  // Use multiple regression
  const result = multipleRegression(X, y);

  // Coefficients in order: [x^1, x^2, ..., x^degree]
  // For equation, we need [x^degree, x^(degree-1), ..., x^1, constant]
  const allCoeffs = [...result.coefficients.reverse(), result.intercept];

  return {
    coefficients: roundArray([result.intercept, ...result.coefficients]),
    rSquared: result.rSquared,
    equation: formatPolynomialEquation(allCoeffs),
  };
}

/**
 * Logistic regression using gradient descent
 */
export function logisticRegression(
  X: number[][],
  y: number[],
  learningRate: number = 0.1,
  iterations: number = 1000
): LogisticRegressionResult {
  validateMatrix(X, "X");
  validateMinLength(y, 2, "y");
  validateBinary(y, "y");

  const n = X.length;
  const p = X[0].length;

  if (n !== y.length) {
    throw new Error("Number of rows in X must match length of y");
  }

  // Initialize weights (including intercept)
  const weights = new Array(p + 1).fill(0);

  // Sigmoid function
  const sigmoid = (z: number): number => 1 / (1 + Math.exp(-z));

  // Add bias term to X
  const XWithBias = X.map((row) => [1, ...row]);

  // Gradient descent
  for (let iter = 0; iter < iterations; iter++) {
    const gradients = new Array(p + 1).fill(0);

    for (let i = 0; i < n; i++) {
      const z = XWithBias[i].reduce((sum, xi, j) => sum + xi * weights[j], 0);
      const prediction = sigmoid(z);
      const error = prediction - y[i];

      for (let j = 0; j < p + 1; j++) {
        gradients[j] += error * XWithBias[i][j];
      }
    }

    // Update weights
    for (let j = 0; j < p + 1; j++) {
      weights[j] -= (learningRate / n) * gradients[j];
    }
  }

  // Calculate predictions and accuracy
  const predictions = XWithBias.map((row) => {
    const z = row.reduce((sum, xi, j) => sum + xi * weights[j], 0);
    return sigmoid(z) >= 0.5 ? 1 : 0;
  });

  // Confusion matrix
  let tp = 0, tn = 0, fp = 0, fn = 0;
  for (let i = 0; i < n; i++) {
    if (y[i] === 1 && predictions[i] === 1) tp++;
    else if (y[i] === 0 && predictions[i] === 0) tn++;
    else if (y[i] === 0 && predictions[i] === 1) fp++;
    else fn++;
  }

  const accuracy = (tp + tn) / n;

  return {
    coefficients: roundArray(weights),
    accuracy: round(accuracy),
    confusionMatrix: {
      truePositive: tp,
      trueNegative: tn,
      falsePositive: fp,
      falseNegative: fn,
    },
  };
}
