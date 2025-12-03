/**
 * Zod schemas for time series tools
 */

import { z } from "zod";

export const acfInputSchema = z.object({
  data: z
    .array(z.number())
    .min(10, "Data array must have at least 10 elements for ACF analysis")
    .describe("Time series data array"),
  maxLag: z
    .number()
    .int()
    .min(1)
    .optional()
    .describe("Maximum lag to compute (default: min(n-1, 10*log10(n)))"),
});

export const pacfInputSchema = z.object({
  data: z
    .array(z.number())
    .min(10, "Data array must have at least 10 elements for PACF analysis")
    .describe("Time series data array"),
  maxLag: z
    .number()
    .int()
    .min(1)
    .optional()
    .describe("Maximum lag to compute (default: min(n-1, 10*log10(n)))"),
});

export const decomposeInputSchema = z.object({
  data: z
    .array(z.number())
    .min(4, "Data array must have at least 4 elements")
    .describe("Time series data array"),
  period: z
    .number()
    .int()
    .min(2)
    .describe("Seasonal period (e.g., 12 for monthly data with yearly seasonality)"),
  model: z
    .enum(["additive", "multiplicative"])
    .default("additive")
    .describe("Decomposition model type (default: additive)"),
});

export const arimaInputSchema = z.object({
  data: z
    .array(z.number())
    .min(20, "Data array must have at least 20 elements for ARIMA")
    .describe("Time series data array"),
  p: z
    .number()
    .int()
    .min(0)
    .max(10)
    .describe("AR order (autoregressive)"),
  d: z
    .number()
    .int()
    .min(0)
    .max(2)
    .describe("Differencing order"),
  q: z
    .number()
    .int()
    .min(0)
    .max(10)
    .describe("MA order (moving average)"),
  forecast: z
    .number()
    .int()
    .min(1)
    .max(100)
    .default(10)
    .describe("Number of periods to forecast (default: 10)"),
});

export const sarimaxInputSchema = z.object({
  data: z
    .array(z.number())
    .min(24, "Data array must have at least 24 elements for SARIMAX")
    .describe("Time series data array"),
  p: z
    .number()
    .int()
    .min(0)
    .max(10)
    .describe("AR order (autoregressive)"),
  d: z
    .number()
    .int()
    .min(0)
    .max(2)
    .describe("Differencing order"),
  q: z
    .number()
    .int()
    .min(0)
    .max(10)
    .describe("MA order (moving average)"),
  seasonalP: z
    .number()
    .int()
    .min(0)
    .max(5)
    .describe("Seasonal AR order"),
  seasonalD: z
    .number()
    .int()
    .min(0)
    .max(2)
    .describe("Seasonal differencing order"),
  seasonalQ: z
    .number()
    .int()
    .min(0)
    .max(5)
    .describe("Seasonal MA order"),
  seasonalPeriod: z
    .number()
    .int()
    .min(2)
    .describe("Seasonal period (e.g., 12 for monthly)"),
  forecast: z
    .number()
    .int()
    .min(1)
    .max(100)
    .default(10)
    .describe("Number of periods to forecast (default: 10)"),
});

export type ACFInput = z.infer<typeof acfInputSchema>;
export type PACFInput = z.infer<typeof pacfInputSchema>;
export type DecomposeInput = z.infer<typeof decomposeInputSchema>;
export type ARIMAInput = z.infer<typeof arimaInputSchema>;
export type SARIMAXInput = z.infer<typeof sarimaxInputSchema>;
