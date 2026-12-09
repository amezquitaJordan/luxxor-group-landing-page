import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { categoriasGaleria, galeria } from "../../contenido/galeria";
import { abrir } from "./utilidades";

const SECCION = "#galeria";

test.describe("galería de obra", () => {
  test("muestra 17 fotos y «Todas · 17», sin pies de foto ni texto de ayuda", async ({ page }) => {
    await abrir(page, "/");
    const seccion = page.locator(SECCION);
    await expect(seccion.getByRole("button", { name: "Todas · 17" })).toHaveAttribute("aria-pressed", "true");
    await expect(seccion.locator("li img")).toHaveCount(17);
    await expect(seccion.locator("figcaption")).toHaveCount(0);
    await expect(seccion).not.toContainText(/toque una foto/i);
  });

  test("cada filtro muestra solo sus fotos y marca aria-pressed", async ({ page }) => {
    await abrir(page, "/");
    const seccion = page.locator(SECCION);
    // Los recuentos salen de la lista (contenido/galeria.ts), no se escriben a mano.
    const esperado = categoriasGaleria.map((c) => [c.etiqueta, galeria.filter((g) => g.categoria === c.id).length] as const);
    let suma = 0;
    for (const [nombre, cantidad] of esperado) {
      const boton = seccion.getByRole("button", { name: nombre });
      await boton.click();
      await expect(boton).toHaveAttribute("aria-pressed", "true");
      await expect(seccion.getByRole("button", { name: "Todas · 17" })).toHaveAttribute("aria-pressed", "false");
      await expect(seccion.locator("li img")).toHaveCount(cantidad);
      suma += cantidad;
    }
    expect(suma).toBe(galeria.length);
    await seccion.getByRole("button", { name: "Todas · 17" }).click();
    await expect(seccion.locator("li img")).toHaveCount(17);
  });

  test("los filtros se usan con teclado y miden al menos 44 px", async ({ page }) => {
    await abrir(page, "/");
    const filtro = page.locator(SECCION).getByRole("button", { name: "Acabados" });
    await filtro.focus();
    await page.keyboard.press("Enter");
    await expect(filtro).toHaveAttribute("aria-pressed", "true");
    const altos = await page.locator(`${SECCION} button`).evaluateAll((b) => b.map((e) => e.getBoundingClientRect().height));
    for (const alto of altos) expect(alto).toBeGreaterThanOrEqual(44);
  });

  test("sin violaciones de accesibilidad con un filtro activo", async ({ page }) => {
    await abrir(page, "/");
    await page.locator(SECCION).getByRole("button", { name: "Diseño y modelado" }).click();
    await page.locator(SECCION).scrollIntoViewIfNeeded();
    await page.waitForLoadState("networkidle");
    const r = await new AxeBuilder({ page }).include(SECCION).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
  });

  test("sin desbordamiento horizontal", async ({ page }) => {
    await abrir(page, "/");
    const desborda = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(desborda).toBe(false);
  });

  test("el nombre accesible de cada filtro contiene su etiqueta visible (WCAG 2.5.3)", async ({ page }) => {
    await abrir(page, "/");
    const botones = page.locator(`${SECCION} button[aria-pressed]`);
    const total = await botones.count();
    expect(total).toBe(categoriasGaleria.length + 1);
    for (let i = 0; i < total; i += 1) {
      const visible = ((await botones.nth(i).textContent()) ?? "").trim();
      const nombre = await botones.nth(i).evaluate((e) => e.getAttribute("aria-label") ?? e.getAttribute("aria-labelledby") ?? "");
      // Sin aria-label ni aria-labelledby, el nombre accesible ES el texto visible; si existiera, debe contenerlo.
      if (nombre) expect(nombre.toLowerCase()).toContain(visible.toLowerCase());
      await expect(page.locator(SECCION).getByRole("button", { name: visible, exact: true })).toHaveCount(1);
    }
  });

  test("las fotos cargan diferidas, con proporción reservada y ninguna con prioridad", async ({ page }) => {
    await abrir(page, "/");
    const imgs = page.locator(`${SECCION} li img`);
    const datos = await imgs.evaluateAll((l) =>
      l.map((e) => ({ carga: e.getAttribute("loading"), prioridad: e.getAttribute("fetchpriority"), sizes: e.getAttribute("sizes"), alto: e.closest("li")?.getBoundingClientRect().height ?? 0 })),
    );
    expect(datos).toHaveLength(galeria.length);
    for (const d of datos) {
      expect(d.carga).toBe("lazy");
      expect(d.prioridad).not.toBe("high");
      expect(d.sizes).toMatch(/50vw/);
      expect(d.alto).toBeGreaterThan(0);
    }
  });
});
