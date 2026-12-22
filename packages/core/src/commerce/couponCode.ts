/** How a typed code is compared: spaces dropped, capitals. */
export function normalizeCode(input: string): string {
  return input.replace(/\s+/g, "").toUpperCase();
}
