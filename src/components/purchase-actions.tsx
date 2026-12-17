"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { message, request } from "@/lib/client";
export function PurchaseActions({ id, paid }: { id: string; paid: boolean }) {
  const router = useRouter(),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <div className="print:hidden">
      {paid ? (
        <button className="btn" onClick={() => window.print()}>
          Print / Save as PDF
        </button>
      ) : (
        <button
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              const r = await request<{ state: string }>("/api/billing", "PATCH", { id });
              setError(r.state === "PENDING" ? "Payment is still pending." : "");
              router.refresh();
            } catch (e) {
              setError(message(e));
            } finally {
              setBusy(false);
            }
          }}
        >
          Check sandbox payment
        </button>
      )}
      {error && <p role="status">{error}</p>}
    </div>
  );
}
