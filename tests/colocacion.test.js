import test from 'node:test';
import assert from 'node:assert/strict';
import { cajaDe, dimensionesDesdeSprite, encontrarAlineacionParcela, moverObjeto, puntoDentroDeMascara, revisarColocacion, seTocan } from '../colocacion.js';

const terrenoSeco = {
    ancho: 256,
    alto: 256,
    zonas: [{ x: 0, y: 0, ancho: 256, alto: 256 }]
};

test('conserva posiciones fraccionarias sin ajustarlas', () => {
    const lista = [];
    const objeto = { id: 'fraccional', x: 31.6, y: 42.25, ancho: 8, alto: 8 };

    assert.equal(revisarColocacion(objeto, lista, terrenoSeco).ok, true);
    lista.push(objeto);
    assert.equal(moverObjeto(lista, 'fraccional', 74.4, 91.75, terrenoSeco).ok, true);
    assert.equal(lista[0].x, 74.4);
    assert.equal(lista[0].y, 91.75);
});

test('permite colocar objetos pegados sin que se encimen', () => {
    const a = { x: 32, y: 64, ancho: 64, alto: 64 };
    const b = { x: 96, y: 64, ancho: 64, alto: 64 };
    const arbolJunto = { x: 80, y: 64, ancho: 32, alto: 40 };

    assert.equal(seTocan(
        { izq: 0, der: 64, arr: 0, aba: 64 },
        { izq: 64, der: 128, arr: 0, aba: 64 }
    ), false);
    assert.equal(revisarColocacion(b, [a], terrenoSeco).ok, true);
    assert.equal(revisarColocacion({ ...b, x: 95 }, [a], terrenoSeco).ok, false);
    assert.equal(revisarColocacion(arbolJunto, [a], terrenoSeco).ok, true);
    assert.equal(revisarColocacion({ ...arbolJunto, x: 79 }, [a], terrenoSeco).ok, false);
});

test('autoalinea parcelas a 1 px por cualquiera de sus cuatro lados, no más lejos', () => {
    const parcela = { x: 80, y: 80 };

    assert.deepEqual(encontrarAlineacionParcela(101.5, 80.5, [parcela], 20, 20), { x: 101, y: 80 });
    assert.deepEqual(encontrarAlineacionParcela(58.5, 80.5, [parcela], 20, 20), { x: 59, y: 80 });
    assert.deepEqual(encontrarAlineacionParcela(80.5, 101.5, [parcela], 20, 20), { x: 80, y: 101 });
    assert.deepEqual(encontrarAlineacionParcela(80.5, 58.5, [parcela], 20, 20), { x: 80, y: 59 });
    assert.equal(encontrarAlineacionParcela(103, 80, [parcela], 20, 20), null);
});

test('calcula las huellas desplazadas desde el punto de apoyo del sprite', () => {
    assert.deepEqual(
        cajaDe({ x: 100, y: 120, ancho: 32, alto: 40, offsetX: -12, offsetY: -24 }),
        { izq: 72, der: 104, arr: 56, aba: 96 }
    );
});

