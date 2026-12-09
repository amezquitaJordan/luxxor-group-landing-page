"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useEnPantalla } from "@/lib/hooks/useEnPantalla";
import { useMovimientoReducido } from "@/lib/hooks/useMovimientoReducido";
import { decidirModo, leerSenales, programarEnInactividad } from "@/lib/lienzo/decision";
import type { ControlEscena } from "./escena3d";
import { RespaldoSvg } from "./RespaldoSvg";

interface PropsLienzo3D {
  descripcionAccesible: string;
  fases: readonly string[];
  controles: { pausar: string; reanudar: string; verDeNuevo: string };
  exageracion: string;
  resumen: string;
  onEstado?: (estado: Estado) => void;
}

export type Estado = "respaldo" | "cargando" | "3d" | "pausado" | "terminado";

/**
 * Lienzo del hero. El servidor entrega SIEMPRE el dibujo de respaldo (RespaldoSvg). En el cliente, si las
 * señales del navegador lo permiten (lib/lienzo/decision.ts), se descarga el fragmento de three.js en un
 * momento de inactividad y se monta la escena sobre el dibujo. Si falla algo (contexto perdido, equipo lento,
 * error de carga), se quita el canvas y queda el dibujo. Sin movimiento reducido: la animación es un bucle de
 * 22 s que se detiene tras 3 vueltas, se pausa con un botón (WCAG 2.2.2) y solo corre mientras se ve.
 */
export function Lienzo3D({ descripcionAccesible, fases, controles, exageracion, resumen, onEstado }: PropsLienzo3D) {
  const caja = useRef<HTMLDivElement>(null);
  const control = useRef<ControlEscena | null>(null);
  const sinSombras = useRef(false);
  const reducido = useMovimientoReducido();
  const enPantalla = useEnPantalla(caja, { margen: "100px 0px" });
  const [estado, setEstado] = useState<Estado>("respaldo");
  const [fase, setFase] = useState(0);
  const [intentar, setIntentar] = useState(false);

  const cambiar = useCallback(
    (nuevo: Estado) => {
      setEstado(nuevo);
      onEstado?.(nuevo);
    },
    [onEstado],
  );

  // Decisión antes de descargar nada: solo una vez, en el cliente.
  useEffect(() => {
    if (reducido) return;
    const decision = decidirModo(leerSenales(window));
    if (decision.modo === "respaldo") return;
    // La decisión depende del navegador (no existe en el servidor): se guarda al montar.
    queueMicrotask(() => {
      sinSombras.current = decision.sinSombras;
      setIntentar(true);
    });
  }, [reducido]);

  // Carga diferida del fragmento y montaje.
  useEffect(() => {
    const contenedor = caja.current;
    if (!intentar || reducido || !enPantalla || !contenedor || control.current) return;
    let cancelado = false;
    const cancelarEspera = programarEnInactividad(() => {
      cambiar("cargando");
      import("./escena3d")
        .then(({ montarEscena }) => {
          if (cancelado) return;
          const escena = montarEscena({
            contenedor,
            sombras: !sinSombras.current,
            alFase: setFase,
            alTerminar: () => cambiar("terminado"),
            alLento: () => volverAlRespaldo(),
            alPerderContexto: () => volverAlRespaldo(),
          });
          control.current = escena;
          escena.fijarVisible(!document.hidden);
          escena.reproducir();
          cambiar("3d");
        })
        .catch(() => cambiar("respaldo"));
    });

    function volverAlRespaldo() {
      control.current?.destruir();
      control.current = null;
      setIntentar(false);
      cambiar("respaldo");
    }

    return () => {
      cancelado = true;
      cancelarEspera();
    };
  }, [intentar, reducido, enPantalla, cambiar]);

  // Corre solo con el canvas y la pestaña a la vista.
  useEffect(() => {
    const sincronizar = () => control.current?.fijarVisible(enPantalla && !document.hidden);
    sincronizar();
    document.addEventListener("visibilitychange", sincronizar);
    return () => document.removeEventListener("visibilitychange", sincronizar);
  }, [enPantalla, estado]);

  // Si el usuario activa «reducir movimiento» con la página abierta: se quita la escena.
  useEffect(() => {
    const contenedor = caja.current;
    if (!reducido || !control.current || !contenedor) return;
    const memoria = control.current.destruir();
    contenedor.dataset.memoria = `${memoria.geometrias}/${memoria.texturas}`;
    control.current = null;
    queueMicrotask(() => {
      setIntentar(false);
      cambiar("respaldo");
    });
  }, [reducido, cambiar]);

  // Limpieza al desmontar: libera geometrías, materiales y el contexto WebGL.
  useEffect(() => {
    const contenedor = caja.current;
    return () => {
      const memoria = control.current?.destruir();
      control.current = null;
      if (memoria && contenedor) contenedor.dataset.memoria = `${memoria.geometrias}/${memoria.texturas}`;
    };
  }, []);

  const alternar = () => {
    if (estado === "terminado") {
      control.current?.reiniciar();
      cambiar("3d");
    } else if (estado === "pausado") {
      control.current?.reproducir();
      cambiar("3d");
    } else {
      control.current?.pausar();
      cambiar("pausado");
    }
  };

  const activo = estado === "3d" || estado === "pausado" || estado === "terminado";
  const etiquetaBoton = estado === "terminado" ? controles.verDeNuevo : estado === "pausado" ? controles.reanudar : controles.pausar;

  return (
    <div ref={caja} data-estado={estado} className="relative h-full w-full overflow-hidden">
      {/* Respaldo siempre presente: lo que entrega el servidor y lo que queda si el 3D se descarta. */}
      <div className={activo ? "absolute inset-0 opacity-0" : "h-full w-full"} aria-hidden={activo || undefined}>
        <RespaldoSvg descripcion={descripcionAccesible} />
      </div>
      {activo && (
        <>
          {/* Texto de la fase: HTML real sobre el canvas (no pintado en la escena). */}
          <p className="texto-pequeno pointer-events-none absolute inset-x-2 bottom-2 rounded-sm bg-fondo-superficie/85 px-2 py-1 text-texto-primario">
            {fases[fase] ?? fases[0]}
          </p>
          <p className="texto-anotacion pointer-events-none absolute left-2 top-2 rounded-sm bg-fondo-superficie/85 px-2 py-1 text-texto-laton">
            {exageracion}
          </p>
          <button
            type="button"
            onClick={alternar}
            className="texto-pequeno absolute right-2 top-2 inline-flex min-h-11 items-center rounded-sm border border-borde-sutil bg-fondo-superficie px-3 text-texto-primario hover:bg-fondo-base"
          >
            {etiquetaBoton}
          </button>
          <p className="sr-only">{resumen}</p>
        </>
      )}
    </div>
  );
}
