import test from 'node:test';
import assert from 'node:assert/strict';
import { dimensionesDesdeSprite, encontrarAlineacionParcela, moverObjeto, puntoDentroDeMascara, revisarColocacion } from '../colocacion.js';

const terrenoSeco = {
    ancho: 256,
    alto: 256,
    zonas: [{ x: 0, y: 0, ancho: 256, alto: 256 }]
};

function mascaraSolida(ancho, alto, offsetX = -ancho / 2, offsetY = -alto) {
    return {
        ancho,
        alto,
        offsetX,
        offsetY,
        filas: Array.from({ length: alto }, () => [[0, ancho]])
    };
}

function objetoSolido(id, x, y, ancho, alto) {
    const mascara = mascaraSolida(ancho, alto);
    return { id, x, y, mascara, mascaraTierra: mascara };
}

test('conserva posiciones fraccionarias sin ajustarlas', () => {
    const lista = [];
    const objeto = objetoSolido('fraccional', 31.6, 42.25, 8, 8);

    assert.equal(revisarColocacion(objeto, lista, terrenoSeco).ok, true);
    lista.push(objeto);
    assert.equal(moverObjeto(lista, 'fraccional', 74.4, 91.75, terrenoSeco).ok, true);
    assert.equal(lista[0].x, 74.4);
    assert.equal(lista[0].y, 91.75);
});

test('permite colocar objetos pegados sin que se encimen', () => {
    const a = objetoSolido('a', 32, 64, 64, 64);
    const b = objetoSolido('b', 96, 64, 64, 64);
    const arbolJunto = objetoSolido('arbol', 80, 64, 32, 40);

    assert.equal(revisarColocacion(b, [a], terrenoSeco).ok, true);
    assert.equal(revisarColocacion({ ...b, x: 95 }, [a], terrenoSeco).ok, false);
    assert.equal(revisarColocacion(arbolJunto, [a], terrenoSeco).ok, true);
    assert.equal(revisarColocacion({ ...arbolJunto, x: 79 }, [a], terrenoSeco).ok, false);
});

test('autoalinea parcelas hasta 2 px por cualquiera de sus cuatro lados', () => {
    const parcela = { x: 80, y: 80, ancho: 20, alto: 20 };
    const dimensiones = { ancho: 20, alto: 20 };

    assert.deepEqual(encontrarAlineacionParcela(101.5, 80.5, [parcela], dimensiones), { x: 101, y: 80 });
    assert.deepEqual(encontrarAlineacionParcela(58.5, 80.5, [parcela], dimensiones), { x: 59, y: 80 });
    assert.deepEqual(encontrarAlineacionParcela(80.5, 101.5, [parcela], dimensiones), { x: 80, y: 101 });
    assert.deepEqual(encontrarAlineacionParcela(80.5, 58.5, [parcela], dimensiones), { x: 80, y: 59 });
    assert.equal(encontrarAlineacionParcela(103.01, 80, [parcela], dimensiones), null);
});

test('autoalinea por proximidad real de la caja aunque haya desplazamiento lateral', () => {
    const parcela = { x: 80, y: 80, ancho: 20, alto: 20 };
    const dimensiones = { ancho: 20, alto: 20 };

    assert.deepEqual(encontrarAlineacionParcela(102, 90, [parcela], dimensiones), { x: 101, y: 80 });
    assert.deepEqual(encontrarAlineacionParcela(58, 90, [parcela], dimensiones), { x: 59, y: 80 });
    assert.deepEqual(encontrarAlineacionParcela(90, 102, [parcela], dimensiones), { x: 80, y: 101 });
    assert.deepEqual(encontrarAlineacionParcela(90, 58, [parcela], dimensiones), { x: 80, y: 59 });
    assert.equal(encontrarAlineacionParcela(102, 110, [parcela], dimensiones), null);
});

