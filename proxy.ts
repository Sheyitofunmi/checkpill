import { NextResponse, type NextRequest } from "next/server";

/*
  Content Security Policy with a fresh nonce on every request.
  Only scripts that carry this request's nonce may run, so an injected inline script is blocked.
  Next.js reads the nonce from the header and adds it to its own scripts.
  Cost: every page is rendered per request (see `await connection()` in app/layout.tsx).
  Loading something from another site (analytics, images, fonts)? Add its origin below.
*/
export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const isDev = process.env.NODE_ENV === "development";

  // Ask CheckPill calls the AI provider the visitor picks, with the visitor's own key. Only these providers.
  const aiProviders = [
    "https://api.otari.ai",
    "https://eu.api.otari.ai",
    "https://otari.ai",
    "https://openrouter.ai",
    "https://api.openai.com",
    "https://api.anthropic.com",
    "https://api.groq.com",
  ].join(" ");

  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    // Styles keep 'unsafe-inline'. Radix parts set inline styles and its scroll lock adds a <style> tag
    // without a nonce. Injected CSS cannot run code; the risk is restyled or hidden content.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
    `connect-src 'self' ${aiProviders}${isDev ? " ws:" : ""}`,
    // The agent runtime runs model-written code in a worker served from this site (public/runtime).
    "worker-src 'self'",
    "frame-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  matcher: [
    {
      // Pages only. API routes, static files and the agent files get their headers from next.config.ts.
      source: "/((?!api|_next/static|_next/image|favicon.ico|runtime/|bridge/|\\.well-known/|site\\.js|site-actions\\.js|checkpill-reads\\.js|agent-manifest\\.json|checkpill\\.network\\.json|checkpill\\.hocon|links\\.json|agent-mcp\\.json).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
