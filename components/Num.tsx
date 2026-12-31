"use client";
import { useState } from "react";
/** Keeps what is being typed, so "1." is not wiped before the 5 arrives. */
export function Num({ value, onChange, label, id, placeholder }: { value: number | null; onChange: (n: number | null) => void; label?: string; id?: string; placeholder?: string }) {
  const [draft, setDraft] = useState<string | null>(null);
  return <input id={id} inputMode="decimal" aria-label={label} placeholder={placeholder} value={draft ?? value ?? ""} onChange={(e) => {
    const t = e.target.value.replace(/[£,\s]/g, "");
    if (!/^\d*\.?\d*$/.test(t)) return;
    setDraft(t); onChange(t === "" || t === "." ? null : Number(t));
  }} onBlur={() => setDraft(null)} />;
}
