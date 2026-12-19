"use client";
import { useState } from "react";
import type { Directory } from "@/lib/directory";
import { sourceChecked } from "@/data/birbhum-localities";
import { civicLocalities, deepSourceAccessed, localityChildren, localityPath } from "@/data/birbhum-deep-localities";

export const pilotAreas = [
  {
    id: 1,
    title: "Rampurhat Municipality · Ward 1",
    role: "Ward councillor",
    name: "Astam Mondal",
    office: "Rampurhat Municipality",
    email: "rampurhat.mun@gmail.com",
    url: "https://rampurhatmunicipality.in/councilors.html",
  },
  {
    id: 2,
    title: "Chakaipur · Kusumba Gram Panchayat",
    role: "Gram panchayat pradhan",
    name: "Sahajadi Safeda Begum",
    office: "Kusumba GP office, Chakaipur, Rampurhat I",
    email: "kusumbagp.007@gmail.com",
    url: "https://www.birbhumdprdo.in/gpprofile?a_id=108886",
  },
];
export function LocalDirectory({
  data,
  districtId,
  initialArea,
}: {
  data: Directory;
  districtId: number;
  initialArea?: number;
}) {
  const [query,setQuery]=useState("");
  const matches=(value:string)=>value.toLowerCase().includes(query.trim().toLowerCase());
  const [id, setId] = useState(initialArea ?? 0);
  const area = pilotAreas.find((a) => a.id === id);
  const locality = civicLocalities.find((entry) => entry.id === id);
  const children = locality ? localityChildren(locality.id) : [];
  const mla = data.mlas.find(
    (m) => m.district_id === districtId && m.constituency_no === 291,
  );
  const station = data.stations.find(
    (s) => s.district_id === districtId && s.station_name === "Rampurhat",
  );
  return (
    <section
      className="drawer-content form-stack"
      aria-label="Local representatives"
    >
      <h3>Who represents my area? · আমার এলাকার প্রতিনিধি</h3>
      <label>Search recorded locality or office PIN<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Village, ward, block or municipality"/></label>
      <p>PIN matches identify recorded offices only, not electoral jurisdictions.</p>
      <details className="office-card"><summary>District administration — official directory snapshot</summary>{[["District Magistrate","Dhaval Jain"],["ADM (Land Revenue)","Shubham Aggarwal"],["ADM (General)","Kaushik Chattopadhyay"],["ADM (Zilla Parishad)","Prasenjit Ghosh"],["ADM (Development)","Bulbul Bakchi"],["SDO Rampurhat","Rathod Ashwin Babusingh"],["SDO Sadar","Debdulal Biswas"],["SDO Bolpur","Nirmita Saha"]].map(([role,name])=><p key={role}><strong>{role}</strong> · {name}</p>)}<a href="https://birbhum.gov.in/divisions/district-administration/">Official directory</a> · Accessed 19 Dec 2026. Confirm before relying on officeholder details.</details>
      <label>
        Choose your locality or pilot ward / village
        <select value={id} onChange={(e) => setId(Number(e.target.value))}>
          <option value={0}>Select a Birbhum locality</option>
          <optgroup label="Rampurhat representative pilot">
            {pilotAreas.filter(a=>matches(a.title)).map((a) => (
              <option key={a.id} value={a.id}>{a.title}</option>
            ))}
          </optgroup>
          {(["Subdivision", "Development block", "Municipality", "Gram panchayat", "Municipal ward", "Village"] as const).map((kind) => (
            <optgroup key={kind} label={kind}>
              {civicLocalities.filter((entry) => entry.kind === kind && (matches(localityPath(entry).map(part=>part.name).join(" / ")) || ("pin" in entry && !!entry.pin && matches(String(entry.pin))))).map((entry) => (
                <option key={entry.id} value={entry.id}>{localityPath(entry).map((part) => part.name).join(" / ")}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      <a className="text-link" href={"/services" + (locality ? "?locality=" + locality.id : id === 1 ? "?locality=2001" : id === 2 ? "?locality=3001" : "")}>Find government offices and public services for this area</a>
      {locality && (
        <article aria-live="polite">
          <small>{locality.kind}</small>
          <h4>{locality.name}</h4>
          <nav aria-label="Administrative hierarchy" className="form-stack">
            <small>Birbhum</small>
            {localityPath(locality).map((part) => (
              <button key={part.id} type="button" className="text-link" disabled={part.id === locality.id} onClick={() => setId(part.id)}>{part.kind} · {part.name}</button>
            ))}
          </nav>
          {"pin" in locality && locality.pin && <p>Municipal office PIN · {locality.pin}</p>}
          <p><a href={locality.source}>Official source directory</a> · Source accessed {"parentId" in locality ? deepSourceAccessed : sourceChecked}</p>
          {children.length > 0 && (
            <label>Browse within {locality.name}
              <select value="" onChange={(e) => { if (e.target.value) setId(Number(e.target.value)); }}>
                <option value="">Select a child locality</option>
                {children.map((child) => <option key={child.id} value={child.id}>{child.name} · {child.kind}</option>)}
              </select>
            </label>
          )}
          {locality.id === 2001 && <button type="button" className="text-link" onClick={() => setId(1)}>Open existing Ward 1 representative pilot</button>}
          {locality.id === 3001 && <button type="button" className="text-link" onClick={() => setId(2)}>Open existing Chakaipur representative pilot</button>}
          <p>Village coverage is a limited pilot. Other municipal ward directories are not yet indexed.</p>
          <p>Local representative and police jurisdiction mappings are not verified for this entry. Use the district directory and confirm with the relevant office. An office PIN does not establish your jurisdiction.</p>
        </article>
      )}
      {area && (
        <div className="form-stack" aria-live="polite">
          <article>
            <small>{area.role}</small>
            <h4>{area.name}</h4>
            <p>{area.office}</p>
            <a className="text-link" href={"mailto:" + area.email}>
              {area.email}
            </a>
            <p>
              <a href={area.url}>Local authority directory</a> · Checked 14 Dec
              2026
            </p>
          </article>
          <article>
            <small>MP · Birbhum parliamentary constituency</small>
            <h4>Satabdi Roy</h4>
            <a className="text-link" href="mailto:satabdi.roy@mpls.sansad.in">
              Email parliamentary office
            </a>
            <p>
              <a href="https://sansad.in/ls/members/biography/4506">
                Lok Sabha profile
              </a>{" "}
              · Checked 14 Dec 2026
            </p>
          </article>
          {mla && (
            <article>
              <small>
                MLA · {mla.constituency_name} ({mla.constituency_no})
              </small>
              <h4>{mla.mla_name}</h4>
              <p>
                {mla.party} {mla.contact_info}
              </p>
              <a href="https://results.eci.gov.in/">
                Election Commission results
              </a>
            </article>
          )}
          <article>
            <small>Police and investigating officer</small>
            <h4>Rampurhat Police Station</h4>
            {station?.officer_in_charge && (
              <p>OC / IC · {station.officer_in_charge}</p>
            )}
            {(station?.mobile || station?.landline) && (
              <a
                className="text-link"
                href={"tel:" + (station.mobile || station.landline)}
              >
                Call station · {station.mobile || station.landline}
              </a>
            )}
            <p>
              For the duty SI or your assigned investigating officer, give the
              station your GD or FIR reference.
            </p>
            <a href="https://birbhumpolice.wb.gov.in/ps-detail/14">
              Official station directory
            </a>
          </article>
        </div>
      )}
    </section>
  );
}
