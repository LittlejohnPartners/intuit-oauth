#!/usr/bin/env node
/**
 * Local, one-time authorization-code -> token exchange for QuickBooks Online.
 *
 * The Client Secret NEVER leaves your machine. Run this AFTER completing the
 * browser authorization flow and copying the `code` + `realmId` shown on the
 * callback page.
 *
 * Usage:
 *   QUICKBOOKS_CLIENT_ID=... \
 *   QUICKBOOKS_CLIENT_SECRET=... \
 *   QUICKBOOKS_REDIRECT_URI=https://littlejohnpartners.github.io/intuit-oauth/callback.html \
 *   node exchange.mjs <authorization_code> <realm_id>
 *
 * Requires Node 18+ (uses global fetch). Prints the access token, refresh token,
 * and realm ID. Copy the refresh token + realm ID into the MCP server's .env.
 */

const [, , code, realmId] = process.argv;
const clientId = process.env.QUICKBOOKS_CLIENT_ID;
const clientSecret = process.env.QUICKBOOKS_CLIENT_SECRET;
const redirectUri = process.env.QUICKBOOKS_REDIRECT_URI
  || "https://littlejohnpartners.github.io/intuit-oauth/callback.html";

if (!code || !realmId) {
  console.error("Usage: node exchange.mjs <authorization_code> <realm_id>");
  process.exit(1);
}
if (!clientId || !clientSecret) {
  console.error("Set QUICKBOOKS_CLIENT_ID and QUICKBOOKS_CLIENT_SECRET in the environment.");
  process.exit(1);
}

const TOKEN_ENDPOINT = "https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer";
const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

const body = new URLSearchParams({
  grant_type: "authorization_code",
  code,
  redirect_uri: redirectUri,
});

const res = await fetch(TOKEN_ENDPOINT, {
  method: "POST",
  headers: {
    Authorization: `Basic ${basic}`,
    "Content-Type": "application/x-www-form-urlencoded",
    Accept: "application/json",
  },
  body,
});

const text = await res.text();
if (!res.ok) {
  console.error(`Token exchange failed (HTTP ${res.status}):`);
  console.error(text);
  process.exit(1);
}

const tok = JSON.parse(text);
console.log("\n✓ Success. Tokens below.\n");
console.log("REFRESH TOKEN (put in MCP .env as QUICKBOOKS_REFRESH_TOKEN):");
console.log("  " + tok.refresh_token);
console.log("\nREALM ID (put in MCP .env as QUICKBOOKS_REALM_ID):");
console.log("  " + realmId);
console.log("\nAccess token (short-lived, the MCP server will refresh this automatically):");
console.log("  " + tok.access_token);
console.log(`\nAccess token expires in: ${tok.expires_in}s | Refresh token expires in: ${tok.x_refresh_token_expires_in}s`);
