/**
 * Inferential statistics tools for MCP
 */

import {
  tTestOneInputSchema,
  tTestTwoInputSchema,
  tTestPairedInputSchema,
  anovaInputSchema,
  chiSquareInputSchema,
  correlationInputSchema,
} from "../schemas/inferential.js";
import {
  tTestOneSample,
  tTestTwoSample,
  tTestPaired,
  anovaOneWay,
  chiSquareTest,
  pearsonCorrelation,
} from "../lib/inferential.js";
import type { ToolDefinition } from "../types/index.js";

export const inferentialTools: ToolDefinition[] = [
  {
    name: "stats_ttest_one",
    description:
      "Perform a one-sample t-test to determine if the sample mean differs significantly from a hypothesized population mean. Returns t-statistic, p-value, degrees of freedom, confidence interval, and interpretation.",
    inputSchema: {
      type: "object",
      properties: {
        data: {
          type: "array",
          items: { type: "number" },
          description: "Sample data array (minimum 2 elements)",
        },
        mu: {
          type: "number",
          description: "Hypothesized population mean to test against",
        },
        alpha: {
          type: "number",
          description: "Significance level (default: 0.05)",
        },
      },
      required: ["data", "mu"],
    },
    handler: async (args: unknown) => {
      const input = tTestOneInputSchema.parse(args);
      return tTestOneSample(input.data, input.mu, input.alpha);
    },
  },
  {
    name: "stats_ttest_two",
    description:
      "Perform a two-sample independent t-test (Welch's t-test by default) to compare means of two independent samples. Returns t-statistic, p-value, degrees of freedom, confidence interval for the difference, and interpretation.",
    inputSchema: {
      type: "object",
      properties: {
        data1: {
          type: "array",
          items: { type: "number" },
          description: "First sample data array (minimum 2 elements)",
        },
        data2: {
          type: "array",
          items: { type: "number" },
          description: "Second sample data array (minimum 2 elements)",
        },
        alpha: {
          type: "number",
          description: "Significance level (default: 0.05)",
        },
        equalVariance: {
          type: "boolean",
          description: "Assume equal variances (default: false, uses Welch's t-test)",
        },
      },
      required: ["data1", "data2"],
    },
    handler: async (args: unknown) => {
      const input = tTestTwoInputSchema.parse(args);
      return tTestTwoSample(input.data1, input.data2, input.alpha, input.equalVariance);
    },
  },
  {
    name: "stats_ttest_paired",
    description:
      "Perform a paired t-test to compare means of two related samples (e.g., before/after measurements on the same subjects). Returns t-statistic, p-value, degrees of freedom, mean difference, and interpretation.",
    inputSchema: {
      type: "object",
      properties: {
        data1: {
          type: "array",
          items: { type: "number" },
          description: "First paired sample data array",
        },
        data2: {
          type: "array",
          items: { type: "number" },
          description: "Second paired sample data array (must be same length as data1)",
        },
        alpha: {
          type: "number",
          description: "Significance level (default: 0.05)",
        },
      },
      required: ["data1", "data2"],
    },
    handler: async (args: unknown) => {
      const input = tTestPairedInputSchema.parse(args);
      return tTestPaired(input.data1, input.data2, input.alpha);
    },
  },
  {
    name: "stats_anova",
    description:
      "Perform a one-way ANOVA to test if there are significant differences between the means of three or more groups. Returns F-statistic, p-value, degrees of freedom (between and within), and interpretation.",
    inputSchema: {
      type: "object",
      properties: {
        groups: {
          type: "array",
          items: {
            type: "array",
            items: { type: "number" },
          },
          description: "Array of groups, each group is an array of numeric values (minimum 2 groups, each with minimum 2 elements)",
        },
        alpha: {
          type: "number",
          description: "Significance level (default: 0.05)",
        },
      },
      required: ["groups"],
    },
    handler: async (args: unknown) => {
      const input = anovaInputSchema.parse(args);
      return anovaOneWay(input.groups, input.alpha);
    },
  },
  {
    name: "stats_chi_square",
    description:
      "Perform a chi-square goodness of fit test to determine if observed frequencies differ significantly from expected frequencies. If expected frequencies are not provided, assumes uniform distribution.",
    inputSchema: {
      type: "object",
      properties: {
        observed: {
          type: "array",
          items: { type: "number" },
          description: "Array of observed frequencies (minimum 2 categories)",
        },
        expected: {
          type: "array",
          items: { type: "number" },
          description: "Array of expected frequencies (optional, assumes uniform if not provided)",
        },
        alpha: {
          type: "number",
          description: "Significance level (default: 0.05)",
        },
      },
      required: ["observed"],
    },
    handler: async (args: unknown) => {
      const input = chiSquareInputSchema.parse(args);
      return chiSquareTest(input.observed, input.expected, input.alpha);
    },
  },
  {
    name: "stats_correlation",
    description:
      "Calculate Pearson correlation coefficient between two variables with significance testing. Returns correlation coefficient (r), r-squared, p-value, and interpretation of the correlation strength.",
    inputSchema: {
      type: "object",
      properties: {
        x: {
          type: "array",
          items: { type: "number" },
          description: "First variable array (minimum 3 elements)",
        },
        y: {
          type: "array",
          items: { type: "number" },
          description: "Second variable array (must be same length as x)",
        },
        alpha: {
          type: "number",
          description: "Significance level (default: 0.05)",
        },
      },
      required: ["x", "y"],
    },
    handler: async (args: unknown) => {
      const input = correlationInputSchema.parse(args);
      return pearsonCorrelation(input.x, input.y, input.alpha);
    },
  },
];
