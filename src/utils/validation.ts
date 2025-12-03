/**
 * Input validation helpers for StatsMCP
 */

import {
  InsufficientDataError,
  DimensionMismatchError,
  ValidationError,
} from "./errors.js";

/**
 * Validates that an array has at least the specified number of elements
 */
export function validateMinLength(
  data: number[],
  minLength: number,
  paramName = "data"
): void {
  if (data.length < minLength) {
    throw new InsufficientDataError(
      `${paramName} must have at least ${minLength} elements`,
      minLength,
      data.length
    );
  }
}

/**
 * Validates that all elements in an array are finite numbers
 */
export function validateFiniteNumbers(
  data: number[],
  paramName = "data"
): void {
  for (let i = 0; i < data.length; i++) {
    if (!Number.isFinite(data[i])) {
      throw new ValidationError(
        `${paramName} contains non-finite value at index ${i}`,
        { index: i, value: data[i] }
      );
    }
  }
}

/**
 * Validates that two arrays have the same length
 */
export function validateSameLength(
  arr1: number[],
  arr2: number[],
  name1 = "data1",
  name2 = "data2"
): void {
  if (arr1.length !== arr2.length) {
    throw new DimensionMismatchError(
      `${name1} and ${name2} must have the same length`,
      { [name1 + "_length"]: arr1.length, [name2 + "_length"]: arr2.length }
    );
  }
}

/**
 * Validates that a matrix has consistent row lengths
 */
export function validateMatrix(
  matrix: number[][],
  paramName = "matrix"
): void {
  if (matrix.length === 0) {
    throw new ValidationError(`${paramName} cannot be empty`);
  }

  const expectedCols = matrix[0].length;
  for (let i = 0; i < matrix.length; i++) {
    if (matrix[i].length !== expectedCols) {
      throw new DimensionMismatchError(
        `${paramName} has inconsistent row lengths`,
        { row: i, expected: expectedCols, actual: matrix[i].length }
      );
    }
    validateFiniteNumbers(matrix[i], `${paramName}[${i}]`);
  }
}

/**
 * Validates that a value is within a specified range
 */
export function validateRange(
  value: number,
  min: number,
  max: number,
  paramName = "value"
): void {
  if (value < min || value > max) {
    throw new ValidationError(
      `${paramName} must be between ${min} and ${max}`,
      { value, min, max }
    );
  }
}

/**
 * Validates that a value is a positive integer
 */
export function validatePositiveInteger(
  value: number,
  paramName = "value"
): void {
  if (!Number.isInteger(value) || value <= 0) {
    throw new ValidationError(`${paramName} must be a positive integer`, {
      value,
    });
  }
}

/**
 * Validates that a value is a non-negative integer
 */
export function validateNonNegativeInteger(
  value: number,
  paramName = "value"
): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new ValidationError(`${paramName} must be a non-negative integer`, {
      value,
    });
  }
}

/**
 * Validates that all values are binary (0 or 1)
 */
export function validateBinary(data: number[], paramName = "data"): void {
  for (let i = 0; i < data.length; i++) {
    if (data[i] !== 0 && data[i] !== 1) {
      throw new ValidationError(
        `${paramName} must contain only 0 or 1 values`,
        { index: i, value: data[i] }
      );
    }
  }
}

/**
 * Validates that alpha is between 0 and 1
 */
export function validateAlpha(alpha: number): void {
  if (alpha <= 0 || alpha >= 1) {
    throw new ValidationError("alpha must be between 0 and 1 (exclusive)", {
      alpha,
    });
  }
}

/**
 * Validates groups for ANOVA
 */
export function validateGroups(
  groups: number[][],
  minGroups = 2,
  minPerGroup = 2
): void {
  if (groups.length < minGroups) {
    throw new InsufficientDataError(
      `At least ${minGroups} groups are required`,
      minGroups,
      groups.length
    );
  }

  for (let i = 0; i < groups.length; i++) {
    if (groups[i].length < minPerGroup) {
      throw new InsufficientDataError(
        `Group ${i + 1} must have at least ${minPerGroup} observations`,
        minPerGroup,
        groups[i].length
      );
    }
    validateFiniteNumbers(groups[i], `group[${i}]`);
  }
}
