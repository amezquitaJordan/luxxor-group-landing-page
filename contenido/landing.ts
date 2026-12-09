import type { PropsDato } from "@/componentes/ui/Dato";
import type { IdFoto } from "./fotos";

/*
 * Textos de la landing (Sesión 4). Única fuente de copy de las secciones.
 * Fuentes: Figma 7IEP7WM4lJvxi33qA0YIf0, páginas 03 · Landing — Móvil y 04 · Landing — Escritorio
 * (nodo indicado en cada campo) y el portafolio PDF 2026 (folio impreso). Los datos de contacto salen
 * de config/sitio.ts. Nada inventado: lo que no está literal en Figma lleva un comentario VALIDAR.
 *
 * Regla de la Sesión 5 (15-nov-2026): lo que solo está en Figma 04 se muestra desde lg (TextoResponsivo
 * o `soloEscritorio`); la quinta pregunta frecuente va en todos los anchos.
 */

/** Texto que nombra a un cliente: se usa `sinNombre` mientras funciones.nombresClientes sea false. */
export interface TextoCliente {
  conNombre: string;
  sinNombre: string;
}

/**
 * Texto que cambia entre Figma 03 (móvil) y Figma 04 (escritorio). Se pintan las dos versiones y
 * cada una se oculta con display: none en el ancho que no le toca (el lector de pantalla solo lee una).
 */
export type TextoResponsivo<T = string> = T | { movil: T; escritorio: T };

export function esResponsivo<T>(texto: TextoResponsivo<T>): texto is { movil: T; escritorio: T } {
  return typeof texto === "object" && texto !== null && "movil" in texto && "escritorio" in texto;
}

export interface Credencial {
  cifra: string;
  descripcion: TextoResponsivo;
  /** Solo en Figma 04: se muestra desde lg. */
  soloEscritorio?: boolean;
}

export interface Pregunta {
  pregunta: string;
  respuesta: string;
  /** Bandera de config/validar.ts: con ella apagada la pregunta no se publica. */
  requiere?: "faqCobertura";
}

