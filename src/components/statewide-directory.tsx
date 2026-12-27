"use client";
import kolkataStations from "@/data/kolkata-police.json";
import { useState } from "react";
import { administrationContact } from "@/data/administration";
import { officerDirectory } from "@/data/postal-directory";
import { districtSeed } from "@/data/districts";
import { expansionUnits, policePortals } from "@/data/statewide-police";

export function StatewideDirectory() {
  const [slug, setSlug] = useState("birbhum");
  const [search, setSearch] = useState("");
  const district = districtSeed.find(row => row.slug === slug)!;
  const q = search.trim().toLowerCase();
  const units = expansionUnits.filter(unit => unit.slug === slug);
  const kolkata = slug === "kolkata" ? kolkataStations.filter(s=>s.name.toLowerCase().includes(q)) : [];
  return <section className="admin-box form-stack">
    <h2>Statewide official directories</h2>
    <article className="office-card" aria-label="West Bengal Police state department">
      <small>STATE-LEVEL LAW ENFORCEMENT · পশ্চিমবঙ্গ পুলিশ</small>
      <h3>West Bengal Police</h3>
      <p>State police department and statewide police-unit directory. Use the official portal to identify the correct district, commissionerate or police unit for your area.</p>
      <p><a href="https://wbpolice.gov.in/" target="_blank" rel="noopener noreferrer">West Bengal Police official website ↗</a></p>
      <p><a href="https://x.com/WBPolice" target="_blank" rel="noopener noreferrer">@WBPolice · Official X profile ↗</a></p>
      <p><a href="https://www.wbpolice.gov.in/wbp/Common/WBP_Viewunitlist.aspx?IsOthers=False" target="_blank" rel="noopener noreferrer">Statewide police unit and station directory ↗</a></p>
      <p><a href="https://birbhumpolice.wb.gov.in/PublicGrievanceCell" target="_blank" rel="noopener noreferrer">Birbhum Police public grievance cell ↗</a></p>
      <small>Department website and official unit directory are the primary sources. Social profile links are provided for reference; verify the profile before tagging. For emergencies, call 112.</small>
    </article>
    <label>District<select value={slug} onChange={e=>{setSlug(e.target.value);setSearch("");}}>
      {districtSeed.map(d=><option key={d.slug} value={d.slug}>{d.name}</option>)}</select></label>
    <a href={district.official_portal_url}>{district.name} district administration</a>
    <p>District administration desk · {administrationContact(district.name)}</p>
    <a href={officerDirectory[district.name]}>Check the official office directory ↗</a>
    <a href="https://sansad.in/ls/members">Find your Lok Sabha representative by constituency</a>
    <a href="https://www.indiapost.gov.in/locate-postoffice">Look up a PIN or post office with India Post</a>
    {policePortals.filter(p=>p.slug===slug).map(p=><a key={p.url} href={p.url}>{p.name} · official directory</a>)}
    <label>Find a listed police station<input value={search} onChange={e=>setSearch(e.target.value)} /></label>
    {kolkata.length>0 && <details open={q?true:undefined}><summary>Kolkata Police commissionerate ({kolkata.length})</summary>
      <p>Commissionerate jurisdiction can cross district boundaries. The listed numbers are the published officer-in-charge landlines.</p>
      {kolkata.map(s=><p key={s.name}>{s.name}{s.phone && " · "+s.phone}{s.email && <> · <a href={"mailto:"+s.email}>{s.email}</a></>}{!s.phone&&!s.email && " · Check the official directory for contact details."}</p>)}
      <a href="https://kolkatapolice.gov.in/units/">Official units directory · checked 18 December 2026</a></details>}
    {units.map(unit=>{
      const stations=unit.stations.filter(([name])=>name.toLowerCase().includes(q));
      return stations.length>0 && <details key={unit.name} open={q?true:undefined}><summary>{unit.name} ({stations.length})</summary>
        {stations.map(([name,phone])=><p key={name}>{name}{phone && " · "+phone}</p>)}
        <a href={unit.url}>Official source · {unit.date}</a></details>;
    })}
    {!kolkata.length && !units.some(u=>u.stations.some(([name])=>name.toLowerCase().includes(q))) && <p>No matching station in the local records. Use the official district directory above.</p>}
  </section>;
}
