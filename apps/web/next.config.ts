import type { NextConfig } from "next";

// Where the Express API runs; the browser calls /api on this origin and Next proxies it,
// which keeps the auth cookies first-party
const API_ORIGIN = process.env.API_ORIGIN ?? "http://localhost:3402";

const nextConfig: NextConfig = {
  reactCompiler: true,
  transpilePackages: ["@sunrise/shared"],
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_ORIGIN}/api/:path*` }];
  },
};

export default nextConfig;
