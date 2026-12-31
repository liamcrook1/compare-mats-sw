import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource-variable/archivo/wdth.css";
import "./globals.css";
import { logOut } from "./actions";
import { site } from "@/lib/config";
import { siteUrl } from "@/lib/env";
import { getUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${site.name}: compare builders' merchant quotes`, template: `%s | ${site.name}` },
  description: "Upload quotes from your builders' merchants and see who is cheapest on every line, with VAT, units and delivery put on the same basis.",
  openGraph: { siteName: site.name, type: "website", locale: "en_GB" },
};
export const viewport: Viewport = { themeColor: "#14231a" };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  return (
    <html lang="en-GB">
      <body>
        <header className="top"><div className="wrap">
          <Link className="brand" href="/">{site.name}</Link>
          <nav aria-label="Main">
            {user ? <>
              <Link href="/app">My comparisons</Link>
              <Link href="/prices">Find a material</Link>
              <Link href="/app/ask">Ask merchants</Link>
              <Link href="/app/prices">My trade prices</Link>
              <Link href="/account">Account</Link>
              <form action={logOut}><button className="linkbtn">Log out</button></form>
            </> : <>
              <Link href="/prices">Find a material</Link>
              <Link href="/how-it-works">How it works</Link>
              <Link href="/pricing">Pricing</Link>
              <Link href="/login">Log in</Link>
            </>}
          </nav>
        </div></header>
        <main>{children}</main>
        <footer className="foot"><div className="wrap">
          <p>{site.businessName ? `${site.name} is run by ${site.businessName}.` : site.name}</p>
          <Link href="/how-it-works">How it works</Link><Link href="/pricing">Pricing</Link>
          <Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link>
          {site.contactEmail && <a href={`mailto:${site.contactEmail}`}>Contact</a>}
        </div></footer>
      </body>
    </html>
  );
}
