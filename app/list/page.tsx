import type { Metadata } from "next";
import { JobList } from "@/components/JobList";
export const metadata: Metadata = { title: "Job list", description: "Paste a materials list, see what it should cost, ask merchants on WhatsApp and compare what they charge, then quote your customer. No sign-up." };
export default function Page() { return <div className="wrap page"><h1>Job list</h1><p className="lead">One list. A typical cost straight away. See which merchant wins, then quote your customer. No sign-up.</p><JobList /></div>; }
