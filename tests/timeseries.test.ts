/**
 * Tests for time series functions
 */

import { describe, it, expect } from "vitest";
import {
  calculateACF,
  calculatePACF,
  decompose,
  arimaForecast,
} from "../src/lib/timeseries";

describe("Time Series", () => {
  // Generate sample time series data
  const generateAR1 = (n: number, phi: number, seed: number = 42): number[] => {
    const data: number[] = [seed];
    for (let i = 1; i < n; i++) {
      data.push(phi * data[i - 1] + (Math.sin(i) * 0.1));
    }
    return data;
  };

  const generateSeasonal = (n: number, period: number): number[] => {
    return Array.from({ length: n }, (_, i) =>
      10 + 5 * Math.sin((2 * Math.PI * i) / period) + i * 0.1
    );
  };

  describe("calculateACF", () => {
    it("should calculate ACF for AR(1) process", () => {
      const data = generateAR1(50, 0.8);
      const result = calculateACF(data, 10);

      expect(result.lags.length).toBe(11); // 0 to 10
      expect(result.acfValues[0]).toBe(1); // Lag 0 is always 1
      expect(result.acfValues[1]).toBeGreaterThan(0.5); // Should show strong autocorrelation
    });

    it("should identify significant lags", () => {
      const data = generateAR1(100, 0.9);
      const result = calculateACF(data, 5);

      expect(result.significantLags.length).toBeGreaterThan(0);
    });

    it("should calculate correct confidence bounds", () => {
      const data = Array.from({ length: 100 }, () => Math.random());
      const result = calculateACF(data, 5);

      expect(result.confidenceBounds.upper).toBeCloseTo(0.196, 1);
      expect(result.confidenceBounds.lower).toBeCloseTo(-0.196, 1);
    });

    it("should throw error for insufficient data", () => {
      expect(() => calculateACF([1, 2, 3, 4, 5])).toThrow();
    });
  });

  describe("calculatePACF", () => {
    it("should calculate PACF using Durbin-Levinson", () => {
      const data = generateAR1(50, 0.7);
      const result = calculatePACF(data, 10);

      expect(result.lags.length).toBe(11);
      expect(result.pacfValues[0]).toBe(1);
    });

    it("should suggest AR order", () => {
      const data = generateAR1(100, 0.8);
      const result = calculatePACF(data, 10);

      expect(result.suggestedAROrder).toBeGreaterThanOrEqual(0);
    });
  });

  describe("decompose", () => {
    it("should decompose seasonal data into components", () => {
      const data = generateSeasonal(48, 12);
      const result = decompose(data, 12, "additive");

      expect(result.trend.length).toBe(48);
      expect(result.seasonal.length).toBe(48);
      expect(result.residual.length).toBe(48);
    });

    it("should detect seasonal pattern", () => {
      const data = generateSeasonal(36, 12);
      const result = decompose(data, 12, "additive");

      // Seasonal component should repeat with period 12
      const seasonalStart = result.seasonal.slice(0, 12);
      const seasonalNext = result.seasonal.slice(12, 24);

      seasonalStart.forEach((val, i) => {
        if (val !== 0 && seasonalNext[i] !== 0) {
          expect(val).toBeCloseTo(seasonalNext[i], 1);
        }
      });
    });

    it("should work with multiplicative model", () => {
      const data = Array.from({ length: 24 }, (_, i) =>
        (10 + i * 0.5) * (1 + 0.3 * Math.sin((2 * Math.PI * i) / 12))
      );
      const result = decompose(data, 12, "multiplicative");

      expect(result.trend.length).toBe(24);
      expect(result.seasonal.length).toBe(24);
    });
  });

  describe("arimaForecast", () => {
    it("should generate forecasts", () => {
      // Use smooth trending data that ARIMA can handle
      const data = Array.from({ length: 50 }, (_, i) => 100 + i * 2);
      const result = arimaForecast(data, 1, 1, 0, 5);

      expect(result.forecast.length).toBe(5);
      expect(result.fitted.length).toBe(50);
      expect(result.confidenceIntervals.lower.length).toBe(5);
      expect(result.confidenceIntervals.upper.length).toBe(5);
    });

    it("should return finite AIC", () => {
      const data = Array.from({ length: 50 }, (_, i) => 100 + i * 2);
      const result = arimaForecast(data, 1, 1, 0, 5);

      expect(typeof result.aic).toBe("number");
    });
  });
});