export interface ContenidoLanding {
  hero: {
    titular: string;
    bajada: TextoResponsivo;
    agendar: string;
    descargarPortafolio: string;
    /** Solo con el lienzo a la derecha (xl). */
    notaIlustrativa: string;
    lienzo: {
      titulo: string;
      leyenda: { cumple: string; cerca: string; excede: string; sinDeformar: string };
      control: { etiqueta: string; valor: string };
      rotulo: string;
      descripcionAccesible: string;
      /** Textos de las cinco fases del guion de 22 s (HTML real sobre el lienzo). */
      fases: readonly [string, string, string, string, string];
      controles: { pausar: string; reanudar: string; verDeNuevo: string };
      /** Insignia siempre visible sobre el dibujo animado. */
      exageracion: string;
      /** Resumen en texto del antes y el después, para lectores de pantalla. */
      resumen: string;
    };
  };
  credenciales: readonly Credencial[];
  servicios: {
    titulo: string;
    bajada: string;
    principal: {
      norma: string;
      titulo: string;
      descripcion: string;
      paraQuien: readonly string[];
      accion: { etiqueta: string; href: `#${string}` };
      foto: IdFoto;
    };
    secundarios: readonly { titulo: string; descripcion: string; entregable: string }[];
  };
  cuandoSeNecesita: {
    titulo: string;
    /** Solo en Figma 04 (desde lg). */
    introduccion: string;
    /** Foto solo en Figma 04 (desde lg): no se descarga en móvil. */
    foto: IdFoto;
    casos: readonly string[];
  };
  metodologia: {
    titulo: string;
    bajada: TextoResponsivo;
    foto: IdFoto;
    pasos: readonly { titulo: string; descripcion: string }[];
  };
  ensayos: {
    titulo: string;
    bajada: string;
    foto: IdFoto;
    lista: readonly { referencia: string; titulo: string; descripcion: string }[];
    entregables: { titulo: string; items: readonly string[] };
  };
  casos: {
    titulo: string;
    bajada: string;
    casos: readonly {
      etiqueta: string;
      titulo: string;
      parrafos: readonly string[];
      fotoPrincipal: IdFoto;
      fotosSecundarias: readonly IdFoto[];
      /** `requiere`: bandera de config/validar.ts; con ella apagada el dato no se publica. */
      datos: readonly { cifra: string; descripcion: string; requiere?: "fotoCubiertaCurva" }[];
    }[];
  };
  despuesDeUnSismo: {
    titulo: string;
    bajada: string;
    /** `detalle` solo se publica con validar.peritajeAlcancePasos. */
    pasos: readonly { titulo: string; detalle: string }[];
    cierre: string;
    boton: string;
  };
  comoTrabajamos: {
    titulo: string;
    bajada: string;
    pasos: readonly { titulo: string; descripcion: string }[];
    agendar: string;
    verPreguntas: string;
  };
  brochure: {
    titulo: string;
    descripcion: string;
    direccion: string;
    ver: string;
    descargar: string;
    /** Página /brochure (Figma 148:372, 149:363). */
    pagina: { titulo: string; introduccion: string; obras: string; portafolio: { titulo: string; texto: string } };
  };
  proyectos: {
    titulo: string;
    bajada: string;
    fichas: readonly {
      tipologia: string;
      titulo: string | TextoCliente;
      dato: PropsDato;
      /** Con la bandera apagada se publica `datoNeutro` en lugar de `dato`. */
      requiere?: "fotoCubiertaCurva";
      datoNeutro?: PropsDato;
    }[];
  };
  complementarios: {
    titulo: string;
    bajada: string;
    items: readonly {
      titulo: string;
      descripcion: TextoResponsivo<string | TextoCliente>;
      /** Foto según el interruptor de clientes; null = la fila se pinta sin columna de foto. */
      foto: { conNombre: IdFoto | null; sinNombre: IdFoto | null };
    }[];
  };
  equipo: { titulo: string; personas: readonly { nombre: string; rol: string }[] };
  descargas: {
    titulo: string;
    archivos: readonly { id: "portafolio" | "tarjeta"; titulo: string; detalle: string }[];
  };
  preguntas: {
    titulo: string;
    items: readonly Pregunta[];
    /** Texto junto al botón del asistente (Figma 04); ambos con funciones.asistente. */
    introAsistente: string;
    asistente: string;
  };
  contacto: {
    titulo: string;
    bajada: string;
    botonWhatsApp: string;
    etiquetas: { whatsapp: string; telefono: string; correo: string; oficina: string; redes: string };
  };
  pie: { firma: string; legales: { datos: string; terminos: string }; derechos: string };
}

