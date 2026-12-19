const LINE_BREAK_PATTERN = /[\r\n\u2028\u2029]/;
const SINGLE_LINE_CONTROL_PATTERN = /[\x00-\x1f\x7f\u2028\u2029]/g;
const MULTILINE_CONTROL_PATTERN = /[\x00-\x09\x0b\x0c\x0e-\x1f\x7f\u2028\u2029]/g;

export function hasLineBreak(value: string): boolean {
  return LINE_BREAK_PATTERN.test(value);
}

export function sanitizeSingleLine(value: string): string {
  return value.replace(SINGLE_LINE_CONTROL_PATTERN, " ").replace(/\s+/g, " ").trim();
}

export function sanitizeMessage(value: string): string {
  return value.replace(/\r\n?/g, "\n").replace(MULTILINE_CONTROL_PATTERN, "").trim();
}
