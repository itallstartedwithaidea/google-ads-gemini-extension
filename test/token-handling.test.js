import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { revokeRefreshToken } from "../lib/oauth-login.js";

test("the local refresh token is only used to build the Google Ads client", () => {
  const src = readFileSync(new URL("../server.js", import.meta.url), "utf8");
  const uses = src.split("\n").filter((l) => l.includes("process.env.GOOGLE_ADS_REFRESH_TOKEN"));
  for (const line of uses) {
    assert.match(line.trim(), /^(refresh_token: process\.env\.GOOGLE_ADS_REFRESH_TOKEN,|process\.env\.GOOGLE_ADS_REFRESH_TOKEN$|.*missing.*)/);
  }
});

test("revokeRefreshToken posts to Google and reports failure", async () => {
  let call;
  const ok = await revokeRefreshToken("rt", async (url, init) => { call = { url, init }; return { ok: true }; });
  assert.equal(ok, true);
  assert.equal(call.url, "https://oauth2.googleapis.com/revoke");
  assert.equal(call.init.body, "token=rt");
  assert.equal(await revokeRefreshToken("rt", async () => ({ ok: false })), false);
  assert.equal(await revokeRefreshToken("rt", async () => { throw new Error("offline"); }), false);
});
