"use client";
import Script from "next/script";
import { useState } from "react";
type SDK = (options: { mode: "sandbox" }) => {
  checkout: (options: {
    paymentSessionId: string;
    redirectTarget: "_self";
  }) => Promise<{ error?: { message: string } } | undefined>;
};
export default function Page() {
  const [error, setError] = useState("");
  async function open() {
    const session = sessionStorage.getItem("banglatrack-checkout");
    const api = (window as Window & { Cashfree?: SDK }).Cashfree;
    if (!session || !api) {
      setError("Return to your purchase to start checkout.");
      return;
    }
    sessionStorage.removeItem("banglatrack-checkout");
    try {
      const result = await api({ mode: "sandbox" }).checkout({
        paymentSessionId: session,
        redirectTarget: "_self",
      });
      if (result?.error) setError(result.error.message);
    } catch {
      setError("Cashfree sandbox checkout is unavailable.");
    }
  }
  return (
    <main className="help-page form-stack">
      <h1>Cashfree sandbox checkout</h1>
      <Script
        src="https://sdk.cashfree.com/js/v3/cashfree.js"
        onReady={() => {
          void open();
        }}
        onError={() => setError("Cashfree could not load.")}
      />
      <p role="status">{error || "Opening secure checkout…"}</p>
      <a href="/purchases">Purchase history</a>
    </main>
  );
}
