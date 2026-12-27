/** Load result shared by dashboard pages. `fallback` is true only when
 * demo data may be shown instead (no session / server unreachable, and
 * the caller still checks demoMode()). HTTP errors never fall back. */
export type LoadResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; fallback: boolean };

export type MutationResult<T> =
  | { ok: true; demo: false; data: T | null }
  | { ok: true; demo: true; data: null }
  | { ok: false; demo: false; error: string };
