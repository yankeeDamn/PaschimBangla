"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  ClipboardList,
  Landmark,
  Layers3,
  MapPin,
  Shield,
  Compass,
} from "lucide-react";
import { LegalHelpBar } from "./legal-navigation";
import { Brand } from "./common";
import { DistrictMap } from "./map";
import { districtSeed } from "@/data/districts";

export function Landing() {
  const [key, setKey] = useState("Birbhum");
  const [query, setQuery] = useState("");
  const matches = districtSeed.filter(d => d.name.toLowerCase().includes(query.trim().toLowerCase()));
  const district = districtSeed.find((d) => d.geojson_key === key)!;
  return (
    <main className="landing">
      <header className="site-header">
        <div className="header-inner">
          <Brand />
          <nav className="site-nav" aria-label="Main navigation">
            <a href="#district-map">District map</a>
            <a href="#workspace">Workspace guide</a>
          </nav>
          <Link href="/login" className="btn header-signin">
            Sign in <ArrowRight size={15} />
          </Link>
        </div>
      </header>
      <LegalHelpBar />
      <a className="help-link" href="/services">
        Government offices &amp; public services · সরকারি পরিষেবা
      </a>
      <a className="help-link" href="/drafts">
        Free RTI draft · তথ্যের অধিকার আবেদন
      </a>
      <section aria-label="Quick services" style={{maxWidth:1200,margin:"24px auto",padding:"0 20px"}}>
        <h2>Citizen services · নাগরিক পরিষেবা</h2>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(210px,1fr))",gap:12}}>
          {[
            ["/services","Government directory","সরকারি পরিষেবা"],
            ["/drafts","Free RTI & document preparation","নথি প্রস্তুতি"],
            ["/login","My trackers & paid documents","অভিযোগ ও নথি"],
            ["/lawyers/register","Advocate registration","আইনজীবী নিবন্ধন"],
            ["/lawyers/dashboard","Private advocate workspace","আইনজীবীর কর্মক্ষেত্র"],
            ["#district-map","Explore district atlas","জেলার মানচিত্র"],
          ].map(([href,title,subtitle]) => <Link key={href} href={href} className="office-card" style={{display:"grid",gap:6,padding:18,borderRadius:14,textDecoration:"none"}}><strong>{title}</strong><span lang="bn">{subtitle}</span><ArrowRight size={16}/></Link>)}
        </div>
      </section>
      <div className="cover-layout">
        <div className="cover-copy">
          <div className="eyebrow">
            <span className="small-line" /> West Bengal civic atlas
          </div>
          <h1>
            West Bengal,
            <br />
            <em>
              district by
              <br className="desktop-break" /> district.
            </em>
          </h1>
          <p>
            Find the office, officer or elected representative for your district. Keep your civic
            requests and follow-ups together on one map.
          </p>
          <div className="button-row">
            <Link className="btn primary" href="/register">
              Create an account <ArrowRight size={17} />
            </Link>
            <Link className="quiet-link" href="/login">
              Sign in <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="cover-stats">
            <div>
              <b>23</b>
              <span>Districts</span>
            </div>
            <div>
              <b>05</b>
              <span>Divisions</span>
            </div>
            <div>
              <Compass size={24} />
              <span>Interactive atlas</span>
            </div>
          </div>
        </div>
        <section id="district-map" className="cover-plate" aria-label="West Bengal district map">
          <div className="plate-title">
            <Layers3 size={16} /> District boundaries
          </div>
          <div style={{padding:12,display:"grid",gap:8}}>
            <label htmlFor="district-search">Find a district · জেলা খুঁজুন</label>
            <input id="district-search" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search district name" />
            <select aria-label="Select district" value={matches.some(d=>d.geojson_key===key)?key:""} onChange={e=>{if(e.target.value)setKey(e.target.value);}}>
              <option value="" disabled>{matches.length?"Choose a district":"No matching districts"}</option>
              {matches.map(d=><option key={d.geojson_key} value={d.geojson_key}>{d.name}</option>)}
            </select>
            <small>Tap a district on the map or choose it from the list.</small>
          </div>
          <DistrictMap compact selected={key} onSelect={setKey} />
          <div className="plate-footer">
            <div className="plate-district">
              <span className="pin-square">
                <MapPin size={19} />
              </span>
              <div>
                <strong>{district.name}</strong>
                <small>{district.division} Division</small>
              </div>
            </div>
            <Link
              className="icon-btn"
              aria-label={"Open " + district.name + " in workspace"}
              href={"/login?district=" + district.slug}
            >
              <ArrowUpRight size={20} />
            </Link>
          </div>
        </section>
      </div>
      <section className="cover-features" id="workspace">
        <h2>Inside your workspace</h2>
        <div className="feature-grid">
          <article>
            <span className="feature-icon">
              <Landmark />
            </span>
            <h3>District directory</h3>
            <p>
              Look up district offices, police stations and assembly representatives by place or
              name.
            </p>
          </article>
          <article>
            <span className="feature-icon warm">
              <BookOpenCheck />
            </span>
            <h3>Citizen action guides</h3>
            <p>
              Follow the steps for a GD, cyber fraud complaint or RTI request with links to official
              services.
            </p>
          </article>
          <article>
            <span className="feature-icon">
              <ClipboardList />
            </span>
            <h3>Personal case tracker</h3>
            <p>
              Pin a reference to its district, check off tasks and see when your next follow-up is
              due.
            </p>
          </article>
        </div>
      </section>
      <footer className="site-footer">
        <Brand />
        <span>
          <Shield size={14} /> Independent civic directory
        </span>
      </footer>
    </main>
  );
}