export const landing = {
  hero: {
    titular: "Sabemos cómo se comporta su edificación ante un sismo.", // 15:15 · PDF p.1
    bajada: {
      movil:
        "Evaluación de vulnerabilidad sísmica, diseño y reforzamiento estructural bajo la NSR-10, en Cali y el suroccidente colombiano.", // 15:16
      escritorio:
        "Evaluación de vulnerabilidad sísmica, diseño y reforzamiento estructural bajo la NSR-10, en Cali y el suroccidente colombiano. Ingeniería que se mide, se calcula y se firma.", // 18:45 · PDF p.1
    },
    agendar: "Agendar visita técnica", // I15:18
    descargarPortafolio: "Descargar portafolio (PDF, {peso})", // I15:20 · el peso se calcula del archivo (lib/archivos.ts)
    notaIlustrativa: "El modelo de la derecha es ilustrativo: desplazamientos exagerados, no es un resultado de análisis.", // 20:5327
    lienzo: {
      titulo: "Deriva por piso · ilustrativo", // I16:190;15:576
      leyenda: {
        cumple: "Cumple el límite", // I16:190;15:703
        cerca: "Cerca del límite", // I16:190;15:706
        excede: "Excede el límite", // I16:190;15:709
        sinDeformar: "Sin deformar", // I16:190;15:712
      },
      control: { etiqueta: "Intensidad del sismo", valor: "Sismo de diseño" }, // I16:190;15:715, 15:716
      rotulo:
        "Desplazamientos exagerados para visualizar. No es un resultado de análisis de ninguna edificación.", // I16:190;15:721
      // VALIDAR CON EL INGENIERO: redacción propia (no está en Figma); depende del límite de deriva y del mensaje del 3D.
      descripcionAccesible:
        "Pórtico de ocho pisos deformado por el sismo de diseño: los pisos 1 a 3 exceden el límite de deriva y los pisos 4 a 8 cumplen.",
      // Guion del hero aprobado por Jordan (Sesión 6). VALIDAR CON EL INGENIERO la redacción técnica.
      fases: [
        "Edificio de 8 pisos, sin reforzar",
        "Sismo de diseño: 3 pisos exceden el límite de deriva",
        "Reforzamiento: riostras metálicas y encamisado",
        "Mismo sismo: todos los pisos cumplen",
        "Ilustrativo · no es un análisis de su edificación",
      ],
      controles: { pausar: "Pausar animación", reanudar: "Reanudar animación", verDeNuevo: "Ver de nuevo" },
      exageracion: "Exagerado ×12",
      resumen:
        "Animación ilustrativa de un edificio de ocho pisos. Sin reforzar, con el sismo de diseño los pisos 1 a 3 exceden el límite de deriva. Con riostras metálicas y encamisado de columnas, ante el mismo sismo todos los pisos cumplen. Los desplazamientos están exagerados ×12 y no son el resultado de un análisis de ninguna edificación.",
    },
  },

  // Móvil: 15:172, 15:175, 15:178, 15:181. Escritorio: 18:200 (cinco datos). PDF p.1–2.
  credenciales: [
    { cifra: "NSR-10", descripcion: "norma sismorresistente" },
    {
      cifra: "ASTM",
      descripcion: "ensayos de núcleos, esclerometría y ultrasonido",
      soloEscritorio: true,
    },
    {
      cifra: "+20",
      descripcion: {
        movil: "proyectos en el suroccidente",
        escritorio: "proyectos de vivienda, comercio, industria y equipamiento",
      },
    },
    { cifra: "130 t", descripcion: "de estructura metálica diseñada y montada" },
    {
      cifra: "3",
      descripcion: {
        movil: "departamentos: Valle, Cauca y Nariño",
        escritorio: "departamentos: Valle del Cauca, Cauca y Nariño",
      },
    },
  ],

  servicios: {
    titulo: "Del diagnóstico al reforzamiento, con un solo responsable técnico", // 15:185 · PDF p.3
    bajada: "Contrate el estudio que necesita o el ciclo completo: evaluar, modelar, diseñar, reforzar y construir.", // 15:186
    principal: {
      norma: "Servicio principal · NSR-10 Título A, Cap. A.10", // 15:190
      titulo: "Evaluación de vulnerabilidad sísmica", // 15:191
      descripcion:
        "Determinamos qué tan preparada está una edificación existente para el sismo de diseño y si necesita reforzamiento, con índices de sobreesfuerzo y flexibilidad y un presupuesto claro.", // 15:192
      paraQuien: ["Edificios en P.H.", "Colegios y clínicas", "Previas a 2010", "Post-sismo"], // 15:194–15:200
      accion: { etiqueta: "Ver la metodología", href: "#metodologia" }, // I15:202
      foto: "vulnerabilidad", // 15:188 (foto 15)
    },
    // I15:204, I15:209, I15:214, I15:219
    secundarios: [
      {
        titulo: "Modelado y análisis estructural",
        descripcion:
          "Modelos 3D por elementos finitos: análisis modal espectral, control de derivas y escenarios de reforzamiento comparados antes de construir.",
        entregable: "Entrega: modelo analítico y memoria de cálculo",
      },
      {
        titulo: "Diseño y cálculo estructural",
        descripcion:
          "Estructuras nuevas en concreto, mampostería estructural y acero, con planos y despieces listos para curaduría y obra.",
        entregable: "Entrega: memoria, planos y cantidades",
      },
      {
        titulo: "Reforzamiento estructural",
        descripcion:
          "Encamisados, muros de rigidización, arriostramientos metálicos, fibras de carbono y recalce de cimentaciones. Diseñamos y construimos.",
        entregable: "Entrega: diseño, obra y acta de entrega",
      },
      {
        titulo: "Peritaje de siniestros",
        descripcion:
          "Dictamen estructural de daños por sismo u otro siniestro, cuantificación con APU y soporte técnico ante la aseguradora.",
        entregable: "Entrega: informe pericial y presupuesto",
      },
    ],
  },

  cuandoSeNecesita: {
    titulo: "¿Cuándo necesita su edificación un estudio?", // 15:225 · PDF p.4
    introduccion:
      "Buena parte de las edificaciones de Cali se construyó antes de la NSR-10, con exigencias sísmicas menores a las actuales.", // 19:238 · PDF p.4
    foto: "obraCimentacion", // 19:235 (foto 6, solo escritorio)
    casos: [
      "Construida antes de la NSR-10 o sin planos estructurales", // 15:228
      "Ampliaciones en altura, nuevos pisos o cambios de uso", // 15:231
      "Colegios, clínicas, coliseos y otras edificaciones indispensables", // 15:234
      "Edificios y conjuntos tras un sismo, antes de reparar o reclamar", // 15:237
      "Compra, venta o financiación que exige concepto técnico", // 15:240
    ],
  },

  metodologia: {
    titulo: "Cómo evaluamos una edificación", // 16:339
    bajada: {
      movil:
        "El estudio responde con números a tres preguntas: qué tan expuesta está la estructura, dónde están sus puntos débiles y qué intervención la lleva al nivel de seguridad requerido.", // 16:340 · PDF p.4
      escritorio:
        "El estudio responde con números: qué tan expuesta está la estructura, dónde están sus puntos débiles y qué intervención la lleva al nivel de seguridad requerido.", // 19:257
    },
    foto: "metodologia", // 16:341 (foto 13)
    // I16:342 … I16:392 · PDF p.4
    pasos: [
      { titulo: "Información", descripcion: "Planos, estudios de suelos, licencias y antecedentes de la edificación." },
      { titulo: "Levantamiento", descripcion: "Geometría, sistema estructural y registro de daños y patologías." },
      { titulo: "Ensayos", descripcion: "No destructivos y semidestructivos sobre concreto, acero y mampostería." },
      { titulo: "Modelo", descripcion: "Modelo 3D calibrado con los resultados de campo y el espectro del sitio." },
      { titulo: "Índices", descripcion: "Sobreesfuerzo y flexibilidad por elemento y por piso (A.10.4)." },
      { titulo: "Decisión", descripcion: "Alternativas de reforzamiento con cantidades y presupuesto." },
    ],
  },

  ensayos: {
    titulo: "Ensayos y pruebas en sitio", // 16:402 · PDF p.5
    bajada:
      "Un modelo es tan bueno como los datos que lo alimentan. Medimos la estructura real, no la que se supone en los planos.", // 16:403
    foto: "ensayos", // 16:404 (foto 16)
    // Referencia y título: 16:407–16:432 (móvil). Descripción: Figma 04, 19:329–19:361 (visible también en móvil).
    lista: [
      { referencia: "ASTM C42", titulo: "Extracción de núcleos", descripcion: "Resistencia real f'c del concreto en laboratorio." },
      { referencia: "ASTM C805", titulo: "Esclerometría", descripcion: "Uniformidad del concreto y dónde extraer núcleos." },
      { referencia: "ASTM C597", titulo: "Ultrasonido", descripcion: "Fisuras internas, vacíos y concreto de baja calidad." },
      { referencia: "Acero", titulo: "Escaneo de refuerzo", descripcion: "Ubicación, cantidad y recubrimiento sin demoler." },
      { referencia: "Durabilidad", titulo: "Carbonatación y corrosión", descripcion: "Vida útil remanente del acero." },
      { referencia: "Patología", titulo: "Mapeo de fisuras", descripcion: "Daño estructural frente a no estructural." },
      { referencia: "Geometría", titulo: "Levantamiento estructural", descripcion: "La edificación tal como está." },
      { referencia: "Suelo", titulo: "Estudio geotécnico", descripcion: "Microzonificación sísmica de Cali." },
      { referencia: "Cimentación", titulo: "Apiques de verificación", descripcion: "Tipo, dimensiones y estado de la cimentación." },
    ],
    // 16:434–16:440 (en Figma cada ítem empieza con «— »; aquí la raya la pinta la lista)
    entregables: {
      titulo: "Lo que usted recibe",
      items: [
        "Informe de vulnerabilidad firmado por ingeniero estructural",
        "Resultados de laboratorio y registro fotográfico",
        "Planos de levantamiento estructural",
        "Modelo analítico y memoria de cálculo",
        "Índices de sobreesfuerzo y flexibilidad",
        "Alternativas de reforzamiento con presupuesto",
      ],
    },
  },

  // Casos de estudio · Figma 89:77 (escritorio). Sin pies de foto.
  casos: {
    titulo: "Casos reales: del estudio a la obra terminada", // 89:79
    bajada: "Tres proyectos contados de principio a fin: qué pidió el cliente, qué hicimos y cómo quedó.", // 89:80
    casos: [
      {
        etiqueta: "Caso 1 · Vivienda campestre · Arroyo Hondo", // 89:89
        titulo: "Del render aprobado a la casa construida", // 89:90
        parrafos: [
          "El cliente llegó con una idea de casa campestre en las Colinas de Arroyo Hondo. Hicimos el render para aprobar el diseño, la ingeniería estructural y luego la construcción.", // 89:91
          "Un mismo equipo del render a la estructura y a la obra: el diseño que el cliente aprobó es el que se construyó.", // 89:92
        ],
        fotoPrincipal: "casoViviendaConstruida",
        fotosSecundarias: ["casoViviendaRender", "casoViviendaModelo"],
        datos: [], // año, área y plazo: validar.arroyoHondoDatos (no están en Figma)
      },
      {
        etiqueta: "Caso 2 · Estructuras metálicas · Cauca", // 89:96
        titulo: "Cubiertas para coliseos: del modelo al montaje", // 89:97
        parrafos: [
          "Diseñamos y construimos cubiertas metálicas de gran luz para escenarios deportivos en el Cauca, entre ellas el Coliseo de Corinto.", // 89:98
          "Calculamos la estructura, fabricamos las cerchas y acompañamos el montaje en sitio.", // 89:99
        ],
        // La foto de la cubierta curva (89:106) está por validar: validar.fotoCubiertaCurva.
        fotoPrincipal: "obraCubiertaCurva",
        fotosSecundarias: ["obraCubiertaCerchas", "obraEstructuraMetalica"], // 89:108, 89:109
        datos: [
          { cifra: "20 t", descripcion: "Cubierta curva · Coliseo Buenos Aires, Cauca", requiere: "fotoCubiertaCurva" }, // 89:101
          { cifra: "Corinto", descripcion: "Diseño y construcción del coliseo" }, // 89:102
        ],
      },
      {
        etiqueta: "Caso 3 · Peritaje técnico · Cali, Palmira y Armenia", // 89:115
        titulo: "Peritajes después del sismo del 10 de agosto de 2026", // 89:116
        parrafos: [
          "Desde el sismo hemos acompañado edificios y conjuntos residenciales, locales comerciales y bodegas en Cali, Palmira y Armenia.", // 89:117
          "Inspeccionamos, emitimos un dictamen técnico con presupuesto y lo dejamos listo para la reclamación ante la aseguradora o para la reparación.", // 89:118
        ],
        fotoPrincipal: "vulnerabilidad",
        fotosSecundarias: [],
        datos: [{ cifra: "3", descripcion: "Ciudades atendidas desde el sismo" }], // 89:120
      },
    ],
  },

  // Después de un sismo · Figma 89:345.
  despuesDeUnSismo: {
    titulo: "¿Su edificación sufrió daños en el sismo del 10 de agosto de 2026?", // 89:347
    bajada: "Desde el sismo hemos acompañado edificios y conjuntos residenciales, locales comerciales y bodegas en Cali, Palmira y Armenia.", // 89:348
    pasos: [
      { titulo: "Inspección", detalle: "Visitamos la edificación y registramos fisuras, deformaciones y elementos afectados." }, // 89:352–353
      { titulo: "Dictamen", detalle: "Emitimos un concepto técnico sobre el daño y la seguridad de la estructura." }, // 89:356–357
      { titulo: "Presupuesto", detalle: "Cuantificamos la reparación o el reforzamiento necesario." }, // 89:360–361
      { titulo: "Reclamación", detalle: "Le entregamos el soporte técnico para presentar la reclamación ante la aseguradora." }, // 89:364–365
      { titulo: "Reparación", detalle: "Ejecutamos la intervención con el mismo equipo que hizo el estudio." }, // 89:368–369
    ],
    cierre: "Antes de reparar, haga un estudio: resanar las fisuras sin revisar la estructura puede ocultar un daño que sigue ahí.", // 89:371
    boton: "Solicitar un peritaje por WhatsApp", // I89:373;10:65
  },

  // Cómo trabajamos · Figma 89:427.
  comoTrabajamos: {
    titulo: "Cómo trabajamos con usted", // 89:429
    bajada: "Le respondemos con una propuesta técnica clara y sin compromiso.", // 89:430
    pasos: [
      { titulo: "Visita técnica", descripcion: "Conocemos la edificación y lo que usted necesita." }, // 89:434–435
      { titulo: "Propuesta", descripcion: "Alcance, ensayos, entregables, plazo y valor, por escrito." }, // 89:438–439
      { titulo: "Estudio y diseño", descripcion: "Ensayos, modelación y diseño de la solución." }, // 89:442–443
      { titulo: "Entrega", descripcion: "Memorias, planos y acompañamiento en la obra." }, // 89:446–447
    ],
    agendar: "Agendar una visita técnica", // I89:449;10:65
    verPreguntas: "Ver preguntas frecuentes", // I89:450;10:45
  },

  // Brochure · Figma 89:408. El peso del PDF se calcula del archivo (lib/archivos.ts).
  brochure: {
    titulo: "Brochure de Luxxor", // 89:409
    descripcion: "Servicios, casos, ensayos y equipo en un solo documento, para compartirlo con su junta, socios o administrador.", // 89:414
    direccion: "luxxor.com.co/brochure", // 89:416
    ver: "Ver brochure", // I89:418;10:33
    descargar: "Descargar PDF ({peso})", // I89:419;10:39
    pagina: {
      titulo: "Brochure de Luxxor Group", // 149:382
      introduccion:
        "Lo esencial de nuestro portafolio: servicios, metodología, obras y equipo. Para el detalle completo, descargue el PDF.", // 149:383
      obras: "Obras en estructura metálica", // 149:453
      portafolio: {
        titulo: "Lleve el portafolio completo", // 149:492
        texto: "Descárguelo para leerlo con calma o compartirlo con su equipo.", // 149:497
      },
    },
  },

  proyectos: {
    titulo: "Proyectos", // 16:463
    bajada: "Diseño y cálculo de estructuras nuevas en concreto, mampostería y acero, del modelo al montaje.", // 16:464 · PDF p.7
    // 16:465, 16:477, 16:486 · PDF p.7. Sin foto hasta que el cliente confirme cuál corresponde a cada obra.
    fichas: [
      {
        tipologia: "Estructura metálica",
        // Sin nombre: «bodegas» y «naves industriales» (PDF p.2 y p.7).
        titulo: { conNombre: "Bodega Interplásticos", sinNombre: "Bodega industrial" },
        dato: { cifra: "60 t", descripcion: "Ampliación en estructura metálica" },
      },
      {
        tipologia: "Estructura metálica",
        // Sin nombre: «colegios» (PDF p.2).
        titulo: { conNombre: "Colegios públicos de Yumbo", sinNombre: "Colegios públicos" },
        dato: { cifra: "50 t", descripcion: "Cubiertas de dos instituciones educativas" },
      },
      {
        tipologia: "Estructura metálica",
        titulo: "Coliseo Buenos Aires, Cauca",
        dato: { cifra: "20 t", descripcion: "Cubierta curva, del modelo al montaje" },
        // La cifra de 20 t atribuye la cubierta curva (validar.fotoCubiertaCurva): sin validar, solo el nombre.
        requiere: "fotoCubiertaCurva",
        datoNeutro: { cifra: "Cubierta curva", descripcion: "Del modelo al montaje" },
      },
    ],
  },

  complementarios: {
    titulo: "Cuando termina la ingeniería, entregamos el espacio terminado", // 16:497 · PDF p.10
    bajada:
      "Sobre una estructura bien resuelta diseñamos y ejecutamos la arquitectura, los acabados y la adecuación comercial.", // 16:498
    items: [
      {
        titulo: "Diseño arquitectónico", // 16:502
        descripcion: {
          movil: "Renders 3D, recorridos 360° y trámites en curaduría.", // 16:503
          escritorio: "Vivienda, locales e interiores · renders 3D y recorridos 360° · planos y trámites en curaduría.", // 19:431 · PDF p.10
        },
        foto: { conNombre: "renderFachada", sinNombre: "renderFachada" }, // 16:500 (foto 1)
      },
      {
        titulo: "Espacios comerciales", // 16:507
        // Sin nombre: «Adecuación de locales y droguerías» (PDF p.10).
        descripcion: {
          movil: {
            conNombre: "Adecuación de locales y droguerías (Super Farma, Farmatodo).", // 16:508
            sinNombre: "Adecuación de locales y droguerías.",
          },
          escritorio: {
            conNombre: "Adecuación de locales y droguerías · fachadas, avisos y mobiliario · Super Farma, Farmatodo.", // 19:435
            // Sin nombre: la misma frase sin los clientes (PDF p.10).
            sinNombre: "Adecuación de locales y droguerías · fachadas, avisos y mobiliario.",
          },
        },
        // 16:505 (foto 18, con letrero del cliente). Sin autorización de nombres no se importa ni se
        // publica; la fila se pinta sin columna de foto. Al autorizarse: conNombre: "localComercial".
        foto: { conNombre: null, sinNombre: null },
      },
      {
        titulo: "Acabados y carpintería", // 16:512
        descripcion: {
          movil: "Pisos, enchapes, cielos, iluminación, cocinas y muebles a la medida.", // 16:513
          escritorio: "Pisos, enchapes, cielos, iluminación y baños · cocinas, closets y muebles a la medida.", // 19:439 · PDF p.10
        },
        foto: { conNombre: "mobiliario", sinNombre: "mobiliario" }, // 16:510 (foto 23)
      },
    ],
  },

  equipo: {
    titulo: "Quiénes responden por su proyecto", // 89:395
    personas: [
      {
        nombre: "Ing. Hugo Alberto Bohórquez", // 17:273
        rol: "Ingeniero especialista en estructuras · diseño, evaluación sísmica y reforzamiento", // 17:274
      },
      { nombre: "Arq. Emilio Ricaute", rol: "Arquitecto · diseño arquitectónico y coordinación con la ingeniería" }, // 89:401–402
      { nombre: "Yasser Niño Garrido", rol: "Director de Operaciones · su contacto para visitas, propuestas y seguimiento de obra" }, // 89:405–406
    ],
  },

  descargas: {
    titulo: "Descargas", // 17:280
    // 17:283–17:290. El peso se calcula del archivo real (lib/archivos.ts); portafolio vigente: 11 págs.; tarjeta: 2 págs.
    archivos: [
      { id: "portafolio", titulo: "Portafolio de ingeniería 2026", detalle: "PDF · 11 páginas · {peso}" },
      { id: "tarjeta", titulo: "Tarjeta de presentación", detalle: "PDF · 2 páginas · {peso}" },
    ],
  },

  preguntas: {
    titulo: "Preguntas frecuentes", // 17:294
    items: [
      {
        pregunta: "¿Qué recibo con un estudio de vulnerabilidad?", // 17:298
        respuesta:
          "Informe firmado por ingeniero estructural, resultados de laboratorio, planos de levantamiento, modelo analítico y memoria de cálculo, índices de sobreesfuerzo y flexibilidad, y alternativas de reforzamiento con presupuesto.", // 17:301
      },
      {
        pregunta: "¿Ustedes también ejecutan el reforzamiento?", // 17:304
        // VALIDAR CON EL DUEÑO: borrador con frases literales del PDF p.8.
        respuesta:
          "Sí. Diseñamos la intervención, la modelamos para verificar que cumple y la construimos con nuestro propio equipo. El ingeniero que diseñó el reforzamiento supervisa su construcción.",
      },
      {
        pregunta: "¿Me acompañan en la reclamación ante la aseguradora?", // 17:309
        // VALIDAR CON EL DUEÑO: borrador a partir del PDF p.9.
        respuesta:
          "Sí. Nuestros ingenieros estructurales documentan cada daño, establecen su causa, lo cuantifican y lo defienden con usted hasta la reparación, incluido el soporte técnico ante el ajustador y la aseguradora.",
      },
      {
        pregunta: "¿Qué pasa si mi edificación no tiene planos?", // 17:314
        // VALIDAR CON EL DUEÑO: borrador a partir del PDF p.4–5.
        respuesta:
          "El estudio parte de un levantamiento estructural en sitio: dimensiones de elementos, luces, alturas y ejes para construir el modelo con la edificación tal como está. El acero se ubica con escaneo de refuerzo, sin demoler.",
      },
      {
        pregunta: "¿Trabajan fuera de Cali?", // 20:367 (Figma 04; en todos los anchos)
        requiere: "faqCobertura",
        // VALIDAR CON EL DUEÑO: borrador a partir del PDF p.2 (cobertura) y p.9 (peritajes post-sismo).
        respuesta:
          "Sí. Trabajamos en el Valle del Cauca, el Cauca y Nariño, y desde el sismo del 10 de agosto de 2026 hemos hecho peritajes en Cali, Palmira y Armenia.",
      },
      {
        pregunta: "¿Cuánto cuesta un estudio?",
        // VALIDAR CON EL DUEÑO: texto neutro, sin cifras; solo repite lo que dice «Cómo trabajamos» (Figma 89:439).
        respuesta:
          "Depende de la edificación y del alcance del estudio. Después de la visita técnica le enviamos una propuesta por escrito, con alcance, ensayos, entregables, plazo y valor, sin compromiso.",
      },
    ],
    introAsistente: "¿No encuentra su respuesta? El asistente responde preguntas sobre nuestros servicios.", // 20:340 (con el asistente, S7)
    asistente: "Preguntar al asistente", // I17:318 (oculto hasta la Sesión 7)
  },

  contacto: {
    titulo: "Agende la evaluación de su edificación", // 17:321 · PDF p.11
    bajada:
      "Cuéntenos qué tipo de estructura tiene y qué necesita saber. Le respondemos con una propuesta técnica clara y sin compromiso.", // 17:322
    botonWhatsApp: "Escribir por WhatsApp", // I17:323;10:65
    // 17:329, 17:332, 17:335, 17:338. «Teléfono»: dato confirmado por el dueño el 14-nov-2026 (no está en Figma).
    etiquetas: { whatsapp: "WhatsApp", telefono: "Teléfono", correo: "Correo", oficina: "Oficina", redes: "Redes" },
  },

  pie: {
    firma: "Luxxor Group · Ingeniería estructural y vulnerabilidad sísmica · Cali", // 17:341
    legales: { datos: "Política de tratamiento de datos", terminos: "Términos" }, // 17:343, 17:344 (ocultos hasta la Sesión 8)
    derechos: "© 2026 Luxxor Group", // 17:345
  },
} as const satisfies ContenidoLanding;

