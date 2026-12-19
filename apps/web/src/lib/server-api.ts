import type { ApiResponse } from "@sunrise/shared";

// Server Components call the API directly (the /api rewrite is for browsers)
const API_ORIGIN = process.env.API_ORIGIN ?? "http://localhost:3402";

type Params = Record<string, string | number | boolean | undefined>;

// Public GET with a short cache, so a cold API start rarely reaches visitors.
// Returns null when the API is down or answers with an error; pages show their empty state.
export async function serverGet<T>(path: string, params: Params = {}, revalidate = 60) {
  const url = new URL(`/api${path}`, API_ORIGIN);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  }
  try {
    const res = await fetch(url, { next: { revalidate } });
    if (!res.ok) return null;
    const body = (await res.json()) as ApiResponse<T>;
    return body.data;
  } catch {
    return null;
  }
}
