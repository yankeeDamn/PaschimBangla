import { requireApi } from "@/lib/access";
import { endpoint } from "@/lib/http";
import { chamber, csvCell } from "@/lib/chamber";
export function GET() {
  return endpoint(async () => {
    const { people, matters } = await chamber((await requireApi("CUSTOMER")).id);
    const names = new Map(people.map((p) => [p.id, p.name]));
    const rows = [
      ["Client", "Case", "Status", "Hearing date (India)", "Case notes"],
      ...matters.map((m) => [
        names.get(m.client) ?? "",
        m.title,
        m.status,
        m.hearing ?? "",
        m.notes,
      ]),
    ];
    return new Response("\uFEFF" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n"), {
      headers: {
        "Content-Type": "text/csv;charset=utf-8",
        "Cache-Control": "private, no-store",
        "Content-Disposition": 'attachment; filename="chamber-case-log.csv"',
      },
    });
  });
}