test('alinea por cajas de PNG con hasta 2 px de distancia y deja un píxel', () => {
    const parcela = { x: 80, y: 80, ancho: 20, alto: 20, offsetX: -10, offsetY: -20, tipo: 1 };
    const dimensiones = { ancho: 20, alto: 20, offsetX: -10, offsetY: -20, tipo: 1 };

    assert.deepEqual(encontrarAlineacionParcela(102, 82, [parcela], dimensiones), { x: 101, y: 80 });
    assert.deepEqual(encontrarAlineacionParcela(58, 82, [parcela], dimensiones), { x: 59, y: 80 });
    assert.deepEqual(encontrarAlineacionParcela(101, 82, [parcela], dimensiones), { x: 101, y: 80 });
    assert.deepEqual(encontrarAlineacionParcela(82, 102, [parcela], dimensiones), { x: 80, y: 101 });
    assert.deepEqual(encontrarAlineacionParcela(82, 58, [parcela], dimensiones), { x: 80, y: 59 });
    assert.equal(encontrarAlineacionParcela(103.01, 80, [parcela], dimensiones), null);
});

test('alinea parcelas con hasta 5 px de distancia y deja un píxel', () => {
    const parcela = { x: 80, y: 80, ancho: 20, alto: 20 };
    const dimensiones = { ancho: 20, alto: 20 };

    assert.deepEqual(encontrarAlineacionParcela(105, 80, [parcela], dimensiones, 1, 5), { x: 101, y: 80 });
    assert.deepEqual(encontrarAlineacionParcela(55, 80, [parcela], dimensiones, 1, 5), { x: 59, y: 80 });
    assert.deepEqual(encontrarAlineacionParcela(80, 105, [parcela], dimensiones, 1, 5), { x: 80, y: 101 });
    assert.deepEqual(encontrarAlineacionParcela(80, 55, [parcela], dimensiones, 1, 5), { x: 80, y: 59 });
    assert.equal(encontrarAlineacionParcela(105.01, 80, [parcela], dimensiones, 1, 5), null);
});

test('usa caja de colisión solo entre PNG de parcelas', () => {
    const crearParcela = (id, tipo, visibleX, visibleY) => {
        const filas = Array.from({ length: 10 }, () => []);
        filas[visibleY] = [[visibleX, visibleX + 1]];
        const mascara = { ancho: 10, alto: 10, offsetX: -5, offsetY: -10, filas };
        return {
            id, tipo, x: 80, y: 80, ancho: 10, alto: 10, offsetX: -5, offsetY: -10,
            usarCajaParcela: tipo === 1, mascara, mascaraTierra: mascara
        };
    };
    const terreno = { zonas: [{ x: 0, y: 0, ancho: 256, alto: 256 }] };
    const parcelaA = crearParcela('parcela-a', 1, 0, 0);
    const parcelaB = crearParcela('parcela-b', 1, 9, 9);

    assert.equal(revisarColocacion(parcelaB, [parcelaA], terreno).motivo, 'Ese lugar está ocupado.');
    assert.equal(revisarColocacion(
        { ...parcelaB, tipo: 2, usarCajaParcela: false },
        [{ ...parcelaA, tipo: 2, usarCajaParcela: false }],
        terreno
    ).ok, true);
});

test('no permite validar objetos sin sus máscaras PNG', () => {
    const sinMascara = { id: 'sin-mascara', x: 32, y: 32, ancho: 16, alto: 16 };

    assert.equal(revisarColocacion(sinMascara, [], terrenoSeco).motivo, 'No se pudo validar el PNG de este objeto.');
    assert.equal(revisarColocacion(objetoSolido('candidato', 64, 64, 8, 8), [sinMascara], terrenoSeco).motivo, 'No se pudo validar el PNG de un objeto cercano.');
});

test('calcula el tamaño visual del recorte alfa del PNG', () => {
    const dimensiones = dimensionesDesdeSprite(307, 432, 61, {
        izq: 21,
        arr: 119,
        der: 288,
        aba: 373
    });

    assert.ok(dimensiones.ancho < 44);
    assert.ok(dimensiones.alto < 61);
    assert.ok(dimensiones.offsetY > -61);
});

test('la selección sigue los píxeles visibles del PNG y deja pasar por transparencia', () => {
    const objeto = {
        x: 10,
        y: 10,
        mascara: {
            ancho: 3,
            alto: 3,
            offsetX: -1,
            offsetY: -3,
            filas: [[[0, 3]], [], [[1, 2]]]
        }
    };

    assert.equal(puntoDentroDeMascara(objeto, 10, 7.5), true);
    assert.equal(puntoDentroDeMascara(objeto, 10, 8.5), false);
    assert.equal(puntoDentroDeMascara(objeto, 10, 9.5), true);
});

