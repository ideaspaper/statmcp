/**
 * Tests for descriptive statistics functions
 */

import { describe, it, expect } from "vitest";
import {
  calculateSummary,
  calculatePercentiles,
  analyzeDistribution,
} from "../src/lib/descriptive";

describe("Descriptive Statistics", () => {
  describe("calculateSummary", () => {
    it("should calculate correct summary statistics for simple dataset", () => {
      const data = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const result = calculateSummary(data);

      expect(result.count).toBe(10);
      expect(result.mean).toBe(5.5);
      expect(result.median).toBe(5.5);
      expect(result.min).toBe(1);
      expect(result.max).toBe(10);
      expect(result.range).toBe(9);
      // simple-statistics uses a specific quantile algorithm
      expect(result.q1).toBeGreaterThanOrEqual(2);
      expect(result.q1).toBeLessThanOrEqual(4);
      expect(result.q3).toBeGreaterThanOrEqual(7);
      expect(result.q3).toBeLessThanOrEqual(9);
    });

    it("should handle single element array", () => {
      const data = [42];
      const result = calculateSummary(data);

      expect(result.count).toBe(1);
      expect(result.mean).toBe(42);
      expect(result.median).toBe(42);
      expect(result.min).toBe(42);
      expect(result.max).toBe(42);
      expect(result.range).toBe(0);
      expect(result.std).toBe(0);
      expect(result.variance).toBe(0);
    });

    it("should calculate correct variance and std deviation", () => {
      const data = [2, 4, 4, 4, 5, 5, 7, 9];
      const result = calculateSummary(data);

      // Expected mean = 5
      expect(result.mean).toBe(5);
      // Expected variance = 4
      expect(result.variance).toBe(4);
      // Expected std = 2
      expect(result.std).toBe(2);
    });

    it("should throw error for empty array", () => {
      expect(() => calculateSummary([])).toThrow();
    });
  });

  describe("calculatePercentiles", () => {
    it("should calculate default percentiles correctly", () => {
      const data = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const result = calculatePercentiles(data, [25, 50, 75]);

      expect(result.percentiles[50]).toBe(5.5);
    });

    it("should calculate custom percentiles", () => {
      const data = Array.from({ length: 100 }, (_, i) => i + 1);
      const result = calculatePercentiles(data, [10, 90]);

      // simple-statistics uses linear interpolation
      expect(result.percentiles[10]).toBeGreaterThan(9);
      expect(result.percentiles[10]).toBeLessThan(12);
      expect(result.percentiles[90]).toBeGreaterThan(89);
      expect(result.percentiles[90]).toBeLessThan(92);
    });

    it("should handle extreme percentiles", () => {
      const data = [1, 2, 3, 4, 5];
      const result = calculatePercentiles(data, [0, 100]);

      expect(result.percentiles[0]).toBe(1);
      expect(result.percentiles[100]).toBe(5);
    });
  });

  describe("analyzeDistribution", () => {
    it("should analyze distribution of normal-like data", () => {
      // Approximately normal data
      const data = [
        -2.5, -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, 2.5,
        -2, -1, 0, 1, 2, -1.5, -0.5, 0.5, 1.5,
      ];
      const result = analyzeDistribution(data);

      expect(result.skewness).toBeCloseTo(0, 1);
      expect(result.histogram.bins.length).toBeGreaterThan(0);
      expect(result.histogram.counts.length).toBeGreaterThan(0);
    });

    it("should detect skewed distribution", () => {
      // Right-skewed data
      const data = [1, 1, 1, 2, 2, 2, 2, 3, 3, 4, 5, 10, 20];
      const result = analyzeDistribution(data);

      expect(result.skewness).toBeGreaterThan(0);
    });

    it("should create correct number of histogram bins", () => {
      const data = Array.from({ length: 100 }, () => Math.random() * 100);
      const result = analyzeDistribution(data, 10);

      expect(result.histogram.bins.length).toBe(11); // 10 bins = 11 edges
      expect(result.histogram.counts.length).toBe(10);
    });

    it("should throw error for insufficient data", () => {
      expect(() => analyzeDistribution([1, 2])).toThrow();
    });
  });
});
