import type { StaticImageData } from "next/image";
import acabadosCocina from "@/activos/fotos/acabados-cocina.jpg";
import acabadosMuebleIluminado from "@/activos/fotos/acabados-mueble-iluminado.jpg";
import acabadosPanelIluminado from "@/activos/fotos/acabados-panel-iluminado.jpg";
import casoViviendaConstruida from "@/activos/fotos/caso-vivienda-construida.jpg";
import casoViviendaModelo from "@/activos/fotos/caso-vivienda-modelo.jpg";
import casoViviendaRender from "@/activos/fotos/caso-vivienda-render.jpg";
import galeriaCasaLaderaTerminada from "@/activos/fotos/galeria-casa-ladera-terminada.jpg";
import obraCimentacion2 from "@/activos/fotos/obra-cimentacion-2.jpg";
import obraCubiertaCerchas from "@/activos/fotos/obra-cubierta-cerchas.jpg";
import obraCubiertaCurva from "@/activos/fotos/obra-cubierta-curva.jpg";
import obraCubiertaVistaInferior from "@/activos/fotos/obra-cubierta-vista-inferior.jpg";
import obraPorticoTerraza from "@/activos/fotos/obra-portico-terraza.jpg";
import renderCasaModerna from "@/activos/fotos/render-casa-moderna.jpg";
import ensayosInspeccionColumna from "@/activos/fotos/ensayos-inspeccion-columna.jpg";
import complementarioLocalComercial from "@/activos/fotos/complementario-local-comercial.jpg";
import complementarioMobiliario from "@/activos/fotos/complementario-mobiliario.jpg";
import complementarioRenderFachada from "@/activos/fotos/complementario-render-fachada.jpg";
import metodologiaLevantamiento from "@/activos/fotos/metodologia-levantamiento.jpg";
import obraCimentacion from "@/activos/fotos/obra-cimentacion.jpg";
import obraEdificioAndamio from "@/activos/fotos/obra-edificio-andamio.jpg";
import obraEstructuraMetalica from "@/activos/fotos/obra-estructura-metalica.jpg";
import obraLadera from "@/activos/fotos/obra-ladera.jpg";
import vulnerabilidadMedicionFisura from "@/activos/fotos/vulnerabilidad-medicion-fisura.jpg";

/**
 * Fotos optimizadas (scripts/optimizar-fotos.mjs → activos/fotos). La importación estática da
 * ancho, alto y blurDataURL, y una URL con hash cacheable de forma inmutable.
 * Textos alternativos neutros: describen lo que se ve, sin atribuir cargos a las personas, sin
 * nombrar obras ni clientes y sin pie de foto (la galería no los muestra: validar.piesDeFotoGaleria).
 */
export interface Foto {
  src: StaticImageData;
  alt: string;
  /** object-position cuando el recorte de la caja no debe ser el central. */
  posicion?: string;
}

export const fotos = {
  // Foto 15 (A) · ficha principal de Servicios (Figma 15:188).
  vulnerabilidad: { src: vulnerabilidadMedicionFisura, alt: "Una persona mide con cinta métrica una fisura en un muro." },
  // Foto 13 (B) · Metodología (Figma 16:341).
  metodologia: {
    src: metodologiaLevantamiento,
    alt: "Dos personas hacen un levantamiento con un instrumento topográfico en un pasillo.",
  },
  // Foto 16 (A) · Ensayos en sitio (Figma 16:404).
  ensayos: {
    src: ensayosInspeccionColumna,
    alt: "Una persona mide con cinta métrica una columna de concreto en un parqueadero.",
  },
  // Fotos 6, 3, 4 y 5 (A) · Obras en ejecución (Figma 16:446–16:455). 6 y 5 sin la franja de la fecha.
  obraCimentacion: { src: obraCimentacion, alt: "Cimentación en obra con formaleta de madera y acero de refuerzo." },
  obraEstructuraMetalica: { src: obraEstructuraMetalica, alt: "Vigas de acero de una cubierta vistas desde abajo, con andamios." },
  obraEdificioAndamio: { src: obraEdificioAndamio, alt: "Edificio de varios pisos cubierto de andamios durante su intervención." },
  obraLadera: { src: obraLadera, alt: "Terreno en ladera en obra, con la vivienda en construcción al fondo." },
  // Fotos 1, 18 y 23 (B) · Complementarios (Figma 16:500, 16:505, 16:510). La 18 muestra el letrero de
  // Super Farma (autorizado por el dueño) y solo se usa en la tarjeta «Espacios comerciales», no en la galería.
  renderFachada: { src: complementarioRenderFachada, alt: "Render de la fachada de un edificio." },
  localComercial: {
    src: complementarioLocalComercial,
    // El alt no nombra al cliente (regla de recursos.test.ts, igual que el texto de la tarjeta con nombresClientes apagado).
    alt: "Fachada de un local comercial de esquina con un gran letrero rojo luminoso y otro azul de 24 horas, bajo una baranda negra.",
    posicion: "60% 50%",
  },
  mobiliario: { src: complementarioMobiliario, alt: "Mueble de oficina a la medida con repisas iluminadas." },
  // Sesión 5b · galería de obra y casos de estudio (Figma 75:742, 77:776). Las del zip: 2, 7, 21 y 24
  // (21 y 24 recortadas para dejar fuera un cuadro y una cama con herramientas). Las del PDF: el resto.
  obraPorticoTerraza: { src: obraPorticoTerraza, alt: "Pórtico metálico sobre una terraza, con la ciudad al fondo." },
  obraCimentacion2: {
    src: obraCimentacion2,
    alt: "Cimentación en obra con formaleta de madera y acero de refuerzo, vista desde otro ángulo.",
  },
  acabadosMuebleIluminado: {
    src: acabadosMuebleIluminado,
    alt: "Mueble a la medida con repisas iluminadas y puertas de vidrio ahumado.",
  },
  acabadosPanelIluminado: {
    src: acabadosPanelIluminado,
    alt: "Panel de pared con listones, vitrinas de vidrio a los lados e iluminación LED.",
  },
  casoViviendaConstruida: { src: casoViviendaConstruida, alt: "Casa de dos pisos con fachada blanca y ventanales azules, en obra." },
  casoViviendaModelo: { src: casoViviendaModelo, alt: "Modelo tridimensional de una estructura con vigas y columnas de colores." },
  casoViviendaRender: { src: casoViviendaRender, alt: "Render de una casa campestre de dos pisos con piscina y un pórtico en la terraza." },
  casaLaderaTerminada: { src: galeriaCasaLaderaTerminada, alt: "Vivienda de dos niveles con fachada blanca y ventanales, sobre una ladera con escalera." },
  acabadosCocina: { src: acabadosCocina, alt: "Cocina con mesón de mármol, taburetes y lámparas colgantes." },
  obraCubiertaCerchas: { src: obraCubiertaCerchas, alt: "Cerchas metálicas blancas de una cubierta en montaje, con una grúa al fondo." },
  obraCubiertaVistaInferior: {
    src: obraCubiertaVistaInferior,
    alt: "Cubierta metálica vista desde abajo, con andamios y muros de ladrillo.",
  },
  // Qué obra muestra la cubierta curva está por validar (validar.fotoCubiertaCurva): el alt no la nombra.
  obraCubiertaCurva: { src: obraCubiertaCurva, alt: "Cubierta metálica curva sobre una cancha, con una camioneta al frente." },
  renderCasaModerna: { src: renderCasaModerna, alt: "Render de una vivienda moderna con paneles de madera y amplios ventanales, rodeada de césped." },
} as const satisfies Record<string, Foto>;

export type IdFoto = keyof typeof fotos;
