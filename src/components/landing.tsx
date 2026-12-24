"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Landmark, ClipboardList, FileText, Scale, MapPin, Compass, Home, User, Shield } from "lucide-react";
import { LegalHelpBar } from "./legal-navigation";
import { Brand } from "./common";
import { DistrictMap } from "./map";
import { districtSeed } from "@/data/districts";
const services = [
  {href:"/services",title:"Government directory",bn:"সরকারি পরিষেবা",desc:"Find offices and public representatives",Icon:Landmark},
  {href:"/documents",title:"Digital Document Centre",bn:"নথি প্রস্তুতি",desc:"RTI, escalation and private notice review",Icon:FileText},
  {href:"/login",title:"Track a grievance",bn:"অভিযোগের খোঁজ",desc:"Manage your references and follow-ups",Icon:ClipboardList},
  {href:"/lawyers/register",title:"Advocate registration",bn:"আইনজীবী নিবন্ধন",desc:"Apply for private advocate access",Icon:Scale},
  {href:"/lawyers/dashboard",title:"Chamber Pro",bn:"আইনজীবীর কর্মক্ষেত্র",desc:"Private practice management",Icon:User},
  {href:"/drafts",title:"Free RTI draft",bn:"তথ্যের অধিকার আবেদন",desc:"Prepare a self-help draft",Icon:Shield},
];
export function Landing() {
  const [key,setKey]=useState("Birbhum");
  const [query,setQuery]=useState("");
  const matches=districtSeed.filter(d=>d.name.toLowerCase().includes(query.trim().toLowerCase()));
  const district=districtSeed.find(d=>d.geojson_key===key)!;
  return <main className="landing bt-modern">
    <header className="bt-header"><Brand/><nav aria-label="Main navigation"><a href="#district-map">Atlas</a><Link href="/documents">Documents</Link><Link href="/lawyers/register">Advocates</Link></nav><Link className="bt-cta" href="/login">Sign in <ArrowRight size={16}/></Link></header>
    <section className="bt-hero"><div className="bt-hero-inner"><span className="bt-kicker">WEST BENGAL · CIVIC & LEGAL SERVICES</span><h1>Your Bengal.<br/><em>Your rights.</em></h1><p>Find public services, prepare documents and manage civic follow-ups in one place.</p><p lang="bn">সরকারি পরিষেবা, নথি ও নাগরিক সহায়তা এক জায়গায়।</p><div className="bt-actions"><a className="bt-cta" href="#district-map">Explore the Atlas <Compass size={18}/></a><Link className="bt-secondary" href="/register">Create account</Link><Link className="bt-secondary" href="/citizen">Citizen app · নাগরিক অ্যাপ</Link></div></div></section>
    <div className="bt-content"><LegalHelpBar/>
    <section id="district-map" className="bt-atlas" aria-label="West Bengal district atlas">
      <div className="bt-section-head"><div><span className="bt-kicker">INTERACTIVE ATLAS</span><h2>Explore West Bengal</h2></div><span>{districtSeed.length} districts</span></div>
      <div className="bt-atlas-grid"><div className="bt-map"><DistrictMap selected={key} onSelect={setKey}/></div>
      <aside className="bt-district"><label htmlFor="district-search">Find a district · জেলা খুঁজুন</label><input id="district-search" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search district name"/><select aria-label="Select district" value={matches.some(d=>d.geojson_key===key)?key:""} onChange={e=>{if(e.target.value)setKey(e.target.value)}}><option value="" disabled>{matches.length?"Choose a district":"No matching districts"}</option>{matches.map(d=><option key={d.geojson_key} value={d.geojson_key}>{d.name}</option>)}</select><div className="bt-selected"><MapPin size={24}/><h3>{district.name}</h3><p>{district.division} Division</p></div><Link className="bt-cta" href={"/login?district="+district.slug}>Open district workspace <ArrowRight size={16}/></Link><Link className="bt-secondary" href="/services">Browse public services</Link><small>Choose a district on the map or from the list.</small></aside></div>
    </section>
    <section id="workspace" className="bt-services"><div className="bt-section-head"><div><span className="bt-kicker">QUICK ACCESS</span><h2>Citizen & advocate services</h2></div></div><div className="bt-service-grid">{services.map(({href,title,bn,desc,Icon})=><Link key={href} href={href} className="bt-service"><span className="bt-service-icon"><Icon size={24}/></span><h3>{title}</h3><span lang="bn">{bn}</span><p>{desc}</p><ArrowRight size={18}/></Link>)}</div></section>
    <footer className="bt-footer"><Brand/><span>Independent civic directory · <Link href="/privacy">Privacy</Link></span></footer></div>
    <nav className="bt-mobile-nav" aria-label="Mobile navigation"><a href="#"><Home size={20}/>Home</a><a href="#district-map"><Compass size={20}/>Atlas</a><Link href="/documents"><FileText size={20}/>Documents</Link><Link href="/login"><User size={20}/>Account</Link></nav>
  </main>;
}
