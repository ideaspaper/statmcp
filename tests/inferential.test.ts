/**
 * Tests for inferential statistics functions
 */

import { describe, it, expect } from "vitest";
import {
  tTestOneSample,
  tTestTwoSample,
  tTestPaired,
  anovaOneWay,
  chiSquareTest,
  pearsonCorrelation,
} from "../src/lib/inferential";

describe("Inferential Statistics", () => {
  describe("tTestOneSample", () => {
    it("should detect significant difference from hypothesized mean", () => {
      const data = [12, 14, 15, 16, 18, 19, 20, 21, 22, 24];
      const result = tTestOneSample(data, 10, 0.05);

      expect(result.rejectNull).toBe(true);
      expect(result.pValue).toBeLessThan(0.05);
      expect(result.df).toBe(9);
    });

    it("should not reject null when sample mean is close to hypothesized mean", () => {
      const data = [9, 10, 11, 10, 9, 11, 10, 10, 9, 11];
      const result = tTestOneSample(data, 10, 0.05);

      expect(result.rejectNull).toBe(false);
      expect(result.pValue).toBeGreaterThan(0.05);
    });

    it("should calculate correct confidence interval", () => {
      const data = [1, 2, 3, 4, 5];
      const result = tTestOneSample(data, 0, 0.05);

      // CI should contain the sample mean (3)
      expect(result.confidenceInterval[0]).toBeLessThan(3);
      expect(result.confidenceInterval[1]).toBeGreaterThan(3);
    });
  });

  describe("tTestTwoSample", () => {
    it("should detect significant difference between two groups", () => {
      const group1 = [10, 12, 14, 16, 18];
      const group2 = [30, 32, 34, 36, 38];
      const result = tTestTwoSample(group1, group2, 0.05);

      expect(result.rejectNull).toBe(true);
      expect(result.pValue).toBeLessThan(0.05);
    });

    it("should not reject null for similar groups", () => {
      const group1 = [10, 11, 12, 13, 14];
      const group2 = [10, 11, 12, 13, 14];
      const result = tTestTwoSample(group1, group2, 0.05);

      expect(result.rejectNull).toBe(false);
    });

    it("should work with unequal sample sizes (Welch's t-test)", () => {
      const group1 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const group2 = [20, 21, 22];
      const result = tTestTwoSample(group1, group2, 0.05, false);

      expect(result.rejectNull).toBe(true);
    });
  });

  describe("tTestPaired", () => {
    it("should detect significant difference in paired data with larger sample", () => {
      // Use data with large but slightly varying differences
      const before = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
      const after = [28, 42, 48, 62, 68, 82, 88, 102, 108, 122]; // Approximately 20 higher with variation
      const result = tTestPaired(before, after, 0.05);

      // The mean difference should be approximately -20 (before - after)
      expect(result.meanDiff).toBeLessThan(-15);
      // With consistent large difference, should be significant
      expect(result.pValue).toBeLessThan(0.05);
      expect(result.rejectNull).toBe(true);
    });

    it("should not reject null for no change", () => {
      const before = [10, 12, 14, 16, 18];
      const after = [10, 12, 14, 16, 18];
      const result = tTestPaired(before, after, 0.05);

      expect(result.rejectNull).toBe(false);
      expect(result.meanDiff).toBe(0);
    });

    it("should throw error for mismatched array lengths", () => {
      const data1 = [1, 2, 3];
      const data2 = [1, 2];
      expect(() => tTestPaired(data1, data2)).toThrow();
    });
  });

  describe("anovaOneWay", () => {
    it("should detect significant difference between groups", () => {
      const groups = [
        [10, 12, 14],
        [30, 32, 34],
        [50, 52, 54],
      ];
      const result = anovaOneWay(groups, 0.05);

      expect(result.rejectNull).toBe(true);
      expect(result.pValue).toBeLessThan(0.05);
      expect(result.dfBetween).toBe(2);
      expect(result.dfWithin).toBe(6);
    });

    it("should not reject null for similar groups", () => {
      const groups = [
        [10, 11, 12],
        [10, 11, 12],
        [10, 11, 12],
      ];
      const result = anovaOneWay(groups, 0.05);

      expect(result.rejectNull).toBe(false);
    });
  });

  describe("chiSquareTest", () => {
    it("should detect significant deviation from expected", () => {
      const observed = [90, 60, 50]; // Deviates from uniform
      const result = chiSquareTest(observed, undefined, 0.05);

      expect(result.rejectNull).toBe(true);
    });

    it("should not reject null for uniform-like data", () => {
      const observed = [33, 33, 34];
      const result = chiSquareTest(observed, undefined, 0.05);

      expect(result.rejectNull).toBe(false);
    });

    it("should work with custom expected frequencies", () => {
      const observed = [50, 30, 20];
      const expected = [50, 30, 20];
      const result = chiSquareTest(observed, expected, 0.05);

      expect(result.chiSquare).toBe(0);
      expect(result.rejectNull).toBe(false);
    });
  });

  describe("pearsonCorrelation", () => {
    it("should detect strong positive correlation", () => {
      const x = [1, 2, 3, 4, 5];
      const y = [2, 4, 6, 8, 10];
      const result = pearsonCorrelation(x, y, 0.05);

      expect(result.r).toBe(1);
      expect(result.rSquared).toBe(1);
      expect(result.interpretation).toContain("positive");
    });

    it("should detect strong negative correlation", () => {
      const x = [1, 2, 3, 4, 5];
      const y = [10, 8, 6, 4, 2];
      const result = pearsonCorrelation(x, y, 0.05);

      expect(result.r).toBe(-1);
      expect(result.interpretation).toContain("negative");
    });

    it("should detect weak to moderate correlation", () => {
      // Data with some but not strong correlation
      const x = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const y = [2, 1, 4, 3, 6, 5, 8, 7, 10, 9]; // Somewhat correlated
      const result = pearsonCorrelation(x, y, 0.05);

      expect(Math.abs(result.r)).toBeGreaterThan(0.3);
      expect(Math.abs(result.r)).toBeLessThan(1);
    });
  });
});
