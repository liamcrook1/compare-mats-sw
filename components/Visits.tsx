"use client";
import { Analytics } from "@vercel/analytics/next";
import { useEffect, useState } from "react";
import { cleanUrl } from "@/lib/visits";

const KEY = "no-count";
const off = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };

/** Counts page views without cookies. Searches, list contents and comparison ids are taken out first. */
export const Visits = () => <Analytics beforeSend={(e) => (off() ? null : { ...e, url: cleanUrl(e.url) })} />;

export function CountMe() {
  const [out, setOut] = useState<boolean | null>(null);
  useEffect(() => setOut(off()), []);
  return <label className="countme"><input type="checkbox" disabled={out === null} checked={!!out} onChange={(e) => {
    try { if (e.target.checked) localStorage.setItem(KEY, "1"); else localStorage.removeItem(KEY); setOut(e.target.checked); } catch { /* This browser does not keep settings. */ }
  }} /> Do not count my visits from this browser</label>;
}
