// Turns an API/axios error into the most specific message the user can act on
export const getErrorMessage = (
  error,
  fallback = "Something went wrong. Please try again."
) => {
  const data = error?.response?.data;
  if (data?.errors?.[0]?.message) return data.errors[0].message;
  if (data?.message) return data.message;
  if (error?.isAxiosError) {
    return error.response
      ? fallback
      : "Network error. Please check your connection and try again.";
  }
  return error?.message || fallback;
};
