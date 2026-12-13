"use client";
import { useState } from "react";
import type { Directory } from "@/lib/directory";
import { birbhumLocalities, sourceChecked } from "@/data/birbhum-localities";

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
  const [id, setId] = useState(initialArea ?? 0);
  const area = pilotAreas.find((a) => a.id === id);
  const locality = birbhumLocalities.find((entry) => entry.id === id);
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
      <h3>Who represents my area?</h3>
      <label>
        Choose your locality or pilot ward / village
        <select value={id} onChange={(e) => setId(Number(e.target.value))}>
          <option value={0}>Select a Birbhum locality</option>
          <optgroup label="Rampurhat representative pilot">
            {pilotAreas.map((a) => (
              <option key={a.id} value={a.id}>{a.title}</option>
            ))}
          </optgroup>
          {(["Subdivision", "Development block", "Municipality"] as const).map((kind) => (
            <optgroup key={kind} label={kind}>
              {birbhumLocalities.filter((entry) => entry.kind === kind).map((entry) => (
                <option key={entry.id} value={entry.id}>{entry.name}{entry.subdivision ? " · " + entry.subdivision : ""}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      {locality && (
        <article aria-live="polite">
          <small>{locality.kind}</small>
          <h4>{locality.name}</h4>
          <p>{locality.subdivision ? locality.subdivision + " subdivision · " : ""}Birbhum</p>
          {locality.pin && <p>Municipal office PIN · {locality.pin}</p>}
          <p><a href={locality.source}>Official district directory</a> · Source accessed {sourceChecked}</p>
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
