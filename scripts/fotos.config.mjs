/**
 * Tabla de fotos y PDF que se publican (Sesión 4, ampliada en la 5b). La lee scripts/optimizar-fotos.mjs
 * y la verifican las pruebas unitarias. Roles y niveles según Figma, página 07 · Recursos.
 *
 * Fuentes:
 *   - `fotos`: las del zip del cliente (<recursos>/N.jpeg).
 *   - `fotosPdf`: las que solo existen dentro del portafolio PDF (JPEG incrustados, se extraen del propio PDF).
 *
 * Reglas:
 *   - Los nombres de archivo describen lo que se ve; nunca nombran clientes ni obras.
 *   - recorteInferior: píxeles que se quitan abajo para ocultar la marca de fecha de la cámara
 *     (medida en los originales: la fecha ocupa la franja de 55–80 px sobre el borde inferior).
 *   - recorte: región { izquierda, arriba, ancho, alto } en píxeles del original, para sacar de cuadro
 *     lo que no debe publicarse (un cuadro, una cama con herramientas, reflejos, marcas de terceros).
 *   - motivoRecorte: OBLIGATORIO en toda foto con recorte o recorteInferior (lo exige la prueba y se
 *     documenta en el README).
 *   - Toda salida se escribe sin metadatos (sin EXIF, GPS, fecha ni cámara): ver optimizar-fotos.mjs.
 */

/** Motivo común de los recortes inferiores de las fotos del zip. */
const MOTIVO_FECHA = "marca de fecha de la cámara en la franja inferior (100 px)";

/** Nombre de la variable de entorno con la carpeta de recursos del cliente (fuera del repo). */
export const VARIABLE_RECURSOS = "RECURSOS_LUXXOR";

/**
 * Fotos del zip que nunca se publican.
 *   8, 9, 10: collages con texto · 11, 25, 26: capturas de software · 14: flyer
 *   17: es el LOGO, no una foto · 20, 22: poco nítidas · 27, 29: capturas de celular
 *   28: marca de agua de terceros (TikTok @apexfitout)
 */
export const FOTOS_EXCLUIDAS = Object.freeze([
  "8.jpeg",
  "9.jpeg",
  "10.jpeg",
  "11.jpeg",
  "14.jpeg",
  "17.jpeg",
  "20.jpeg",
  "22.jpeg",
  "25.jpeg",
  "26.jpeg",
  "27.jpeg",
  "28.jpeg",
  "29.jpeg",
]);

export const LIMITES = Object.freeze({ ladoMaximo: 1600, pesoMaximo: 400 * 1024 });

/** Fotos del zip con destino en la tabla (publicar indica si salen: 12 y 19 no). */
export const fotos = Object.freeze([
  { origen: "15.jpeg", destino: "vulnerabilidad-medicion-fisura.jpg", nivel: "A", publicar: true },
  { origen: "13.jpeg", destino: "metodologia-levantamiento.jpg", nivel: "B", publicar: true },
  { origen: "16.jpeg", destino: "ensayos-inspeccion-columna.jpg", nivel: "A", publicar: true },
  { origen: "6.jpeg", destino: "obra-cimentacion.jpg", nivel: "A", publicar: true, recorteInferior: 100, motivoRecorte: MOTIVO_FECHA },
  { origen: "3.jpeg", destino: "obra-estructura-metalica.jpg", nivel: "A", publicar: true },
  { origen: "4.jpeg", destino: "obra-edificio-andamio.jpg", nivel: "A", publicar: true },
  { origen: "5.jpeg", destino: "obra-ladera.jpg", nivel: "A", publicar: true, recorte: { izquierda: 0, arriba: 230, ancho: 1200, alto: 1270 }, motivoRecorte: `${MOTIVO_FECHA}; arriba, 230 px que dejan fuera paneles con el nombre de una marca de terceros (legibles a tamaño real)` },
  { origen: "2.jpeg", destino: "obra-portico-terraza.jpg", nivel: "B", publicar: true },
  { origen: "7.jpeg", destino: "obra-cimentacion-2.jpg", nivel: "B", publicar: true, recorte: { izquierda: 0, arriba: 130, ancho: 1600, alto: 970 }, motivoRecorte: `${MOTIVO_FECHA}; arriba, 130 px que dejan fuera la franja con el nombre de una marca de terceros` },
  { origen: "1.jpeg", destino: "complementario-render-fachada.jpg", nivel: "B", publicar: true },
  { origen: "23.jpeg", destino: "complementario-mobiliario.jpg", nivel: "B", publicar: true },
  // Nivel C. 21: se deja fuera de cuadro el cuadro (pintura) de la izquierda y el tablero eléctrico.
  { origen: "21.jpeg", destino: "acabados-mueble-iluminado.jpg", nivel: "C", publicar: true, recorte: { izquierda: 400, arriba: 0, ancho: 880, alto: 960 }, motivoRecorte: "deja fuera un cuadro (pintura) a la izquierda y el tablero eléctrico" },
  // Nivel C. 24: se deja fuera de cuadro la cama con herramientas y ropa (esquina inferior derecha).
  { origen: "24.jpeg", destino: "acabados-panel-iluminado.jpg", nivel: "C", publicar: true, recorte: { izquierda: 0, arriba: 0, ancho: 960, alto: 680 }, motivoRecorte: "deja fuera una cama con herramientas y ropa (esquina inferior derecha)" },
  // 18: letrero de Super Farma (negocio principal del dueño, autorización confirmada por Jordan, 9-dic-2026).
  // Se publica SOLO en la tarjeta «Espacios comerciales» de Complementarios, no en la galería. El recorte deja
  // fuera el letrero colgante de otro comercio (con nombre, teléfono y web legibles), a las personas del
  // balcón y los logotipos de marcas de los estantes.
  { origen: "18.jpeg", destino: "complementario-local-comercial.jpg", nivel: "B", publicar: true, recorte: { izquierda: 0, arriba: 255, ancho: 480, alto: 350 }, motivoRecorte: "deja fuera el letrero colgante de otro comercio (nombre, teléfono y web legibles), a las personas del balcón y los logotipos de marcas de los estantes" },
  // 19: no se usa. Interior con logotipos grandes de marcas de terceros (ISDIN, Eucerin, Huggies, Tena…) y
  // productos con rostros de bebés; la 18 recortada cubre la tarjeta sin esos riesgos.
  { origen: "19.jpeg", destino: "complementario-local-interior.jpg", nivel: "B", publicar: false, recorte: { izquierda: 0, arriba: 470, ancho: 960, alto: 810 }, motivoRecorte: "deja fuera los reflejos del vidrio (franja superior); no publicada: marcas de terceros en primer plano" },
  // 12: estación total poco nítida (nivel C, «solo si hace falta»). No tiene lugar en el diseño.
  { origen: "12.jpeg", destino: "levantamiento-estacion-total.jpg", nivel: "C", publicar: false },
]);

