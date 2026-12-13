import { ZodError } from "zod";
import { NextResponse } from "next/server";

export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}
export function json(value: unknown, status = 200) {
  return NextResponse.json(value, { status, headers: { "Cache-Control": "private, no-store" } });
}
export function endpoint(fn: () => Promise<Response>): Promise<Response> {
  return fn().catch((error: unknown) => {
    if (error instanceof HttpError) return json({ error: error.message }, error.status);
    if (error instanceof ZodError)
      return json(
        {
          error: error.issues
            .map((i) => (i.path.join(".") || "Input") + " · " + i.message)
            .join("\n"),
        },
        422,
      );
    const e = error as { code?: string; cause?: { code?: string } };
    const code = e?.cause?.code ?? e?.code;
    if (code === "23503")
      return json(
        {
          error:
            "A linked record prevents this change. Check the district, jurisdiction and station. Districts with personal trackers must be retained.",
        },
        409,
      );
    if (code === "23505")
      return json(
        { error: "A record already uses this identifier. Edit the existing entry." },
        409,
      );
    if (code === "40001" || code === "40P01")
      return json(
        { error: "The directory changed during this request. Refresh and try again." },
        409,
      );
    console.error(
      "BanglaTrack request failed",
      code ?? (error instanceof Error ? error.name : "unknown"),
    );
    return json({ error: "The service could not complete the request. Please try again." }, 500);
  });
}
export async function readBody(req: Request, limit = 65536): Promise<unknown> {
  const origin = req.headers.get("origin");
  if (origin && new URL(req.url).origin !== origin && origin !== process.env.APP_ORIGIN)
    throw new HttpError(403, "The request origin is not allowed.");
  if (req.headers.get("sec-fetch-site") === "cross-site")
    throw new HttpError(403, "The request origin is not allowed.");
  if (req.headers.get("content-type")?.split(";")[0].trim() !== "application/json")
    throw new HttpError(415, "Send JSON content.");
  const reader = req.body?.getReader();
  if (!reader) throw new HttpError(400, "A request body is required.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      throw new HttpError(413, "The file or request is too large.");
    }
    chunks.push(value);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new HttpError(400, "The JSON could not be read.");
  }
}
