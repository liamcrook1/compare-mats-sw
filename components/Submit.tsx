"use client";
import { useFormStatus } from "react-dom";
export function Submit({ children, className = "btn" }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return <button className={className} disabled={pending}>{pending ? "One moment" : children}</button>;
}