test('rechaza una colocación si un píxel visible queda sobre agua', () => {
    const terreno = {
        ancho: 256,
        alto: 128,
        zonas: [
            { x: 0, y: 0, ancho: 64, alto: 128 },
            { x: 128, y: 0, ancho: 128, alto: 128 }
        ]
    };

    assert.equal(revisarColocacion(
        objetoSolido('objeto', 96, 64, 64, 64),
        [],
        terreno
    ).motivo, 'No se puede colocar en el agua.');
});

test('no impone límites rectangulares fuera de las zonas de tierra', () => {
    const terreno = { ancho: 10, alto: 10, zonas: [{ x: 100, y: 100, ancho: 20, alto: 20 }] };

    assert.equal(revisarColocacion(objetoSolido('objeto', 110, 120, 4, 4), [], terreno).ok, true);
});

test('usa los píxeles visibles del PNG para rechazar agua y solapamientos', () => {
    const terreno = {
        ancho: 10,
        alto: 10,
        zonas: [{ x: 0, y: 0, ancho: 4, alto: 10 }, { x: 6, y: 0, ancho: 4, alto: 10 }]
    };
    const mascara = {
        ancho: 3,
        alto: 3,
        offsetX: -1.5,
        offsetY: -3,
        filas: [[[0, 1]], [], [[2, 3]]]
    };
    const arbol = { id: 'a', x: 5, y: 5, ancho: 3, alto: 3, mascara, mascaraTierra: mascara };
    const objetoEnHuecoTransparente = {
        id: 'b', x: 5, y: 5, ancho: 3, alto: 3,
        mascara: { ...mascara, filas: [[], [[1, 2]], []] },
        mascaraTierra: { ...mascara, filas: [[], [[1, 2]], []] }
    };
    const objetoQueSeEncima = { ...objetoEnHuecoTransparente, id: 'c', mascara, mascaraTierra: mascara };

    assert.equal(revisarColocacion(arbol, [objetoEnHuecoTransparente], terrenoSeco).ok, true);
    assert.equal(revisarColocacion(arbol, [objetoQueSeEncima], terrenoSeco).motivo, 'Ese lugar está ocupado.');
    assert.equal(revisarColocacion(
        { ...arbol, x: 5.5, mascaraTierra: { ...mascara, filas: [[[0, 3]], [], []] } },
        [],
        terreno
    ).motivo, 'No se puede colocar en el agua.');
});

test('permite que el cuerpo del PNG sobresalga si el área de apoyo queda en tierra', () => {
    const terreno = { ancho: 10, alto: 10, zonas: [{ x: 0, y: 0, ancho: 10, alto: 10 }] };
    const objeto = {
        id: 'molino',
        x: 9,
        y: 10,
        ancho: 4,
        alto: 4,
        mascara: {
            ancho: 4, alto: 4, offsetX: -2, offsetY: -4,
            filas: [[[0, 4]], [[0, 4]], [[0, 4]], [[0, 4]]]
        },
        mascaraTierra: {
            ancho: 2, alto: 1, offsetX: -1, offsetY: -1,
            filas: [[[0, 2]]]
        }
    };

    assert.equal(revisarColocacion(objeto, [], terreno).ok, true);
});

test('permite volver a la posición inicial al mover el mismo objeto', () => {
    const lista = [objetoSolido('objeto', 32, 32, 32, 32)];

    assert.equal(moverObjeto(lista, 'objeto', 100, 100, terrenoSeco).ok, true);
    assert.equal(moverObjeto(lista, 'objeto', 32, 32, terrenoSeco).ok, true);
    assert.deepEqual({ x: lista[0].x, y: lista[0].y }, { x: 32, y: 32 });
});


