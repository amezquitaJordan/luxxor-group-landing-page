import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { landing } from "../../contenido/landing";
import { abrir } from "./utilidades";

/** /brochure (Figma 148:372 · 149:363): rutas del hotfix, contenido de la única fuente y banderas. */
test.describe("rutas", () => {
  for (const origen of ["tarjeta", "volante", "pendon", "evento", "redes"]) {
    test(`/brochure/${origen} responde 200`, async ({ request }) => {
      expect((await request.get(`/brochure/${origen}`)).status()).toBe(200);
    });
  }
  test("/brochure responde 200 y un origen desconocido, 404", async ({ request }) => {
    expect((await request.get("/brochure")).status()).toBe(200);
    expect((await request.get("/brochure/otro")).status()).toBe(404);
  });
  test("/brochure.pdf redirige con 307 al PDF", async ({ request }) => {
    const r = await request.get("/brochure.pdf", { maxRedirects: 0 });
    expect(r.status()).toBe(307);
    expect(r.headers().location).toMatch(/\/descargas\/.+\.pdf$/);
  });
});

test("orden de secciones, noindex y sin parámetros de consulta en los enlaces", async ({ page }) => {
  await abrir(page, "/brochure");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(landing.brochure.pagina.titulo);
  const ids = await page.locator("main > section, main > footer, footer").evaluateAll((e) => e.map((x) => x.id || x.tagName.toLowerCase()));
  expect(ids.filter((i) => i)).toEqual(
    expect.arrayContaining(["brochure-cabecera", "servicios", "metodologia", "obras", "equipo", "contacto"]),
  );
  // Los enlaces internos (Analytics cuenta la ruta, no parámetros) no llevan consulta; wa.me lleva el mensaje.
  expect(await page.locator("a[href^='/'][href*='?']").count()).toBe(0);
});

test("contenido de landing.ts, 6 pasos, 3 obras y 4 fotos menos la de la bandera, sin pies ni matrículas", async ({ page }) => {
  await abrir(page, "/brochure");
  await expect(page.locator("#metodologia ol > li")).toHaveCount(6);
  await expect(page.locator("#servicios ul > li")).toHaveCount(5);
  await expect(page.locator("#servicios")).toContainText("Entrega: memoria, planos y cantidades");
  await expect(page.locator("#obras ul").first().locator("> li")).toHaveCount(3);
  // fotoCubiertaCurva apagada: 3 de las 4 fotos y sin «20 t», igual que la landing.
  await expect(page.locator("#obras img")).toHaveCount(3);
  await expect(page.locator("#obras figcaption")).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText(/20 t\b/);
  await expect(page.locator("#obras")).toContainText("Cubierta curva");
  await expect(page.locator("#equipo")).not.toContainText(/COPNIA|CPNAA|matr[ií]cula/i);
  await expect(page.locator("#equipo li")).toHaveCount(3);
  // El tamaño sale del archivo (no está escrito a mano).
  await expect(page.getByRole("link", { name: /^Descargar PDF \(\d+,\d MB\)$/ })).toHaveCount(2);
});

test("«Descargar PDF» tiene relleno y contraste ≥ 4,5:1", async ({ page }) => {
  await abrir(page, "/brochure");
  const medida = await page.getByRole("link", { name: /^Descargar PDF/ }).first().evaluate((el) => {
    const e = getComputedStyle(el);
    const lum = (c: string) => {
      const [r, g, b] = (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number).map((v) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    const [a, b] = [lum(e.color), lum(e.backgroundColor)].sort((x, y) => y - x);
    return { fondo: e.backgroundColor, contraste: (a! + 0.05) / (b! + 0.05) };
  });
  expect(medida.fondo).not.toBe("rgba(0, 0, 0, 0)");
  expect(medida.contraste).toBeGreaterThanOrEqual(4.5);
});

test("axe sin violaciones y sin desbordamiento horizontal", async ({ page }) => {
  await abrir(page, "/brochure/tarjeta");
  const v = (await new AxeBuilder({ page }).analyze()).violations;
  expect(v.map((x) => `${x.id}: ${x.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
  const a = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, vista: document.documentElement.clientWidth }));
  expect(a.doc).toBeLessThanOrEqual(a.vista);
});

test("portada del PDF en la cabecera y en «Lleve el portafolio completo»: alt, proporción fija y borde latón en oscuro", async ({ page }, info) => {
  await abrir(page, "/brochure");
  const portadas = page.locator("main img[alt^='Portada del portafolio']");
  await expect(portadas).toHaveCount(2);
  for (let i = 0; i < 2; i++) {
    const img = portadas.nth(i);
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth > 0)).toBe(true);
    expect(await img.getAttribute("width")).toBe("918");
    expect(await img.getAttribute("height")).toBe("1188");
    const caja = (await img.boundingBox())!;
    expect(Math.abs(caja.width / caja.height - 612 / 792)).toBeLessThan(0.01);
    if (info.project.name.endsWith("oscuro")) {
      const [borde, laton] = await img.evaluate((e) => {
        const sonda = document.createElement("i");
        sonda.style.color = "var(--color-detalle-laton)";
        document.body.append(sonda);
        const color = getComputedStyle(sonda).color;
        sonda.remove();
        return [getComputedStyle(e).borderTopColor, color];
      });
      expect(borde).toBe(laton);
    }
  }
});