/**
 * Las 9 fotos del portafolio PDF (Figma 07 · Recursos, «pdf-*»). Se buscan en el PDF por sus
 * dimensiones; si el PDF cambia y ya no hay exactamente una imagen de ese tamaño, el script falla.
 */
/** Las fotos de casos del PDF traen el borde difuminado (viñeta) del diseño: se recorta para que no salga como franja. */
const MOTIVO_BORDES_PDF = "bordes difuminados (viñeta) del diseño del PDF, medidos por luminancia: ≈12 px arriba y abajo y ≈4–24 px a los lados";

export const PDF_FOTOS = "pdf-corregidos/luxxor-portafolio-2026.pdf";
export const fotosPdf = Object.freeze([
  { ancho: 460, alto: 278, destino: "caso-vivienda-construida.jpg", nivel: "B", publicar: true, recorte: { izquierda: 4, arriba: 12, ancho: 444, alto: 254 }, motivoRecorte: MOTIVO_BORDES_PDF }, // pdf-arroyo-hondo-construida
  { ancho: 432, alto: 244, destino: "caso-vivienda-modelo.jpg", nivel: "B", publicar: true, recorte: { izquierda: 12, arriba: 12, ancho: 408, alto: 220 }, motivoRecorte: MOTIVO_BORDES_PDF }, // pdf-arroyo-hondo-modelo
  { ancho: 456, alto: 256, destino: "caso-vivienda-render.jpg", nivel: "B", publicar: true, recorte: { izquierda: 12, arriba: 12, ancho: 420, alto: 232 }, motivoRecorte: MOTIVO_BORDES_PDF }, // pdf-arroyo-hondo-render
  { ancho: 445, alto: 331, destino: "galeria-casa-ladera-terminada.jpg", nivel: "B", publicar: true }, // pdf-casa-ladera-terminada
  { ancho: 1224, alto: 1400, destino: "acabados-cocina.jpg", nivel: "B", publicar: true }, // pdf-cocina-acabados
  { ancho: 461, alto: 260, destino: "obra-cubierta-cerchas.jpg", nivel: "B", publicar: true }, // pdf-coliseo-corinto-montaje
  { ancho: 820, alto: 462, destino: "obra-cubierta-vista-inferior.jpg", nivel: "B", publicar: true }, // pdf-cubierta-comedor
  { ancho: 903, alto: 677, destino: "obra-cubierta-curva.jpg", nivel: "B", publicar: true }, // pdf-cubierta-curva-cauca
  { ancho: 755, alto: 424, destino: "render-casa-moderna.jpg", nivel: "B", publicar: true }, // pdf-render-casa-moderna
]);

/** Todas las fotos de la tabla (zip + PDF). */
export const todasLasFotos = Object.freeze([...fotos, ...fotosPdf]);

/** Versiones corregidas por el dueño (www.luxxor.com.co y QR nuevo), en <recursos>/pdf-corregidos. */
export const pdfs = Object.freeze([
  { origen: "pdf-corregidos/luxxor-portafolio-2026.pdf", destino: "luxxor-portafolio-2026.pdf" },
  { origen: "pdf-corregidos/luxxor-tarjeta.pdf", destino: "luxxor-tarjeta.pdf" },
]);

export const DESTINO_FOTOS = "activos/fotos";
export const DESTINO_PDF = "public/descargas";
