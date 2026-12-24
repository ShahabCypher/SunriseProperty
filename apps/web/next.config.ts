import type { NextConfig } from "next";

// Where the Express API runs; the browser calls /api on this origin and Next proxies it,
// which keeps the auth cookies first-party
const API_ORIGIN = process.env.API_ORIGIN ?? "http://localhost:3402";

// Vercel cannot proxy to localhost, so a missing API_ORIGIN there would only show up as 404s at runtime
if (process.env.VERCEL && !process.env.API_ORIGIN) {
  throw new Error(
    "API_ORIGIN is not set for this Vercel build; add it in Project Settings → Environment Variables",
  );
}

const nextConfig: NextConfig = {
  reactCompiler: true,
  transpilePackages: ["@sunrise/shared"],
  // Keeps the admin panel out of search engines, redirects and errors included (the API sends its own).
  // robots.txt deliberately doesn't block it: a blocked page can't be read, so its noindex is missed
  headers() {
    return [
      {
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_ORIGIN}/api/:path*` }];
  },
};

export default nextConfig;
