/*
 * Escena three.js del hero: pórtico de 8 pisos que se sacude, se refuerza y se vuelve a sacudir. Se carga
 * con import() dinámico desde Lienzo3D, solo si decidirModo() lo permite, así three.js nunca entra en el
 * JavaScript inicial. Solo imports con nombre de "three" (para que el empaquetador descarte lo que no se usa).
 * Solo se anima transform (posición, rotación, escala) y opacidad de materiales; la geometría no se recalcula.
 * ILUSTRATIVO: los desplazamientos salen de lib/estructura/escena-sismo.ts y van exagerados ×12.
 */
import {
  AmbientLight,
  BoxGeometry,
  Color,
  DirectionalLight,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  RingGeometry,
  Scene,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
} from "three";
import {
  ALTO_PISO,
  DURACION,
  FOTOGRAMAS_A_IGNORAR,
  PISOS,
  VUELTAS_MAX,
  estadoEn,
} from "@/lib/estructura/escena-sismo";
import { FOTOGRAMAS_A_MEDIR, evaluarFotogramas } from "@/lib/lienzo/decision";

export interface OpcionesEscena {
  contenedor: HTMLElement;
  sombras: boolean;
  alFase: (indice: number) => void;
  alTerminar: () => void;
  alLento: () => void;
  alPerderContexto: () => void;
}

export interface ControlEscena {
  reproducir: () => void;
  pausar: () => void;
  reiniciar: () => void;
  /** Visible = canvas en pantalla y pestaña a la vista; si no, el bucle se detiene. */
  fijarVisible: (visible: boolean) => void;
  /** Libera todo y devuelve lo que el renderizador aún cree tener (debe ser 0 y 0). */
  destruir: () => { geometrias: number; texturas: number };
}

const ANCHO_EDIFICIO = 3.2;
const FONDO_EDIFICIO = 2.2;
const GROSOR_COLUMNA = 0.16;

/** Lee un token de color (--color-*) ya resuelto: así la escena sigue al tema sin colores propios. */
function colorToken(el: HTMLElement, nombre: string): Color {
  return new Color(getComputedStyle(el).getPropertyValue(nombre).trim() || "#888888");
}

