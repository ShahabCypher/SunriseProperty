import type { ApiResponse } from "@sunrise/shared";

// Server Components call the API directly (the /api rewrite is for browsers)
const API_ORIGIN = process.env.API_ORIGIN ?? "http://localhost:3402";

type Params = Record<string, string | number | boolean | undefined>;

// Public GET with a short cache, so a cold API start rarely reaches visitors.
// Returns null only when the API says there is no such thing. Everything else throws, so a page
// never claims a listing was removed when it just couldn't be loaded.
export async function serverGet<T>(
  path: string,
  params: Params = {},
  revalidate = 60,
): Promise<T | null> {
  const url = new URL(`/api${path}`, API_ORIGIN);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  }
  const res = await fetch(url, { next: { revalidate } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`The API answered ${res.status} for ${path}`);
  const body = (await res.json()) as ApiResponse<T>;
  return body.data;
}
