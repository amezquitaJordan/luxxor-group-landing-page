import { expect, test } from "@playwright/test";
import { galeria } from "../../contenido/galeria";
import { abrir, esMovil, esperarFlotanteOculto, esperarFlotanteVisible } from "./utilidades";

/** Orden de Figma 03 (15:2). Credenciales no lleva id. Equipo y brochure sustituye a Dirección técnica y Descargas; Obras en ejecución se retiró (la galería la reemplaza). */
const SECCIONES = [
  "inicio",
  "servicios",
  "casos-de-estudio",
  "cuando-se-necesita",
  "autodiagnostico",
  "metodologia",
  "ensayos",
  "galeria",
  "proyectos",
  "despues-de-un-sismo",
  "complementarios",
  "equipo",
  "como-trabajamos",
  "preguntas-frecuentes",
  "contacto",
];

const NOMBRES_CLIENTES = /interpl[aá]sticos|tecnoqu[ií]micas|farmatodo|super ?farma|yumbo|wan su lay/i;

test.describe("estructura", () => {
  test("secciones en el orden de Figma y un solo h1", async ({ page }) => {
    await abrir(page, "/");
    const ids = await page.locator("main section[id]").evaluateAll((s) => s.map((e) => e.id));
    expect(ids).toEqual(SECCIONES);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText("Sabemos cómo se comporta su edificación ante un sismo.");
  });

  test("los encabezados no saltan niveles", async ({ page }) => {
    await abrir(page, "/");
    const niveles = await page.locator("h1, h2, h3, h4, h5, h6").evaluateAll((h) => h.map((e) => Number(e.tagName[1])));
    expect(niveles[0]).toBe(1);
    for (let i = 1; i < niveles.length; i++) expect(niveles[i]! - niveles[i - 1]!).toBeLessThanOrEqual(1);
  });

  test("cada ancla interna lleva a un id existente", async ({ page }) => {
    await abrir(page, "/");
    const destinos = await page.locator('a[href^="#"]').evaluateAll((a) => a.map((e) => e.getAttribute("href")!.slice(1)));
    for (const id of new Set(destinos)) await expect(page.locator(`[id="${id}"]`)).toHaveCount(1);
  });

  test("el ancla deja la sección bajo el encabezado fijo", async ({ page }) => {
    await abrir(page, "/");
    await page.getByRole("link", { name: "Ver la metodología" }).click();
    await expect(page).toHaveURL(/#metodologia$/);
    const titulo = (await page.locator("#metodologia h2").boundingBox())!;
    const encabezado = (await page.locator("header").first().boundingBox())!;
    expect(titulo.y).toBeGreaterThanOrEqual(encabezado.y + encabezado.height - 1);
  });
});

test.describe("contenido apagado y datos", () => {
  test("sin nombres de clientes, enlaces legales ni «Preguntar al asistente»", async ({ page }) => {
    await abrir(page, "/");
    const texto = await page.locator("body").innerText();
    expect(texto).not.toMatch(NOMBRES_CLIENTES);
    const html = await page.content();
    expect(html).not.toMatch(NOMBRES_CLIENTES);
    // HTML completo servido (incluye los <span> ocultos de TextoResponsivo y la carga de RSC).
    const servido = await (await page.request.get("/")).text();
    expect(servido).toContain("Adecuación de locales y droguerías · fachadas, avisos y mobiliario.");
    expect(servido).not.toMatch(NOMBRES_CLIENTES);
    await expect(page.getByRole("navigation", { name: "Legal" })).toHaveCount(0);
    await expect(page.getByText("Preguntar al asistente")).toHaveCount(0);
    await expect(page.locator('a[href="/politica-de-datos"], a[href="/terminos"]')).toHaveCount(0);
  });

  test("Contacto: WhatsApp oficial y teléfono de operaciones", async ({ page }) => {
    await abrir(page, "/");
    const contacto = page.locator("#contacto");
    await expect(contacto.getByRole("link", { name: "+57 300 195 1936" })).toHaveAttribute("href", "tel:+573001951936");
    await expect(contacto.getByRole("link", { name: /\+57 317 030 3333/ })).toHaveAttribute("href", /^https:\/\/wa\.me\/573170303333/);
    await expect(contacto.getByRole("link", { name: /Escribir por WhatsApp/ })).toHaveAttribute("href", /^https:\/\/wa\.me\/573170303333/);
  });

  test("regla única: todo tel: es el teléfono y todo wa.me es el WhatsApp", async ({ page }) => {
    await abrir(page, "/");
    // Incluye los enlaces del menú móvil (el <dialog> cerrado sigue en el DOM).
    const tel = await page.locator('a[href^="tel:"]').evaluateAll((a) => a.map((e) => e.getAttribute("href")));
    const whatsapp = await page.locator('a[href*="wa.me"]').evaluateAll((a) => a.map((e) => e.getAttribute("href")!));
    expect(tel.length).toBeGreaterThanOrEqual(2);
    expect(new Set(tel)).toEqual(new Set(["tel:+573001951936"]));
    expect(whatsapp.length).toBeGreaterThanOrEqual(4);
    for (const href of whatsapp) expect(new URL(href).pathname).toBe("/573170303333");
  });

  test("los PDF de Equipo y brochure y del hero responden 200 con application/pdf", async ({ page, request }) => {
    await abrir(page, "/");
    const enlaces = [
      page.getByRole("link", { name: /^Descargar portafolio \(PDF, \d+,\d MB\)$/ }),
      page.locator("#equipo").getByRole("link", { name: /^Descargar PDF \(\d+,\d MB\)$/ }),
      page.locator("#equipo").getByRole("link", { name: /Tarjeta de presentación/ }),
    ];
    for (const enlace of enlaces) {
      const href = (await enlace.getAttribute("href"))!;
      expect(href).toMatch(/^\/descargas\/.+\.pdf$/);
      const respuesta = await request.get(href);
      expect(respuesta.status()).toBe(200);
      expect(respuesta.headers()["content-type"]).toContain("application/pdf");
    }
  });

  test("las fotos se sirven optimizadas (AVIF o WebP) y con texto alternativo", async ({ page }) => {
    await abrir(page, "/");
    const fotos = page.locator("main img");
    // 13 <img> fuera de la galería: Servicios 1, Casos de estudio 6 (3 + 2 + 1; sin la cubierta curva, que está
    // por validar), Cuándo se necesita 1 (oculta en móvil), Metodología 1, Ensayos 1 y Complementarios 3; más las
    // de la galería, que salen de contenido/galeria.ts. (Obras en ejecución se retiró: 4 menos.)
    await expect(fotos).toHaveCount(13 + galeria.length);
    for (const foto of await fotos.all()) {
      expect((await foto.getAttribute("alt"))?.length).toBeGreaterThan(10);
      expect(await foto.getAttribute("src")).toMatch(/^\/_next\/image\?url=%2F_next%2Fstatic%2Fmedia%2F/);
    }
    const respuesta = await page.request.get((await fotos.first().getAttribute("src"))!, { headers: { accept: "image/avif,image/webp,*/*" } });
    expect(respuesta.headers()["content-type"]).toMatch(/image\/(avif|webp)/);
  });
});

test.describe("responsive (móvil)", () => {
  test.beforeEach(({}, info) => test.skip(!esMovil(info), "solo móvil"));

  test("320 px: sin desplazamiento horizontal", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await abrir(page, "/");
    const desborda = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(desborda).toBe(false);
  });

  test("360×640: titular y CTA principal en el primer pantallazo", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await abrir(page, "/");
    for (const elemento of [page.locator("h1"), page.locator("#inicio").getByRole("link", { name: /Agendar visita técnica/ })]) {
      const caja = (await elemento.boundingBox())!;
      expect(caja.y + caja.height).toBeLessThanOrEqual(640);
    }
  });

  test("ningún texto visible mide menos de 14 px (salvo decorativos y el logotipo)", async ({ page }) => {
    await abrir(page, "/");
    const pequenos = await page.evaluate(() => {
      const resultado: string[] = [];
      const recorrido = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (recorrido.nextNode()) {
        const nodo = recorrido.currentNode as Text;
        const padre = nodo.parentElement;
        if (!padre || !nodo.textContent?.trim()) continue;
        if (padre.closest("[aria-hidden='true'], .sr-only, dialog:not([open]), script, style")) continue;
        if (padre.closest("header a[href='/']")) continue; // «GROUP» del logotipo (exento)
        const estilo = getComputedStyle(padre);
        if (estilo.display === "none" || estilo.visibility === "hidden") continue;
        if (parseFloat(estilo.fontSize) < 14) resultado.push(`${nodo.textContent.trim()} (${estilo.fontSize})`);
      }
      return resultado;
    });
    expect(pequenos).toEqual([]);
  });

});

