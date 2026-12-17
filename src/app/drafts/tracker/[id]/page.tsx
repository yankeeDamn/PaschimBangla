import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { trackers, districts } from "@/db/schema";
import { requirePage } from "@/lib/access";
import { indiaToday } from "@/lib/model";
import { TrackerDraftPreview } from "@/components/tracker-draft-preview";
export default async function Page({params}:{params:Promise<{id:string}>}) {
  const user = await requirePage("CUSTOMER");
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();
  const [row] = await db().select({title:trackers.title,reference:trackers.reference_number,filed:trackers.filed_date,district:districts.name}).from(trackers).innerJoin(districts,eq(trackers.district_id,districts.id)).where(and(eq(trackers.id,id.data),eq(trackers.user_id,user.id))).limit(1);
  if (!row) notFound();
  return <TrackerDraftPreview trackerId={id.data} initial={{authority:"",subject:row.title,records:"",applicant:user.name,address:"",date:indiaToday()}} context={row} />;
}
