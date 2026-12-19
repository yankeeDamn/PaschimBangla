import { parliamentaryRepresentatives } from "@/data/parliamentary-representatives";
import { expansionUnits, policePortals, statePoliceIndex } from "@/data/statewide-police";
import { useState } from "react";
import { policeContact, matchesPoliceStation, policeDirectorySource, policeSourceDate, policeSourceAccessed } from "@/data/birbhum-police";
import { PublicSafety } from "./public-safety";
import { Building2, Landmark, Mail, MapPin, Phone, Search, Shield, UsersRound } from "lucide-react";
import { Empty, OfficialLink } from "./common";
import type { Directory, District } from "@/lib/directory";
export function Telephone({ phone }: { phone?: string | null }) {
  if (!phone) return null;
  return (
    <a className="text-link" href={"tel:" + phone.replace(/[^\d+]/g, "")}>
      <Phone size={14} />
      {phone}
    </a>
  );
}
export function Overview({ district: d, data }: { district: District; data: Directory }) {
  return (
    <div className="drawer-content">
      <div className="section-head">
        <Landmark size={17} />
        <h3>District administration</h3>
      </div>
      <dl className="facts">
        <div>
          <dt>Headquarters</dt>
          <dd>{d.hq_town || "Not listed"}</dd>
        </div>
        <div>
          <dt>Division</dt>
          <dd>{d.division}</dd>
        </div>
      </dl>
      <div className="office-card">
        <span className="mini-tag">
          {d.geojson_key === "Kolkata" ? "Collector (Stamp & Revenue)" : "District magistrate"}
        </span>
        <h4>{d.dm_name || "Officer name not listed"}</h4>
        <Telephone phone={d.dm_phone} />
        {d.dm_email && (
          <a className="text-link" href={"mailto:" + d.dm_email}>
            <Mail size={14} />
            {d.dm_email}
          </a>
        )}
        <OfficialLink href={d.official_portal_url}>Official district website</OfficialLink>
      </div>
      <div className="section-head">
        <Building2 size={17} />
        <h3>State government</h3>
      </div>
      {data.state ? (
        <dl className="facts">
          <div>
            <dt>Government in power</dt>
            <dd>{data.state.ruling_party || "Not listed"}</dd>
          </div>
          <div>
            <dt>Chief minister</dt>
            <dd>{data.state.chief_minister || "Not listed"}</dd>
          </div>
          <div>
            <dt>Governor</dt>
            <dd>{data.state.governor || "Not listed"}</dd>
          </div>
        </dl>
      ) : (
        <Empty>State leadership has yet to be added.</Empty>
      )}
    </div>
  );
}
export function Police({
  district: d,
  data,
  initialStation,
}: {
  district: District;
  data: Directory;
  initialStation?: number;
}) {
  const [query, setQuery] = useState("");
  const units = data.jurisdictions.filter((j) => j.district_id === d.id);
  const all = data.stations.filter((s) => s.district_id === d.id);
  return (
    <div className="drawer-content">
      <div className="section-head">
        <Shield size={17} />
        <h3>Police jurisdictions</h3>
      </div>
      {d.slug === "birbhum" && <PublicSafety />}
      <div className="office-card"><h4>Official police resources · সরকারি পুলিশ তথ্য</h4><p>For immediate danger call 112. For financial cyber fraud call 1930. Confirm the correct station with the official police directory.</p><Telephone phone="112"/><Telephone phone="1930"/>{policePortals.filter(p=>p.slug===d.slug).map(p=><p key={p.url}><OfficialLink href={p.url}>{p.name}</OfficialLink></p>)}<OfficialLink href={statePoliceIndex}>West Bengal Police unit index</OfficialLink></div>
      {units.length === 0 && <Empty>Local station records are awaiting verification or database import. Use the official links above.</Empty>}
      <label className="inline-search">
        <Search size={16} />
        <input
          placeholder="Filter stations, officers or office PIN"
          aria-label="Filter stations, officers or office PIN"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      {units.map((u) => {
        const filtered = all
          .filter(
            (s) =>
              s.jurisdiction_id === u.id &&
              matchesPoliceStation(s.station_name, s.pin_codes, s.officer_in_charge, query, d.slug === "birbhum"),
          )
          .sort((a, b) => Number(b.id === initialStation) - Number(a.id === initialStation));
        return (
          <section key={u.id} className="jurisdiction">
            <div className="office-card police-card">
              <span className="mini-tag">{u.head_designation}</span>
              <h4>{u.jurisdiction_name}</h4>
              {expansionUnits.filter(p=>p.slug===d.slug && p.name===u.jurisdiction_name).map(p=><p key={p.url}><OfficialLink href={p.url}>Official station directory</OfficialLink> · Source updated {p.date}; accessed 17 Dec 2026. Confirm current contacts.</p>)}
              <p>{u.officer_name || "Officer name awaiting confirmation"}</p>
              {u.control_room_phone && (
                <div className="contact-row">
                  <small>Control room</small>
                  <Telephone phone={u.control_room_phone} />
                </div>
              )}
              {u.official_email && (
                <a className="text-link" href={"mailto:" + u.official_email}>
                  <Mail size={14} />
                  {u.official_email}
                </a>
              )}
            </div>
            <h4 className="list-heading">
              Police stations <span>{filtered.length}</span>
            </h4>
            {filtered.map((s) => (
              <div
                className={"station-card" + (s.id === initialStation ? " matched" : "")}
                key={s.id}
              >
                <strong>{s.station_name}</strong>
                <p>OC / IC · {s.officer_in_charge || "Confirm with station"}</p>
                {d.slug === "birbhum" && policeContact(s.station_name) && <small>{policeContact(s.station_name)?.kind} · Official directory snapshot {policeSourceDate}</small>}
                {(s.address || s.pin_codes) && (
                  <div className="address">
                    <MapPin size={13} />
                    {[s.address, s.pin_codes].filter(Boolean).join(" · ")}
                  </div>
                )}
                <div className="contacts">
                  <Telephone phone={s.landline} />
                  <Telephone phone={s.mobile} />
                  {d.slug === "birbhum" && policeContact(s.station_name) && <a className="text-link" href={"mailto:" + policeContact(s.station_name)?.email}>Email station office (source snapshot)</a>}
                </div>
                {d.slug === "birbhum" && <p><a href={policeDirectorySource}>Official station directory</a> · Accessed {policeSourceAccessed}</p>}
              </div>
            ))}
            {filtered.length === 0 && (
              <Empty>
                {query
                  ? "No station matches this filter."
                  : "No stations have been listed for this jurisdiction."}
              </Empty>
            )}
          </section>
        );
      })}
    </div>
  );
}
export function Assembly({
  district,
  data,
  match,
}: {
  district: District;
  data: Directory;
  match?: number;
}) {
  const list = data.mlas
    .filter((v) => v.district_id === district.id)
    .sort((a, b) => Number(b.id === match) - Number(a.id === match));
  return (
    <div className="drawer-content">
      <div className="section-head">
        <UsersRound size={17} />
        <h3>Assembly constituencies</h3>
        <span className="count">{list.length}</span>
      </div>
      {list.map((m) => (
        <article className={"assembly-row" + (m.id === match ? " matched" : "")} key={m.id}>
          <span className="ac-no">{String(m.constituency_no).padStart(3, "0")}</span>
          <div>
            <h4>{m.constituency_name}</h4>
            <p>{m.mla_name}</p>
            <small>{m.party}</small>
            {m.contact_info && <p>{m.contact_info}</p>}
          </div>
        </article>
      ))}
      {!list.length && <Empty>No assembly records have been added for {district.name}.</Empty>}
      <details className="office-card"><summary>MP directory · West Bengal (partial coverage)</summary><p>Choose your parliamentary constituency independently. These records are statewide, not mapped to the selected district or locality. Confirm current membership with Digital Sansad.</p>{parliamentaryRepresentatives.map(m=><article key={m.constituency} className="office-card"><h4>{m.constituency}</h4><p>{m.name}</p><small>Profile checked {m.checked}</small><OfficialLink href={m.source}>Official parliamentary profile</OfficialLink></article>)}<OfficialLink href="https://sansad.in/ls/members">Full official member directory</OfficialLink></details>
    </div>
  );
}
