/** Espejo en TypeScript de los tokens de movimiento de app/globals.css (los comprueba movimiento.test.ts). */
export const duraciones = {
  estado: 150,
  panel: 300,
  revelado: 600,
  cifras: 1200,
} as const;

/** Curvas de desaceleración sin rebote: ningún punto de control sale de [0, 1] en Y. */
export const curvas = {
  asentar: [0.22, 1, 0.36, 1],
  salida: [0.4, 0, 1, 1],
} as const;
