// Motor de colocación libre. Sin dependencias del DOM: solo cálculos de posiciones.
// Coordenadas en píxeles relativas a la esquina superior izquierda del mapa.
// Cada objeto tiene (x, y) = punto de apoyo en el suelo y tamaño de huella;
// offsetX/offsetY opcionales desplazan la huella relativa a ese punto.

// Caja del sprite: izquierda, derecha, arriba y abajo (abajo = punto de apoyo).
export function cajaDe(objeto) {
    const mitad = objeto.ancho / 2;
    const centroX = objeto.x + (objeto.offsetX || 0);
    const abajo = objeto.y + (objeto.offsetY || 0);
    return {
        izq: centroX - mitad,
        der: centroX + mitad,
        arr: abajo - objeto.alto,
        aba: abajo
    };
}

export function cajaVisibleDeSprite(objeto, tamanoCuadro, sprite) {
    const escala = sprite.escala;
    const ancho = sprite.anchoImagen * escala;
    const drawX = objeto.x - tamanoCuadro / 2 + (tamanoCuadro - ancho) / 2;
    const drawY = objeto.y - sprite.altoImagen * escala - 4;
    return {
        izq: drawX + sprite.recorte.izq * escala,
        der: drawX + sprite.recorte.der * escala,
        arr: drawY + sprite.recorte.arr * escala,
        aba: drawY + sprite.recorte.aba * escala
    };
}

export function dimensionesDesdeSprite(anchoImagen, altoImagen, altoSprite, limites) {
    const escala = altoSprite / altoImagen;
    const anchoSprite = anchoImagen * escala;
    return {
        ancho: (limites.der - limites.izq) * escala,
        alto: (limites.aba - limites.arr) * escala,
        offsetX: ((limites.izq + limites.der) / 2) * escala - anchoSprite / 2,
        offsetY: -altoSprite - 4 + limites.aba * escala
    };
}

// Dos cajas se bloquean solo si se enciman; los bordes pueden quedar juntos.
export function seTocan(a, b) {
    return a.izq < b.der && a.der > b.izq && a.arr < b.aba && a.aba > b.arr;
}

function cajaEnTierra(caja, terreno) {
    const puntosX = [caja.izq, caja.der];
    const puntosY = [caja.arr, caja.aba];
    terreno.zonas.forEach(zona => {
        const derecha = zona.x + zona.ancho;
        const abajo = zona.y + zona.alto;
        if (zona.x > caja.izq && zona.x < caja.der) puntosX.push(zona.x);
        if (derecha > caja.izq && derecha < caja.der) puntosX.push(derecha);
        if (zona.y > caja.arr && zona.y < caja.aba) puntosY.push(zona.y);
        if (abajo > caja.arr && abajo < caja.aba) puntosY.push(abajo);
    });

    puntosX.sort((a, b) => a - b);
    puntosY.sort((a, b) => a - b);
    for (let x = 0; x < puntosX.length - 1; x++) {
        for (let y = 0; y < puntosY.length - 1; y++) {
            const centroX = (puntosX[x] + puntosX[x + 1]) / 2;
            const centroY = (puntosY[y] + puntosY[y + 1]) / 2;
            if (!terreno.zonas.some(zona =>
                centroX >= zona.x && centroX < zona.x + zona.ancho &&
                centroY >= zona.y && centroY < zona.y + zona.alto
            )) return false;
        }
    }
    return true;
}

// Revisa si el objeto cabe en la tierra y no choca con otro objeto de la lista.
// Devuelve { ok, motivo }.
export function revisarColocacion(objeto, lista, terreno, ignorarId = null) {
    const caja = cajaDe(objeto);
    const minX = terreno.minX ?? 0;
    const minY = terreno.minY ?? 0;
    if (caja.izq < minX || caja.arr < minY || caja.der > minX + terreno.ancho || caja.aba > minY + terreno.alto) {
        return { ok: false, motivo: 'Fuera de la land.' };
    }
    if (!cajaEnTierra(caja, terreno)) {
        return { ok: false, motivo: 'No se puede colocar en el agua.' };
    }
    const choca = lista.some(otro => otro.id !== ignorarId && seTocan(caja, cajaDe(otro)));
    if (choca) return { ok: false, motivo: 'Ese lugar está ocupado.' };
    return { ok: true, motivo: '' };
}

// Coloca un objeto nuevo en la lista si es válido. Devuelve { ok, motivo, objeto }.
export function colocarObjeto(lista, datos, terreno) {
    const objeto = { ...datos };
    const revision = revisarColocacion(objeto, lista, terreno);
    if (!revision.ok) return { ...revision, objeto: null };
    lista.push(objeto);
    return { ok: true, motivo: '', objeto };
}

// Mueve un objeto ya colocado. Devuelve { ok, motivo }.
export function moverObjeto(lista, id, x, y, terreno) {
    const objeto = lista.find(o => o.id === id);
    if (!objeto) return { ok: false, motivo: 'No existe ese objeto.' };
    const candidato = { ...objeto, x, y };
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
