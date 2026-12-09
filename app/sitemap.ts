import type { MetadataRoute } from "next";
import { sitio } from "@/config/sitio";

/** Solo la landing y /brochure. Los orígenes de QR (/brochure/tarjeta…) apuntan al canónico /brochure. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${sitio.url}/` }, { url: `${sitio.url}/brochure` }];
}
