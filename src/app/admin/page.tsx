import { Admin } from "@/components/admin";
import { requirePage } from "@/lib/access";
import { directory } from "@/lib/directory";
export const metadata = { title: "Super Admin control centre" };
export default async function AdminPage() {
  const user = await requirePage("SUPER_ADMIN");
  return <><nav aria-label="Privacy administration" style={{padding:"12px 20px"}}><a href="/admin/representatives">Representative Management · প্রতিনিধি পরিচালনা</a>{" · "}<a href="/admin/jurisdictions">Jurisdiction Management · অধিক্ষেত্র</a>{" · "}<a href="/admin/privacy">Privacy request queue · গোপনীয়তা</a></nav><Admin initial={await directory()} user={user} /></>;
}
