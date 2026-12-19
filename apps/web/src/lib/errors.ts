import { isAxiosError } from "axios";

// Turns an API/axios error into the most specific message the user can act on
export const getErrorMessage = (
  error: unknown,
  fallback = "Something went wrong. Please try again."
) => {
  if (isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string; errors?: { message: string }[] }
      | undefined;
    if (data?.errors?.[0]?.message) return data.errors[0].message;
    if (data?.message) return data.message;
    return error.response ? fallback : "Network error. Please check your connection and try again.";
  }
  return (error as Error | undefined)?.message || fallback;
};
