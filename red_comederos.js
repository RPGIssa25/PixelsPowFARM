// Red de comederos: lógica pura, sin DOM, para repartir el consumo de comida entre animales y comederos.

function distancia(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
}

// Un paso de consumo: cada animal gasta 1 punto de un comedero de su tipo.
// Prioriza los comederos dentro del radio; si ninguno tiene puntos, usa cualquier otro comedero del mismo tipo.
// Modifica `comida` de los comederos en sitio. Devuelve el Set de IDs de animales que comieron en este paso.
//
// animales:   [{ id, tipo, x, y }]           tipo = clase del comedero (ej. 'gallina')
// comederos:  [{ id, clase, x, y, comida }]  comida = puntos 0..capacidad
export function consumirPasoRed(animales, comederos, radio) {
    const alimentados = new Set();
    animales.forEach(animal => {
        const candidatos = comederos
            .filter(comedero => comedero.clase === animal.tipo && comedero.comida > 0)
            .sort((a, b) => {
                const enRadioA = distancia(a, animal) <= radio ? 0 : 1;
                const enRadioB = distancia(b, animal) <= radio ? 0 : 1;
                return enRadioA - enRadioB || distancia(a, animal) - distancia(b, animal);
            });
        const elegido = candidatos[0];
        if (!elegido) return;
        elegido.comida -= 1;
        alimentados.add(animal.id);
    });
    return alimentados;
}