test('limita la colisión del sprite a sus píxeles visibles', () => {
    const huella = dimensionesDesdeSprite(307, 432, 61, {
        izq: 21,
        arr: 119,
        der: 288,
        aba: 373
    });

    assert.ok(huella.ancho < 44);
    assert.ok(huella.alto < 61);
    assert.ok(huella.offsetY > -61);
    assert.deepEqual(cajaDe({ x: 100, y: 100, ...huella }), {
        izq: 100 + huella.offsetX - huella.ancho / 2,
        der: 100 + huella.offsetX + huella.ancho / 2,
        arr: 100 + huella.offsetY - huella.alto,
        aba: 100 + huella.offsetY
    });
    const colmena = { x: 100, y: 100, ...huella };
    assert.equal(revisarColocacion({ x: 100, y: 42, ancho: 1, alto: 1 }, [colmena], terrenoSeco).ok, true);
    assert.equal(revisarColocacion({ x: 100, y: 60, ancho: 1, alto: 1 }, [colmena], terrenoSeco).ok, false);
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

test('rechaza una colocación cuya huella toque agua aunque la base esté en tierra', () => {
    const terreno = {
        ancho: 256,
        alto: 128,
        zonas: [
            { x: 0, y: 0, ancho: 64, alto: 128 },
            { x: 128, y: 0, ancho: 128, alto: 128 }
        ]
    };

    assert.equal(revisarColocacion(
        { x: 96, y: 64, ancho: 64, alto: 64 },
        [],
        terreno
    ).motivo, 'No se puede colocar en el agua.');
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
    const lista = [{ id: 'objeto', x: 32, y: 32, ancho: 32, alto: 32 }];

    assert.equal(moverObjeto(lista, 'objeto', 100, 100, terrenoSeco).ok, true);
    assert.equal(moverObjeto(lista, 'objeto', 32, 32, terrenoSeco).ok, true);
    assert.deepEqual({ x: lista[0].x, y: lista[0].y }, { x: 32, y: 32 });
});


test('la parcela solo bloquea su huella visible y no sus márgenes transparentes', () => {
    const huella = dimensionesDesdeSprite(1024, 1024, 112, {
        izq: 170,
        arr: 155,
        der: 854,
        aba: 870
    });
    const parcela = { id: 'parcela', x: 128, y: 128, ...huella };
    const caja = cajaDe(parcela);
    const objetoEnMargenTransparente = {
        x: 128,
        y: caja.arr - 3,
        ancho: 1,
        alto: 1
    };
    const objetoQueSeEncima = {
        x: 128,
        y: (caja.arr + caja.aba) / 2,
        ancho: 1,
        alto: 1
    };

    assert.equal(revisarColocacion(objetoEnMargenTransparente, [parcela], terrenoSeco).ok, true);
    assert.equal(revisarColocacion(objetoQueSeEncima, [parcela], terrenoSeco).ok, false);
});


test('la huella del tocón usa solo el contorno visible del PNG y permite acercarse por su margen transparente', () => {
    const huellaTocon = dimensionesDesdeSprite(1024, 1024, 30, {
        izq: 300, arr: 280, der: 724, aba: 760
    });
    const tocon = { id: 'tocon', x: 100, y: 100, ...huellaTocon };
    const cajaTocon = cajaDe(tocon);
    const objetoEnMargen = { x: 100, y: cajaTocon.arr - 2, ancho: 2, alto: 2 };
    const objetoQueInvadeTocon = { x: 100, y: (cajaTocon.arr + cajaTocon.aba) / 2, ancho: 2, alto: 2 };
    assert.equal(revisarColocacion(objetoEnMargen, [tocon], terrenoSeco).ok, true);
    assert.equal(revisarColocacion(objetoQueInvadeTocon, [tocon], terrenoSeco).ok, false);
});


test('la huella inferior del molino permite que la parte alta sobresalga de la land', () => {
    const huellaBaseMolino = dimensionesDesdeSprite(512, 1024, 205, {
        izq: 180, arr: 696, der: 332, aba: 980
    });
    const molino = { id: 'molino', x: 128, y: 80, ...huellaBaseMolino };
    const caja = cajaDe(molino);

    // La torre puede extenderse por encima del mapa; solo se valida la base.
    assert.ok(caja.arr >= 0);
    assert.ok(caja.aba <= 256);
    assert.equal(revisarColocacion(molino, [], terrenoSeco).ok, true);
    assert.equal(revisarColocacion(
        { x: molino.x, y: caja.arr + 2, ancho: 2, alto: 2 },
        [molino],
        terrenoSeco
    ).ok, false);
});


test('permite bordes en contacto y rechaza cualquier solapamiento, sin separación mínima', () => {
    const a = { id: 'a', x: 40, y: 80, ancho: 20, alto: 20 };
    const tocando = { id: 'b', x: 60, y: 80, ancho: 20, alto: 20 };
    const solapado = { ...tocando, x: 59.99 };
    assert.equal(revisarColocacion(tocando, [a], terrenoSeco).ok, true);
    assert.equal(revisarColocacion(solapado, [a], terrenoSeco).ok, false);
});

test('mover conserva la misma huella calculada y no deja una huella fantasma', () => {
    const huella = dimensionesDesdeSprite(200, 300, 60, {
        izq: 40, arr: 90, der: 160, aba: 270
    });
    const objeto = { id: 'sprite', x: 80, y: 100, ...huella };
    const lista = [objeto];
    assert.equal(moverObjeto(lista, 'sprite', 140, 150, terrenoSeco).ok, true);
    assert.deepEqual(cajaDe(lista[0]), cajaDe({ x: 140, y: 150, ...huella }));
    const lugarAnterior = { x: 80, y: 100, ancho: 1, alto: 1 };
    assert.equal(revisarColocacion(lugarAnterior, lista, terrenoSeco).ok, true);
});
