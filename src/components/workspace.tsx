"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  BookOpenCheck,
  Check,
  ChevronDown,
  ClipboardList,
  Copy,
  Landmark,
  Layers3,
  Map as MapIcon,
  MapPin,
  Phone,
  Search,
  Scale,
  Shield,
  UsersRound,
  X,
} from "lucide-react";
import type { CurrentUser } from "@/lib/model";
import { indiaToday, isDue } from "@/lib/model";
import type { Directory, Tracker } from "@/lib/directory";
import { request } from "@/lib/client";
import type { DirectoryLawyer } from "@/lib/lawyer-service";
import { LegalHelpBar } from "./legal-navigation";
import { BookingDialog, LawyerCards } from "./lawyer-cards";
import { ConsultationList } from "./consultation-list";
import { Account } from "./account";
import { Brand, Empty } from "./common";
import { DistrictMap, type MapCount, type MapFocus, type StationPin } from "./map";
import { Overview, Police, Assembly } from "./district-details";
import { TrackerBadge, TrackerPanel } from "./tracker-panel";

import { LocalDirectory, pilotAreas } from "./local-directory";
import { searchBirbhumLocalities } from "@/data/birbhum-localities";
import { matchesPoliceStation } from "@/data/birbhum-police";
import { officerDirectory, searchDistrictOfficers, searchPostalPlaces } from "@/data/postal-directory";
import { searchDeepLocalities, localityPath } from "@/data/birbhum-deep-localities";

