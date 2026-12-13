export async function request<T>(url: string, method = "GET", body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    credentials: "same-origin",
    cache: "no-store",
    ...(body === undefined
      ? {}
      : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
  });
  if (res.status === 401 && !url.startsWith("/api/auth/")) {
    location.assign("/login");
    throw new Error("Your session has ended.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "The request failed. Try again.");
  return data as T;
}
export function message(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong. Try again.";
}
