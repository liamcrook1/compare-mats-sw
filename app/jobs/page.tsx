import type { Metadata } from "next";
import Link from "next/link";
import { Picture } from "@/components/Pictures";
import { templates } from "@/lib/templates";
export const metadata: Metadata = { title: "Common jobs", description: "Put in your sizes and get the full materials list with typical UK costs, for patios, walls, fences, decking, roofs and more." };
export default function Page() { return <div className="wrap page"><h1>What are you building?</h1><p className="lead">Put in your sizes. Get the whole materials list and what it should cost.</p><div className="tiles jobs-tiles big-tiles">{templates.map((t) => <Link key={t.id} href={`/jobs/${t.id}`}><Picture kind={t.kind} /><span>{t.name}</span></Link>)}</div></div>; }
