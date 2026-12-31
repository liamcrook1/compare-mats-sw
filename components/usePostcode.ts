"use client";
import { useEffect, useState } from "react";
import { tidyPostcode } from "@/lib/nearby";
/** One postcode, kept on the visitor's device and shared by every box on the page. */
export function usePostcode(): [string, (t: string) => void] {
  const [text, setText] = useState("");
  useEffect(() => {
    try { setText(localStorage.getItem("postcode") ?? ""); } catch {}
    const hear = (e: Event) => setText((e as CustomEvent<string>).detail);
    addEventListener("postcode", hear);
    return () => removeEventListener("postcode", hear);
  }, []);
  return [text, (t) => {
    setText(t);
    try { const p = tidyPostcode(t); if (p) localStorage.setItem("postcode", p); else if (!t) localStorage.removeItem("postcode"); } catch {}
    dispatchEvent(new CustomEvent("postcode", { detail: t }));
  }];
}
