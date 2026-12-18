import { appendFile, writeFile } from "node:fs/promises";
import postal from "../src/data/postal-places.json";
import { officerDirectory } from "../src/data/postal-directory";
import { expansionUnits, policePortals } from "../src/data/statewide-police";

async function main() {
  const sources = new Set([
    ...postal.map(g=>g.source), ...Object.values(officerDirectory),
    ...expansionUnits.map(u=>u.url), ...policePortals.map(u=>u.url),
  ].map(value=>value.split("#")[0]));
  const pending = [...sources].sort();
  const results: {source:string; result:string}[] = [];
  async function probe() {
    for (let source=pending.shift(); source; source=pending.shift()) {
      let result = "Check manually";
      try {
        const response = await fetch(source, {method:"HEAD", redirect:"manual", signal:AbortSignal.timeout(8000)});
        result = response.ok ? "Reachable" : "Review HTTP "+response.status;
      } catch { result = "Review connection"; }
      results.push({source,result});
    }
  }
  await Promise.all([probe(),probe(),probe()]);
  results.sort((a,b)=>a.source.localeCompare(b.source));
  const attention=results.filter(row=>row.result!=="Reachable");
  await writeFile("directory-source-status.json",JSON.stringify({checkedAt:new Date().toISOString(),results},null,2));
  if(process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY,
    "## Official source availability\n"+results.length+" sources checked, "+attention.length+" require manual review. Availability does not verify a contact or posting.\n"+
    attention.map(r=>"- "+r.result+" · "+r.source).join("\n"));
  if(attention.length) process.exitCode=1;
}
main().catch(err=>{console.error(err);process.exitCode=1;});
