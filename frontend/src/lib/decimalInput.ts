export interface DecimalInputResult {
  valid: boolean;
  value: number | null;
}

const DECIMAL_INPUT_PATTERN = /^\d{1,8}(?:[.,]\d{1,2})?$/;

export function parseDecimalInput(input: string): DecimalInputResult {
  const normalized = input.trim();
  if (!normalized) return { valid: true, value: null };
  if (!DECIMAL_INPUT_PATTERN.test(normalized)) {
    return { valid: false, value: null };
  }

  const value = Number(normalized.replace(",", "."));
  return Number.isFinite(value)
    ? { valid: true, value }
    : { valid: false, value: null };
}
