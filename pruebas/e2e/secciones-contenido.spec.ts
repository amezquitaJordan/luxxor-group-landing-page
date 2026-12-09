import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { landing } from "../../contenido/landing";
import { abrir } from "./utilidades";

const { casos, despuesDeUnSismo, comoTrabajamos, brochure } = landing;

test.describe("Casos de estudio", () => {
  test("tres casos con título, sin pies de foto y con la cubierta curva omitida (bandera apagada)", async ({ page }) => {
    await abrir(page, "/");
    const seccion = page.locator("#casos-de-estudio");
    await expect(seccion.getByRole("heading", { level: 2 })).toHaveText(casos.titulo);
    await expect(seccion.getByRole("article")).toHaveCount(3);
    for (const caso of casos.casos) await expect(seccion.getByRole("heading", { level: 3, name: caso.titulo })).toBeVisible();
    // 3 + 2 + 1 fotos: sin la foto de la cubierta curva (validar.fotoCubiertaCurva) y sin pies de foto.
    await expect(seccion.locator("img")).toHaveCount(6);
    await expect(seccion.locator("figcaption")).toHaveCount(0);
    // El dato «20 t · Coliseo Buenos Aires» atribuye la cubierta curva: no se publica.
    await expect(seccion.getByText("Coliseo Buenos Aires")).toHaveCount(0);
    await expect(seccion.getByText("Corinto", { exact: true })).toBeVisible();
  });
});

test.describe("Proyectos", () => {
  test("la ficha del Coliseo Buenos Aires no publica «20 t» con la bandera apagada", async ({ page }) => {
    await abrir(page, "/");
    const ficha = page.locator("#proyectos article", { hasText: "Coliseo Buenos Aires" });
    await expect(ficha).toContainText("Cubierta curva");
    await expect(ficha).not.toContainText("20 t");
    await expect(page.locator("#proyectos article")).toHaveCount(3);
  });
});

test.describe("Después de un sismo", () => {
  test("cinco pasos solo con título (alcance por validar) y WhatsApp con mensaje de peritaje", async ({ page }) => {
    await abrir(page, "/");
    const seccion = page.locator("#despues-de-un-sismo");
    await expect(seccion.locator("ol > li")).toHaveCount(5);
    for (const paso of despuesDeUnSismo.pasos) {
      await expect(seccion.getByRole("heading", { level: 3, name: new RegExp(paso.titulo) })).toBeVisible();
      await expect(seccion.getByText(paso.detalle)).toHaveCount(0);
    }
    const boton = seccion.getByRole("link", { name: new RegExp(despuesDeUnSismo.boton) });
    expect(await boton.getAttribute("href")).toContain("wa.me/573170303333?text=");
    expect((await boton.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  });
});

test.describe("Equipo y brochure", () => {
  test("tres personas sin matrículas, brochure con «Ver brochure» y PDF, y tarjeta", async ({ page }) => {
    await abrir(page, "/");
    const seccion = page.locator("#equipo");
    await expect(seccion.locator("ul > li")).toHaveCount(3);
    await expect(seccion).not.toContainText(/COPNIA|CPNAA|matr[ií]cula/i);
    await expect(seccion.getByRole("heading", { level: 2 })).toHaveText([landing.equipo.titulo, brochure.titulo]);
    await expect(seccion.getByText(brochure.direccion)).toBeVisible();
    expect(await seccion.getByRole("link", { name: brochure.ver }).getAttribute("href")).toBe("/brochure");
    await expect(seccion.getByRole("link", { name: /^Descargar PDF \(\d+,\d MB\)$/ })).toBeVisible();
    await expect(seccion.getByRole("link", { name: /Tarjeta de presentación/ })).toBeVisible();
  });
});

test.describe("Cómo trabajamos", () => {
  test("cuatro pasos, agendar por WhatsApp y enlace a las preguntas frecuentes", async ({ page }) => {
    await abrir(page, "/");
    const seccion = page.locator("#como-trabajamos");
    await expect(seccion.locator("ol > li")).toHaveCount(4);
    const agendar = seccion.getByRole("link", { name: new RegExp(comoTrabajamos.agendar) });
    expect(await agendar.getAttribute("href")).toContain("wa.me/573170303333");
    expect(await seccion.getByRole("link", { name: comoTrabajamos.verPreguntas }).getAttribute("href")).toBe("#preguntas-frecuentes");
  });
});

test("las secciones nuevas no tienen violaciones de accesibilidad", async ({ page }) => {
  await abrir(page, "/");
  const resultado = await new AxeBuilder({ page })
    .include("#casos-de-estudio")
    .include("#despues-de-un-sismo")
    .include("#equipo")
    .include("#como-trabajamos")
    .analyze();
  expect(resultado.violations).toEqual([]);
});

test("sin desbordamiento horizontal con las secciones nuevas", async ({ page }) => {
  await abrir(page, "/");
  const ancho = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, vista: document.documentElement.clientWidth }));
  expect(ancho.doc).toBeLessThanOrEqual(ancho.vista);
});
