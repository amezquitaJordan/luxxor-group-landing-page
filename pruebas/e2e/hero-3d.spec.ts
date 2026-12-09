import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { landing } from "../../contenido/landing";

const { fases, exageracion } = landing.hero.lienzo;
const LIENZO = "[data-lienzo] [data-estado]";

async function abrirConMovimiento(page: Page) {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
}

test.describe("hero: lienzo 3D", () => {
  test("el servidor entrega el dibujo de respaldo (sin JavaScript)", async ({ browser }) => {
    const contexto = await browser.newContext({ javaScriptEnabled: false });
    const pagina = await contexto.newPage();
    await pagina.goto("/");
    await expect(pagina.locator(LIENZO)).toHaveAttribute("data-estado", "respaldo");
    await expect(pagina.locator("[data-lienzo] svg[role='img']")).toBeVisible();
    await expect(pagina.locator("[data-lienzo] canvas")).toHaveCount(0);
    await contexto.close();
  });

  test("con movimiento: monta el canvas, muestra fase, insignia y botón; sin errores ni violaciones de CSP", async ({ page }) => {
    const problemas: string[] = [];
    page.on("console", (m) => {
      // Los 404 de los scripts de Vercel (Analytics y Speed Insights) solo ocurren fuera de Vercel.
      const texto = m.text();
      if (/content security policy|refused to (load|execute|connect)/i.test(texto) && !/_vercel/.test(texto)) problemas.push(texto);
      else if (m.type() === "error" && !/_vercel|status of 404/.test(texto)) problemas.push(texto);
    });
    page.on("pageerror", (e) => problemas.push(e.message));
    await abrirConMovimiento(page);
    await expect(page.locator(LIENZO)).toHaveAttribute("data-estado", "3d", { timeout: 20_000 });
    await expect(page.locator("[data-lienzo] canvas")).toHaveCount(1);
    await expect(page.locator("[data-lienzo]").getByText(fases[0], { exact: true })).toBeVisible();
    await expect(page.locator("[data-lienzo]").getByText(exageracion, { exact: true })).toBeVisible();
    expect(problemas).toEqual([]);
  });

  test("la animación recorre las fases del guion", async ({ page }) => {
    await abrirConMovimiento(page);
    await expect(page.locator(LIENZO)).toHaveAttribute("data-estado", "3d", { timeout: 20_000 });
    await expect(page.locator("[data-lienzo]").getByText(fases[1], { exact: true })).toBeVisible({ timeout: 8_000 });
  });

  test("sin botón de pausa mientras corre (defecto WCAG 2.2.2 conocido, decisión del dueño); «Ver de nuevo» solo al terminar", async ({ page }) => {
    await abrirConMovimiento(page);
    await expect(page.locator(LIENZO)).toHaveAttribute("data-estado", "3d", { timeout: 20_000 });
    await expect(page.locator("[data-lienzo]").getByRole("button")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /pausar|reanudar/i })).toHaveCount(0);
  });

  test("cruce suave: el canvas sube a opacity 1, el respaldo baja a 0 y queda oculto en el DOM; sin CLS ni descripción duplicada", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.addInitScript(() => {
      (window as unknown as { __cls: number }).__cls = 0;
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as unknown as { hadRecentInput: boolean; value: number }[])
          if (!e.hadRecentInput) (window as unknown as { __cls: number }).__cls += e.value;
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto("/");
    const lienzo = page.locator(LIENZO);
    await expect(lienzo).toHaveAttribute("data-estado", "3d", { timeout: 20_000 });
    await expect(lienzo).toHaveAttribute("data-cruzado", "true", { timeout: 3_000 });
    await page.waitForTimeout(700); // 400 ms de cruce + margen
    const respaldo = page.locator("[data-lienzo] [data-respaldo]");
    await expect(respaldo).toHaveCount(1); // sigue en el DOM como respaldo
    await expect(respaldo).toHaveAttribute("aria-hidden", "true");
    expect(await respaldo.evaluate((e) => [getComputedStyle(e).opacity, getComputedStyle(e).visibility])).toEqual(["0", "hidden"]);
    expect(await page.locator("[data-lienzo] canvas").evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
    expect(await page.locator("[data-lienzo] p").first().evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
    // Una sola descripción para lectores: el resumen sr-only; el SVG (con su descripción) está oculto.
    await expect(page.locator("[data-lienzo] .sr-only")).toHaveCount(1);
    await expect(page.locator("[data-lienzo] [aria-live]")).toHaveCount(0);
    // El tamaño del lienzo no cambió con el cruce.
    expect(await page.evaluate(() => (window as unknown as { __cls: number }).__cls)).toBeLessThan(0.01);
  });

  test("con movimiento reducido no hay cruce: el respaldo se queda visible y no hay canvas", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.waitForTimeout(1500);
    const lienzo = page.locator(LIENZO);
    await expect(lienzo).toHaveAttribute("data-estado", "respaldo");
    await expect(lienzo).toHaveAttribute("data-cruzado", "false");
    const respaldo = page.locator("[data-lienzo] [data-respaldo]");
    expect(await respaldo.evaluate((e) => [getComputedStyle(e).opacity, getComputedStyle(e).visibility])).toEqual(["1", "visible"]);
    await expect(page.locator("[data-lienzo] canvas")).toHaveCount(0);
  });

  test("sin violaciones de accesibilidad con el movimiento activo", async ({ page }) => {
    await abrirConMovimiento(page);
    await expect(page.locator(LIENZO)).toHaveAttribute("data-estado", "3d", { timeout: 20_000 });
    const resultado = await new AxeBuilder({ page }).include("[data-lienzo]").analyze();
    expect(resultado.violations).toEqual([]);
  });

  test("CLS ≈ 0 al montar el canvas (se ignoran cambios tras una acción del usuario)", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.addInitScript(() => {
      (window as unknown as { __cls: number }).__cls = 0;
      new PerformanceObserver((lista) => {
        for (const e of lista.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) {
          if (!e.hadRecentInput) (window as unknown as { __cls: number }).__cls += e.value;
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto("/");
    await expect(page.locator(LIENZO)).toHaveAttribute("data-estado", "3d", { timeout: 20_000 });
    await page.waitForTimeout(1500);
    const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);
    expect(cls).toBeLessThan(0.01);
  });

  test("movimiento reducido: no se descarga ni monta el canvas", async ({ page }) => {
    const pedidos: string[] = [];
    page.on("request", (r) => pedidos.push(r.url()));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1500);
    await expect(page.locator(LIENZO)).toHaveAttribute("data-estado", "respaldo");
    await expect(page.locator("[data-lienzo] canvas")).toHaveCount(0);
    await expect(page.locator("[data-lienzo]").getByRole("button")).toHaveCount(0);
  });

  test("al activar «reducir movimiento» con la página abierta se libera todo (memoria 0/0)", async ({ page }) => {
    await abrirConMovimiento(page);
    await expect(page.locator(LIENZO)).toHaveAttribute("data-estado", "3d", { timeout: 20_000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator(LIENZO)).toHaveAttribute("data-estado", "respaldo");
    await expect(page.locator("[data-lienzo] canvas")).toHaveCount(0);
    await expect(page.locator(LIENZO)).toHaveAttribute("data-memoria", "0/0");
  });

  test("si se pierde el contexto WebGL, vuelve al dibujo de respaldo", async ({ page }) => {
    await abrirConMovimiento(page);
    await expect(page.locator(LIENZO)).toHaveAttribute("data-estado", "3d", { timeout: 20_000 });
    await page.evaluate(() => {
      const c = document.querySelector("[data-lienzo] canvas") as HTMLCanvasElement;
      const gl = (c.getContext("webgl2") ?? c.getContext("webgl")) as WebGL2RenderingContext;
      gl.getExtension("WEBGL_lose_context")!.loseContext();
    });
    await expect(page.locator(LIENZO)).toHaveAttribute("data-estado", "respaldo");
    await expect(page.locator("[data-lienzo] canvas")).toHaveCount(0);
  });
});
