# Luxxor Group — landing

Sitio de Luxxor Group (ingeniería estructural y vulnerabilidad sísmica, Cali): https://www.luxxor.com.co

Rediseño 2026 en curso en la rama `rediseno-2026`. El plan, las decisiones y el estado de cada sesión están en [`docs/plan-implementacion.md`](docs/plan-implementacion.md); las reglas para trabajar con Claude Code, en [`CLAUDE.md`](CLAUDE.md).

## Requisitos
- Node.js 22 (ver `.nvmrc`; el sitio funciona con Node ≥ 20.9, las pruebas piden ≥ 22.12)
- Variables de entorno: copiar `.env.example` a `.env.local` y completar las necesarias.

## Comandos
```bash
npm install
npm run dev        # desarrollo en http://localhost:3000 (incluye la galería /desarrollo/componentes)
npm run lint
npm run typecheck
npm test           # pruebas unitarias (Vitest)
npm run build
npm start          # servidor de producción local
npm run test:e2e   # pruebas E2E y de accesibilidad (Playwright; la primera vez: npx playwright install chromium)
npm run test:presupuestos   # LCP, CLS, imágenes y JS inicial en móvil (CPU ×4, 4G lenta), con un solo worker
$env:RECURSOS_LUXXOR = "C:\Luxxor\recursos"; npm run fotos   # PowerShell: optimiza fotos (activos/fotos) y copia los PDF (public/descargas)
```

### Fotos y PDF (`npm run fotos`)
Las fotos originales y los PDF viven **fuera del repositorio**; solo se versiona lo optimizado.

| Variable / opción | Qué hace |
|---|---|
| `RECURSOS_LUXXOR` | Carpeta con las fotos `1.jpeg`…`29.jpeg` y `pdf-corregidos/` (el portafolio y la tarjeta). Obligatoria; si falta, el script lo dice y no hace nada. También acepta `--recursos "<ruta>"`. |
| `--sobrescribir-pdf` | Los PDF de `public/descargas/` **no se pisan**: si el de `RECURSOS_LUXXOR` es distinto, el script avisa y lo deja como está. Esta opción los reemplaza a propósito. |

- Las 9 fotos que solo existen en el portafolio PDF se extraen del propio PDF (por sus dimensiones).
- Toda foto publicada sale **sin metadatos** (EXIF, GPS, fecha, cámara, XMP, IPTC, perfil ICC): son obras de clientes y la ubicación no debe filtrarse. El script falla si una salida los conserva, y `pruebas/unitarias/recursos.test.ts` lo vuelve a comprobar.
- La tabla de qué se publica, con sus recortes, está en `scripts/fotos.config.mjs`.

#### Recortes por foto y su motivo
Cada recorte (`recorte` o `recorteInferior` en `scripts/fotos.config.mjs`) lleva un `motivoRecorte` obligatorio; `pruebas/unitarias/procesar-foto.test.ts` lo exige y comprueba las dimensiones de salida.

| Foto publicada | Recorte | Motivo |
|---|---|---|
| `obra-cimentacion.jpg` | −100 px abajo | marca de fecha de la cámara |
| `obra-cimentacion-2.jpg` | −130 px arriba, −100 px abajo | fecha de la cámara; franja superior con el nombre de una marca de terceros (GLASS REY / PANEL REY) |
| `obra-ladera.jpg` | −230 px arriba, −100 px abajo | fecha de la cámara; paneles con el nombre de la misma marca, legibles a tamaño real |
| `acabados-mueble-iluminado.jpg` | región 880×960 | un cuadro (pintura) y el tablero eléctrico |
| `acabados-panel-iluminado.jpg` | región 960×680 | una cama con herramientas y ropa |
| `complementario-local-comercial.jpg` (foto 18) | región 480×350 | letrero colgante de otro comercio (nombre, teléfono y web legibles), personas del balcón y logotipos de marcas de los estantes |
| `caso-vivienda-construida.jpg`, `caso-vivienda-modelo.jpg`, `caso-vivienda-render.jpg` | ≈12 px arriba y abajo, 4–24 px a los lados | bordes difuminados (viñeta) del diseño del PDF; medidos por luminancia, no a ojo: en modo oscuro se verían como franjas |

#### Fotos que no se publican
- **Excluidas** (`FOTOS_EXCLUIDAS`, el script se niega a procesarlas): 8, 9, 10 (collages con texto), 11, 25, 26 (capturas de software), 14 (flyer), 17 (es el logo), 20 y 22 (poco nítidas), 27 y 29 (capturas de celular), 28 (marca de agua de terceros).
- **En la tabla pero sin publicar** (`publicar: false`): 12 (estación total poco nítida, sin lugar en el diseño) y 19 (interior con logotipos de marcas de terceros en primer plano).
- **Publicada solo en un sitio**: la 18 (letrero de Super Farma, negocio del dueño, autorización confirmada por Jordan) solo va en la tarjeta «Espacios comerciales» de Complementarios; no está en la galería. Un test lo comprueba.

Las personas que aparecen en las fotos dieron su autorización (confirmado por Jordan); esa autorización no cubre a terceros, por eso se recortan marcas y se revisan placas de vehículos.

## Capturas visuales (Playwright)
Las capturas de referencia que se versionan son **solo las de Linux** (`*-linux.png`), para que coincidan en cualquier máquina y en CI. Las de Windows (`*-win32.png`) son locales y están en `.gitignore`.

Para generar o actualizar las de Linux:
1. En GitHub, pestaña **Actions** → workflow **«Capturas visuales (Linux)»** → **Run workflow**, sobre la rama de trabajo (p. ej. `rediseno-2026`). También desde la terminal:
   ```bash
   gh workflow run capturas.yml --ref rediseno-2026
   ```
2. Al terminar, descargar el artefacto **`capturas-linux`** desde el resumen de la ejecución (se guarda 7 días), o con:
   ```bash
   gh run download --name capturas-linux
   ```
3. Copiar el contenido del artefacto en la raíz del repositorio respetando sus rutas: los archivos van en `pruebas/e2e/__capturas__/<archivo de prueba>/…-linux.png`.
4. Revisar las imágenes y hacer commit.

En local (Windows), `npm run test:e2e:actualizar-local` regenera las capturas `-win32` para comparar.

## Stack
Next.js 16 (App Router) · React 19 · Tailwind CSS v4 · transiciones CSS · despliegue en Vercel.
