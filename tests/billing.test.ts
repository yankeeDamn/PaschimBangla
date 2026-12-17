import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { verifySignature } from "../src/lib/billing";
test("Cashfree signs the timestamp and exact raw body", () => {
  const timestamp = "1797482277123",
    body = '{"amount":99.00}',
    secret = "fixture";
  const signature = createHmac("sha256", secret)
    .update(timestamp + body)
    .digest("base64");
  assert.ok(verifySignature(body, timestamp, signature, secret));
  assert.equal(verifySignature('{"amount":99}', timestamp, signature, secret), false);
  assert.equal(verifySignature(body, timestamp, "", secret), false);
});
