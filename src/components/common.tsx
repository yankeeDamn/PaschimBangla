import Link from "next/link";
import { MapPinned, ArrowUpRight } from "lucide-react";
export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="BanglaTrack home">
      <span className="brand-icon">
        <MapPinned size={23} strokeWidth={1.7} />
      </span>
      <span>
        Bangla<span className="brand-track">Track</span>
      </span>
    </Link>
  );
}
export function OfficialLink({
  href,
  children,
}: {
  href?: string | null;
  children: React.ReactNode;
}) {
  if (!href || !/^https?:\/\//i.test(href)) return null;
  return (
    <a className="text-link" href={href} target="_blank" rel="noreferrer">
      {children}
      <ArrowUpRight size={14} />
    </a>
  );
}
export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="empty">{children}</p>;
}
