/**
 * Tests for regression functions
 */

import { describe, it, expect } from "vitest";
import {
  linearRegression,
  multipleRegression,
  polynomialRegression,
  logisticRegression,
} from "../src/lib/regression";

describe("Regression", () => {
  describe("linearRegression", () => {
    it("should fit a perfect linear relationship", () => {
      const x = [1, 2, 3, 4, 5];
      const y = [2, 4, 6, 8, 10]; // y = 2x
      const result = linearRegression(x, y);

      expect(result.slope).toBe(2);
      expect(result.intercept).toBe(0);
      expect(result.rSquared).toBe(1);
      expect(result.equation).toContain("2x");
    });

    it("should handle linear relationship with intercept", () => {
      const x = [1, 2, 3, 4, 5];
      const y = [3, 5, 7, 9, 11]; // y = 2x + 1
      const result = linearRegression(x, y);

      expect(result.slope).toBe(2);
      expect(result.intercept).toBe(1);
      expect(result.rSquared).toBe(1);
    });

    it("should calculate R-squared for imperfect fit", () => {
      const x = [1, 2, 3, 4, 5];
      const y = [2.1, 3.9, 6.2, 7.8, 10.1]; // Noisy y = 2x
      const result = linearRegression(x, y);

      expect(result.rSquared).toBeGreaterThan(0.95);
      expect(result.rSquared).toBeLessThan(1);
    });
  });

  describe("multipleRegression", () => {
    it("should fit multiple variables correctly", () => {
      // y = 2*x1 + 3*x2 + 1
      const X = [
        [1, 1],
        [2, 1],
        [1, 2],
        [2, 2],
        [3, 3],
      ];
      const y = [6, 8, 9, 11, 16];
      const result = multipleRegression(X, y);

      expect(result.coefficients[0]).toBeCloseTo(2, 0);
      expect(result.coefficients[1]).toBeCloseTo(3, 0);
      expect(result.intercept).toBeCloseTo(1, 0);
      expect(result.rSquared).toBeCloseTo(1, 2);
    });

    it("should calculate adjusted R-squared for independent predictors", () => {
      // Use truly independent predictors to avoid singular matrix
      const X = [
        [1, 5],
        [2, 4],
        [3, 8],
        [4, 2],
        [5, 9],
        [6, 3],
        [7, 7],
        [8, 1],
      ];
      const y = [10, 12, 19, 10, 23, 15, 21, 17];
      const result = multipleRegression(X, y);

      expect(result.adjustedRSquared).toBeLessThanOrEqual(result.rSquared);
      expect(result.adjustedRSquared).toBeGreaterThan(0);
    });

    it("should return residuals", () => {
      const X = [[1], [2], [3], [4], [5]];
      const y = [2, 4, 6, 8, 10];
      const result = multipleRegression(X, y);

      expect(result.residuals.length).toBe(5);
      result.residuals.forEach((r) => {
        expect(Math.abs(r)).toBeLessThan(0.01);
      });
    });
  });

  describe("polynomialRegression", () => {
    it("should fit quadratic relationship", () => {
      const x = [1, 2, 3, 4, 5];
      const y = [1, 4, 9, 16, 25]; // y = x^2
      const result = polynomialRegression(x, y, 2);

      expect(result.rSquared).toBeCloseTo(1, 2);
      expect(result.equation).toContain("x^2");
    });

    it("should fit cubic relationship", () => {
      const x = [1, 2, 3, 4, 5];
      const y = [1, 8, 27, 64, 125]; // y = x^3
      const result = polynomialRegression(x, y, 3);

      expect(result.rSquared).toBeCloseTo(1, 2);
    });

    it("should return coefficients in correct order", () => {
      const x = [1, 2, 3, 4, 5];
      const y = [2, 5, 10, 17, 26]; // y = x^2 + 1
      const result = polynomialRegression(x, y, 2);

      expect(result.coefficients.length).toBe(3); // intercept, x, x^2
    });
  });

  describe("logisticRegression", () => {
    it("should classify linearly separable data", () => {
      const X = [
        [0],
        [1],
        [2],
        [3],
        [7],
        [8],
        [9],
        [10],
      ];
      const y: (0 | 1)[] = [0, 0, 0, 0, 1, 1, 1, 1];
      const result = logisticRegression(X, y, 0.5, 1000);

      expect(result.accuracy).toBeGreaterThan(0.8);
    });

    it("should return confusion matrix", () => {
      const X = [[0], [1], [8], [9]];
      const y: (0 | 1)[] = [0, 0, 1, 1];
      const result = logisticRegression(X, y, 0.5, 1000);

      const { confusionMatrix } = result;
      expect(confusionMatrix.truePositive + confusionMatrix.trueNegative +
             confusionMatrix.falsePositive + confusionMatrix.falseNegative).toBe(4);
    });

    it("should work with multiple features", () => {
      const X = [
        [0, 0],
        [0, 1],
        [1, 0],
        [1, 1],
        [5, 5],
        [5, 6],
        [6, 5],
        [6, 6],
      ];
      const y: (0 | 1)[] = [0, 0, 0, 0, 1, 1, 1, 1];
      const result = logisticRegression(X, y, 0.5, 2000);

      expect(result.coefficients.length).toBe(3); // intercept + 2 features
      expect(result.accuracy).toBeGreaterThan(0.7);
    });
  });
});