/** Id de cada sección (anclas del menú y de los botones). */
export const idsSecciones = {
  hero: "inicio",
  servicios: "servicios",
  casos: "casos-de-estudio",
  cuandoSeNecesita: "cuando-se-necesita",
  autodiagnostico: "autodiagnostico",
  metodologia: "metodologia",
  ensayos: "ensayos",
  galeria: "galeria",
  proyectos: "proyectos",
  despuesDeUnSismo: "despues-de-un-sismo",
  complementarios: "complementarios",
  equipo: "equipo",
  comoTrabajamos: "como-trabajamos",
  preguntas: "preguntas-frecuentes",
  contacto: "contacto",
} as const;

/** Rutas públicas de los PDF (los copia scripts/optimizar-fotos.mjs). */
export const archivosDescarga = {
  portafolio: "/descargas/luxxor-portafolio-2026.pdf",
  tarjeta: "/descargas/luxxor-tarjeta.pdf",
} as const;

/** Resuelve un texto responsivo que además puede nombrar a un cliente. */
export function resolverResponsivo(
  texto: TextoResponsivo<string | TextoCliente>,
  nombresClientes: boolean,
): TextoResponsivo {
  if (esResponsivo(texto)) {
    return { movil: resolverTexto(texto.movil, nombresClientes), escritorio: resolverTexto(texto.escritorio, nombresClientes) };
  }
  return resolverTexto(texto, nombresClientes);
}

/** Resuelve un texto que puede nombrar a un cliente según el interruptor de autorización. */
export function resolverTexto(texto: string | TextoCliente, nombresClientes: boolean): string {
  if (typeof texto === "string") return texto;
  return nombresClientes ? texto.conNombre : texto.sinNombre;
}

/** Foto de una fila de Complementarios según el interruptor de clientes. */
export function resolverFoto(
  foto: { conNombre: IdFoto | null; sinNombre: IdFoto | null },
  nombresClientes: boolean,
): IdFoto | null {
  return nombresClientes ? foto.conNombre : foto.sinNombre;
}
