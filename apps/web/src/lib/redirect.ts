// Only same-site paths are allowed as post-login destinations (no open redirects)
export const safeRedirect = (from: string | null | undefined, fallback = "/") =>
  from && from.startsWith("/") && !from.startsWith("//") && !from.startsWith("/\\")
    ? from
    : fallback;
