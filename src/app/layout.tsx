import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource-variable/anek-bangla/wght.css";
import "@fontsource-variable/newsreader/wght.css";
import "@fontsource-variable/newsreader/wght-italic.css";
import type { Metadata } from "next";
import "./globals.css";
import "./legal.css";
export const metadata: Metadata = {
  title: { default: "BanglaTrack · West Bengal civic atlas", template: "%s · BanglaTrack" },
  description:
    "Explore West Bengal’s district administration, police and assembly constituencies. Keep a private record of civic requests and follow-ups.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
