import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { SavedComparison } from "@/components/SavedComparison";
import { requireUser, userClient } from "@/lib/supabase/server";
import type { ComparisonData } from "@/lib/types";
export const metadata: Metadata = { title: "Comparison" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const { data, error } = await (await userClient()).from("comparisons").select("id, title, data").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!data) notFound();
  return <SavedComparison id={data.id} title={data.title} initial={data.data as ComparisonData} />;
}
