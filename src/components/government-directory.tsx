"use client";
import { useState } from "react";
import { civicLocalities, localityPath } from "@/data/birbhum-deep-localities";
import { searchOffices, searchServices, sourceAccessed } from "@/data/birbhum-government";
import { subdivisionSource as subdivisionSourceForDisplay } from "@/data/birbhum-localities";

export function GovernmentDirectory({ initialLocality }: { initialLocality?: number }) {
  const [locality, setLocality] = useState<number | undefined>(initialLocality);
  const [officeQuery, setOfficeQuery] = useState("");
  const [serviceQuery, setServiceQuery] = useState("");
  const offices = searchOffices(officeQuery, locality);
  const services = searchServices(serviceQuery);
  return (
    <div className="form-stack">
      <section className="admin-box form-stack" aria-label="Government offices">
        <h2>Government offices · সরকারি দপ্তর</h2>
        <p>Birbhum pilot: choose a locality to find its documented administrative parent offices and district-level contacts. Municipal areas are not assigned a block or subdivision unless documented.</p>
        <label>Choose locality · এলাকা নির্বাচন
          <select value={locality ?? ""} onChange={(e) => setLocality(e.target.value ? Number(e.target.value) : undefined)}>
            <option value="">All Birbhum offices</option>
            {(["Subdivision", "Development block", "Municipality", "Gram panchayat", "Municipal ward", "Village"] as const).map((kind) => (
              <optgroup label={kind} key={kind}>
                {civicLocalities.filter((entry) => entry.kind === kind).map((entry) => <option key={entry.id} value={entry.id}>{localityPath(entry).map((p) => p.name).join(" / ")}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <label>Search office or officer
          <input value={officeQuery} onChange={(e) => setOfficeQuery(e.target.value)} placeholder="BDO Rampurhat I, SDO, পৌরসভা" />
        </label>
        <p role="status">{offices.length} office records</p>
        {offices.map((office) => (
          <article className="office-card" key={office.id}>
            <small>{office.role}</small>
            <h3>{office.area}</h3>
            <p>{office.name ? office.name + " (directory listing)" : "Current officer name not confirmed."}</p>
            {office.address && <p>{office.address}</p>}
            {office.email && <p><a className="text-link" href={"mailto:" + office.email}>{office.email}</a></p>}
            <p><a href={office.source}>Official office directory</a></p>
            <small>{office.sourceDate ? "Source updated " + office.sourceDate + " · " : "Source publication date not shown · "}Accessed {sourceAccessed}. Confirm the current officer and service jurisdiction before visiting.</small>
          </article>
        ))}
        {!offices.length && <p>No matching office. Clear the filter or choose a different locality.</p>}
        <a href={subdivisionSourceForDisplay}>Official subdivision and block structure</a>
      </section>
      <section className="admin-box form-stack" aria-label="Public services">
        <h2>Public services · নাগরিক পরিষেবা</h2>
        <p>Find the appropriate government website or assisted-service centre. BanglaTrack does not collect application documents or submit applications.</p>
        <label>Search services
          <input value={serviceQuery} onChange={(e) => setServiceQuery(e.target.value)} placeholder="Ration, land, birth certificate, জন্ম" />
        </label>
        <p role="status">{services.length} service guides</p>
        {services.map((service) => (
          <article key={service.id} className="office-card">
            <h3>{service.title}</h3>
            <p lang="bn">{service.bengali}</p>
            <p>{service.guidance}</p>
            <p><a className="btn" href={service.url}>Open official service</a></p>
            <small><a href={service.evidence}>Source information</a> · Accessed {sourceAccessed}</small>
          </article>
        ))}
        {!services.length && <p>No matching service. Try another term or ask a Bangla Sahayata Kendra.</p>}
        <p>Apply only on the official portal or through an authorised centre. Never send OTPs, passwords or identity documents to BanglaTrack.</p>
      </section>
    </div>
  );
}
