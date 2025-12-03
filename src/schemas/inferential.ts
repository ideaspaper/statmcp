/**
 * Zod schemas for inferential statistics tools
 */

import { z } from "zod";

export const tTestOneInputSchema = z.object({
  data: z
    .array(z.number())
    .min(2, "Data array must have at least 2 elements")
    .describe("Sample data array"),
  mu: z.number().describe("Hypothesized population mean"),
  alpha: z
    .number()
    .min(0.001)
    .max(0.5)
    .default(0.05)
    .describe("Significance level (default: 0.05)"),
});

export const tTestTwoInputSchema = z.object({
  data1: z
    .array(z.number())
    .min(2, "First data array must have at least 2 elements")
    .describe("First sample data array"),
  data2: z
    .array(z.number())
    .min(2, "Second data array must have at least 2 elements")
    .describe("Second sample data array"),
  alpha: z
    .number()
    .min(0.001)
    .max(0.5)
    .default(0.05)
    .describe("Significance level (default: 0.05)"),
  equalVariance: z
    .boolean()
    .default(false)
    .describe("Assume equal variances (default: false, uses Welch's t-test)"),
});

export const tTestPairedInputSchema = z.object({
  data1: z
    .array(z.number())
    .min(2, "First data array must have at least 2 elements")
    .describe("First paired sample data array"),
  data2: z
    .array(z.number())
    .min(2, "Second data array must have at least 2 elements")
    .describe("Second paired sample data array (must be same length as data1)"),
  alpha: z
    .number()
    .min(0.001)
    .max(0.5)
    .default(0.05)
    .describe("Significance level (default: 0.05)"),
});

export const anovaInputSchema = z.object({
  groups: z
    .array(z.array(z.number()).min(2, "Each group must have at least 2 elements"))
    .min(2, "At least 2 groups are required")
    .describe("Array of groups, each group is an array of numeric values"),
  alpha: z
    .number()
    .min(0.001)
    .max(0.5)
    .default(0.05)
    .describe("Significance level (default: 0.05)"),
});

export const chiSquareInputSchema = z.object({
  observed: z
    .array(z.number().min(0))
    .min(2, "Observed array must have at least 2 elements")
    .describe("Array of observed frequencies"),
  expected: z
    .array(z.number().min(0))
    .optional()
    .describe("Array of expected frequencies (if not provided, assumes uniform distribution)"),
  alpha: z
    .number()
    .min(0.001)
    .max(0.5)
    .default(0.05)
    .describe("Significance level (default: 0.05)"),
});

export const correlationInputSchema = z.object({
  x: z
    .array(z.number())
    .min(3, "X array must have at least 3 elements")
    .describe("First variable array"),
  y: z
    .array(z.number())
    .min(3, "Y array must have at least 3 elements")
    .describe("Second variable array (must be same length as x)"),
  alpha: z
    .number()
    .min(0.001)
    .max(0.5)
    .default(0.05)
    .describe("Significance level (default: 0.05)"),
});

export type TTestOneInput = z.infer<typeof tTestOneInputSchema>;
export type TTestTwoInput = z.infer<typeof tTestTwoInputSchema>;
export type TTestPairedInput = z.infer<typeof tTestPairedInputSchema>;
export type AnovaInput = z.infer<typeof anovaInputSchema>;
export type ChiSquareInput = z.infer<typeof chiSquareInputSchema>;
export type CorrelationInput = z.infer<typeof correlationInputSchema>;
