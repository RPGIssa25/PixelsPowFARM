// Motor de colocación libre. Sin dependencias del DOM: solo cálculos de posiciones.
// Coordenadas en píxeles relativas a la esquina superior izquierda del mapa.
// Cada objeto tiene (x, y) = punto de apoyo y una máscara de píxeles visibles.

export function puntoDentroDeMascara(objeto, x, y) {
    const mascara = objeto.mascara;
    if (!mascara) return false;
    const px = x - objeto.x - mascara.offsetX;
    const py = y - objeto.y - mascara.offsetY;
    if (px < 0 || py < 0 || px >= mascara.ancho || py >= mascara.alto) return false;
    return mascara.filas[Math.floor(py)].some(([inicio, fin]) => px >= inicio && px < fin);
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

export function encontrarAlineacionParcela(x, y, parcelas, dimensiones, separacion = 1, tolerancia = 2) {
    const caja = cajaDeParcela({ ...dimensiones, x, y });
    const candidatos = [];
    parcelas.forEach(parcela => {
        const vecina = cajaDeParcela(parcela);
        const seProyectaEnY = caja.arriba < vecina.abajo && caja.abajo > vecina.arriba;
        const seProyectaEnX = caja.izquierda < vecina.derecha && caja.derecha > vecina.izquierda;
        const offsetX = dimensiones.offsetX || 0;
        const offsetY = dimensiones.offsetY || 0;

        if (seProyectaEnY) {
            const distanciaDerecha = caja.izquierda - vecina.derecha;
            if (distanciaDerecha >= 0 && distanciaDerecha <= tolerancia) {
                candidatos.push({
                    x: vecina.derecha + separacion - offsetX + dimensiones.ancho / 2,
                    y: vecina.arriba + dimensiones.alto - offsetY
                });
            }
            const distanciaIzquierda = vecina.izquierda - caja.derecha;
            if (distanciaIzquierda >= 0 && distanciaIzquierda <= tolerancia) {
                candidatos.push({
                    x: vecina.izquierda - separacion - offsetX - dimensiones.ancho / 2,
                    y: vecina.arriba + dimensiones.alto - offsetY
                });
            }
        }

        if (seProyectaEnX) {
            const distanciaAbajo = caja.arriba - vecina.abajo;
            if (distanciaAbajo >= 0 && distanciaAbajo <= tolerancia) {
                candidatos.push({
                    x: vecina.izquierda - offsetX + dimensiones.ancho / 2,
                    y: vecina.abajo + separacion - offsetY + dimensiones.alto
                });
            }
            const distanciaArriba = vecina.arriba - caja.abajo;
            if (distanciaArriba >= 0 && distanciaArriba <= tolerancia) {
                candidatos.push({
                    x: vecina.izquierda - offsetX + dimensiones.ancho / 2,
                    y: vecina.arriba - separacion - offsetY
                });
            }
        }
    });

    candidatos.sort((a, b) =>
        Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)
    );

    if (!candidatos.length) return null;
    return { x: candidatos[0].x, y: candidatos[0].y };
}

function cajaDeParcela(parcela) {
    const centroX = parcela.x + (parcela.offsetX || 0);
    const baseY = parcela.y + (parcela.offsetY || 0);
    return {
        izquierda: centroX - parcela.ancho / 2,
        derecha: centroX + parcela.ancho / 2,
        arriba: baseY - parcela.alto,
        abajo: baseY
    };
}

function cajasSeEnciman(a, b) {
    const cajaA = cajaDeParcela(a);
    const cajaB = cajaDeParcela(b);
    return cajaA.izquierda < cajaB.derecha &&
        cajaA.derecha > cajaB.izquierda &&
        cajaA.arriba < cajaB.abajo &&
        cajaA.abajo > cajaB.arriba;
}

function franjaEnTierra(franja, terreno) {
    const puntosX = [franja.izq, franja.der];
    const puntosY = [franja.arr, franja.aba];
    terreno.zonas.forEach(zona => {
        const derecha = zona.x + zona.ancho;
        const abajo = zona.y + zona.alto;
        if (zona.x > franja.izq && zona.x < franja.der) puntosX.push(zona.x);
        if (derecha > franja.izq && derecha < franja.der) puntosX.push(derecha);
        if (zona.y > franja.arr && zona.y < franja.aba) puntosY.push(zona.y);
        if (abajo > franja.arr && abajo < franja.aba) puntosY.push(abajo);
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

function mascaraEnTierra(objeto, mascara, terreno) {
    if (!mascara.filas.some(tramos => tramos.length)) return false;
    const origenX = objeto.x + mascara.offsetX;
    const origenY = objeto.y + mascara.offsetY;
    return mascara.filas.every((tramos, y) => tramos.every(([inicio, fin]) =>
        franjaEnTierra({
            izq: origenX + inicio,
            der: origenX + fin,
            arr: origenY + y,
            aba: origenY + y + 1
        }, terreno)
    ));
}

function mascarasSeEnciman(a, mascaraA, b, mascaraB) {
    const origenAX = a.x + mascaraA.offsetX;
    const origenAY = a.y + mascaraA.offsetY;
    const origenBX = b.x + mascaraB.offsetX;
    const origenBY = b.y + mascaraB.offsetY;

    return mascaraA.filas.some((tramosA, yA) => {
        if (!tramosA.length) return false;
        const arribaA = origenAY + yA;
        const primeroYB = Math.max(0, Math.floor(arribaA - origenBY));
        const ultimoYB = Math.min(mascaraB.alto - 1, Math.ceil(arribaA + 1 - origenBY) - 1);
        for (let yB = primeroYB; yB <= ultimoYB; yB++) {
            if (arribaA >= origenBY + yB + 1 || arribaA + 1 <= origenBY + yB) continue;
            const tramosB = mascaraB.filas[yB];
            for (const [inicioA, finA] of tramosA) {
                const izquierdaA = origenAX + inicioA;
                const derechaA = origenAX + finA;
                for (const [inicioB, finB] of tramosB) {
                    if (izquierdaA < origenBX + finB && derechaA > origenBX + inicioB) return true;
                }
            }
        }
        return false;
    });
}

// Revisa si el objeto cabe en la tierra y no choca con otro objeto de la lista.
// Devuelve { ok, motivo }.
export function revisarColocacion(objeto, lista, terreno, ignorarId = null) {
    if (!objeto.mascara) {
        return { ok: false, motivo: 'No se pudo validar el PNG de este objeto.' };
    }
    const otros = lista.filter(otro => otro.id !== ignorarId);
    if (otros.some(otro => !otro.mascara)) {
        return { ok: false, motivo: 'No se pudo validar el PNG de un objeto cercano.' };
    }

    const mascaraTierra = objeto.mascaraTierra || objeto.mascara;
    if (!mascaraEnTierra(objeto, mascaraTierra, terreno)) {
        return { ok: false, motivo: 'No se puede colocar en el agua.' };
    }
    const choca = otros.some(otro =>
        objeto.usarCajaParcela && otro.usarCajaParcela
            ? cajasSeEnciman(objeto, otro)
            : mascarasSeEnciman(objeto, objeto.mascara, otro, otro.mascara)
    );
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
