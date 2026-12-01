// Comederos: un comedero por tipo de animal.
// Cada comedero es un objeto libre que cambia de tipo entre "lleno" y "vacío" según sus puntos de comida (0-100).
export const CAPACIDAD_COMEDERO = 100;
// Puntos que suma cada unidad de comida arrastrada al comedero.
export const PUNTOS_POR_CARGA_COMEDERO = 50;
// Radio de influencia en casillas. Los animales dentro de este radio se sirven primero.
export const RADIO_COMEDERO_CASILLAS = 2;
// Altura del sprite en casillas (1 = 64 px). Menor valor = comedero más pequeño.
export const ALTURA_COMEDERO = 0.7;

export const COMEDEROS = {
    gallina: {
        nombre: 'Comedero de Gallina',
        icono: '🥣',
        herramienta: 'comederoGallina',
        tipoLleno: 100,
        tipoVacio: 101,
        spriteLleno: 'assets/comederos/comedero_gallina_lleno.png',
        spriteVacio: 'assets/comederos/comedero_gallina_vacio.png',
        recetaMadera: 10,
        duracionMinutos: 5
    },
    vaca: {
        nombre: 'Comedero de Vaca',
        icono: '🥣',
        herramienta: 'comederoVaca',
        tipoLleno: 102,
        tipoVacio: 103,
        spriteLleno: 'assets/comederos/comedero_vaca_lleno.png',
        spriteVacio: 'assets/comederos/comedero_vaca_vacio.png',
        recetaMadera: 10,
        duracionMinutos: 5
    },
    cerdo: {
        nombre: 'Comedero de Cerdo',
        icono: '🥣',
        herramienta: 'comederoCerdo',
        tipoLleno: 104,
        tipoVacio: 105,
        spriteLleno: 'assets/comederos/comedero_cerdo_lleno.png',
        spriteVacio: 'assets/comederos/comedero_cerdo_vacio.png',
        recetaMadera: 10,
        duracionMinutos: 5
    }
};

// Tipo de animal que sirve cada tipo de objeto comedero.
export const CLASE_POR_TIPO_COMEDERO = Object.fromEntries(
    Object.entries(COMEDEROS).flatMap(([clase, c]) => [[c.tipoLleno, clase], [c.tipoVacio, clase]])
);

// Sprites de los comederos para el mapa, indexados por tipo de objeto.
export const SPRITES_COMEDEROS = Object.fromEntries(
    Object.values(COMEDEROS).flatMap(c => [
        [c.tipoLleno, { src: c.spriteLleno, fallback: c.icono, altura: ALTURA_COMEDERO, huella: null }],
        [c.tipoVacio, { src: c.spriteVacio, fallback: c.icono, altura: ALTURA_COMEDERO, huella: null }]
    ])
);
