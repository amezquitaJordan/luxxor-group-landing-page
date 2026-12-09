import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { esMovil } from "./utilidades";

/** Revelado circular del cambio de tema (View Transitions) y su respaldo instantáneo. */
test.beforeEach(({}, info) => test.skip(esMovil(info) || info.project.name.endsWith("oscuro"), "escritorio claro"));

async function espiarTransiciones(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __transiciones: number };
    w.__transiciones = 0;
    const original = document.startViewTransition?.bind(document);
    if (original) {
      document.startViewTransition = ((cb: () => void) => {
        w.__transiciones += 1;
        return original(cb);
      }) as typeof document.startViewTransition;
    }
  });
}
const tema = (page: Page) => page.evaluate(() => document.documentElement.getAttribute("data-theme"));
const transiciones = (page: Page) => page.evaluate(() => (window as unknown as { __transiciones: number }).__transiciones);

test("con movimiento reducido el cambio es instantáneo, sin View Transition", async ({ page }) => {
  await espiarTransiciones(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Cambiar a modo oscuro" }).click();
  expect(await tema(page)).toBe("dark");
  expect(await transiciones(page)).toBe(0);
});

test("sin preferencia: revelado en ambos sentidos, estado final correcto, persistencia, sin CLS ni errores", async ({ page }) => {
  await espiarTransiciones(page);
  const errores: string[] = [];
  page.on("console", (m) => m.type() === "error" && !/_vercel|404/.test(m.text()) && errores.push(m.text()));
  page.on("pageerror", (e) => errores.push(e.message));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.evaluate(() => {
    (window as unknown as { __cls: number }).__cls = 0;
    new PerformanceObserver((l) => {
      for (const e of l.getEntries() as unknown as { hadRecentInput: boolean; value: number }[])
        if (!e.hadRecentInput) (window as unknown as { __cls: number }).__cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  const soporta = await page.evaluate(() => typeof document.startViewTransition === "function");
  test.skip(!soporta, "sin View Transitions");

  await page.getByRole("button", { name: "Cambiar a modo oscuro" }).click();
  await expect.poll(() => tema(page)).toBe("dark");
  expect(await transiciones(page)).toBe(1);
  await page.waitForTimeout(700);
  expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe("dark");
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).not.toBe("rgb(255, 255, 255)");

  await page.getByRole("button", { name: "Cambiar a modo claro" }).click();
  await expect.poll(() => tema(page)).toBe("light");
  expect(await transiciones(page)).toBe(2);
  await page.waitForTimeout(700);
  expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe("light");

  expect(await page.evaluate(() => (window as unknown as { __cls: number }).__cls)).toBeLessThan(0.01);
  expect(errores).toEqual([]);
});

test("axe: 0 violaciones en claro y en oscuro tras conmutar", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole("button", { name: "Cambiar a modo oscuro" }).click();
  await expect.poll(() => tema(page)).toBe("dark");
  await page.waitForTimeout(700);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
