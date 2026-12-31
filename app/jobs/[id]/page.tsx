import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JobBuilder } from "@/components/JobBuilder";
import { Picture } from "@/components/Pictures";
import { template, templates } from "@/lib/templates";
type Props = { params: Promise<{ id: string }> };
export const generateStaticParams = () => templates.map((t) => ({ id: t.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const t = template((await params).id); return t ? { title: `${t.title} calculator`, description: `${t.title}: enter your sizes for a full list of what to buy and typical UK costs. Free, no sign-up.` } : {}; }
export default async function Page({ params }: Props) {
  const t = template((await params).id);
  if (!t) notFound();
  return <div className="wrap page"><p><Link href="/jobs">All jobs</Link></p><div className="pricehead"><Picture kind={t.kind} /><h1>{t.title}</h1></div><JobBuilder id={t.id} />
    <section className="more"><h2>Other jobs</h2><ul className="links">{templates.filter((x) => x.id !== t.id).map((x) => <li key={x.id}><Link className="btn plain sm" href={`/jobs/${x.id}`}>{x.name}</Link></li>)}</ul></section></div>;
}
