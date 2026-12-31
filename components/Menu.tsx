"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
/** On phones the links fold away behind a Menu button. On wider screens they are always shown. */
export function Menu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  return <><button className="menubtn" type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
    <nav id="menu" aria-label="Main" className={open ? "open" : undefined} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>{children}</nav></>;
}
