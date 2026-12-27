/** Result of loading data from the CaterPro server. */
export type LoadResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

/** Result of a mutation on the CaterPro server. */
export type MutationResult<T> =
  | { ok: true; data: T | null }
  | { ok: false; error: string };
