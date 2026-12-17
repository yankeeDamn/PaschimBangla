import { z } from "zod";
import { endpoint, HttpError, json } from "@/lib/http";
import { reconcile, verifySignature } from "@/lib/billing";
export function POST(req: Request) {
  return endpoint(async () => {
    const reader = req.body?.getReader();
    if (!reader) throw new HttpError(400, "Missing event.");
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 65536) {
        await reader.cancel();
        throw new HttpError(413, "Event too large.");
      }
      chunks.push(value);
    }
    const raw = Buffer.concat(chunks).toString("utf8");
    if (
      !verifySignature(
        raw,
        req.headers.get("x-webhook-timestamp") ?? "",
        req.headers.get("x-webhook-signature") ?? "",
        process.env.CASHFREE_SANDBOX_SECRET ?? "",
      )
    )
      throw new HttpError(403, "Invalid signature.");
    const event = JSON.parse(raw);
    if (event.type === "PAYMENT_SUCCESS_WEBHOOK")
      await reconcile(z.uuid().parse(event.data?.order?.order_id));
    return json({ received: true });
  });
}
