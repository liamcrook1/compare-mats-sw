import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource-variable/archivo/wdth.css";
import "./globals.css";
import { logOut } from "./actions";
import { Mark } from "@/components/Logo";
import { Menu } from "@/components/Menu";
import { site } from "@/lib/config";
import { hasAccounts, siteUrl } from "@/lib/env";
import { getUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${site.name}: find and compare building materials`, template: `%s | ${site.name}` },
  description: "Search for building materials across UK stores, and compare builders’ merchant quotes line by line on the same units, VAT and delivery.",
  openGraph: { siteName: site.name, type: "website", locale: "en_GB" },
};
export const viewport: Viewport = { themeColor: "#14231a" };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  return (
    <html lang="en-GB">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="top"><div className="wrap">
          <Link className="brand" href="/"><Mark />{site.name}</Link>
          <Menu>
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
              {hasAccounts() && <><Link href="/login">Log in</Link><Link className="btn marker small-btn" href="/signup">Join free</Link></>}
            </>}
          </Menu>
        </div></header>
        <main id="main">{children}</main>
        <footer className="foot"><div className="wrap footgrid">
          <div><Link className="brand" href="/"><Mark size={26} />{site.name}</Link><p>Find and compare building materials, for DIYers and the trade.</p></div>
          <nav aria-label="Site"><Link href="/prices">Find a material</Link><Link href="/how-it-works">How it works</Link><Link href="/pricing">Pricing</Link></nav>
          <nav aria-label="Help and policies"><Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></nav>
        </div><div className="wrap"><p className="fine">{site.name} is independent. Store names belong to their owners, and being listed here does not mean a store endorses us.</p></div></footer>
      </body>
    </html>
  );
}
