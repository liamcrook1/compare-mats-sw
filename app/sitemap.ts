import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";
export default function sitemap(): MetadataRoute.Sitemap { return ["", "/prices", "/how-it-works", "/pricing", "/contact", "/privacy", "/terms"].map((p) => ({ url: siteUrl() + p })); }
