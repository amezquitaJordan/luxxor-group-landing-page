import type { NextConfig } from "next";
import { PDF_DISPONIBLE, RUTA_CORTA_PDF, RUTA_PDF } from "./lib/brochure";

const nextConfig: NextConfig = {
  async redirects() {
    // Temporal (307) a propósito: un 308 queda cacheado en el navegador y esta URL, impresa en los QR,
    // debe poder apuntar a otro PDF más adelante.
    return PDF_DISPONIBLE ? [{ source: RUTA_CORTA_PDF, destination: RUTA_PDF, permanent: false }] : [];
  },
  images: {
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
