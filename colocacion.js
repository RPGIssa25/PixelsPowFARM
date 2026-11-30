// Motor de colocación libre (fase 1). Sin dependencias del DOM: solo cálculos de posiciones.
// Coordenadas en píxeles relativas a la esquina superior izquierda del mapa.
// Cada objeto tiene (x, y) = punto de apoyo en el suelo (centro inferior del sprite),
// y un tamaño (ancho, alto) que es la caja del sprite.

export const REJILLA_FINA = 16;
export const TAMANO_CASILLA = 64;

// Lleva un valor a la rejilla fina para que todo quede alineado.
export function alinear(valor) {
    return Math.round(valor / REJILLA_FINA) * REJILLA_FINA;
}

// Caja del sprite: izquierda, derecha, arriba y abajo (abajo = punto de apoyo).
export function cajaDe(objeto) {
    const mitad = objeto.ancho / 2;
    return {
        izq: objeto.x - mitad,
        der: objeto.x + mitad,
        arr: objeto.y - objeto.alto,
        aba: objeto.y
    };
}

// Dos cajas se bloquean si se tocan o se encimen (los bordes iguales cuentan como choque).
export function seTocan(a, b) {
    return a.izq <= b.der && a.der >= b.izq && a.arr <= b.aba && a.aba >= b.arr;
}

// terreno = { filas, columnas, esAgua(fila, col) }
// Un punto es válido si cae dentro de la land y no en el agua.
function puntoEnTierra(x, y, terreno) {
    const col = Math.floor(x / TAMANO_CASILLA);
    const fila = Math.floor(y / TAMANO_CASILLA);
    if (fila < 0 || col < 0 || fila >= terreno.filas || col >= terreno.columnas) return false;
    return !terreno.esAgua(fila, col);
}

// Revisa si el objeto cabe en la tierra y no choca con otro objeto de la lista.
// Devuelve { ok, motivo }.
export function revisarColocacion(objeto, lista, terreno, ignorarId = null) {
    const caja = cajaDe(objeto);
    // La caja completa debe estar dentro del mapa.
    if (caja.izq < 0 || caja.arr < 0 || caja.der > terreno.columnas * TAMANO_CASILLA || caja.aba > terreno.filas * TAMANO_CASILLA) {
        return { ok: false, motivo: 'Fuera de la land.' };
    }
    // El apoyo del sprite (las tres esquinas de abajo) no puede caer en agua.
    const puntos = [[caja.izq, caja.aba], [objeto.x, caja.aba], [caja.der, caja.aba]];
    if (!puntos.every(([px, py]) => puntoEnTierra(px, py - 1, terreno))) {
        return { ok: false, motivo: 'No se puede colocar en el agua.' };
    }
    const choca = lista.some(otro => otro.id !== ignorarId && seTocan(caja, cajaDe(otro)));
    if (choca) return { ok: false, motivo: 'Ese lugar está ocupado.' };
    return { ok: true, motivo: '' };
}

// Coloca un objeto nuevo en la lista si es válido. Devuelve { ok, motivo, objeto }.
export function colocarObjeto(lista, datos, terreno) {
    const objeto = { ...datos, x: alinear(datos.x), y: alinear(datos.y) };
    const revision = revisarColocacion(objeto, lista, terreno);
    if (!revision.ok) return { ...revision, objeto: null };
    lista.push(objeto);
    return { ok: true, motivo: '', objeto };
}

// Mueve un objeto ya colocado. Devuelve { ok, motivo }.
export function moverObjeto(lista, id, x, y, terreno) {
    const objeto = lista.find(o => o.id === id);
    if (!objeto) return { ok: false, motivo: 'No existe ese objeto.' };
    const candidato = { ...objeto, x: alinear(x), y: alinear(y) };
    const revision = revisarColocacion(candidato, lista, terreno, id);
    if (!revision.ok) return revision;
    objeto.x = candidato.x;
    objeto.y = candidato.y;
    return { ok: true, motivo: '' };
}

// Orden de dibujo: lo que está más abajo en pantalla se dibuja encima.
export function ordenarParaDibujar(lista) {
    return [...lista].sort((a, b) => a.y - b.y);
}
