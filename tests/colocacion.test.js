import test from 'node:test';
import assert from 'node:assert/strict';
import { alinear, moverObjeto, revisarColocacion, seTocan } from '../colocacion.js';

const terrenoSeco = {
    filas: 4,
    columnas: 4,
    esAgua: () => false
};

test('mantiene una sola alineación precisa para cualquier posición', () => {
    assert.equal(alinear(31), 31);
    assert.equal(alinear(31.6), 32);
});

test('permite colocar objetos pegados sin que se encimen', () => {
    const a = { x: 32, y: 64, ancho: 64, alto: 64 };
    const b = { x: 96, y: 64, ancho: 64, alto: 64 };

    assert.equal(seTocan(
        { izq: 0, der: 64, arr: 0, aba: 64 },
        { izq: 64, der: 128, arr: 0, aba: 64 }
    ), false);
    assert.equal(revisarColocacion(b, [a], terrenoSeco).ok, true);
    assert.equal(revisarColocacion({ ...b, x: 95 }, [a], terrenoSeco).ok, false);
});

test('rechaza una colocación cuya huella toque agua aunque la base esté en tierra', () => {
    const terreno = {
        filas: 2,
        columnas: 2,
        esAgua: (fila, columna) => fila === 0 && columna === 1
    };

    assert.equal(revisarColocacion(
        { x: 64, y: 64, ancho: 64, alto: 64 },
        [],
        terreno
    ).motivo, 'No se puede colocar en el agua.');
});

test('permite volver a la posición inicial al mover el mismo objeto', () => {
    const lista = [{ id: 'objeto', x: 32, y: 32, ancho: 32, alto: 32 }];

    assert.equal(moverObjeto(lista, 'objeto', 100, 100, terrenoSeco).ok, true);
    assert.equal(moverObjeto(lista, 'objeto', 32, 32, terrenoSeco).ok, true);
    assert.deepEqual({ x: lista[0].x, y: lista[0].y }, { x: 32, y: 32 });
});