const tabs = [
  { name: "Overview", icon: Landmark },
  { name: "Police & Thanas", icon: Shield },
  { name: "MLAs", icon: UsersRound },
  { name: "Help & tracker", icon: BookOpenCheck },
];
type Result = {
  district: number;
  title: string;
  detail: string;
  tab: number;
  record?: number;
  lawyerId?: string;
  postalSource?: string;
  officeEmail?: string;
};
export function Workspace({
  data,
  initialItems,
  user,
  initialSlug,
  initialLawyers,
  openLawyers,
  verified,
}: {
  data: Directory;
  initialItems: Tracker[];
  user: CurrentUser;
  initialSlug?: string;
  initialLawyers: DirectoryLawyer[];
  openLawyers: boolean;
  verified: boolean;
}) {
  const first =
    data.districts.find((d) => d.slug === initialSlug) ??
    data.districts.find((d) => d.slug === "birbhum") ??
    data.districts[0];
  const [selected, setSelected] = useState(first?.id),
    [tab, setTab] = useState(0),
    [record, setRecord] = useState<number>(),
    [caseId, setCaseId] = useState<string>();
  const [matchTab, setMatchTab] = useState(0),
    [stationFilter, setStationFilter] = useState<number>();
  const [focus, setFocus] = useState<MapFocus | undefined>(
    (initialSlug || openLawyers) && first ? { key: first.geojson_key, serial: 0 } : undefined,
  );
  const [items, setItems] = useState(initialItems),
    [all, setAll] = useState(false),
    [expanded, setExpanded] = useState(Boolean(initialSlug) || openLawyers);
  const [atlasView, setAtlasView] = useState<"map" | "list">("map");
  const [layer, setLayer] = useState<"trackers" | "police" | "districts">("trackers");
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState(""),
    [searching, setSearching] = useState(false),
    [copied, setCopied] = useState(""),
    [highlight, setHighlight] = useState(0);
  const [lawyers, setLawyers] = useState(initialLawyers);
  const [lawyerTab, setLawyerTab] = useState(openLawyers),
    [showAdvocates, setShowAdvocates] = useState(true);
  const [directoryMatch, setDirectoryMatch] = useState<Result>();
  const [matched, setMatched] = useState<string>(),
    [booking, setBooking] = useState<DirectoryLawyer | null>(null);
  const [consultations, setConsultations] = useState(false),
    [notice, setNotice] = useState("");
  useEffect(() => {
    let active = true,
      loading = false;
    async function refresh() {
      if (loading || document.visibilityState !== "visible") return;
      loading = true;
      try {
        const rows = await request<DirectoryLawyer[]>("/api/lawyers");
        if (active) setLawyers(rows);
      } catch {
        /* Keep the last directory during a temporary network failure. */
      } finally {
        loading = false;
      }
    }
    const timer = setInterval(refresh, 60000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const searchRef = useRef<HTMLInputElement>(null);
  const drawer = useRef<HTMLDivElement>(null);
  const district = data.districts.find((d) => d.id === selected);
  const districtLawyers = lawyers.filter((l) => l.district === district?.name);
  const [today, setToday] = useState(() => indiaToday());
  useEffect(() => {
    const clock = setInterval(() => setToday(indiaToday()), 60000);
    return () => clearInterval(clock);
  }, []);
  const due = items.filter((v) => isDue(v, today)).length;
  const counts: Record<string, MapCount> = {};
  for (const t of items) {
    const key = data.districts.find((d) => d.id === t.district_id)?.geojson_key;
    if (!key || t.status === "RESOLVED") continue;
    const count = (counts[key] ??= { open: 0, due: 0 });
    if (isDue(t, today)) count.due++;
    else count.open++;
  }
  const stationPins = useMemo(() => {
    const pins = new Map<number, StationPin>();
    for (const t of items) {
      if (t.status === "RESOLVED" || !t.police_station_id) continue;
      const s = data.stations.find((v) => v.id === t.police_station_id);
      if (!s || s.latitude === null || s.longitude === null) continue;
      const pin = pins.get(s.id) ?? {
        id: s.id,
        name: s.station_name,
        district: s.district_id,
        latitude: s.latitude,
        longitude: s.longitude,
        open: 0,
        due: 0,
      };
      if (isDue(t, today)) pin.due++;
      else pin.open++;
      pins.set(s.id, pin);
    }
    return [...pins.values()];
  }, [data.stations, items, today]);
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const found: Result[] = [];
    for (const lawyer of lawyers) {
      const terms = [
        lawyer.fullName,
        lawyer.courtJurisdiction,
        lawyer.barAssociation,
        ...lawyer.practiceAreas,
      ]
        .join(" ")
        .toLowerCase();
      const d = data.districts.find((d) => d.name === lawyer.district);
      if (d && q.split(/\s+/).every((word) => terms.includes(word)))
        found.push({
          district: d.id,
          title: lawyer.fullName,
          detail: lawyer.courtJurisdiction + " · " + d.name,
          tab: 0,
          lawyerId: lawyer.id,
        });
    }
    for (const d of data.districts) {
      if ((d.name + " " + d.geojson_key).toLowerCase().includes(q))
        found.push({ district: d.id, title: d.name, detail: "District · " + d.division, tab: 0 });
      for (const s of data.stations.filter((s) => s.district_id === d.id))
        if (matchesPoliceStation(s.station_name, s.pin_codes, s.officer_in_charge, query, d.slug === "birbhum"))
          found.push({
            district: d.id,
            title: s.station_name,
            detail: "Police station · " + d.name + (s.pin_codes ? " · " + s.pin_codes : ""),
            tab: 1,
            record: s.id,
          });
      if (d.slug === "birbhum") {
        for (const area of searchBirbhumLocalities(query)) {
          found.push({ district: d.id, title: area.name + " · " + area.kind, detail: (area.subdivision ? area.subdivision + " subdivision · " : "") + d.name + (area.pin ? " · Office PIN " + area.pin : ""), tab: 0, record: area.id });
        }
        for (const area of searchDeepLocalities(query)) {
          found.push({ district: d.id, title: area.name + " · " + area.kind, detail: d.name + " · " + localityPath(area).slice(0, -1).map((p) => p.name).join(" · "), tab: 0, record: area.id });
        }
        for (const area of pilotAreas) {
          const terms = [area.title, area.name, area.role, "Rampurhat Birbhum 731224 MP Satabdi Roy"].join(" ").toLowerCase();
          if (terms.includes(q)) found.push({ district: d.id, title: area.title, detail: area.role + " · " + area.name, tab: 0, record: area.id });
        }
      }
      for (const m of data.mlas.filter((m) => m.district_id === d.id))
        if ((m.mla_name + " " + m.constituency_name).toLowerCase().includes(q))
          found.push({
            district: d.id,
            title: m.mla_name,
            detail: m.constituency_name + " · " + d.name,
            tab: 2,
            record: m.id,
          });
    }
    for (const officer of searchDistrictOfficers(q)) {
      const district = data.districts.find((d) => d.name === officer.district);
      if (district) found.push({
        district: district.id, title: officer.person, detail: officer.office + " · " + district.name,
        tab: 0, officeEmail: officer.email,
      });
    }
    for (const place of searchPostalPlaces(q)) {
      const district = data.districts.find((d) => d.name === place.district);
      if (district) found.push({ district: district.id, title: place.name, detail: place.pin + " · " + district.name, tab: 0, postalSource: place.source });
    }
    return found.filter(r => !r.lawyerId && (category === "all" || String(r.tab) === category));
  }, [data, lawyers, query, category]);
  const policePins = useMemo(() => data.stations.flatMap(s =>
    s.district_id === selected && s.latitude !== null && s.longitude !== null &&
    Number.isFinite(s.latitude) && Number.isFinite(s.longitude)
      ? [{id:s.id,name:s.station_name,district:s.district_id,latitude:s.latitude,longitude:s.longitude,open:0,due:0}]
      : []
  ), [data.stations, selected]);
  function select(id: number, nextTab = 0, target?: number, tracker?: string) {
    const d = data.districts.find((d) => d.id === id);
    if (!d) return;
    setStationFilter(undefined);
    setLawyerTab(false);
    setDirectoryMatch(undefined);
    setMatched(undefined);
    setNotice("");
    setMatchTab(nextTab);
    setSelected(id);
    setTab(nextTab);
    setRecord(target);
    setCaseId(tracker);
    setFocus((f) => ({ key: d.geojson_key, serial: (f?.serial ?? 0) + 1 }));
    setAll(false);
    setExpanded(true);
    setSearching(false);
    setQuery("");
    drawer.current?.scrollTo(0, 0);
  }
  function openLawyer(districtId: number, lawyerId: string) {
    select(districtId);
    setLawyerTab(true);
    setShowAdvocates(true);
    setMatched(lawyerId);
  }
  function choose(r: Result) {
    if (r.lawyerId) openLawyer(r.district, r.lawyerId);
    else select(r.district, r.tab, r.record);
    if (r.postalSource || r.officeEmail) setDirectoryMatch(r);
    searchRef.current?.blur();
  }
  async function copy(number: string) {
    try {
      await navigator.clipboard.writeText(number);
      setCopied(number);
    } catch {
      setCopied("copy-failed");
    }
  }
  function showAll(showConsultations = false) {
    setConsultations(showConsultations);
    setNotice("");
    setAll(true);
    setExpanded(true);
    drawer.current?.scrollTo(0, 0);
  }
  return (
    <main className="application district-atlas">
      <header className="site-header">
        <div className="header-inner">
          <Brand />
          <nav className="app-nav" aria-label="Workspace navigation">
            <button className={!all ? "active" : ""} onClick={() => setAll(false)}>
              <MapIcon size={16} /> District atlas
            </button>
            <button className={all ? "active" : ""} onClick={() => showAll()}>
              <ClipboardList size={16} /> My trackers <span>{items.length}</span>
            </button>
          </nav>
          <Account user={user} />
        </div>
      </header>
      <LegalHelpBar verified={verified} />
      <a className="help-link" href="/services">
        Government offices &amp; public services · সরকারি পরিষেবা
      </a>
      <nav className="bt-workspace-shortcuts" aria-label="Citizen services"><button type="button" onClick={()=>setAll(false)}>District Atlas</button><button type="button" onClick={()=>showAll()}>My trackers · {items.length}</button><a href="/documents">Digital Documents</a><a href="/services">Public services</a><a href="/help">Emergency help</a></nav><div className="workspace-top">
        <div>
          <span className="eyebrow">
            <span className="small-line" /> Citizen workspace
          </span>
          <h1>
            District atlas<span>.</span>
          </h1>
        </div>
        <button className="reminder" onClick={() => showAll()}>
          <Bell size={16} />
          {due} follow-up{due === 1 ? "" : "s"} due
        </button>
      </div>
      <section className="governance" aria-label="State governance">
        <span className="gov-mark">
          <Landmark size={22} />
        </span>
        <div className="gov-field">
          <small>State government</small>
          <strong>{data.state?.ruling_party || "Not listed"}</strong>
        </div>
        <div className="gov-field">
          <small>Chief minister</small>
          <strong>{data.state?.chief_minister || "Not listed"}</strong>
        </div>
        <div className="helplines">
          {data.state?.emergency_helplines.map((h, i) => (
            <button key={i} title={"Copy " + h.label + " number"} onClick={() => copy(h.number)}>
              {copied === h.number ? <Check size={13} /> : <Phone size={13} />}
              <span>{h.label}</span>
              <b>{h.number}</b>
              <Copy size={11} />
            </button>
          ))}
        </div>
        <span className="sr-only" role="status">
          {copied === "copy-failed"
            ? "Clipboard unavailable. Select the displayed number to copy."
            : copied
              ? "Copied " + copied
              : ""}
        </span>
      </section>
      <section aria-label="Atlas controls" className="bt-atlas-controls">
        <div role="group" aria-label="Atlas view">
          <button className="btn" aria-pressed={atlasView==="map"} onClick={()=>setAtlasView("map")}>Map</button>
          <button className="btn" aria-pressed={atlasView==="list"} onClick={()=>setAtlasView("list")}>District list</button>
        </div>
        <label>Map layer <select value={layer} onChange={e=>{const next=e.target.value as typeof layer;setLayer(next);if(next==="police" && district)setFocus(f=>({key:district.geojson_key,serial:(f?.serial??0)+1}));}}>
          <option value="trackers">My trackers</option><option value="police">Police stations</option><option value="districts">District boundaries</option>
        </select></label>
        <label>Search category <select value={category} onChange={e=>{setCategory(e.target.value);setHighlight(0);}}>
          <option value="all">All civic records</option><option value="0">Districts, places &amp; offices</option><option value="1">Police stations</option><option value="2">Assembly representatives</option>
        </select></label>
        {layer==="police" && <small>{policePins.length} mapped stations in selected district. Coordinates are approximate; missing locations are not plotted.</small>}
      </section>
      <section className={"workspace-split" + (expanded ? " expanded" : "")}>
        <div className="map-pane">
          {atlasView === "map" ? <DistrictMap
            selected={district?.geojson_key}
            available={data.districts.map((d) => d.geojson_key)}
            focus={focus}
            counts={layer === "trackers" ? counts : {}}
            stationPins={layer === "police" ? policePins : layer === "trackers" ? stationPins : []}
            advocates={showAdvocates ? lawyers : []}
            onAdvocate={(pin) => {
              const target = data.districts.find((d) => d.name === pin.district);
              if (target) openLawyer(target.id, pin.id);
            }}
            onCount={(key) => {
              const d = data.districts.find((v) => v.geojson_key === key);
              if (d) select(d.id, 3);
            }}
            onStation={(pin) => {
              select(pin.district, layer === "police" ? 1 : 3, pin.id);
              if(layer === "trackers") setStationFilter(pin.id);
            }}
            onSelect={(key) => {
              const d = data.districts.find((v) => v.geojson_key === key);
              if (d) select(d.id);
            }}
          /> : <div className="office-card" style={{padding:"90px 16px 60px",maxHeight:520,overflowY:"auto"}}><h2>Districts · জেলা</h2>{data.districts.map(d=><button key={d.id} className="btn" style={{display:"flex",width:"100%",marginBottom:6}} aria-pressed={selected===d.id} onClick={()=>select(d.id)}>{d.name} · {d.division}</button>)}</div>}
          <div
            className="map-search"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setSearching(false);
            }}
          >
            <div className="search-field">
              <Search size={18} />
              <input
                ref={searchRef}
                role="combobox"
                aria-label="Search district, locality, police station, PIN code or representative"
                aria-expanded={searching && Boolean(query.trim())}
                aria-controls="atlas-results"
                aria-activedescendant={
                  searching && results[highlight] ? "result-" + highlight : undefined
                }
                value={query}
                onFocus={() => setSearching(true)}
                placeholder="Place, PIN, police or representative"
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearching(true);
                  setHighlight(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setSearching(false);
                    return;
                  }
                  if (e.key === "Enter" && results[highlight]) {
                    e.preventDefault();
                    choose(results[highlight]);
                  }
                  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                    e.preventDefault();
                    setSearching(true);
                    const n = Math.max(
                      0,
                      Math.min(results.length - 1, highlight + (e.key === "ArrowDown" ? 1 : -1)),
                    );
                    setHighlight(n);
                    document.getElementById("result-" + n)?.scrollIntoView({ block: "nearest" });
                  }
                }}
              />
              {query && (
                <button
                  aria-label="Clear search"
                  onClick={() => {
                    setQuery("");
                    searchRef.current?.focus();
                  }}
                >
                  <X size={15} />
                </button>
              )}
            </div>
            {searching && query.trim() && (
              <div id="atlas-results" className="results" role="listbox">
                {results.length ? (
                  results.map((r, i) => (
                    <button
                      role="option"
                      aria-selected={highlight === i}
                      id={"result-" + i}
                      key={r.lawyerId ?? [r.tab, r.district, r.record, r.title, r.detail].join("|")}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => choose(r)}
                    >
                      <MapPin size={15} />
                      <span>
                        <strong>{r.title}</strong>
                        <small>{r.detail}</small>
                      </span>
                    </button>
                  ))
                ) : (
                  <p>No match for “{query}”.</p>
                )}
              </div>
            )}
          </div>
          <div className="map-legend">
            <Layers3 size={14} />
            <span>Districts</span>
            <i /> Selected {layer==="trackers" && <><i className="g" /> Open <i className="a" /> Due</>}{layer==="police" && <span>Approximate police locations</span>}
            <button
              className="advocate-toggle"
              aria-pressed={showAdvocates}
              onClick={() => setShowAdvocates(!showAdvocates)}
            >
              <Scale size={14} /> Advocates
            </button>
          </div>
        </div>
        <section className="district-drawer" aria-label="District details">
          <button
            className="sheet-grip"
            aria-label={expanded ? "Minimise district details" : "Expand district details"}
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            <span />
          </button>
          {all ? (
            <>
              <div className="drawer-title">
                <span className="eyebrow">Personal records</span>
                <h2>My trackers</h2>
                <a className="text-link" href="/purchases">Purchase history</a>
                <small>{items.length} across West Bengal</small>
              </div>
              <div className="legal-segments" role="group" aria-label="Personal record types">
                <button
                  aria-pressed={!consultations}
                  onClick={() => {
                    setConsultations(false);
                    setNotice("");
                  }}
                >
                  Case trackers
                </button>
                <button aria-pressed={consultations} onClick={() => setConsultations(true)}>
                  Consultations
                </button>
              </div>
              <div className="drawer-scroll" ref={drawer}>
                {consultations ? (
                  <div className="drawer-content">
                    {notice && (
                      <p className="success" role="status">
                        {notice}
                      </p>
                    )}
                    <ConsultationList view="citizen" />
                  </div>
                ) : (
                  <div className="drawer-content">
                    {!items.length && (
                      <Empty>
                        Your first tracker starts in a district’s “What to do & tracker” tab.
                      </Empty>
                    )}
                    {[...items]
                      .sort(
                        (a, b) =>
                          Number(isDue(b, today)) - Number(isDue(a, today)) ||
                          (a.next_followup_date ?? "9999").localeCompare(
                            b.next_followup_date ?? "9999",
                          ),
                      )
                      .map((t) => (
                        <div key={t.id}>
                          <button
                            className="all-tracker"
                            onClick={() =>
                              select(t.district_id, 3, t.police_station_id ?? undefined, t.id)
                            }
                          >
                            <span className="row-between">
                              <strong>{t.title}</strong>
                              <TrackerBadge item={t} />
                            </span>
                            <small>
                              {data.districts.find((d) => d.id === t.district_id)?.name} ·{" "}
                              {t.reference_number}
                            </small>
                            {t.next_followup_date && (
                              <small>Follow up {t.next_followup_date}</small>
                            )}
                          </button>
                          <a className="text-link" href={"/drafts/tracker/" + t.id}>
                            Prepare RTI / escalation draft
                          </a>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </>
          ) : district ? (
            <>
              <div className="drawer-title">
                <span className="eyebrow">
                  <MapPin size={13} /> Selected district
                </span>
                <div className="row-between">
                  <h2>{district.name}</h2>
                  <label className="district-select">
                    <ChevronDown size={17} />
                    <select
                      aria-label="Choose district"
                      value={selected}
                      onChange={(e) => select(Number(e.target.value))}
                    >
                      {data.districts.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <small>
                  {district.division} Division · {data.state?.state_name || "West Bengal"}
                </small>
              </div>
              {directoryMatch?.officeEmail && <p>{directoryMatch.title} · {directoryMatch.detail}<br/><a href={"mailto:" + directoryMatch.officeEmail}>{directoryMatch.officeEmail}</a><br/><small>Directory snapshot · 17 Dec 2026. Confirm the current posting in the official directory below.</small></p>}
              {directoryMatch?.postalSource && <p>{directoryMatch.title} · {directoryMatch.detail} · <a href={directoryMatch.postalSource} target="_blank" rel="noreferrer">Official PIN directory ↗</a></p>}
              {officerDirectory[district.name] && <a className="text-link" href={officerDirectory[district.name]} target="_blank" rel="noreferrer">District officers and official contacts ↗</a>}
              <div className="legal-segments" role="group" aria-label="Selected district views">
                <button
                  aria-pressed={!lawyerTab}
                  onClick={() => {
                    setLawyerTab(false);
                    setExpanded(true);
                  }}
                >
                  District Overview
                </button>
                <button
                  aria-pressed={lawyerTab}
                  onClick={() => {
                    setLawyerTab(true);
                    setExpanded(true);
                  }}
                >
                  Private legal help
                </button>
              </div>
              {!lawyerTab && (
                <div className="tabs" role="tablist" aria-label="District sections">
                  {tabs.map((t, i) => (
                    <button
                      key={i}
                      role="tab"
                      aria-selected={tab === i}
                      onClick={() => {
                        setTab(i);
                        setExpanded(true);
                        drawer.current?.scrollTo(0, 0);
                      }}
                      className={tab === i ? "active" : ""}
                    >
                      <t.icon size={16} />
                      {t.name}
                    </button>
                  ))}
                </div>
              )}
              <div
                className="drawer-scroll"
                ref={drawer}
                role={lawyerTab ? "region" : "tabpanel"}
                aria-label={lawyerTab ? "Verified lawyers" : undefined}
              >
                {lawyerTab ? (
                  <LawyerCards
                    rows={districtLawyers}
                    district={district.name}
                    matched={matched}
                  />
                ) : tab === 0 ? (
                  <>
                    <div className="drawer-content form-stack"><section className="office-card form-stack"><h3>Find your representatives &amp; services</h3><p>Choose a locality where coverage is available, or browse the district’s recorded assembly constituencies. District boundaries and PIN codes alone do not establish your constituency.</p><div className="button-row" style={{flexWrap:"wrap"}}><button className="btn" onClick={()=>{setTab(2);drawer.current?.scrollTo(0,0)}}>MLA directory</button><button className="btn" onClick={()=>{setTab(1);drawer.current?.scrollTo(0,0)}}>Police contacts</button><button className="btn primary" onClick={()=>{setTab(3);drawer.current?.scrollTo(0,0)}}>What should I do?</button></div><a className="text-link" href="https://sansad.in/ls/members">Official Lok Sabha member directory (MPs)</a><a className="text-link" href="https://voters.eci.gov.in/">Confirm your constituency with ECI</a>{district.slug!=="birbhum"&&<p>Ward, village and panchayat representative mappings are not yet verified for this district. Consult the official district website.</p>}<a className="text-link" href="/services">Government offices and public services</a></section></div>
                    {district.slug === "birbhum" && <LocalDirectory key={district.id+"-"+matchTab+"-"+record} data={data} districtId={district.id} initialArea={matchTab === 0 ? record : undefined} />}
                    <Overview data={data} district={district} />
                  </>
                ) : tab === 1 ? (
                  <Police
                    key={district.id + "-" + record}
                    data={data}
                    district={district}
                    initialStation={matchTab === 1 ? record : undefined}
                  />
                ) : tab === 2 ? (
                  <Assembly
                    data={data}
                    district={district}
                    match={matchTab === 2 ? record : undefined}
                  />
                ) : (
                  <TrackerPanel
                    key={district.id + "-" + caseId + "-" + stationFilter}
                    district={district}
                    data={data}
                    items={items.filter(
                      (t) =>
                        t.district_id === district.id &&
                        (!stationFilter || t.police_station_id === stationFilter),
                    )}
                    filterName={data.stations.find((s) => s.id === stationFilter)?.station_name}
                    clearFilter={() => setStationFilter(undefined)}
                    initialId={caseId}
                    stationId={
                      data.stations.find(
                        (s) =>
                          (matchTab === 1 || matchTab === 3) &&
                          s.id === record &&
                          s.district_id === district.id,
                      )?.id
                    }
                    onSave={(t) => setItems((v) => [t, ...v.filter((a) => a.id !== t.id)])}
                    onDelete={(id) => setItems((v) => v.filter((t) => t.id !== id))}
                  />
                )}
              </div>
            </>
          ) : (
            <Empty>The district directory has no records yet.</Empty>
          )}
        </section>
      </section>
      {booking && (
        <BookingDialog
          lawyer={booking}
          trackers={items}
          onClose={() => setBooking(null)}
          onBooked={() => {
            setBooking(null);
            showAll(true);
            setNotice("Consultation requested. Your advocate will review the time.");
          }}
        />
      )}
    </main>
  );
}
