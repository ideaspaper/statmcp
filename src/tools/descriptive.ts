/**
 * Descriptive statistics tools for MCP
 */

import {
  summaryInputSchema,
  percentilesInputSchema,
  distributionInputSchema,
} from "../schemas/descriptive.js";
import {
  calculateSummary,
  calculatePercentiles,
  analyzeDistribution,
} from "../lib/descriptive.js";
import type { ToolDefinition } from "../types/index.js";

export const descriptiveTools: ToolDefinition[] = [
  {
    name: "stats_summary",
    description:
      "Calculate comprehensive descriptive statistics for a dataset. Returns count, mean, median, mode, standard deviation, variance, min, max, range, quartiles (Q1, Q2, Q3), interquartile range (IQR), skewness, and kurtosis.",
    inputSchema: {
      type: "object",
      properties: {
        data: {
          type: "array",
          items: { type: "number" },
          description: "Array of numeric values to analyze",
        },
      },
      required: ["data"],
    },
    handler: async (args: unknown) => {
      const input = summaryInputSchema.parse(args);
      return calculateSummary(input.data);
    },
  },
  {
    name: "stats_percentiles",
    description:
      "Calculate specific percentiles for a dataset. By default calculates 25th, 50th, and 75th percentiles. Custom percentiles can be specified as an array of values from 0 to 100.",
    inputSchema: {
      type: "object",
      properties: {
        data: {
          type: "array",
          items: { type: "number" },
          description: "Array of numeric values",
        },
        percentiles: {
          type: "array",
          items: { type: "number", minimum: 0, maximum: 100 },
          description: "Array of percentiles to calculate (0-100), default: [25, 50, 75]",
        },
      },
      required: ["data"],
    },
    handler: async (args: unknown) => {
      const input = percentilesInputSchema.parse(args);
      return calculatePercentiles(input.data, input.percentiles);
    },
  },
  {
    name: "stats_distribution",
    description:
      "Analyze the distribution of a dataset. Returns skewness, kurtosis, Jarque-Bera normality test results, and histogram data with bin counts.",
    inputSchema: {
      type: "object",
      properties: {
        data: {
          type: "array",
          items: { type: "number" },
          description: "Array of numeric values to analyze (minimum 3 elements)",
        },
        bins: {
          type: "number",
          description: "Number of histogram bins (2-100, default: auto-calculated using Sturges' rule)",
        },
      },
      required: ["data"],
    },
    handler: async (args: unknown) => {
      const input = distributionInputSchema.parse(args);
      return analyzeDistribution(input.data, input.bins);
    },
  },
];
