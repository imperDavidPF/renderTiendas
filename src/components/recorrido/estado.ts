// Lo que cambia en cada cuadro va fuera de React, para no volver a renderizar la escena

/** Pies de quien camina. Las puertas lo usan para abrirse. */
export const jugador = { activo: false, x: 0, y: 0, z: 0 };

/** Palanca en pantalla: x a la derecha, y hacia adelante, de -1 a 1 */
export const palanca = { x: 0, y: 0 };