test("preguntas frecuentes: la primera abierta y se abren con el teclado", async ({ page }) => {
  await abrir(page, "/");
  const preguntas = page.locator("#preguntas-frecuentes details");
  // Seis en contenido; «¿Trabajan fuera de Cali?» queda oculta con validar.faqCobertura apagada.
  await expect(preguntas).toHaveCount(5);
  await expect(preguntas.last().locator("summary")).toHaveText("¿Cuánto cuesta un estudio?");
  await expect(page.getByText("¿Trabajan fuera de Cali?")).toHaveCount(0);
  await expect(preguntas.first()).toHaveAttribute("open", "");
  const segunda = preguntas.nth(1);
  await segunda.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(segunda).toHaveAttribute("open", "");
});

/*
 * Caja del lienzo (plan §4): la Sesión 6 debe reemplazar el contenido sin cambiar este alto (CLS 0).
 * Medido el 14-nov-2026 con next start, fuentes cargadas.
 */
const ALTO_LIENZO: Record<number, number> = { 360: 533.7, 390: 534.0, 414: 550.4 };
/** Escritorio (S5, 15-nov-2026): 1440×900, 1366×768 y la variante compacta (1366×650). */
const ALTO_LIENZO_ESCRITORIO: { ancho: number; alto: number; lienzo: number }[] = [
  { ancho: 1440, alto: 900, lienzo: 520 },
  { ancho: 1366, alto: 768, lienzo: 519 },
  { ancho: 1366, alto: 650, lienzo: 415 },
];

