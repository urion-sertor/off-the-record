import type { NumericSummary } from './types';

export function computeNumericSummary(values: readonly number[]): NumericSummary | null {
  if (values.length === 0) {
    return null;
  }

  const sorted = [...values].sort((a, b) => a - b);
  const count = sorted.length;
  const min = sorted[0];
  const max = sorted[count - 1];
  if (min === undefined || max === undefined) {
    return null;
  }

  let sum = 0;
  for (const val of sorted) {
    sum += val;
  }
  const mean = sum / count;

  const mid = Math.floor(count / 2);
  let median: number;
  if (count % 2 === 1) {
    median = sorted[mid] ?? mean;
  } else {
    const left = sorted[mid - 1] ?? mean;
    const right = sorted[mid] ?? mean;
    median = (left + right) / 2;
  }

  return { count, mean, median, min, max };
}

export function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function computeMean(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  let sum = 0;
  for (const val of values) {
    sum += val;
  }
  return sum / values.length;
}

export function subtractNullable(a: number | null | undefined, b: number | null | undefined): number | null {
  if (a === null || a === undefined || b === null || b === undefined) {
    return null;
  }
  return a - b;
}
