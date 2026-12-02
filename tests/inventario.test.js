import test from 'node:test';
import assert from 'node:assert/strict';
import {
    agregarItemAlStack,
    normalizarContenidoCofre,
    tieneEspacioInventario
} from '../inventario.js';

test('el inventario acepta hasta 100 unidades y rechaza el exceso', () => {
    assert.equal(tieneEspacioInventario(99, 1), true);
    assert.equal(tieneEspacioInventario(98, 2), true);
    assert.equal(tieneEspacioInventario(99, 2), false);
    assert.equal(tieneEspacioInventario(100, 1), false);
});

test('cada espacio del cofre apila hasta 99 unidades del mismo ítem', () => {
    const contenido = [{ item: 'madera', cantidad: 98 }, null, null, null];

    assert.equal(agregarItemAlStack(contenido, 'madera'), true);
    assert.deepEqual(contenido[0], { item: 'madera', cantidad: 99 });
    assert.equal(agregarItemAlStack(contenido, 'madera'), true);
    assert.deepEqual(contenido[1], { item: 'madera', cantidad: 1 });
});

test('el cofre rechaza guardar cuando las cuatro casillas están llenas', () => {
    const contenido = Array.from({ length: 4 }, (_, indice) => ({
        item: `item-${indice}`,
        cantidad: 99
    }));
    assert.equal(agregarItemAlStack(contenido, 'madera'), false);
    assert.deepEqual(contenido, Array.from({ length: 4 }, (_, indice) => ({
        item: `item-${indice}`,
        cantidad: 99
    })));
});

test('el contenido antiguo del cofre migra a stacks y se validan cantidades', () => {
    const contenido = ['madera', { item: 'metal', cantidad: 150 }, { item: 'invalido', cantidad: 2 }];

    assert.deepEqual(
        normalizarContenidoCofre(contenido, item => ['madera', 'metal'].includes(item)),
        [
            { item: 'madera', cantidad: 1 },
            { item: 'metal', cantidad: 99 },
            null,
            null
        ]
    );
});
