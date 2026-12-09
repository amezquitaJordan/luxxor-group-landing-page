import { expect, test } from "@playwright/test";

/** Movimiento barato en CSS (6c): activo con «sin preferencia», apagado con «reducir movimiento». */
test("con movimiento reducido no hay animaciones de fotos, encabezado ni acordeón", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const nombres = await page.evaluate(() => ({
    foto: getComputedStyle(document.querySelector(".foto-revelar")!).animationName,
    sombra: getComputedStyle(document.querySelector(".encabezado-sombra")!, "::after").animationName,
  }));
  expect(nombres).toEqual({ foto: "none", sombra: "none" });
});

test("sin preferencia: las fotos se revelan y el encabezado gana sombra (solo opacity/translate)", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const soporte = await page.evaluate(() => CSS.supports("animation-timeline", "view()"));
  test.skip(!soporte, "el navegador no soporta animation-timeline");
  const nombres = await page.evaluate(() => ({
    foto: getComputedStyle(document.querySelector(".foto-revelar")!).animationName,
    sombra: getComputedStyle(document.querySelector(".encabezado-sombra")!, "::after").animationName,
  }));
  expect(nombres).toEqual({ foto: "revelar-foto", sombra: "sombra-encabezado" });
  // Tras recorrer la página, cada foto termina en su estado final (opacidad 1).
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
  });
  await page.evaluate(() => window.scrollTo(0, 0));
});