export function montarEscena(op: OpcionesEscena): ControlEscena {
  const { contenedor } = op;
  const renderizador = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderizador.setClearColor(0x000000, 0);
  renderizador.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderizador.shadowMap.enabled = op.sombras;
  renderizador.shadowMap.type = PCFShadowMap;
  const lienzo = renderizador.domElement;
  lienzo.setAttribute("aria-hidden", "true");
  lienzo.className = "absolute inset-0 h-full w-full";
  contenedor.appendChild(lienzo);

  const escena = new Scene();
  const camara = new PerspectiveCamera(32, 1, 0.1, 100);
  escena.add(new AmbientLight(0xffffff, 1.6));
  const sol = new DirectionalLight(0xffffff, 2.2);
  sol.position.set(6, 14, 10);
  if (op.sombras) {
    sol.castShadow = true;
    sol.shadow.mapSize.set(1024, 1024);
    Object.assign(sol.shadow.camera, { left: -10, right: 10, top: 12, bottom: -4, near: 1, far: 40 });
  }
  escena.add(sol);

  // Paleta desde los tokens (se relee al reiniciar, por si cambió el tema).
  let cNeutro = colorToken(contenedor, "--color-texto-secundario");
  let cCumple = colorToken(contenedor, "--color-grafico-cumple");
  let cExcede = colorToken(contenedor, "--color-grafico-excede");
  let cRefuerzo = colorToken(contenedor, "--color-detalle-laton");
  const leerPaleta = () => {
    cNeutro = colorToken(contenedor, "--color-texto-secundario");
    cCumple = colorToken(contenedor, "--color-grafico-cumple");
    cExcede = colorToken(contenedor, "--color-grafico-excede");
    cRefuerzo = colorToken(contenedor, "--color-detalle-laton");
  };

  const geometrias: BufferGeometry[] = [];
  const materiales: Material[] = [];
  const geo = <T extends BufferGeometry>(g: T): T => (geometrias.push(g), g);
  const mat = <T extends Material>(m: T): T => (materiales.push(m), m);

  // Terreno
  const suelo = new Mesh(geo(new PlaneGeometry(28, 18)), mat(new MeshStandardMaterial({ color: cNeutro, transparent: true, opacity: 0.12 })));
  suelo.rotation.x = -Math.PI / 2;
  suelo.receiveShadow = true;
  escena.add(suelo);

  // Ondas del sismo (tres anillos que convergen al edificio)
  const geoOnda = geo(new RingGeometry(0.96, 1, 48));
  const ondas = [0, 1, 2].map(() => {
    const m = new Mesh(geoOnda, mat(new MeshBasicMaterial({ color: cNeutro, transparent: true, opacity: 0 })));
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.02;
    escena.add(m);
    return m;
  });

  // Edificio: losas, columnas, riostras (diagonal frontal) y camisas
  const edificio = new Group();
  escena.add(edificio);
  const geoLosa = geo(new BoxGeometry(ANCHO_EDIFICIO + 0.3, 0.12, FONDO_EDIFICIO + 0.3));
  const geoColumna = geo(new BoxGeometry(GROSOR_COLUMNA, ALTO_PISO, GROSOR_COLUMNA));
  const geoCamisa = geo(new BoxGeometry(GROSOR_COLUMNA * 2.1, ALTO_PISO, GROSOR_COLUMNA * 2.1));
  const geoRiostra = geo(new BoxGeometry(1, 0.07, 0.07));

  const losas: Mesh<BoxGeometry, MeshStandardMaterial>[] = [];
  const columnas: Mesh<BoxGeometry, MeshStandardMaterial>[][] = [];
  const camisas: Mesh<BoxGeometry, MeshStandardMaterial>[][] = [];
  const riostras: Mesh<BoxGeometry, MeshStandardMaterial>[] = [];
  const posicionesColumna: ReadonlyArray<readonly [number, number]> = [
    [-ANCHO_EDIFICIO / 2, FONDO_EDIFICIO / 2],
    [ANCHO_EDIFICIO / 2, FONDO_EDIFICIO / 2],
    [-ANCHO_EDIFICIO / 2, -FONDO_EDIFICIO / 2],
    [ANCHO_EDIFICIO / 2, -FONDO_EDIFICIO / 2],
  ];

  for (let nivel = 0; nivel <= PISOS; nivel += 1) {
    const l = new Mesh(geoLosa, mat(new MeshStandardMaterial({ color: cNeutro })));
    l.position.y = nivel * ALTO_PISO;
    l.castShadow = true;
    edificio.add(l);
    losas.push(l);
  }
  for (let piso = 0; piso < PISOS; piso += 1) {
    columnas.push(
      posicionesColumna.map(([x, z]) => {
        const c = new Mesh(geoColumna, mat(new MeshStandardMaterial({ color: cNeutro })));
        c.position.set(x, piso * ALTO_PISO + ALTO_PISO / 2, z);
        c.castShadow = true;
        edificio.add(c);
        return c;
      }),
    );
    camisas.push(
      posicionesColumna.map(([x, z]) => {
        const c = new Mesh(geoCamisa, mat(new MeshStandardMaterial({ color: cRefuerzo })));
        c.position.set(x, piso * ALTO_PISO + ALTO_PISO / 2, z);
        c.scale.y = 0;
        edificio.add(c);
        return c;
      }),
    );
    const r = new Mesh(geoRiostra, mat(new MeshStandardMaterial({ color: cRefuerzo })));
    r.position.z = FONDO_EDIFICIO / 2 + 0.06;
    r.scale.x = 0.0001;
    edificio.add(r);
    riostras.push(r);
  }

  const largoRiostra = Math.hypot(ANCHO_EDIFICIO, ALTO_PISO);

  function actualizar(tiempo: number) {
    const e = estadoEn(tiempo);
    const u = e.desplazamientos;
    for (let nivel = 0; nivel <= PISOS; nivel += 1) losas[nivel]!.position.x = u[nivel]!;
    for (let piso = 0; piso < PISOS; piso += 1) {
      const abajo = u[piso]!;
      const arriba = u[piso + 1]!;
      const angulo = Math.atan2(abajo - arriba, ALTO_PISO); // columna inclinada entre dos losas
      const color = e.excede[piso] ? cExcede : e.fase >= 3 || e.riostras[piso] >= 1 ? cCumple : cNeutro;
      columnas[piso]!.forEach((c) => {
        c.userData.x0 ??= c.position.x;
        c.position.x = (c.userData.x0 as number) + (abajo + arriba) / 2;
        c.rotation.z = angulo;
        c.material.color.copy(color);
      });
      camisas[piso]!.forEach((c) => {
        c.userData.x0 ??= c.position.x;
        c.position.x = (c.userData.x0 as number) + (abajo + arriba) / 2;
        c.rotation.z = angulo;
        c.scale.y = Math.max(0.0001, e.camisas[piso]!);
        c.visible = e.camisas[piso]! > 0;
      });
      losas[piso + 1]!.material.color.copy(color);
      const r = riostras[piso]!;
      const progreso = e.riostras[piso]!;
      r.visible = progreso > 0;
      r.scale.x = Math.max(0.0001, progreso) * largoRiostra;
      r.position.x = (abajo + arriba) / 2;
      r.position.y = piso * ALTO_PISO + ALTO_PISO / 2;
      r.rotation.z = Math.atan2(ALTO_PISO, ANCHO_EDIFICIO) + angulo * 0.5;
    }
    losas[0]!.material.color.copy(cNeutro);

    ondas.forEach((o, i) => {
      const p = e.ondas[i]!;
      o.visible = p > 0 && p < 1;
      const radio = 14 * (1 - p) + 1.5;
      o.scale.setScalar(radio);
      o.material.opacity = 0.5 * Math.sin(Math.PI * p);
    });

    camara.position.set(e.camara.x, e.camara.y, e.camara.z);
    camara.lookAt(0, e.camara.mirarY, 0);
    return e.fase;
  }

  function ajustarTamano() {
    const { clientWidth: w, clientHeight: h } = contenedor;
    if (w === 0 || h === 0) return;
    renderizador.setSize(w, h, false);
    camara.aspect = w / h;
    // Más estrecho que ancho: se aleja un poco para que el edificio entre completo.
    camara.fov = w / h < 1.2 ? 40 : 32;
    camara.updateProjectionMatrix();
  }
  const observadorTamano = new ResizeObserver(ajustarTamano);
  observadorTamano.observe(contenedor);
  ajustarTamano();

  // Bucle
  let idRaf = 0;
  let acumulado = 0; // segundos de reproducción
  let ultimo = 0;
  let enMarcha = false;
  let visible = true;
  let fasePrevia = -1;
  let destruido = false;
  const intervalos: number[] = [];
  let fotogramas = 0;
  let medido = false;

  const debeCorrer = () => enMarcha && visible && !destruido;

  function cuadro(ahora: number) {
    idRaf = 0;
    if (!debeCorrer()) return;
    const dt = Math.min((ahora - ultimo) / 1000, 0.1);
    const dtMs = ahora - ultimo;
    ultimo = ahora;
    acumulado += dt;

    if (!medido) {
      fotogramas += 1;
      if (fotogramas > FOTOGRAMAS_A_IGNORAR) intervalos.push(dtMs);
      if (intervalos.length >= FOTOGRAMAS_A_MEDIR) {
        medido = true;
        if (evaluarFotogramas(intervalos)) {
          op.alLento();
          return;
        }
      }
    }

    if (acumulado >= DURACION * VUELTAS_MAX) {
      acumulado = DURACION - 0.001;
      actualizar(acumulado);
      renderizador.render(escena, camara);
      enMarcha = false;
      op.alTerminar();
      return;
    }
    const fase = actualizar(acumulado);
    if (fase !== fasePrevia) {
      fasePrevia = fase;
      op.alFase(fase);
    }
    renderizador.render(escena, camara);
    idRaf = requestAnimationFrame(cuadro);
  }

  function arrancar() {
    if (idRaf || !debeCorrer()) return;
    ultimo = performance.now();
    idRaf = requestAnimationFrame(cuadro);
  }

  const alPerder = (ev: Event) => {
    ev.preventDefault();
    op.alPerderContexto();
  };
  lienzo.addEventListener("webglcontextlost", alPerder);

  // Primer cuadro inmediato, ya en reposo (fase 1), antes de que empiece a correr.
  actualizar(0);
  renderizador.render(escena, camara);
  op.alFase(0);
  fasePrevia = 0;

  // Cambio de tema en vivo: relee la paleta y repinta lo que no se recolorea cada cuadro.
  const aplicarTema = () => {
    if (destruido) return;
    leerPaleta();
    suelo.material.color.copy(cNeutro);
    ondas.forEach((o) => (o.material as MeshBasicMaterial).color.copy(cNeutro));
    camisas.forEach((fila) => fila.forEach((m) => m.material.color.copy(cRefuerzo)));
    riostras.forEach((m) => m.material.color.copy(cRefuerzo));
    actualizar(acumulado);
    renderizador.render(escena, camara);
  };
  const observadorTema = new MutationObserver(aplicarTema);
  observadorTema.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  return {
    reproducir() {
      enMarcha = true;
      arrancar();
    },
    pausar() {
      enMarcha = false;
    },
    reiniciar() {
      leerPaleta();
      losas.forEach((l) => l.material.color.copy(cNeutro));
      acumulado = 0;
      fasePrevia = -1;
      enMarcha = true;
      arrancar();
    },
    fijarVisible(v) {
      visible = v;
      if (v) arrancar();
    },
    destruir() {
      destruido = true;
      enMarcha = false;
      if (idRaf) cancelAnimationFrame(idRaf);
      observadorTamano.disconnect();
      observadorTema.disconnect();
      lienzo.removeEventListener("webglcontextlost", alPerder);
      geometrias.forEach((g) => g.dispose());
      materiales.forEach((m) => m.dispose());
      escena.clear();
      // Los mapas de sombra son texturas del propio renderizador: solo se liberan en dispose().
      renderizador.dispose();
      const memoria = { geometrias: renderizador.info.memory.geometries, texturas: renderizador.info.memory.textures };
      renderizador.forceContextLoss();
      lienzo.remove();
      return { geometrias: memoria.geometrias, texturas: memoria.texturas };
    },
  };
}
