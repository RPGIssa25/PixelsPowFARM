 export const EXPANSIONES = [
    // Expansión 1: Básica (Parcela + Mina)
    { 
        id: 1, 
        nivel: 2, 
        madera: 20, 
        monedas: 10, 
        recompensas: { parcelas: 1, arboles: 0, arbolFrutal: null, mina: 'metal' } 
    },
    // Expansión 2: Frutal (Manzano + Mina)
    { 
        id: 2, 
        nivel: 3, 
        madera: 30, 
        monedas: 20, 
        recompensas: { parcelas: 1, arboles: 0, arbolFrutal: 'manzano', mina: 'metal' } 
    },
    // Expansión 3: Minera (2 Minas de Metal, sin parcelas)
    { 
        id: 3, 
        nivel: 4, 
        madera: 50, 
        monedas: 30, 
        recompensas: { parcelas: 0, arboles: 1, arbolFrutal: null, mina: 'metal' } 
    },
    // Expansión 4: Mixta (Parcela + Mina de Hierro + Manzano)
    { 
        id: 4, 
        nivel: 5, 
        madera: 70, 
        monedas: 50, 
        recompensas: { parcelas: 1, arboles: 0, arbolFrutal: 'manzano', mina: 'hierro' } 
    },
    // Expansión 5: Huerto (2 Parcelas + Banano)
    { 
        id: 5, 
        nivel: 6, 
        madera: 100, 
        monedas: 70, 
        recompensas: { parcelas: 2, arboles: 0, arbolFrutal: 'banano', mina: null } 
    },
    // Expansión 6: Mina de Cobre (2 Minas de Cobre + Arándano)
    { 
        id: 6, 
        nivel: 7, 
        madera: 130, 
        monedas: 90, 
        recompensas: { parcelas: 0, arboles: 0, arbolFrutal: 'arandano', mina: 'cobre' } 
    },
    // Expansión 7: Panal (2 Panales + Parcela)
    { 
        id: 7, 
        nivel: 8, 
        madera: 160, 
        monedas: 110, 
        recompensas: { parcelas: 1, arboles: 0, arbolFrutal: null, mina: null, panales: 2 } 
    },
    // Expansión 8: Frutal Exótica (Cocos + Banano)
    { 
        id: 8, 
        nivel: 9, 
        madera: 200, 
        monedas: 140, 
        recompensas: { parcelas: 0, arboles: 0, arbolFrutal: 'coco', mina: null, panales: 1 } 
    },
    // Expansión 9: Oro (Mina de Oro + Panal + Coco)
    { 
        id: 9, 
        nivel: 10, 
        madera: 250, 
        monedas: 180, 
        recompensas: { parcelas: 0, arboles: 0, arbolFrutal: 'coco', mina: 'oro', panales: 1 } 
    },
    // Expansión 10: Épica Final (2 Minas de Oro + 2 Panales + Arándano)
    { 
        id: 10, 
        nivel: 12, 
        madera: 300, 
        monedas: 250, 
        recompensas: { parcelas: 0, arboles: 0, arbolFrutal: 'arandano', mina: 'oro', panales: 2 } 
    }
];