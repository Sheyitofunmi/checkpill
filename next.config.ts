import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/*
  Headers for every response. The Content Security Policy for pages is set per request in proxy.ts.
  Never loosen one of these to make something work. Fix the cause.
*/
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  // Browsers must use https for two years. Not sent in development, where the site runs on http.
  // Add "; includeSubDomains" only once every subdomain of your domain works on https.
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000" }]),
];

const nextConfig: NextConfig = {
  // Do not tell the world which framework this is.
  poweredByHeader: false,
  experimental: {
    // Server Actions (the contact form) refuse bodies over this size. The default is 1 MB.
    serverActions: { bodySizeLimit: "100kb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      {
        // API responses are data, never pages: allow nothing to load or frame them.
        source: "/api/(.*)",
        headers: [{ key: "Content-Security-Policy", value: "default-src 'none'; frame-ancestors 'none'" }],
      },
    ];
  },
};

export default nextConfig;
