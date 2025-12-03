/**
 * Zod schemas for descriptive statistics tools
 */

import { z } from "zod";

export const summaryInputSchema = z.object({
  data: z
    .array(z.number())
    .min(1, "Data array must have at least 1 element")
    .describe("Array of numeric values to analyze"),
});

export const percentilesInputSchema = z.object({
  data: z
    .array(z.number())
    .min(1, "Data array must have at least 1 element")
    .describe("Array of numeric values"),
  percentiles: z
    .array(z.number().min(0).max(100))
    .default([25, 50, 75])
    .describe("Array of percentiles to calculate (0-100)"),
});

export const distributionInputSchema = z.object({
  data: z
    .array(z.number())
    .min(3, "Data array must have at least 3 elements for distribution analysis")
    .describe("Array of numeric values to analyze"),
  bins: z
    .number()
    .int()
    .min(2)
    .max(100)
    .optional()
    .describe("Number of histogram bins (default: auto-calculated using Sturges' rule)"),
});

export type SummaryInput = z.infer<typeof summaryInputSchema>;
export type PercentilesInput = z.infer<typeof percentilesInputSchema>;
export type DistributionInput = z.infer<typeof distributionInputSchema>;
