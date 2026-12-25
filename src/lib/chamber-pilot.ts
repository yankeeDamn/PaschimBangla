type PaymentEnvironment = { CASHFREE_SANDBOX_APP_ID?: string; CASHFREE_SANDBOX_SECRET?: string };
export function isChamberPilotEmail(email: string | null | undefined, allowlist = process.env.CHAMBER_PILOT_OWNER_EMAILS ?? "") {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  const allowed = new Set(allowlist.split(",").map(value => value.trim().toLowerCase()).filter(Boolean));
  return allowed.has(normalized);
}
export function isCashfreeSandboxConfigured(
  env: PaymentEnvironment = {
    CASHFREE_SANDBOX_APP_ID: process.env.CASHFREE_SANDBOX_APP_ID,
    CASHFREE_SANDBOX_SECRET: process.env.CASHFREE_SANDBOX_SECRET,
  },
) {
  return Boolean(env.CASHFREE_SANDBOX_APP_ID?.trim() && env.CASHFREE_SANDBOX_SECRET?.trim());
}
