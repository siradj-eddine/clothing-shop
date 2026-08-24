import { AxiosError } from 'axios';

/**
 * Pull a human-readable message out of an API error.
 *
 * The Django views answer with `{ "error": "..." }`, DRF's own failures use
 * `{ "detail": "..." }`, and serializer validation returns
 * `{ "<field>": ["..."] }`. The cart and product pages used to read
 * `data.message`, which none of those shapes has, so every failure showed the
 * generic fallback instead of the real reason.
 */
export function getErrorMessage(error: unknown, fallback: string): string {
  const data = (error as AxiosError<any>)?.response?.data;

  if (typeof data === 'string' && data.trim()) return data;

  if (data && typeof data === 'object') {
    const direct = data.error ?? data.detail ?? data.message;
    if (typeof direct === 'string' && direct.trim()) return direct;

    for (const value of Object.values(data)) {
      if (typeof value === 'string' && value.trim()) return value;
      if (Array.isArray(value) && typeof value[0] === 'string' && value[0].trim()) {
        return value[0];
      }
    }
  }

  return fallback;
}

/** True when the server says the row is gone, so the caller should resync. */
export function isNotFound(error: unknown): boolean {
  return (error as AxiosError)?.response?.status === 404;
}
