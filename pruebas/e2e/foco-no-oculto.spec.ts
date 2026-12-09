import { expect, test } from "@playwright/test";
import { abrir } from "./utilidades";

/**
 * WCAG 2.4.11: al recorrer la página con Tab, ningún elemento enfocable de <main> y del pie queda
 * tapado por el encabezado fijo (arriba) ni por la franja del botón flotante (abajo).
 */
test("ningún elemento enfocable queda tapado por el encabezado o el botón flotante", async ({ page }) => {
  await abrir(page, "/");
  await page.locator("#preguntas-frecuentes details").evaluateAll((d) => d.forEach((e) => e.setAttribute("open", "")));
  const tapados: string[] = [];
  let revisados = 0;
  for (let paso = 0; paso < 400; paso += 1) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const encabezado = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
      const r = el.getBoundingClientRect();
      return {
        etiqueta: `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""} «${(el.textContent ?? el.getAttribute("aria-label") ?? "").trim().slice(0, 40)}»`,
        enEncabezado: !!el.closest("header"),
        flotante: !!el.closest(".boton-flotante"),
        enMain: !!el.closest("main, footer"),
        arriba: r.top,
        abajo: r.bottom,
        alto: window.innerHeight,
        encabezado,
      };
    });
    if (!info) break;
    if (info.enEncabezado || info.flotante || !info.enMain) continue;
    revisados += 1;
    if (info.arriba < info.encabezado - 0.5) tapados.push(`${info.etiqueta}: bajo el encabezado (top ${info.arriba} < ${info.encabezado})`);
    if (info.abajo > info.alto - 0.5) tapados.push(`${info.etiqueta}: fuera de pantalla por abajo`);
  }
  expect(revisados).toBeGreaterThan(20);
  expect(tapados).toEqual([]);
});
