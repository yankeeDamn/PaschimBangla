import {requireApi} from "@/lib/access";
import {endpoint} from "@/lib/http";
import {chamberReportCsv} from "@/lib/chamber-reports";
export function GET(){return endpoint(async()=>{const user=await requireApi("CUSTOMER");const csv=await chamberReportCsv(user.id);return new Response(csv,{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":"attachment; filename=chamber-report.csv","Cache-Control":"private, no-store"}});});}