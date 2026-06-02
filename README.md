# intuit-oauth

A tiny, **static** site that serves the policy pages Intuit's production app
assessment requires, and provides a one-time OAuth flow to mint QuickBooks
Online tokens for a **private** Littlejohn Partners integration.

There is **no backend and no authentication** on this site by design:

- The pages are static (GitHub Pages). The **Client Secret is never present here.**
- The authorization flow returns a single-use `code` to `callback.html`, which
  simply displays it. The `code` is useless without the Client Secret.
- The actual `code` → token exchange runs **locally** via `exchange.mjs`, where
  the Client Secret stays on the operator's machine.

## Pages (for the Intuit Developer form)

Hosted at `https://littlejohnpartners.github.io/intuit-oauth/`

| Intuit field | Value |
|---|---|
| Host domain | `littlejohnpartners.github.io` |
| Launch URL | `https://littlejohnpartners.github.io/intuit-oauth/` |
| Connect/Reconnect URL | `https://littlejohnpartners.github.io/intuit-oauth/connect.html` |
| Disconnect URL | `https://littlejohnpartners.github.io/intuit-oauth/disconnect.html` |
| Privacy Policy URL | `https://littlejohnpartners.github.io/intuit-oauth/privacy.html` |
| EULA URL | `https://littlejohnpartners.github.io/intuit-oauth/eula.html` |
| **Redirect URI** (register in app) | `https://littlejohnpartners.github.io/intuit-oauth/callback.html` |

## Getting tokens

1. Register the Redirect URI above in your Intuit app (Keys & credentials).
2. Open the **Connect** page, enter your Client ID, pick the environment, authorize.
3. Copy the `code` and `realmId` shown on the callback page.
4. Run the local exchange (Client Secret stays local):

   ```bash
   QUICKBOOKS_CLIENT_ID=... \
   QUICKBOOKS_CLIENT_SECRET=... \
   node exchange.mjs <code> <realmId>
   ```

5. Put the printed **refresh token** + **realm ID** into the MCP server's `.env`.
