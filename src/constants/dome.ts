// Cúpula con la que About sube sobre el hero. La usan el borde de About y el shader de los fragmentos, así el cambio de color de los fragmentos coincide exactamente con la curva.

// Profundidad máxima de la curva según el ancho de pantalla
export const getDomeDepth = (viewportWidth: number) => Math.min(Math.max(viewportWidth * 0.14, 56), 220);

// Profundidad actual: máxima cuando About asoma por abajo, cero cuando llega arriba
export const getDomeOffset = (aboutTop: number, viewportWidth: number, viewportHeight: number) =>
    getDomeDepth(viewportWidth) * Math.min(Math.max(aboutTop / viewportHeight, 0), 1);
