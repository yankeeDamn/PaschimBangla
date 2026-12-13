import type { Directory } from "@/lib/directory";
import type { CivicLocality } from "@/data/birbhum-deep-localities";
import { representativeMapping, mpDirectory, representativesChecked, delimitationSource, constituencySource, electionSource } from "@/data/birbhum-representatives";

export function Representatives({ locality, data, districtId }: { locality?: CivicLocality; data: Directory; districtId: number }) {
  const mapping = locality ? representativeMapping(locality) : undefined;
  const mla = mapping?.assembly === undefined ? undefined : data.mlas.find((m) => m.district_id === districtId && m.constituency_no === mapping.assembly);
  return (
    <section className="form-stack" aria-label="Elected representatives">
      <h4>Elected representatives · জনপ্রতিনিধি</h4>
      {mapping?.local ? (
        <article>
          <small>{mapping.local.role}{locality?.kind === "Village" ? " · parent gram panchayat" : ""}</small>
          <h4>{mapping.local.name}</h4>
          {mapping.local.officeEmail && <a className="text-link" href={"mailto:" + mapping.local.officeEmail}>Email public office</a>}
          <p><a href={mapping.local.source}>Official local directory</a> · Source accessed {representativesChecked}</p>
          <small>Directory listing; confirm current officeholder with the authority.</small>
        </article>
      ) : locality ? <p>Local councillor or pradhan not yet mapped for this locality.</p> : null}
      {mapping?.assembly !== undefined ? (
        <>
          <article>
            <small>MLA · Assembly constituency {mapping.assembly}</small>
            <h4>{mla?.mla_name ?? "Officeholder not listed in maintained directory"}</h4>
            {mla && <p>{mla.constituency_name} · {mla.party}</p>}
            <p><a href={electionSource}>Election Commission results</a> · Name from maintained BanglaTrack directory</p>
          </article>
          {mapping.mp && <article>
            <small>MP · {mapping.mp.constituency} ({mapping.mp.number})</small>
            <h4>{mapping.mp.name}</h4>
            <a className="text-link" href={"mailto:" + mapping.mp.email}>Email parliamentary office</a>
            <p><a href={mapping.mp.source}>Lok Sabha profile</a> · Source accessed {representativesChecked}</p>
          </article>}
          <p>Constituency reference based on the 2008 delimitation order and historical administrative boundaries. Confirm your current address with the election office; not an address-level determination. <a href={delimitationSource}>Order (copy, pp. 537–538 and 542)</a> · <a href={constituencySource}>Official district constituency list</a></p>
        </>
      ) : (
        <>
          <p>{locality ? "No single assembly constituency mapped for this locality. Select a smaller area or confirm with the election office." : "Choose a locality to see its constituency reference."}</p>
          <small>Parliamentary constituencies serving Birbhum district (not both assigned to your address)</small>
          {mpDirectory.map((mp) => <article key={mp.number}><small>MP · {mp.constituency} ({mp.number})</small><h4>{mp.name}</h4><p><a href={mp.source}>Lok Sabha profile</a> · Source accessed {representativesChecked}</p></article>)}
        </>
      )}
    </section>
  );
}
