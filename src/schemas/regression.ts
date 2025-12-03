/**
 * Zod schemas for regression tools
 */

import { z } from "zod";

export const linearRegressionInputSchema = z.object({
  x: z
    .array(z.number())
    .min(2, "X array must have at least 2 elements")
    .describe("Independent variable array"),
  y: z
    .array(z.number())
    .min(2, "Y array must have at least 2 elements")
    .describe("Dependent variable array (must be same length as x)"),
});

export const multipleRegressionInputSchema = z.object({
  X: z
    .array(z.array(z.number()))
    .min(2, "X matrix must have at least 2 rows")
    .describe("Matrix of independent variables (each row is an observation, each column is a feature)"),
  y: z
    .array(z.number())
    .min(2, "Y array must have at least 2 elements")
    .describe("Dependent variable array (must match number of rows in X)"),
});

export const polynomialRegressionInputSchema = z.object({
  x: z
    .array(z.number())
    .min(2, "X array must have at least 2 elements")
    .describe("Independent variable array"),
  y: z
    .array(z.number())
    .min(2, "Y array must have at least 2 elements")
    .describe("Dependent variable array (must be same length as x)"),
  degree: z
    .number()
    .int()
    .min(1)
    .max(10)
    .default(2)
    .describe("Polynomial degree (1-10, default: 2)"),
});

export const logisticRegressionInputSchema = z.object({
  X: z
    .array(z.array(z.number()))
    .min(2, "X matrix must have at least 2 rows")
    .describe("Matrix of independent variables (each row is an observation)"),
  y: z
    .array(z.union([z.literal(0), z.literal(1)]))
    .min(2, "Y array must have at least 2 elements")
    .describe("Binary dependent variable array (0 or 1 values only)"),
  learningRate: z
    .number()
    .min(0.0001)
    .max(10)
    .default(0.1)
    .describe("Learning rate for gradient descent (default: 0.1)"),
  iterations: z
    .number()
    .int()
    .min(10)
    .max(100000)
    .default(1000)
    .describe("Number of iterations for gradient descent (default: 1000)"),
});

export type LinearRegressionInput = z.infer<typeof linearRegressionInputSchema>;
export type MultipleRegressionInput = z.infer<typeof multipleRegressionInputSchema>;
export type PolynomialRegressionInput = z.infer<typeof polynomialRegressionInputSchema>;
export type LogisticRegressionInput = z.infer<typeof logisticRegressionInputSchema>;
