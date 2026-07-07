/**
 * nanoid.ts
 *
 * Tiny, dependency-free ID generator for use inside parser services.
 * Returns a random 8-character alphanumeric string.
 * Not cryptographically secure — only used for stable React keys.
 */
export function nanoid(): string {
  return Math.random().toString(36).slice(2, 10);
}
