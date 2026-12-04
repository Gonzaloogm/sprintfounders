import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// Where FastAPI runs. The browser only ever talks to the frontend: /api/... is forwarded there.
const backendUrl = process.env.BACKEND_URL ?? "http://localhost:8000";

const nextConfig: NextConfig = {
  cacheComponents: true,
  rewrites: async () => [{ source: "/api/:path*", destination: `${backendUrl}/api/:path*` }],
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// Points next-intl at i18n/request.ts, which loads the messages for each request.
const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
