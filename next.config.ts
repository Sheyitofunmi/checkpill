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

// Ask CheckPill's public agent files. Other agent sites and the challenge's checker read them from their own origin.
const publicAgentFiles = [
  "/agent-manifest.json",
  "/checkpill.network.json",
  "/links.json",
  "/agent-mcp.json",
  "/.well-known/nsdeploy.json",
  "/.well-known/nsdeploy-agent.json",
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
      // Every path but the agent bridge gets the full set, X-Frame-Options: DENY included.
      { source: "/((?!bridge/).*)", headers: securityHeaders },
      {
        // Other agent sites load the bridge in a hidden frame to call CheckPill's public, read-only actions.
        // Only this folder may be framed. Its scripts come from this site only.
        source: "/bridge/:path*",
        headers: [
          ...securityHeaders.filter((header) => header.key !== "X-Frame-Options"),
          {
            key: "Content-Security-Policy",
            value: "default-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors *",
          },
        ],
      },
      ...publicAgentFiles.map((source) => ({
        source,
        headers: [{ key: "Access-Control-Allow-Origin", value: "*" }],
      })),
      {
        // The runtime runs model-written code in this worker. It may load nothing and call nothing.
        source: "/runtime/sandbox-worker.js",
        headers: [
          {
            key: "Content-Security-Policy",
            value: "default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'",
          },
        ],
      },
      {
        // API responses are data, never pages: allow nothing to load or frame them.
        source: "/api/(.*)",
        headers: [{ key: "Content-Security-Policy", value: "default-src 'none'; frame-ancestors 'none'" }],
      },
    ];
  },
};

export default nextConfig;
