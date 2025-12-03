/**
 * Time series tools for MCP
 */

import {
  acfInputSchema,
  pacfInputSchema,
  decomposeInputSchema,
  arimaInputSchema,
  sarimaxInputSchema,
} from "../schemas/timeseries.js";
import {
  calculateACF,
  calculatePACF,
  decompose,
  arimaForecast,
  sarimaxForecast,
} from "../lib/timeseries.js";
import type { ToolDefinition } from "../types/index.js";

export const timeseriesTools: ToolDefinition[] = [
  {
    name: "ts_acf",
    description:
      "Calculate the Autocorrelation Function (ACF) for time series data. Returns ACF values for each lag, 95% confidence bounds, and identifies statistically significant lags.",
    inputSchema: {
      type: "object",
      properties: {
        data: {
          type: "array",
          items: { type: "number" },
          description: "Time series data array (minimum 10 elements)",
        },
        maxLag: {
          type: "number",
          description: "Maximum lag to compute (default: min(n-1, 10*log10(n)))",
        },
      },
      required: ["data"],
    },
    handler: async (args: unknown) => {
      const input = acfInputSchema.parse(args);
      return calculateACF(input.data, input.maxLag);
    },
  },
  {
    name: "ts_pacf",
    description:
      "Calculate the Partial Autocorrelation Function (PACF) for time series data using the Durbin-Levinson algorithm. Returns PACF values, confidence bounds, and suggests AR order based on significant values.",
    inputSchema: {
      type: "object",
      properties: {
        data: {
          type: "array",
          items: { type: "number" },
          description: "Time series data array (minimum 10 elements)",
        },
        maxLag: {
          type: "number",
          description: "Maximum lag to compute (default: min(n-1, 10*log10(n)))",
        },
      },
      required: ["data"],
    },
    handler: async (args: unknown) => {
      const input = pacfInputSchema.parse(args);
      return calculatePACF(input.data, input.maxLag);
    },
  },
  {
    name: "ts_decompose",
    description:
      "Perform seasonal decomposition of time series data using moving average method. Separates data into trend, seasonal, and residual components. Supports additive and multiplicative models.",
    inputSchema: {
      type: "object",
      properties: {
        data: {
          type: "array",
          items: { type: "number" },
          description: "Time series data array",
        },
        period: {
          type: "number",
          description: "Seasonal period (e.g., 12 for monthly data with yearly seasonality)",
        },
        model: {
          type: "string",
          enum: ["additive", "multiplicative"],
          description: "Decomposition model type (default: additive)",
        },
      },
      required: ["data", "period"],
    },
    handler: async (args: unknown) => {
      const input = decomposeInputSchema.parse(args);
      return decompose(input.data, input.period, input.model);
    },
  },
  {
    name: "ts_arima",
    description:
      "Fit an ARIMA(p,d,q) model and generate forecasts. Returns fitted values, forecasted values with 95% confidence intervals, and AIC for model comparison. Requires minimum 20 data points.",
    inputSchema: {
      type: "object",
      properties: {
        data: {
          type: "array",
          items: { type: "number" },
          description: "Time series data array (minimum 20 elements)",
        },
        p: {
          type: "number",
          description: "AR order (autoregressive component, 0-10)",
        },
        d: {
          type: "number",
          description: "Differencing order (0-2)",
        },
        q: {
          type: "number",
          description: "MA order (moving average component, 0-10)",
        },
        forecast: {
          type: "number",
          description: "Number of periods to forecast (default: 10)",
        },
      },
      required: ["data", "p", "d", "q"],
    },
    handler: async (args: unknown) => {
      const input = arimaInputSchema.parse(args);
      return arimaForecast(input.data, input.p, input.d, input.q, input.forecast);
    },
  },
  {
    name: "ts_sarimax",
    description:
      "Fit a Seasonal ARIMA (SARIMAX) model with seasonal components and generate forecasts. Includes both regular (p,d,q) and seasonal (P,D,Q,s) parameters. Returns fitted values, forecasts with confidence intervals, and AIC.",
    inputSchema: {
      type: "object",
      properties: {
        data: {
          type: "array",
          items: { type: "number" },
          description: "Time series data array (minimum 24 elements)",
        },
        p: {
          type: "number",
          description: "AR order (0-10)",
        },
        d: {
          type: "number",
          description: "Differencing order (0-2)",
        },
        q: {
          type: "number",
          description: "MA order (0-10)",
        },
        seasonalP: {
          type: "number",
          description: "Seasonal AR order (0-5)",
        },
        seasonalD: {
          type: "number",
          description: "Seasonal differencing order (0-2)",
        },
        seasonalQ: {
          type: "number",
          description: "Seasonal MA order (0-5)",
        },
        seasonalPeriod: {
          type: "number",
          description: "Seasonal period (e.g., 12 for monthly data)",
        },
        forecast: {
          type: "number",
          description: "Number of periods to forecast (default: 10)",
        },
      },
      required: ["data", "p", "d", "q", "seasonalP", "seasonalD", "seasonalQ", "seasonalPeriod"],
    },
    handler: async (args: unknown) => {
      const input = sarimaxInputSchema.parse(args);
      return sarimaxForecast(
        input.data,
        input.p,
        input.d,
        input.q,
        input.seasonalP,
        input.seasonalD,
        input.seasonalQ,
        input.seasonalPeriod,
        input.forecast
      );
    },
  },
];
