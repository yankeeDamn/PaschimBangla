import { requireApi } from "@/lib/access";
import { endpoint, json, readBody } from "@/lib/http";
import { chamberLedger, postChamberLedgerEntry } from "@/lib/chamber-ledger";
export function GET(){return endpoint(async()=>{const user=await requireApi("CUSTOMER");return json(await chamberLedger(user.id));});}
export function POST(req:Request){return endpoint(async()=>{const user=await requireApi("CUSTOMER");return json(await postChamberLedgerEntry(user.id,user.id,await readBody(req)),201);});}