import "@fontsource-variable/anek-bangla/wght.css";
import "@fontsource/hind-siliguri/400.css";
import "@fontsource/hind-siliguri/600.css";
import "../citizen.css";
import Link from "next/link";
import { GrievanceComposer } from "@/components/grievance-composer";
export const metadata={title:"Public grievance & escalation",description:"Prepare a Bengali or English public grievance and share it with relevant authorities through your own social accounts."};
export default function EscalatePage(){return <div className="citizen"><div className="app"><header className="top"><Link className="logo" href="/citizen">Bangla<b>Track</b></Link><Link className="chip" href="/citizen">Citizen home</Link></header><main className="screen"><section className="hero"><h1>Public grievance & escalation</h1><p>Prepare a clear, respectful request for help. বাংলা ও English—দুই ভাষাতেই।</p></section><p className="card muted">This is an independent civic assistance tool, not a government portal. Saving a draft does not file a formal complaint or publish anything. Use official grievance portals for formal submissions.</p><GrievanceComposer/><p className="foot"><Link href="/privacy">Privacy information</Link> · <Link href="/">BanglaTrack</Link></p></main></div></div>}
