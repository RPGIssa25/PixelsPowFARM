// Costo en monedas de cada ingrediente. Cultivos: precio de la semilla (1 semilla = 1 unidad).
// Productos de animales, árboles e intermedios: estimación según lo que cuesta producirlos.
import { CULTIVOS } from './cultivos.js';

const costoCultivo = id => CULTIVOS[id].costo;

export const COSTO_INGREDIENTE = {
    manzana: 15, banano: 25, arandano: 20, coco: 25, miel: 30, mango: 30, aceituna: 15, pollo: 40,
    huevo: 10, leche: 12, carne: 25,
    harina: 2 * costoCultivo('trigo'),
    azucar: 2 * costoCultivo('canaAzucar'),
    pan: 2 * costoCultivo('trigo'),
    masa: 4 * costoCultivo('trigo'),
    mantequilla: 2 * 12,
    queso: 3 * 12,
    yogurt: 2 * 12,
    aceiteMaiz: 3 * costoCultivo('maiz'),
    aceiteOliva: 2 * 15,
    aderezo: 3 * costoCultivo('maiz') + costoCultivo('oregano'),
    salsa: 2 * costoCultivo('tomate') + costoCultivo('cebolla'),
    carbon: 3,
    tablas: 3
};
for (const id of Object.keys(CULTIVOS)) COSTO_INGREDIENTE[id] = costoCultivo(id);

// Costo total de los ingredientes de una receta (una unidad del platillo).
export function costoReceta(receta) {
    return Object.entries(receta.ingredientes)
        .reduce((total, [id, cantidad]) => total + (COSTO_INGREDIENTE[id] ?? 20) * cantidad, 0);
}
