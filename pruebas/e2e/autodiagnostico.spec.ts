import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { abrir } from "./utilidades";

const SECCION = "#autodiagnostico";

test.describe("autodiagnóstico", () => {
  test("sin respuestas no muestra resultado", async ({ page }) => {
    await abrir(page, "/");
    await expect(page.locator(SECCION).getByRole("radiogroup")).toHaveCount(6);
    await expect(page.locator(SECCION).getByText("respuestas en «sí»")).toHaveCount(0);
  });

  test("una respuesta «sí» recomienda visita y el mensaje de WhatsApp lleva las respuestas", async ({ page }) => {
    await abrir(page, "/");
    const grupo = page.locator(SECCION).getByRole("radiogroup").nth(3);
    await grupo.getByRole("radio", { name: "Sí" }).check();
    await expect(page.locator(SECCION).getByText("1 de 6 respuestas en «sí»")).toBeVisible();
    await expect(page.locator(SECCION).getByRole("heading", { name: "Le recomendamos una visita técnica" })).toBeVisible();
    const enlace = page.locator(SECCION).getByRole("link", { name: /Enviar mis respuestas por WhatsApp/ });
    const href = decodeURIComponent((await enlace.getAttribute("href")) ?? "");
    expect(href).toContain("https://wa.me/573170303333?text=");
    expect(href).toContain("1 de 6 respuestas en «sí».");
    expect(href).toContain("Sin contestar");
  });

  test("seis «no» no dicen que la edificación esté bien", async ({ page }) => {
    await abrir(page, "/");
    const grupos = page.locator(SECCION).getByRole("radiogroup");
    for (let i = 0; i < 6; i += 1) await grupos.nth(i).getByRole("radio", { name: "No" }).check();
    const aviso = page.locator(SECCION).getByText("solo orientativo y no reemplaza la revisión de un profesional");
    await expect(aviso).toBeVisible();
    await expect(page.locator(SECCION)).not.toContainText(/urgencia/i);
  });

  test("funciona con teclado y no guarda nada", async ({ page }) => {
    await abrir(page, "/");
    const primero = page.locator(SECCION).getByRole("radio").first();
    await primero.focus();
    await page.keyboard.press("Space");
    await expect(primero).toBeChecked();
    await page.reload();
    await expect(page.locator(SECCION).getByRole("radio", { checked: true })).toHaveCount(0);
    const almacenado = await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length);
    expect(almacenado).toBe(0);
  });

  test("botones de 44 px y sin violaciones de accesibilidad con resultado visible", async ({ page }) => {
    await abrir(page, "/");
    await page.locator(SECCION).getByRole("radiogroup").first().getByRole("radio", { name: "Sí" }).check();
    const cajas = await page.locator(`${SECCION} label`).evaluateAll((l) => l.map((e) => e.getBoundingClientRect().height));
    for (const alto of cajas) expect(alto).toBeGreaterThanOrEqual(44);
    const r = await new AxeBuilder({ page }).include(SECCION).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
  });
});
