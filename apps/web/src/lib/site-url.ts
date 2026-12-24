// The site's public address, used in link previews, the sitemap and robots.txt. Read at build time
const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL = new URL(
  process.env.SITE_URL || (vercelDomain ? `https://${vercelDomain}` : "http://localhost:3000"),
).origin;
