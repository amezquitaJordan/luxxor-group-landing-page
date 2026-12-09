import type { MetadataRoute } from "next";
import { sitio } from "@/config/sitio";

/** Producción: indexable y con sitemap. Vistas previas y local: todo bloqueado (además del meta noindex). */
export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV !== "production") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${sitio.url}/sitemap.xml` };
}
