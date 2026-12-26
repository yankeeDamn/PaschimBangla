import Link from "next/link";
import { ArrowUpRight, Phone, Scale } from "lucide-react";
import type { CurrentUser } from "@/lib/model";
import { Brand } from "./common";
import { Account } from "./account";
import { LanguageToggle } from "./language-preference";
export function LegalHelpBar({ verified = false }: { verified?: boolean }) {
  return (
    <nav className="legal-help-bar" aria-label="Emergency and legal help">
      <Link className="help-heading" href="/help">
        <Scale size={15} /> Emergency &amp; legal help · জরুরি ও আইনি সহায়তা
      </Link>
      <Link href="/help">
        <Phone size={13} /> Emergency contacts
      </Link>
      <Link href={verified ? "/lawyers/dashboard" : "/lawyers/register"}>
        {verified ? "Advocate dashboard" : "Register as Advocate"} <ArrowUpRight size={14} />
      </Link>
    </nav>
  );
}
export function LegalWorkspace({
  user,
  title,
  children,
}: {
  user: CurrentUser | null;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main className="application legal-workspace">
      <header className="site-header">
        <div className="header-inner">
          <Brand />
          <nav className="header-workspace-links" aria-label="Workspace navigation">
            <Link className="text-link" href="/citizen">Citizen app</Link>
            <Link
              className="text-link"
              href={user?.role === "SUPER_ADMIN" ? "/admin" : user ? "/dashboard" : "/"}
            >
              District atlas
            </Link>
          </nav>
          <LanguageToggle compact />
          {user && <Account user={user} />}
        </div>
      </header>
      <div className="legal-page">
        <div className="legal-page-heading">
          <div>
            <span className="eyebrow">
              <Scale size={14} /> Legal directory
            </span>
            <h1>{title}</h1>
          </div>
          <Link href="/help" className="text-link">
            <Phone size={14} /> Emergency contacts
          </Link>
        </div>
        {children}
      </div>
    </main>
  );
}
