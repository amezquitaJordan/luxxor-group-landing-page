import { flushSync } from "react-dom";

/** Duración del revelado circular (ms): dentro del rango de 450–600 ms de la guía de movimiento. */
export const DURACION_REVELADO_TEMA = 520;

const MOVIMIENTO_REDUCIDO = "(prefers-reduced-motion: reduce)";

/**
 * Cambia el tema con un revelado circular desde el botón (View Transitions API, en ambos sentidos).
 * - `aplicar` (setTheme) corre DENTRO de startViewTransition, con flushSync: el DOM nuevo ya existe cuando
 *   el navegador toma la segunda captura, así que no hay parpadeo.
 * - Sin soporte, o con prefers-reduced-motion, el cambio es instantáneo.
 * - Solo se anima clip-path de la captura nueva: sin transition en color ni background.
 */
export function cambiarTemaConRevelado(aplicar: () => void, origen: HTMLElement | null): void {
  const transicion = document.startViewTransition?.bind(document);
  if (!transicion || window.matchMedia(MOVIMIENTO_REDUCIDO).matches) {
    aplicar();
    return;
  }
  const caja = origen?.getBoundingClientRect();
  const x = caja ? caja.left + caja.width / 2 : window.innerWidth / 2;
  const y = caja ? caja.top + caja.height / 2 : window.innerHeight / 2;
  const radio = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

  const vista = transicion(() => {
    flushSync(aplicar);
  });
  vista.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radio}px at ${x}px ${y}px)`] },
        {
          duration: DURACION_REVELADO_TEMA,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    .catch(() => {
      // La transición se omitió (pestaña oculta o interrumpida): el tema ya cambió igual.
    });
}
