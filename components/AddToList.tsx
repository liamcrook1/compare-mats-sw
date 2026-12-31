"use client";
import Link from "next/link";
import { useState } from "react";
import { addToOpenJob, type Item } from "@/lib/joblist";
export function AddToList({ item }: { item: Omit<Item, "id"> }) {
  const [note, setNote] = useState<{ for: string; text: string } | null>(null), key = JSON.stringify(item);
  const add = () => { const r = addToOpenJob(item); setNote({ for: key, text: r === "added" ? "Added." : r === "full" ? "That list is full." : "This browser will not save lists." }); };
  return <div className="rowline addlist"><button type="button" className="btn" onClick={add}>Add to my job list</button><span role="status">{note?.for === key && <>{note.text} <Link href="/list">See my list</Link></>}</span></div>;
}
