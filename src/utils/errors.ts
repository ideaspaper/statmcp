/**
 * Custom error classes for StatsMCP
 */

export enum ErrorCode {
  VALIDATION_ERROR = "VALIDATION_ERROR",
  INSUFFICIENT_DATA = "INSUFFICIENT_DATA",
  INVALID_INPUT = "INVALID_INPUT",
  COMPUTATION_ERROR = "COMPUTATION_ERROR",
  CONVERGENCE_ERROR = "CONVERGENCE_ERROR",
  DIMENSION_MISMATCH = "DIMENSION_MISMATCH",
}

export class StatsError extends Error {
  code: ErrorCode;
  details?: Record<string, unknown>;

  constructor(
    code: ErrorCode,
    message: string,
    details?: Record<string, unknown>
  ) {
    super(message);
    this.name = "StatsError";
    this.code = code;
    this.details = details;
  }

  toJSON() {
    return {
      error: true,
      code: this.code,
      message: this.message,
      details: this.details,
    };
  }
}

export class ValidationError extends StatsError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(ErrorCode.VALIDATION_ERROR, message, details);
    this.name = "ValidationError";
  }
}

export class InsufficientDataError extends StatsError {
  constructor(
    message: string,
    required: number,
    actual: number,
    details?: Record<string, unknown>
  ) {
    super(ErrorCode.INSUFFICIENT_DATA, message, {
      ...details,
      required,
      actual,
    });
    this.name = "InsufficientDataError";
  }
}

export class DimensionMismatchError extends StatsError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(ErrorCode.DIMENSION_MISMATCH, message, details);
    this.name = "DimensionMismatchError";
  }
}

export class ComputationError extends StatsError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(ErrorCode.COMPUTATION_ERROR, message, details);
    this.name = "ComputationError";
  }
}

export class ConvergenceError extends StatsError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(ErrorCode.CONVERGENCE_ERROR, message, details);
    this.name = "ConvergenceError";
  }
}

/**
 * Wraps a function to catch errors and format them consistently
 */
export function wrapError<T>(fn: () => T): T {
  try {
    return fn();
  } catch (error) {
    if (error instanceof StatsError) {
      throw error;
    }
    if (error instanceof Error) {
      throw new ComputationError(error.message);
    }
    throw new ComputationError("An unknown error occurred");
  }
}
