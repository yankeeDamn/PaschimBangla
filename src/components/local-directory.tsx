"use client";
import { useState } from "react";
import type { Directory } from "@/lib/directory";
import { sourceChecked } from "@/data/birbhum-localities";
import { civicLocalities, deepSourceAccessed, localityChildren, localityPath } from "@/data/birbhum-deep-localities";
import { isElectoralRole, isPoliceRole, missingRoles, recordsForLocality } from "@/lib/representative-coverage";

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
  const district = data.districts.find(d => d.id === districtId);
  const [constituency, setConstituency] = useState("");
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
  const representatives = data.mlas.filter(m => m.district_id === districtId);
  const selectedMla = representatives.find(m => String(m.id) === constituency);
  return (
    <section
      className="drawer-content form-stack"
      aria-label="Local representatives"
    >
      <h3>Who represents my area? · আমার এলাকার প্রতিনিধি</h3>
      <p>Find elected representatives for {district?.name}. Choose your known assembly constituency; locality and PIN alone do not confirm jurisdiction.</p>
      <label>Assembly constituency<select value={constituency} onChange={e => setConstituency(e.target.value)}><option value="">Choose your constituency</option>{representatives.map(m => <option key={m.id} value={m.id}>{m.constituency_name}</option>)}</select></label>
      {selectedMla && <article className="office-card"><small>MLA · {selectedMla.constituency_name}</small><h4>{selectedMla.mla_name || "Name not listed"}</h4><p>{selectedMla.contact_info}</p><a href="https://results.eci.gov.in/">Confirm election records</a></article>}
      {!representatives.length && <p>Assembly records are not yet available for this district.</p>}
      <div className="office-card"><h4>Find other representatives</h4><p>MP, councillor and panchayat pradhan mappings are not available for every locality. Confirm your constituency and local body with official directories.</p><a className="text-link" href="https://sansad.in/ls/members">Lok Sabha members</a><a className="text-link" href="https://sec.wb.gov.in/">State Election Commission</a>{district?.official_portal_url && <a className="text-link" href={district.official_portal_url}>District official directory</a>}</div>
      {district?.slug !== "birbhum" && <a className="text-link" href="/services">Find government offices and public services</a>}
      {district?.slug === "birbhum" && <><label>Search recorded locality or office PIN<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label><p>Office PIN does not establish electoral jurisdiction.</p><a href="https://birbhum.gov.in/divisions/district-administration/">Official district administration directory</a><label>
        Choose your locality or pilot ward / village
        <select value={id} onChange={(e) => setId(Number(e.target.value))}>
          <option value={0}>Choose subdivision, block, municipality, ward or village</option>
          <optgroup label="Rampurhat representative pilot">
            {pilotAreas.filter(a=>a.id===id||matches(a.title)).map((a) => (
              <option key={a.id} value={a.id}>{a.title}</option>
            ))}
          </optgroup>
          {(["Subdivision", "Development block", "Municipality", "Gram panchayat", "Municipal ward", "Village"] as const).map((kind) => (
            <optgroup key={kind} label={kind}>
              {civicLocalities.filter((entry) => entry.kind === kind && (entry.id===id||matches(localityPath(entry).map(part=>part.name).join(" / "))||("pin" in entry && !!entry.pin && matches(String(entry.pin))))).map((entry) => (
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
      {locality && <PublishedRecords locality={locality} published={data.publishedRepresentatives}/>}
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
      )}</>}
    </section>
  );
}

type Published = Directory["publishedRepresentatives"][number];
const roleNames: Record<string, string> = { MLA: "MLA", MP: "MP", Councillor: "Ward councillor", Pradhan: "Gram panchayat pradhan", Sabhapati: "Panchayat samiti sabhapati", BDO: "Block development officer", SDO: "Sub-divisional officer", IC: "Police station in-charge" };
function RecordCard({ record, from }: { record: Published; from?: string }) {
  return (
    <article>
      <small>{roleNames[record.role] ?? record.role} · {record.seat}{from ? " · via " + from : ""}</small>
      <h4>{record.name}</h4>
      {record.contact && <p>{record.contact}</p>}
      <a href={record.source} rel="noreferrer">{record.sourceTitle || "Official evidence"}</a>
      <p>Source checked {record.checked}{record.verifiedOn ? " · Verified " + record.verifiedOn : ""}{record.sourceDated ? " · Source page dated " + record.sourceDated : ""}</p>
      {record.mappingNote && <p role="note">{record.mappingNote}</p>}
      {isPoliceRole(record.role) && <p role="note">Station listing only. Police jurisdiction depends on the exact address; confirm with the station.</p>}
      {isElectoralRole(record.role) && <p role="note">Constituency membership applies only to the locality this record is published for.</p>}
    </article>
  );
}
function PublishedRecords({ locality, published }: { locality: (typeof civicLocalities)[number]; published: readonly Published[] }) {
  const { exact, inherited } = recordsForLocality(locality, published);
  const missing = missingRoles(locality, published);
  return (
    <section className="office-card form-stack" aria-label="Published representative records">
      <h4>Published records for this exact locality</h4>
      {exact.map((r) => <RecordCard key={r.role + r.seat} record={r} />)}
      {!exact.length && <p>No verified record has been published for this exact locality yet.</p>}
      {inherited.length > 0 && <>
        <h4>Administrative offices above this area</h4>
        {inherited.map((r) => <RecordCard key={r.localityId + r.role + r.seat} record={r} from={civicLocalities.find((x) => x.id === r.localityId)?.name} />)}
      </>}
      {missing.length > 0 && <div role="note">
        <h4>Not yet published</h4>
        <ul>{missing.map((role) => <li key={role}>{roleNames[role] ?? role}: no verified record yet</li>)}</ul>
        <p>A missing record means it has not been verified here, not that the post is vacant. Confirm with the relevant office.</p>
      </div>}
    </section>
  );
}
