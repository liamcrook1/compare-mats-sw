import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";
import { guides } from "@/lib/guide";
import { templates } from "@/lib/templates";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/prices", "/jobs", "/list", "/suppliers", "/how-it-works", "/pricing", "/contact", "/privacy", "/terms", ...templates.map((t) => `/jobs/${t.id}`), ...guides.map((g) => `/prices/${g.id}`)].map((p) => ({ url: siteUrl() + p }));
}
