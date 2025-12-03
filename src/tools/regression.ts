/**
 * Regression tools for MCP
 */

import {
  linearRegressionInputSchema,
  multipleRegressionInputSchema,
  polynomialRegressionInputSchema,
  logisticRegressionInputSchema,
} from "../schemas/regression.js";
import {
  linearRegression,
  multipleRegression,
  polynomialRegression,
  logisticRegression,
} from "../lib/regression.js";
import type { ToolDefinition } from "../types/index.js";

export const regressionTools: ToolDefinition[] = [
  {
    name: "regression_linear",
    description:
      "Perform simple linear regression (y = mx + b) on two variables. Returns slope, intercept, R-squared value, and the equation string.",
    inputSchema: {
      type: "object",
      properties: {
        x: {
          type: "array",
          items: { type: "number" },
          description: "Independent variable array (minimum 2 elements)",
        },
        y: {
          type: "array",
          items: { type: "number" },
          description: "Dependent variable array (must be same length as x)",
        },
      },
      required: ["x", "y"],
    },
    handler: async (args: unknown) => {
      const input = linearRegressionInputSchema.parse(args);
      return linearRegression(input.x, input.y);
    },
  },
  {
    name: "regression_multiple",
    description:
      "Perform multiple linear regression with multiple independent variables. Returns coefficients for each variable, intercept, R-squared, adjusted R-squared, and residuals.",
    inputSchema: {
      type: "object",
      properties: {
        X: {
          type: "array",
          items: {
            type: "array",
            items: { type: "number" },
          },
          description: "Matrix of independent variables (each row is an observation, each column is a feature)",
        },
        y: {
          type: "array",
          items: { type: "number" },
          description: "Dependent variable array (must match number of rows in X)",
        },
      },
      required: ["X", "y"],
    },
    handler: async (args: unknown) => {
      const input = multipleRegressionInputSchema.parse(args);
      return multipleRegression(input.X, input.y);
    },
  },
  {
    name: "regression_polynomial",
    description:
      "Perform polynomial regression (y = a + bx + cx^2 + ...). Returns coefficients, R-squared value, and the equation string. Supports degrees 1-10.",
    inputSchema: {
      type: "object",
      properties: {
        x: {
          type: "array",
          items: { type: "number" },
          description: "Independent variable array",
        },
        y: {
          type: "array",
          items: { type: "number" },
          description: "Dependent variable array (must be same length as x)",
        },
        degree: {
          type: "number",
          description: "Polynomial degree (1-10, default: 2)",
        },
      },
      required: ["x", "y"],
    },
    handler: async (args: unknown) => {
      const input = polynomialRegressionInputSchema.parse(args);
      return polynomialRegression(input.x, input.y, input.degree);
    },
  },
  {
    name: "regression_logistic",
    description:
      "Perform binary logistic regression using gradient descent. Returns coefficients (including intercept), accuracy, and confusion matrix (TP, TN, FP, FN). Target variable must be binary (0 or 1).",
    inputSchema: {
      type: "object",
      properties: {
        X: {
          type: "array",
          items: {
            type: "array",
            items: { type: "number" },
          },
          description: "Matrix of independent variables (each row is an observation)",
        },
        y: {
          type: "array",
          items: { type: "number", enum: [0, 1] },
          description: "Binary dependent variable array (0 or 1 values only)",
        },
        learningRate: {
          type: "number",
          description: "Learning rate for gradient descent (default: 0.1)",
        },
        iterations: {
          type: "number",
          description: "Number of iterations for gradient descent (default: 1000)",
        },
      },
      required: ["X", "y"],
    },
    handler: async (args: unknown) => {
      const input = logisticRegressionInputSchema.parse(args);
      return logisticRegression(input.X, input.y, input.learningRate, input.iterations);
    },
  },
];
