"use client";

import { useMemo, useState } from "react";
import type { ChamberData } from "@/lib/chamber";
import { indiaToday } from "@/lib/model";

type Props = {
  data: ChamberData;
  onSelectClient: (id: string) => void;
  onSelectCase: (id: string) => void;
};

export function ChamberRecords({ data, onSelectClient, onSelectCase }: Props) {
  const [query, setQuery] = useState("");
  const [caseFilter, setCaseFilter] = useState<"ALL" | "OPEN" | "CLOSED">("ALL");
  const today = indiaToday();
  const normalized = query.trim().toLocaleLowerCase("en-IN");

  const clientById = useMemo(
    () => new Map(data.people.map((person) => [person.id, person])),
    [data.people],
  );
  const filteredCases = data.matters
    .filter((matter) => caseFilter === "ALL" || matter.status === caseFilter)
    .filter((matter) => {
      if (!normalized) return true;
      const clientName = clientById.get(matter.client)?.name ?? "";
      return (matter.title + " " + clientName).toLocaleLowerCase("en-IN").includes(normalized);
    })
    .sort((a, b) => {
      const aDate = a.hearing ?? "9999-12-31";
      const bDate = b.hearing ?? "9999-12-31";
      return aDate.localeCompare(bDate) || a.title.localeCompare(b.title);
    });
  const filteredClients = data.people.filter((person) => {
    if (!normalized) return true;
    return (person.name + " " + (person.phone ?? "")).toLocaleLowerCase("en-IN").includes(normalized);
  });
  const upcoming = data.matters.filter(
    (matter) => matter.status === "OPEN" && matter.hearing && matter.hearing >= today,
  ).length;
  const overdue = data.matters.filter(
    (matter) => matter.status === "OPEN" && matter.hearing && matter.hearing < today,
  ).length;

  return (
    <section className="office-card form-stack" aria-labelledby="case-overview-title">
      <div className="form-stack" style={{ gap: 5 }}>
        <span className="eyebrow">Private casework</span>
        <h2 id="case-overview-title">Case &amp; client overview · মামলা ও মক্কেল</h2>
        <p>Search your chamber records, review hearing dates and open a record in the existing edit form. This view is private to your chamber.</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,145px),1fr))", gap: 10 }}>
        <article style={{ border: "1px solid var(--border,#d9dfd3)", borderRadius: 10, padding: 13 }}>
          <small>Total clients</small><strong style={{ display: "block", fontSize: 24 }}>{data.people.length}</strong>
        </article>
        <article style={{ border: "1px solid var(--border,#d9dfd3)", borderRadius: 10, padding: 13 }}>
          <small>Open cases</small><strong style={{ display: "block", fontSize: 24 }}>{data.matters.filter((matter) => matter.status === "OPEN").length}</strong>
        </article>
        <article style={{ border: "1px solid var(--border,#d9dfd3)", borderRadius: 10, padding: 13 }}>
          <small>Upcoming hearings</small><strong style={{ display: "block", fontSize: 24 }}>{upcoming}</strong>
        </article>
        <article style={{ border: "1px solid var(--border,#d9dfd3)", borderRadius: 10, padding: 13 }}>
          <small>Past dates to review</small><strong style={{ display: "block", fontSize: 24 }}>{overdue}</strong>
        </article>
      </div>
      <label htmlFor="chamber-record-search">Search clients or case titles</label>
      <input
        id="chamber-record-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Enter a client name or case title"
        maxLength={100}
      />
      <div className="form-stack" style={{ gap: 9 }}>
        <div className="row-between" style={{ flexWrap: "wrap" }}>
          <h3>Cases &amp; hearing dates</h3>
          <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span>Show</span>
            <select value={caseFilter} onChange={(event) => setCaseFilter(event.target.value as typeof caseFilter)}>
              <option value="ALL">All cases</option>
              <option value="OPEN">Open only</option>
              <option value="CLOSED">Closed only</option>
            </select>
          </label>
        </div>
        {!filteredCases.length && <p role="status">No cases match this search and filter.</p>}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,240px),1fr))", gap: 10 }}>
          {filteredCases.map((matter) => {
            const person = clientById.get(matter.client);
            const hearingLabel = matter.hearing
              ? matter.hearing < today ? "Past hearing · review" : matter.hearing === today ? "Hearing today" : "Next hearing"
              : "No hearing date";
            return (
              <article key={matter.id} style={{ border: "1px solid var(--border,#d9dfd3)", borderRadius: 10, padding: 13, minWidth: 0 }}>
                <div className="row-between" style={{ alignItems: "flex-start", gap: 8 }}>
                  <strong style={{ overflowWrap: "anywhere" }}>{matter.title}</strong>
                  <span style={{ fontSize: 10, borderRadius: 20, padding: "4px 8px", background: matter.status === "OPEN" ? "#e6efe8" : "#edf0f2", whiteSpace: "nowrap" }}>{matter.status}</span>
                </div>
                <p style={{ marginTop: 8, fontSize: 13 }}>Client: {person?.name ?? "Client record unavailable"}</p>
                <p style={{ marginTop: 4, fontSize: 12, color: matter.hearing && matter.hearing < today && matter.status === "OPEN" ? "#9c342d" : "var(--muted,#647469)" }}>
                  {hearingLabel}{matter.hearing ? " · " + matter.hearing : ""}
                </p>
                <button
                  type="button"
                  className="btn"
                  style={{ marginTop: 10, width: "100%" }}
                  onClick={() => {
                    onSelectCase(matter.id);
                    document.getElementById("chamber-cases")?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                >
                  Open case record
                </button>
              </article>
            );
          })}
        </div>
      </div>
      <div className="form-stack" style={{ gap: 9 }}>
        <h3>Client records</h3>
        {!filteredClients.length && <p role="status">No clients match this search.</p>}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,220px),1fr))", gap: 9 }}>
          {filteredClients.map((person) => {
            const caseCount = data.matters.filter((matter) => matter.client === person.id).length;
            return (
              <article key={person.id} style={{ border: "1px solid var(--border,#d9dfd3)", borderRadius: 10, padding: 12 }}>
                <strong>{person.name}</strong>
                <p style={{ fontSize: 12, color: "var(--muted,#647469)", marginTop: 4 }}>{caseCount} linked {caseCount === 1 ? "case" : "cases"}</p>
                <button
                  type="button"
                  className="btn"
                  style={{ marginTop: 9, width: "100%" }}
                  onClick={() => {
                    onSelectClient(person.id);
                    document.getElementById("chamber-clients")?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                >
                  Open client record
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
