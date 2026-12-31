import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource-variable/hanken-grotesk/wght.css";
import "./globals.css";
import { logOut } from "./actions";
import { Mark } from "@/components/Logo";
import { Menu } from "@/components/Menu";
import { Visits } from "@/components/Visits";
import { site } from "@/lib/config";
import { hasAccounts, hasAi, siteUrl } from "@/lib/env";
import { getUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${site.name}: work out, find and compare building materials`, template: `%s | ${site.name}` },
  description: "Work out how much you need and what it should cost, check UK stores, find suppliers near you and compare merchant quotes line by line.",
  applicationName: site.name,
  alternates: { canonical: "./" },
  openGraph: { siteName: site.name, type: "website", locale: "en_GB" },
};
export const viewport: Viewport = { themeColor: "#ffffff" };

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
              <Link href="/app">{hasAi() ? "My comparisons" : "Home"}</Link>
              <Link href="/prices">Prices</Link>
              <Link href="/list">Job list</Link>
              <Link href="/app/ask">Ask merchants</Link>
              <Link href="/app/prices">My trade prices</Link>
              <Link href="/account">Account</Link>
              <form action={logOut}><button className="linkbtn">Log out</button></form>
            </> : <>
              <Link href="/prices">Prices</Link>
              <Link href="/#calculator">Quantities</Link>
              <Link href="/jobs">Common jobs</Link>
              <Link href="/list">Job list</Link>
              <Link href="/how-it-works">How it works</Link>
              {hasAccounts() && <><Link href="/pricing">Plans</Link><Link href="/login">Log in</Link><Link className="btn small-btn" href="/signup">Join free</Link></>}
            </>}
          </Menu>
        </div></header>
        <main id="main">{children}</main>
        <footer className="foot"><div className="wrap footgrid">
          <div><Link className="brand" href="/"><Mark size={26} light />{site.name}</Link><p>Find and compare building materials, for DIYers and the trade.</p></div>
          <nav aria-label="Site"><Link href="/prices">Prices</Link><Link href="/jobs">Common jobs</Link><Link href="/list">Job list</Link><Link href="/#near-you">Suppliers near you</Link><Link href="/how-it-works">How it works</Link><Link href="/pricing">Plans</Link></nav>
          <nav aria-label="Help and policies"><Link href="/suppliers">For suppliers</Link><Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></nav>
        </div><div className="wrap"><p className="fine">{site.name} is independent. Store names belong to their owners, and being listed here does not mean a store endorses us.</p></div></footer>
        {process.env.VERCEL_ENV === "production" && <Visits />}
      </body>
    </html>
  );
}