test("el lienzo reserva su caja y describe el dibujo", async ({ page }, info) => {
  test.skip(!esMovil(info), "alto medido en móvil");
  for (const [ancho, alto] of Object.entries(ALTO_LIENZO)) {
    await page.setViewportSize({ width: Number(ancho), height: 844 });
    await abrir(page, "/");
    const lienzo = page.locator("[data-lienzo]");
    await expect(lienzo.getByRole("img")).toHaveAccessibleName(/Pórtico de ocho pisos/);
    const caja = (await lienzo.boundingBox())!;
    expect(caja.height, `alto del lienzo a ${ancho} px`).toBeCloseTo(alto, 0);
  }
});

test("el lienzo de escritorio y el compacto reservan su caja", async ({ page }, info) => {
  test.skip(info.project.name !== "escritorio-1440-claro", "alto medido en escritorio");
  for (const { ancho, alto, lienzo } of ALTO_LIENZO_ESCRITORIO) {
    await page.setViewportSize({ width: ancho, height: alto });
    await abrir(page, "/");
    const caja = (await page.locator("[data-lienzo]").boundingBox())!;
    expect(Math.abs(caja.height - lienzo), `alto del lienzo a ${ancho}×${alto}: ${caja.height}`).toBeLessThanOrEqual(1);
  }
});

