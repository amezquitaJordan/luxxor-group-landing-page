import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { esMovil } from "./utilidades";

/**
 * Movimiento en CSS (Sesión 6c): barra de lectura, trazo de pasos, revelado de titulares y de fotos de casos,
 * elevación de tarjetas y cascada de la galería. Todo se apaga con «reducir movimiento».
 */
test.beforeEach(({}, info) => test.skip(esMovil(info) || info.project.name.endsWith("oscuro"), "escritorio claro"));

const SELECTORES = {
  barra: [".encabezado-sombra", "::before"],
  sombra: [".encabezado-sombra", "::after"],
  titular: ["h2.titular-revelar", ""],
  foto: [".foto-clip", ""],
  paso: [".paso-trazo", "::before"],
} as const;

const nombreAnimacion = (page: Page, [selector, pseudo]: readonly [string, string] | readonly string[]) =>
  page.evaluate(([s, p]) => getComputedStyle(document.querySelector(s!)!, p || null).animationName, [selector, pseudo]);

async function recorrer(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 450) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 30));
    }
  });
}

test("con movimiento reducido no hay animaciones activas ni de scroll", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const par of Object.values(SELECTORES)) expect(await nombreAnimacion(page, par)).toBe("none");
  await recorrer(page);
  // Ni una @keyframes en marcha. (El botón flotante conserva su fundido de opacidad de 200 ms: es una
  // transición, la excepción «solo opacidad» de la regla de movimiento reducido.)
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a instanceof CSSAnimation && a.playState === "running").length)).toBe(0);
  expect(await page.locator(".galeria-item").first().evaluate((e) => getComputedStyle(e).animationName)).toBe("none");
});

test("sin preferencia: cada animación está declarada y el estado final es el correcto", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  test.skip(!(await page.evaluate(() => CSS.supports("animation-timeline", "view()"))), "sin animation-timeline");
  expect(await nombreAnimacion(page, SELECTORES.barra)).toBe("progreso-lectura");
  expect(await nombreAnimacion(page, SELECTORES.titular)).toBe("destapar-titular");
  expect(await nombreAnimacion(page, SELECTORES.foto)).toBe("descubrir-foto");
  expect(await nombreAnimacion(page, SELECTORES.paso)).toBe("trazar-regla");

  const barra = () => page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector(".encabezado-sombra")!, "::before").transform).a);
  expect(await barra()).toBeLessThan(0.05); // arriba: sin progreso
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(150);
  expect(await barra()).toBeGreaterThan(0.95); // al final: completa

  // Titular y foto de casos, ya en pantalla: totalmente descubiertos.
  const caja = (s: string) => page.locator(s).first();
  await caja("#casos-de-estudio h2").scrollIntoViewIfNeeded();
  await caja("#casos-de-estudio .foto-clip").evaluate((e) => e.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(150);
  expect(await caja("#casos-de-estudio h2").evaluate((e) => getComputedStyle(e).clipPath)).toMatch(/^inset\(0(px|%)?( 0(px|%)?){0,3}\)$/);
  expect(await caja("#casos-de-estudio .foto-clip").evaluate((e) => getComputedStyle(e).clipPath)).toMatch(/^inset\(0(px|%)?( 0(px|%)?){0,3}\)$/);
});

test("sin CLS al recorrer la página con las animaciones activas, y axe sin violaciones", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.evaluate(() => {
    (window as unknown as { __cls: number }).__cls = 0;
    new PerformanceObserver((l) => {
      for (const e of l.getEntries() as unknown as { hadRecentInput: boolean; value: number }[])
        if (!e.hadRecentInput) (window as unknown as { __cls: number }).__cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  await recorrer(page);
  await page.waitForTimeout(800);
  expect(await page.evaluate(() => (window as unknown as { __cls: number }).__cls)).toBeLessThan(0.01);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(800);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test("tarjetas de servicio: elevación de 2 px y regla de latón más larga al apuntarlas", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const tarjeta = page.locator("#servicios .ficha-servicio").nth(1);
  await tarjeta.scrollIntoViewIfNeeded();
  await tarjeta.hover();
  await page.waitForTimeout(450);
  expect(await tarjeta.evaluate((e) => getComputedStyle(e).translate)).toBe("0px -2px");
  expect(await tarjeta.locator(".ficha-regla").evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).a)).toBeCloseTo(2.4, 1);
});

test("galería: al filtrar, las fotos nuevas entran en cascada", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const filtros = page.locator("#galeria button[aria-pressed]");
  await filtros.nth(1).click();
  const primera = page.locator("#galeria .galeria-item").first();
  expect(await primera.evaluate((e) => getComputedStyle(e).animationName)).toBe("destapar-galeria");
  expect(await primera.evaluate((e) => getComputedStyle(e).animationDelay)).toBe("0s");
  await page.waitForTimeout(900);
  expect(await primera.evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
});
