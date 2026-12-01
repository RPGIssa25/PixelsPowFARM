import test from 'node:test';
import assert from 'node:assert/strict';
import { consumirPasoRed } from '../red_comederos.js';

const RADIO = 128;

test('cada animal gasta 1 punto de su comedero dentro del radio', () => {
    const comederos = [{ id: 'c1', clase: 'gallina', x: 0, y: 0, comida: 10 }];
    const animales = [{ id: 'g1', tipo: 'gallina', x: 50, y: 0 }];
    const alimentados = consumirPasoRed(animales, comederos, RADIO);
    assert.equal(comederos[0].comida, 9);
    assert.ok(alimentados.has('g1'));
});

test('tres gallinas vinculadas gastan 3 puntos por paso', () => {
    const comederos = [{ id: 'c1', clase: 'gallina', x: 0, y: 0, comida: 10 }];
    const animales = [
        { id: 'g1', tipo: 'gallina', x: 10, y: 0 },
        { id: 'g2', tipo: 'gallina', x: 20, y: 0 },
        { id: 'g3', tipo: 'gallina', x: 30, y: 0 }
    ];
    const alimentados = consumirPasoRed(animales, comederos, RADIO);
    assert.equal(comederos[0].comida, 7);
    assert.equal(alimentados.size, 3);
});

test('si el comedero cercano se vacía, el animal come de otro comedero del mismo tipo', () => {
    const comederos = [
        { id: 'cerca', clase: 'gallina', x: 0, y: 0, comida: 0 },
        { id: 'lejos', clase: 'gallina', x: 900, y: 0, comida: 5 }
    ];
    const animales = [{ id: 'g1', tipo: 'gallina', x: 10, y: 0 }];
    const alimentados = consumirPasoRed(animales, comederos, RADIO);
    assert.equal(comederos[0].comida, 0);
    assert.equal(comederos[1].comida, 4);
    assert.ok(alimentados.has('g1'));
});

test('un animal no come de comederos de otro tipo', () => {
    const comederos = [{ id: 'c1', clase: 'vaca', x: 0, y: 0, comida: 10 }];
    const animales = [{ id: 'g1', tipo: 'gallina', x: 0, y: 0 }];
    const alimentados = consumirPasoRed(animales, comederos, RADIO);
    assert.equal(comederos[0].comida, 10);
    assert.equal(alimentados.size, 0);
});

test('sin puntos en ningún comedero del tipo, el animal no queda alimentado', () => {
    const comederos = [{ id: 'c1', clase: 'cerdo', x: 0, y: 0, comida: 0 }];
    const animales = [{ id: 'c9', tipo: 'cerdo', x: 0, y: 0 }];
    const alimentados = consumirPasoRed(animales, comederos, RADIO);
    assert.equal(alimentados.size, 0);
});

test('el comedero dentro del radio se usa antes que uno más lejano con más puntos', () => {
    const comederos = [
        { id: 'lejos', clase: 'vaca', x: 500, y: 0, comida: 90 },
        { id: 'cerca', clase: 'vaca', x: 40, y: 0, comida: 3 }
    ];
    consumirPasoRed([{ id: 'v1', tipo: 'vaca', x: 0, y: 0 }], comederos, RADIO);
    assert.equal(comederos[1].comida, 2);
    assert.equal(comederos[0].comida, 90);
});
