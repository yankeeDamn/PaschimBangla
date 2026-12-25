"use client";
import { useState, useRef } from "react";

import { message, request } from "@/lib/client";
export function SandboxCheckout({
  product,
  document,
  enabled = false,
}: {
  product: "DOCUMENT_PACK" | "CHAMBER_PRO";
  enabled?: boolean;
  document?: { trackerId: string; documentKind: string; language: string; draft: string };
}) {
  const [phone, setPhone] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const intent = useRef({ key: "", id: "" });
  if (!enabled) return (
    <section className="office-card form-stack" aria-live="polite">
      <h3>{product === "CHAMBER_PRO" ? "Chamber Pro payment · Pending" : "Document payment · Pending"}</h3>
      <p>Sandbox payment setup is pending. No payment will be requested and no purchase will be created until the payment provider is configured and tested.</p>
      <a href="/purchases">Purchase history</a>
    </section>
  );
  async function pay() {
    setBusy(true);
    setError("");
    try {
      const payload = { product, ...document, phone };
      const key = JSON.stringify(payload);
      if (intent.current.key !== key) intent.current = { key, id: crypto.randomUUID() };
      const order = await request<{ session: string }>("/api/billing", "POST", {
        id: intent.current.id,
        ...payload,
      });
      sessionStorage.setItem("banglatrack-checkout", order.session);
      location.assign("/checkout/sandbox");
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="office-card form-stack print:hidden">
      <h3>
        {product === "CHAMBER_PRO"
          ? "Chamber Pro · ₹799 for one month"
          : "Save this document pack · ₹99"}
      </h3>
      <p>
        Sandbox checkout.{" "}
        {product === "CHAMBER_PRO"
          ? "Renew manually to extend access by one month."
          : "Your purchased copy is saved in purchase history."}
      </p>
      <label>
        Mobile number for Cashfree
        <input type="tel" value={phone} maxLength={10} onChange={(e) => setPhone(e.target.value)} />
      </label>
      <button className="btn primary" disabled={busy || !/^[6-9]\d{9}$/.test(phone)} onClick={pay}>
        {busy ? "Opening…" : "Open sandbox checkout"}
      </button>
      {error && <p role="alert">{error}</p>}
      <a href="/purchases">Purchase history</a>
      <a href="/privacy">Privacy · গোপনীয়তা</a>
    </section>
  );
}
