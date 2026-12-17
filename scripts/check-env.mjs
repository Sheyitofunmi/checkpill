// Checks environment variables before a build. It prints names only, never values.
// Strict mode fails the build on a problem. It is on for Vercel production builds,
// and anywhere you set CHECK_ENV_STRICT=1 (do that on other hosts). Otherwise it only warns.

const strict = process.env.VERCEL_ENV === "production" || process.env.CHECK_ENV_STRICT === "1";
const problems = [];

const value = (name) => process.env[name]?.trim() ?? "";

// 1. Site address.
const siteUrl = value("NEXT_PUBLIC_SITE_URL");
if (!siteUrl) {
  problems.push("NEXT_PUBLIC_SITE_URL is not set. Use your live address, for example https://example.com");
} else if (!/^https:\/\/[^\s/]+\/?$/.test(siteUrl)) {
  problems.push("NEXT_PUBLIC_SITE_URL looks wrong. Use https and no path, for example https://example.com");
}

// 2. Anything starting with NEXT_PUBLIC_ is sent to the browser. Secrets must never use it.
// This is a safety net that goes by name and by well-known key formats. Still review each one by hand.
// AUTH does not match AUTHOR: Vercel sets NEXT_PUBLIC_VERCEL_GIT_COMMIT_AUTHOR_NAME itself.
const secretName = /(SECRET|TOKEN|PASSWORD|PASSWD|PRIVATE|CREDENTIAL|API_?KEY|_SK(_|$)|AUTH(?!OR)|SIGNING)/;
const secretValue = /^(sk_(live|test)_|rk_(live|test)_|ghp_|github_pat_|xox[abp]-|AKIA|-----BEGIN)/;
for (const [name, raw] of Object.entries(process.env)) {
  if (!name.startsWith("NEXT_PUBLIC_")) continue;
  if (secretName.test(name) || secretValue.test(raw ?? "")) {
    problems.push(`${name} looks like a secret, but NEXT_PUBLIC_ variables are public. Rename it.`);
  }
}

const list = (items) => items.map((item) => `  - ${item}`).join("\n");

if (problems.length === 0) {
  console.log("Environment check passed.");
} else {
  console.error(`${strict ? "Environment check failed" : "Environment check warnings"}:\n${list(problems)}`);
  if (strict) process.exit(1);
}