test.describe("botón flotante", () => {
  const irA = (page: import("@playwright/test").Page, id: string) =>
    page.evaluate((i) => document.getElementById(i)!.scrollIntoView({ block: "start" }), id);

  test("se oculta con el lienzo (en todos los anchos) y con Contacto en pantalla", async ({ page }) => {
    await abrir(page, "/");
    await esperarFlotanteOculto(page); // motivo «lienzo»
    await irA(page, "servicios");
    await esperarFlotanteVisible(page);
    await irA(page, "contacto");
    await esperarFlotanteOculto(page); // motivo «contacto»
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await esperarFlotanteOculto(page); // al final de la página, Contacto sigue en pantalla
    await irA(page, "proyectos");
    await esperarFlotanteVisible(page);
  });

  const VISTAS_FOCO: Record<string, { width: number; height: number }[]> = {
    "movil-390-claro": [{ width: 390, height: 844 }],
    "escritorio-1440-claro": [
      { width: 1440, height: 900 },
      { width: 1366, height: 768 },
    ],
  };

  test("foco no oculto (WCAG 2.4.11): con Tab, nada enfocado queda debajo del botón flotante", async ({ page }, info) => {
    const vistas = VISTAS_FOCO[info.project.name];
    test.skip(!vistas, "una pasada a 390×844 y otra a 1440×900 y 1366×768 bastan");
    test.setTimeout(120_000);
    for (const vista of vistas!) {
    await page.setViewportSize(vista);
    await abrir(page, "/");
    const total = await page.evaluate(
      () =>
        document.querySelectorAll(
          'a[href], button:not([disabled]), summary, [tabindex="0"], input, select, textarea',
        ).length,
    );
    const tapados: string[] = [];
    let recorridos = 0;
    for (let i = 0; i < total + 5; i++) {
      await page.keyboard.press("Tab");
      // Deja terminar el desplazamiento y la animación del flotante (200 ms).
      await page.waitForTimeout(260);
      const r = await page.evaluate(() => {
        const activo = document.activeElement as HTMLElement | null;
        if (!activo || activo === document.body) return null;
        const boton = document.querySelector<HTMLElement>("[data-boton-flotante]");
        const nombre = `${activo.tagName.toLowerCase()} «${(activo.getAttribute("aria-label") ?? activo.textContent ?? "").trim().slice(0, 40)}»`;
        if (!boton || boton.dataset.visible !== "true" || boton.contains(activo)) return { nombre, tapa: false };
        const a = activo.getBoundingClientRect();
        const b = boton.getBoundingClientRect();
        const ancho = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const alto = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        return { nombre, tapa: ancho > 0 && alto > 0 };
      });
      if (!r) continue;
      recorridos++;
      if (r.tapa) tapados.push(r.nombre);
    }
    expect(recorridos, `${vista.width}×${vista.height}`).toBeGreaterThan(20);
    expect(tapados, `${vista.width}×${vista.height}`).toEqual([]);
    }
  });
});

test("oculto, el botón flotante no es una parada de Tab", async ({ page }) => {
  // Arriba de la página el lienzo lo oculta (en todos los anchos).
  await abrir(page, "/");
  await esperarFlotanteOculto(page);
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => !!document.activeElement?.closest("[data-boton-flotante]"))).toBe(false);
  }
});

test("Complementarios: «Espacios comerciales» lleva la foto 18, del mismo tamaño que las otras, sin hueco ni CLS", async ({ page }, info) => {
  await abrir(page, "/");
  const fotos = page.locator("#complementarios li img");
  await expect(fotos).toHaveCount(3);
  const fila = page.locator("#complementarios li", { hasText: "Espacios comerciales" });
  const foto = fila.locator("img");
  await expect(foto).toHaveCount(1);
  await foto.scrollIntoViewIfNeeded();
  await expect.poll(() => foto.evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth > 0)).toBe(true);
  await expect(foto).toHaveAttribute("alt", /local comercial/i);
  await expect(page.locator("#complementarios svg")).toHaveCount(0); // ya no hay dibujo de plano
  const cajas = await fotos.evaluateAll((imgs) => imgs.map((i) => { const r = i.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; }));
  expect(new Set(cajas.map((c) => `${c.w}x${c.h}`)).size).toBe(1); // las tres, del mismo tamaño
  if (esMovil(info)) expect(cajas[0]).toEqual({ w: 112, h: 112 });
  else expect(cajas[0].w / cajas[0].h).toBeCloseTo(411 / 300, 1);
  const h3 = await page.locator("#complementarios h3").evaluateAll((h) => h.map((e) => ({ x: Math.round(e.getBoundingClientRect().left), y: Math.round(e.getBoundingClientRect().top) })));
  expect(new Set(h3.map((c) => (esMovil(info) ? c.x : c.y))).size).toBe(1);
});