test('la parcela solo bloquea los píxeles visibles y no sus márgenes transparentes', () => {
    const mascara = {
        ancho: 4, alto: 4, offsetX: -2, offsetY: -4,
        filas: [[], [[0, 4]], [[0, 4]], []]
    };
    const parcela = { id: 'parcela', x: 100, y: 100, mascara, mascaraTierra: mascara };
    const objetoEnMargenTransparente = { ...objetoSolido('margen', 100, 96, 1, 1), mascara: mascaraSolida(1, 1, 0, 0), mascaraTierra: mascaraSolida(1, 1, 0, 0) };
    const objetoQueSeEncima = { ...objetoEnMargenTransparente, id: 'encima', y: 97 };

    assert.equal(revisarColocacion(objetoEnMargenTransparente, [parcela], terrenoSeco).ok, true);
    assert.equal(revisarColocacion(objetoQueSeEncima, [parcela], terrenoSeco).ok, false);
});


test('el tocón solo bloquea píxeles visibles del PNG', () => {
    const mascara = {
        ancho: 4, alto: 4, offsetX: -2, offsetY: -4,
        filas: [[], [[1, 3]], [[1, 3]], []]
    };
    const tocon = { id: 'tocon', x: 100, y: 100, mascara, mascaraTierra: mascara };
    const mascaraPrueba = mascaraSolida(1, 1, 0, 0);
    const objetoEnMargen = { id: 'margen', x: 100, y: 96, mascara: mascaraPrueba, mascaraTierra: mascaraPrueba };
    const objetoQueInvadeTocon = { ...objetoEnMargen, id: 'invade', y: 97 };

    assert.equal(revisarColocacion(objetoEnMargen, [tocon], terrenoSeco).ok, true);
    assert.equal(revisarColocacion(objetoQueInvadeTocon, [tocon], terrenoSeco).ok, false);
});


test('el molino solo exige que sus píxeles visibles de apoyo queden en tierra', () => {
    const molino = {
        id: 'molino',
        x: 9,
        y: 10,
        mascara: mascaraSolida(4, 4, -2, -4),
        mascaraTierra: mascaraSolida(2, 1, -1, -1)
    };
    const objetoEnTorre = { id: 'objeto', x: 8, y: 8, mascara: mascaraSolida(1, 1, 0, 0) };

    const terreno = { ancho: 10, alto: 10, zonas: [{ x: 0, y: 0, ancho: 10, alto: 10 }] };
    assert.equal(revisarColocacion(molino, [], terreno).ok, true);
    assert.equal(revisarColocacion(molino, [objetoEnTorre], terreno).motivo, 'Ese lugar está ocupado.');
});


test('permite bordes en contacto y rechaza cualquier solapamiento, sin separación mínima', () => {
    const a = objetoSolido('a', 40, 80, 20, 20);
    const tocando = objetoSolido('b', 60, 80, 20, 20);
    const solapado = { ...tocando, x: 59.99 };
    assert.equal(revisarColocacion(tocando, [a], terrenoSeco).ok, true);
    assert.equal(revisarColocacion(solapado, [a], terrenoSeco).ok, false);
});

test('mover no deja ocupada la posición anterior', () => {
    const objeto = objetoSolido('sprite', 80, 100, 20, 30);
    const lista = [objeto];
    assert.equal(moverObjeto(lista, 'sprite', 140, 150, terrenoSeco).ok, true);
    const mascara = mascaraSolida(1, 1, 0, 0);
    const lugarAnterior = { id: 'lugar-anterior', x: 80, y: 90, mascara, mascaraTierra: mascara };
    assert.equal(revisarColocacion(lugarAnterior, lista, terrenoSeco).ok, true);
});

test('permite regresar al origen cuando solo coinciden los márgenes transparentes', () => {
    const mascaraObjeto = {
        ancho: 4, alto: 4, offsetX: -2, offsetY: -4,
        filas: [[[0, 1]], [], [], []]
    };
    const mascaraVecino = {
        ...mascaraObjeto,
        filas: [[], [], [], [[3, 4]]]
    };
    const objeto = { id: 'movido', x: 100, y: 100, mascara: mascaraObjeto, mascaraTierra: mascaraObjeto };
    const vecino = { id: 'vecino', x: 100, y: 100, mascara: mascaraVecino, mascaraTierra: mascaraVecino };
    const lista = [objeto, vecino];

    assert.equal(moverObjeto(lista, 'movido', 150, 150, terrenoSeco).ok, true);
    assert.equal(moverObjeto(lista, 'movido', 100, 100, terrenoSeco).ok, true);
    assert.deepEqual({ x: objeto.x, y: objeto.y }, { x: 100, y: 100 });
});
