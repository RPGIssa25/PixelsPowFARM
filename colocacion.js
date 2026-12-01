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

function cajaDeMascara(objeto, mascara) {
    const izq = objeto.x + mascara.offsetX;
    const arr = objeto.y + mascara.offsetY;
    return { izq, der: izq + mascara.ancho, arr, aba: arr + mascara.alto };
}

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

// Dos cajas se bloquean solo si se enciman; los bordes pueden quedar juntos.
export function seTocan(a, b) {
    return a.izq < b.der && a.der > b.izq && a.arr < b.aba && a.aba > b.arr;
}

export function encontrarAlineacionParcela(x, y, parcelas, ancho, alto, separacion = 1, tolerancia = 1) {
    const candidatos = parcelas.flatMap(parcela => [
        { x: parcela.x + ancho + separacion, y: parcela.y },
        { x: parcela.x - ancho - separacion, y: parcela.y },
        { x: parcela.x, y: parcela.y + alto + separacion },
        { x: parcela.x, y: parcela.y - alto - separacion }
    ]).map(candidato => ({
        ...candidato,
        distancia: Math.hypot(candidato.x - x, candidato.y - y)
    })).filter(candidato => candidato.distancia <= tolerancia)
        .sort((a, b) => a.distancia - b.distancia);

    return candidatos.length ? { x: candidatos[0].x, y: candidatos[0].y } : null;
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

function mascaraEnTierra(objeto, mascara, terreno) {
    if (!mascara.filas.some(tramos => tramos.length)) return false;
    const origenX = objeto.x + mascara.offsetX;
    const origenY = objeto.y + mascara.offsetY;
    return mascara.filas.every((tramos, y) => tramos.every(([inicio, fin]) =>
        cajaEnTierra({
            izq: origenX + inicio,
            der: origenX + fin,
            arr: origenY + y,
            aba: origenY + y + 1
        }, terreno)
    ));
}

function mascarasSeEnciman(a, mascaraA, b, mascaraB) {
    if (!seTocan(cajaDeMascara(a, mascaraA), cajaDeMascara(b, mascaraB))) return false;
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
    const caja = cajaDe(objeto);
    const mascaraTierra = objeto.mascaraTierra || objeto.mascara;
    const estaEnTierra = mascaraTierra
        ? mascaraEnTierra(objeto, mascaraTierra, terreno)
        : cajaEnTierra(caja, terreno);
    if (!estaEnTierra) {
        return { ok: false, motivo: 'No se puede colocar en el agua.' };
    }
    const choca = lista.some(otro => {
        if (otro.id === ignorarId) return false;
        if (objeto.mascara && otro.mascara) {
            return mascarasSeEnciman(objeto, objeto.mascara, otro, otro.mascara);
        }
        return seTocan(caja, cajaDe(otro));
    });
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
