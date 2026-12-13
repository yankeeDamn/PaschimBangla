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
  Shield,
  UsersRound,
  X,
} from "lucide-react";
import type { CurrentUser } from "@/lib/model";
import { indiaToday, isDue } from "@/lib/model";
import type { Directory, Tracker } from "@/lib/directory";
import { Account } from "./account";
import { Brand, Empty } from "./common";
import { DistrictMap, type MapCount, type MapFocus, type StationPin } from "./map";
import { Overview, Police, Assembly } from "./district-details";
import { TrackerBadge, TrackerPanel } from "./tracker-panel";

import { LocalDirectory, pilotAreas } from "./local-directory";
import { searchBirbhumLocalities } from "@/data/birbhum-localities";
import { searchDeepLocalities, localityPath } from "@/data/birbhum-deep-localities";
import { searchLocalRepresentatives } from "@/data/birbhum-representatives";

const tabs = [
  { name: "Overview", icon: Landmark },
  { name: "Police & Thanas", icon: Shield },
  { name: "MLAs", icon: UsersRound },
  { name: "What to do & tracker", icon: BookOpenCheck },
];
type Result = { district: number; title: string; detail: string; tab: number; record?: number };
export function Workspace({
  data,
  initialItems,
  user,
  initialSlug,
}: {
  data: Directory;
  initialItems: Tracker[];
  user: CurrentUser;
  initialSlug?: string;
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
    initialSlug && first ? { key: first.geojson_key, serial: 0 } : undefined,
  );
  const [items, setItems] = useState(initialItems),
    [all, setAll] = useState(false),
    [expanded, setExpanded] = useState(Boolean(initialSlug));
  const [query, setQuery] = useState(""),
    [searching, setSearching] = useState(false),
    [copied, setCopied] = useState(""),
    [highlight, setHighlight] = useState(0);
  const searchRef = useRef<HTMLInputElement>(null);
  const drawer = useRef<HTMLDivElement>(null);
  const district = data.districts.find((d) => d.id === selected);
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
    for (const d of data.districts) {
      if ((d.name + " " + d.geojson_key).toLowerCase().includes(q))
        found.push({ district: d.id, title: d.name, detail: "District · " + d.division, tab: 0 });
      for (const s of data.stations.filter((s) => s.district_id === d.id))
        if ((s.station_name + " " + (s.pin_codes || "")).toLowerCase().includes(q))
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
        for (const { rep, locality } of searchLocalRepresentatives(query)) {
          if (!found.some((result) => result.district === d.id && result.tab === 0 && result.record === locality.id))
            found.push({ district: d.id, title: rep.name + " · " + rep.role, detail: localityPath(locality).map((p) => p.name).join(" · "), tab: 0, record: locality.id });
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
    return found;
  }, [data, query]);
  function select(id: number, nextTab = 0, target?: number, tracker?: string) {
    const d = data.districts.find((d) => d.id === id);
    if (!d) return;
    setStationFilter(undefined);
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
  function choose(r: Result) {
    select(r.district, r.tab, r.record);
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
  function showAll() {
    setAll(true);
    setExpanded(true);
    drawer.current?.scrollTo(0, 0);
  }
  return (
    <main className="application">
      <header className="site-header">
        <div className="header-inner">
          <Brand />
          <nav className="app-nav" aria-label="Workspace navigation">
            <button className={!all ? "active" : ""} onClick={() => setAll(false)}>
              <MapIcon size={16} /> District atlas
            </button>
            <button className={all ? "active" : ""} onClick={showAll}>
              <ClipboardList size={16} /> My trackers <span>{items.length}</span>
            </button>
          </nav>
          <Account user={user} />
        </div>
      </header>
      <a className="help-link" href="/help">Emergency &amp; legal help · জরুরি ও আইনি সহায়তা</a>
      <div className="workspace-top">
        <div>
          <span className="eyebrow">
            <span className="small-line" /> Citizen workspace
          </span>
          <h1>
            District atlas<span>.</span>
          </h1>
        </div>
        <button className="reminder" onClick={showAll}>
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
      <section className={"workspace-split" + (expanded ? " expanded" : "")}>
        <div className="map-pane">
          <DistrictMap
            selected={district?.geojson_key}
            available={data.districts.map((d) => d.geojson_key)}
            focus={focus}
            counts={counts}
            stationPins={stationPins}
            onCount={(key) => {
              const d = data.districts.find((v) => v.geojson_key === key);
              if (d) select(d.id, 3);
            }}
            onStation={(pin) => {
              select(pin.district, 3, pin.id);
              setStationFilter(pin.id);
            }}
            onSelect={(key) => {
              const d = data.districts.find((v) => v.geojson_key === key);
              if (d) select(d.id);
            }}
          />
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
                placeholder="Search place, PIN or representative"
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
                      key={r.tab + "-" + r.district + "-" + r.record}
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
            <i /> Selected <i className="g" /> Open <i className="a" /> Due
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
                <small>{items.length} across West Bengal</small>
              </div>
              <div className="drawer-scroll" ref={drawer}>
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
                      <button
                        className="all-tracker"
                        key={t.id}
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
                        {t.next_followup_date && <small>Follow up {t.next_followup_date}</small>}
                      </button>
                    ))}
                </div>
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
              <div className="drawer-scroll" ref={drawer} role="tabpanel">
                {tab === 0 ? (
                  <>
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
    </main>
  );
}
