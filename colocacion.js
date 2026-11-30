// Motor de colocación libre (fase 1). Sin dependencias del DOM: solo cálculos de posiciones.
// Coordenadas en píxeles relativas a la esquina superior izquierda del mapa.
// Cada objeto tiene (x, y) = punto de apoyo en el suelo (centro inferior del sprite),
// y un tamaño (ancho, alto) que es la caja del sprite.

export const REJILLA_FINA = 1;
export const TAMANO_CASILLA = 64;

// Mantiene una única alineación común sin limitar la colocación a una cuadrícula visible.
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

// Dos cajas se bloquean solo si se enciman; los bordes pueden quedar juntos.
export function seTocan(a, b) {
    return a.izq < b.der && a.der > b.izq && a.arr < b.aba && a.aba > b.arr;
}

// Revisa si el objeto cabe en la tierra y no choca con otro objeto de la lista.
// Devuelve { ok, motivo }.
export function revisarColocacion(objeto, lista, terreno, ignorarId = null) {
    const caja = cajaDe(objeto);
    // La caja completa debe estar dentro del mapa.
    if (caja.izq < 0 || caja.arr < 0 || caja.der > terreno.columnas * TAMANO_CASILLA || caja.aba > terreno.filas * TAMANO_CASILLA) {
        return { ok: false, motivo: 'Fuera de la land.' };
    }
    // Toda la huella debe quedar sobre tierra, no solo el punto de apoyo del sprite.
    const primeraColumna = Math.floor(caja.izq / TAMANO_CASILLA);
    const ultimaColumna = Math.ceil(caja.der / TAMANO_CASILLA) - 1;
    const primeraFila = Math.floor(caja.arr / TAMANO_CASILLA);
    const ultimaFila = Math.ceil(caja.aba / TAMANO_CASILLA) - 1;
    for (let fila = primeraFila; fila <= ultimaFila; fila++) {
        for (let columna = primeraColumna; columna <= ultimaColumna; columna++) {
            if (terreno.esAgua(fila, columna)) {
                return { ok: false, motivo: 'No se puede colocar en el agua.' };
            }
        }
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
