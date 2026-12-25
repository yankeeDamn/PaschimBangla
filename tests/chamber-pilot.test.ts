import test from "node:test";
import assert from "node:assert/strict";
import { isCashfreeSandboxConfigured, isChamberPilotEmail } from "../src/lib/chamber-pilot";
test("Chamber pilot allowlist matches exact normalized emails only", () => {
  const allowlist = "Pilot@Example.com, second@example.com ";
  assert.equal(isChamberPilotEmail("pilot@example.com", allowlist), true);
  assert.equal(isChamberPilotEmail(" SECOND@example.com ", allowlist), true);
  assert.equal(isChamberPilotEmail("other@example.com", allowlist), false);
  assert.equal(isChamberPilotEmail("pilot@example.com.attacker.invalid", allowlist), false);
  assert.equal(isChamberPilotEmail(null, allowlist), false);
  assert.equal(isChamberPilotEmail("pilot@example.com", ""), false);
});
test("Cashfree remains pending unless both sandbox credentials are configured", () => {
  assert.equal(isCashfreeSandboxConfigured({}), false);
  assert.equal(isCashfreeSandboxConfigured({ CASHFREE_SANDBOX_APP_ID: "app" }), false);
  assert.equal(isCashfreeSandboxConfigured({ CASHFREE_SANDBOX_SECRET: "secret" }), false);
  assert.equal(isCashfreeSandboxConfigured({ CASHFREE_SANDBOX_APP_ID: " app ", CASHFREE_SANDBOX_SECRET: " secret " }), true);
  assert.equal(isCashfreeSandboxConfigured({ CASHFREE_SANDBOX_APP_ID: " ", CASHFREE_SANDBOX_SECRET: "secret" }), false);
});
