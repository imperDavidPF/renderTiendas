// En pantallas táctiles se reduce la calidad para cuidar GPU y batería.
export const esTactil = window.matchMedia('(pointer: coarse)').matches;
