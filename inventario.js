export const CAPACIDAD_INVENTARIO = 100;

export function tieneEspacioInventario(cantidadActual, cantidad = 1) {
    return Number.isInteger(cantidadActual) && cantidadActual >= 0 &&
        Number.isInteger(cantidad) && cantidad > 0 &&
        cantidadActual + cantidad <= CAPACIDAD_INVENTARIO;
}

export function agregarItemAlStack(contenido, idItem) {
    if (!Array.isArray(contenido) || typeof idItem !== 'string') return false;
    const indiceExistente = contenido.findIndex(stack =>
        stack?.item === idItem && stack.cantidad < 99
    );
    const indiceLibre = indiceExistente === -1
        ? contenido.indexOf(null)
        : indiceExistente;
    if (indiceLibre === -1) return false;
    if (contenido[indiceLibre] === null) contenido[indiceLibre] = { item: idItem, cantidad: 0 };
    contenido[indiceLibre].cantidad += 1;
    return true;
}

export function normalizarContenidoCofre(contenido, esIdValido) {
    return Array.from({ length: 4 }, (_, indice) => {
        const item = contenido[indice];
        if (typeof item === 'string' && esIdValido(item)) {
            return { item, cantidad: 1 };
        }
        return item && typeof item.item === 'string' && esIdValido(item.item) &&
            Number.isInteger(item.cantidad) && item.cantidad > 0
            ? { item: item.item, cantidad: Math.min(99, item.cantidad) }
            : null;
    });
}
