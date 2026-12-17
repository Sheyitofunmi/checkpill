import { createHmac, timingSafeEqual } from "node:crypto";

/*
  Checks that a request really came from Twilio, with the X-Twilio-Signature header.
  Twilio signs the full URL, followed by every POST parameter (name then value) sorted by name,
  with HMAC-SHA1 and the account's auth token, then base64.
  https://www.twilio.com/docs/usage/security#validating-requests
*/

function sign(authToken: string, url: string, params: Record<string, string>): string {
  const data = Object.keys(params)
    .sort()
    .reduce((acc, key) => acc + key + params[key], url);
  return createHmac("sha1", authToken).update(data, "utf8").digest("base64");
}

function same(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/**
 * True when the signature matches one of the URLs the request may have been signed with.
 * The WebSocket upgrade may be signed with its wss:// or https:// form, so both can be passed.
 */
export function isFromTwilio(
  authToken: string,
  signature: string | null,
  urls: string[],
  params: Record<string, string> = {},
): boolean {
  if (!signature || !authToken) return false;
  return urls.some((url) => same(sign(authToken, url, params), signature));
}
