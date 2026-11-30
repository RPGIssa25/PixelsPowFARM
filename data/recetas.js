import { costoReceta } from './costos.js';

// Recetas de cocina (parrillera).
// Todos los ingredientes son productos que la granja ya produce hoy.
// nivelRequerido: nivel de cuenta mínimo para cocinar el platillo y para que los NPC lo pidan.
// precio: monedas al vender el platillo. Los pedidos pagan más que el precio de venta.

export const NOMBRES_INGREDIENTES = {
    trigo: 'Trigo',
    zanahoria: 'Zanahoria',
    lechuga: 'Lechuga',
    tomate: 'Tomate',
    pepino: 'Pepino',
    maiz: 'Maíz',
    arroz: 'Arroz',
    oregano: 'Orégano',
    fresa: 'Fresa',
    canaAzucar: 'Caña de Azúcar',
    calabaza: 'Calabaza',
    cebolla: 'Cebolla',
    manzana: 'Manzana',
    banano: 'Banano',
    arandano: 'Arándano',
    coco: 'Coco',
    huevo: 'Huevo',
    leche: 'Leche',
    carne: 'Carne',
    pan: 'Pan',
    harina: 'Harina',
    azucar: 'Azúcar',
    masa: 'Masa',
    mantequilla: 'Mantequilla',
    queso: 'Queso',
    yogurt: 'Yogur',
    miel: 'Miel', harinaMaiz: 'Harina de maíz', harinaAvena: 'Harina de avena'
};

export const RECETAS_COCINA = [
    // Nivel 1-3: cocina básica, 1 o 2 ingredientes
    { id: 'huevoFrito', nombre: 'Huevo frito', icono: '🍳', nivelRequerido: 1, ingredientes: { huevo: 1 }, precio: 20 },
    { id: 'zanahoriaAsada', nombre: 'Zanahoria asada', icono: '🥕', nivelRequerido: 1, ingredientes: { zanahoria: 2 }, precio: 25 },
    { id: 'maizAsado', nombre: 'Maíz asado', icono: '🌽', nivelRequerido: 1, ingredientes: { maiz: 2 }, precio: 30 },
    { id: 'fresasAsadas', nombre: 'Fresas asadas', icono: '🍓', nivelRequerido: 1, ingredientes: { fresa: 2 }, precio: 35 },
    { id: 'lecheTibia', estacion: 'lecheria', nombre: 'Leche tibia', icono: '🥛', nivelRequerido: 1, ingredientes: { leche: 1 }, precio: 20 },
    { id: 'tostada', nombre: 'Tostada con huevo', icono: '🍞', nivelRequerido: 2, ingredientes: { pan: 1, huevo: 1 }, precio: 45 },
    { id: 'ensaladaSimple', nombre: 'Ensalada simple', icono: '🥗', nivelRequerido: 2, ingredientes: { lechuga: 2, tomate: 1 }, precio: 40 },
    { id: 'cebollaAsada', nombre: 'Cebolla asada', icono: '🧅', nivelRequerido: 2, ingredientes: { cebolla: 2 }, precio: 40 },
    { id: 'eloteOregano', nombre: 'Elote con orégano', icono: '🌽', nivelRequerido: 2, ingredientes: { maiz: 1, oregano: 1 }, precio: 45 },
    { id: 'brochetasVegetales', nombre: 'Brochetas de vegetales', icono: '🍢', nivelRequerido: 3, ingredientes: { pepino: 1, tomate: 1, cebolla: 1 }, precio: 60 },
    { id: 'carneVerduras', nombre: 'Carne con verduras', icono: '🥩', nivelRequerido: 2, ingredientes: { carne: 1, zanahoria: 1, cebolla: 1 }, precio: 75 },
    { id: 'carneSalsaTomate', nombre: 'Carne en salsa de tomate', icono: '🍅', nivelRequerido: 3, ingredientes: { carne: 1, tomate: 2, cebolla: 1 }, precio: 95 },

    // Nivel 4-5: cocina intermedia, 2 o 3 tipos de ingrediente
    { id: 'carneAsada', nombre: 'Carne asada', icono: '🥩', nivelRequerido: 4, ingredientes: { carne: 1, cebolla: 1 }, precio: 80 },
    { id: 'huevosTomate', nombre: 'Huevos con tomate', icono: '🍳', nivelRequerido: 4, ingredientes: { huevo: 2, tomate: 1 }, precio: 70 },
    { id: 'arrozMaiz', nombre: 'Arroz con maíz', icono: '🍚', nivelRequerido: 4, ingredientes: { arroz: 2, maiz: 1 }, precio: 75 },
    { id: 'calabazaRellena', nombre: 'Calabaza rellena', icono: '🎃', nivelRequerido: 4, ingredientes: { calabaza: 1, cebolla: 1, oregano: 1 }, precio: 90 },
    { id: 'platanoAsado', nombre: 'Plátano asado', icono: '🍌', nivelRequerido: 4, ingredientes: { banano: 2 }, precio: 80 },
    { id: 'pepinoRelleno', nombre: 'Pepino relleno', icono: '🥒', nivelRequerido: 5, ingredientes: { pepino: 2, carne: 1 }, precio: 130 },
    { id: 'sandwichCarne', nombre: 'Sándwich de carne', icono: '🥪', nivelRequerido: 5, ingredientes: { pan: 1, carne: 1, lechuga: 1 }, precio: 110 },
    { id: 'tortillaCebolla', nombre: 'Tortilla de huevo y cebolla', icono: '🥘', nivelRequerido: 5, ingredientes: { huevo: 3, cebolla: 1 }, precio: 100 },
    { id: 'ensaladaFresa', nombre: 'Ensalada de fresa', icono: '🍓', nivelRequerido: 5, ingredientes: { fresa: 2, lechuga: 2, oregano: 1 }, precio: 115 },
    { id: 'cocoFresa', nombre: 'Coco con fresa', icono: '🥥', nivelRequerido: 5, ingredientes: { coco: 1, fresa: 2 }, precio: 120 },

    // Nivel 6-7: cocina avanzada, 3 a 4 ingredientes y cantidades mayores
    { id: 'cerdoCalabaza', nombre: 'Cerdo con calabaza', icono: '🍖', nivelRequerido: 6, ingredientes: { carne: 2, calabaza: 1, cebolla: 1 }, precio: 200 },
    { id: 'pastelManzana', estacion: 'horno', nombre: 'Pastel de manzana', icono: '🥧', nivelRequerido: 6, ingredientes: { manzana: 2, arandano: 1, pan: 1 }, precio: 210 },
    { id: 'ensaladaTropical', nombre: 'Ensalada tropical', icono: '🥗', nivelRequerido: 6, ingredientes: { banano: 1, coco: 1, arandano: 1, lechuga: 1 }, precio: 200 },
    { id: 'sopaCalabaza', nombre: 'Sopa de calabaza', icono: '🥣', nivelRequerido: 6, ingredientes: { calabaza: 2, cebolla: 1, leche: 1 }, precio: 190 },
    { id: 'mermeladaFresa', estacion: 'conserva', nombre: 'Mermelada de fresa', icono: '🫙', nivelRequerido: 6, ingredientes: { fresa: 3, canaAzucar: 2 }, precio: 180 },
    { id: 'hamburguesa', nombre: 'Hamburguesa', icono: '🍔', nivelRequerido: 7, ingredientes: { pan: 1, carne: 1, tomate: 1, lechuga: 1 }, precio: 230 },
    { id: 'tacosCarne', nombre: 'Tacos de carne', icono: '🌮', nivelRequerido: 7, ingredientes: { carne: 2, maiz: 2, cebolla: 1, oregano: 1 }, precio: 250 },
    { id: 'arrozConLeche', estacion: 'lecheria', nombre: 'Arroz con leche', icono: '🍚', nivelRequerido: 7, ingredientes: { arroz: 2, leche: 2, canaAzucar: 1 }, precio: 260 },
    { id: 'arrozCocoLeche', estacion: 'lecheria', nombre: 'Arroz con coco y leche', icono: '🥥', nivelRequerido: 8, ingredientes: { arroz: 2, coco: 1, leche: 2 }, precio: 320 },
    { id: 'pastelZanahoria', estacion: 'horno', nombre: 'Pastel de zanahoria y coco', icono: '🍰', nivelRequerido: 7, ingredientes: { zanahoria: 2, coco: 1, huevo: 2, canaAzucar: 1 }, precio: 280 },

    // Nivel 8-11: cocina experta, 4 o 5 ingredientes distintos
    { id: 'parrilladaMixta', nombre: 'Parrillada mixta', icono: '🍢', nivelRequerido: 8, ingredientes: { carne: 2, pepino: 1, tomate: 1, cebolla: 1, oregano: 1 }, precio: 420 },
    { id: 'festinGranja', nombre: 'Festín de la granja', icono: '🍽️', nivelRequerido: 8, ingredientes: { carne: 2, calabaza: 1, maiz: 1, arroz: 1, cebolla: 1 }, precio: 450 },
    { id: 'batidoFrutas', estacion: 'licuadora', nombre: 'Batido de frutas', icono: '🥤', nivelRequerido: 9, ingredientes: { banano: 1, fresa: 2, leche: 2, coco: 1 }, precio: 400 },
    { id: 'pizzaGranja', estacion: 'horno', nombre: 'Pizza de la granja', icono: '🍕', nivelRequerido: 9, ingredientes: { pan: 2, tomate: 2, huevo: 1, cebolla: 1, oregano: 1 }, precio: 480 },
    { id: 'crepasManzana', nombre: 'Crepas de manzana', icono: '🥞', nivelRequerido: 9, ingredientes: { manzana: 2, huevo: 2, leche: 2, canaAzucar: 1 }, precio: 440 },

    // Nivel 12+: cocina maestra, cantidades grandes y 5 o 6 ingredientes
    { id: 'granAsado', nombre: 'Gran asado de cerdo', icono: '🍖', nivelRequerido: 12, ingredientes: { carne: 4, calabaza: 2, cebolla: 2, oregano: 1 }, precio: 900 },
    { id: 'paellaGranja', nombre: 'Paella de la granja', icono: '🥘', nivelRequerido: 12, ingredientes: { arroz: 3, carne: 2, pepino: 1, tomate: 2, cebolla: 1, oregano: 1 }, precio: 1000 },
    { id: 'pastelCumple', estacion: 'horno', nombre: 'Pastel de cumpleaños', icono: '🎂', nivelRequerido: 13, ingredientes: { pan: 2, leche: 2, huevo: 3, fresa: 2, canaAzucar: 2 }, precio: 1100 },
    { id: 'banqueteTropical', nombre: 'Banquete tropical', icono: '🌴', nivelRequerido: 14, ingredientes: { carne: 3, banano: 2, coco: 1, arandano: 2, lechuga: 2 }, precio: 1200 },

    // Recetas con harina (masa), mantequilla, queso, yogur y miel
    { id: 'panMantequillaMiel', nombre: 'Pan con mantequilla y miel', icono: '🍯', nivelRequerido: 3, ingredientes: { pan: 1, mantequilla: 1, miel: 1 }, precio: 90 },
    { id: 'galletasMantequilla', estacion: 'horno', nombre: 'Galletas de mantequilla', icono: '🍪', nivelRequerido: 4, ingredientes: { masa: 1, mantequilla: 1, azucar: 1 }, precio: 100 },
    { id: 'batidoFresa', estacion: 'licuadora', nombre: 'Batido de fresa', icono: '🥤', nivelRequerido: 4, ingredientes: { leche: 2, fresa: 2, azucar: 1 }, precio: 110 },
    { id: 'ensaladaQueso', nombre: 'Ensalada con queso', icono: '🥗', nivelRequerido: 4, ingredientes: { lechuga: 2, tomate: 1, queso: 1 }, precio: 100 },
    { id: 'quesadilla', estacion: 'horno', nombre: 'Quesadilla', icono: '🫓', nivelRequerido: 5, ingredientes: { masa: 1, queso: 1, carne: 1 }, precio: 150 },
    { id: 'yogurFresaArandano', nombre: 'Yogur con fresa y arándano', icono: '🍓', nivelRequerido: 5, ingredientes: { yogurt: 1, fresa: 1, arandano: 1 }, precio: 140 },
    { id: 'batidoCoco', estacion: 'licuadora', nombre: 'Batido de coco', icono: '🥥', nivelRequerido: 5, ingredientes: { leche: 2, coco: 1, azucar: 1 }, precio: 150 },
    { id: 'pancakes', nombre: 'Pancakes con mantequilla y miel', icono: '🥞', nivelRequerido: 6, ingredientes: { masa: 1, huevo: 1, leche: 1, mantequilla: 1, miel: 1 }, precio: 220 },
    { id: 'pizzaQueso', estacion: 'horno', nombre: 'Pizza de tomate y queso', icono: '🍕', nivelRequerido: 6, ingredientes: { masa: 1, salsa: 1, queso: 1, oregano: 1 }, precio: 230 },
    { id: 'batidoArandano', estacion: 'licuadora', nombre: 'Batido de arándano y miel', icono: '🫐', nivelRequerido: 7, ingredientes: { leche: 2, arandano: 2, miel: 1 }, precio: 230 },
    { id: 'pizzaCarne', estacion: 'horno', nombre: 'Pizza de carne y queso', icono: '🍕', nivelRequerido: 8, ingredientes: { masa: 1, carne: 1, queso: 1, tomate: 1, cebolla: 1 }, precio: 380 },
    { id: 'tartaQuesoFresa', estacion: 'horno', nombre: 'Tarta de queso y fresa', icono: '🍰', nivelRequerido: 9, ingredientes: { masa: 1, queso: 2, fresa: 2, azucar: 1 }, precio: 460 },
    // Variedad: desayunos, postres, batidos, salados, acompañantes y ahumados
    { id: 'huevosRevueltosQueso', nombre: 'Huevos revueltos con queso', icono: '🍳', nivelRequerido: 3, ingredientes: { huevo: 2, queso: 1 }, precio: 70 },
    { id: 'sandwichHuevoQueso', nombre: 'Sándwich de huevo y queso', icono: '🥪', nivelRequerido: 3, ingredientes: { pan: 1, huevo: 1, queso: 1 }, precio: 75 },
    { id: 'tortillasMaiz', nombre: 'Tortillas de maíz', icono: '🫓', nivelRequerido: 2, estacion: 'horno', ingredientes: { masa: 1, maiz: 1 }, precio: 55 },
    { id: 'sopaMaiz', nombre: 'Sopa de maíz', icono: '🥣', nivelRequerido: 4, ingredientes: { maiz: 3, leche: 1 }, precio: 100 },
    { id: 'flanLeche', nombre: 'Flan de leche y huevo', icono: '🍮', nivelRequerido: 4, estacion: 'horno', ingredientes: { leche: 2, huevo: 2, azucar: 1 }, precio: 120 },
    { id: 'horchataArroz', nombre: 'Horchata de arroz', icono: '🥛', nivelRequerido: 4, estacion: 'licuadora', ingredientes: { arroz: 2, leche: 1, azucar: 1 }, precio: 120 },
    { id: 'ensaladaAderezo', nombre: 'Ensalada con aderezo', icono: '🥗', nivelRequerido: 4, ingredientes: { lechuga: 2, tomate: 1, aderezo: 1 }, precio: 110 },
    { id: 'encurtidoPepino', nombre: 'Encurtido de pepino', icono: '🥒', nivelRequerido: 3, estacion: 'conserva', ingredientes: { pepino: 3, oregano: 1 }, precio: 80 },
    { id: 'pancakesBanano', nombre: 'Pancakes de banano', icono: '🥞', nivelRequerido: 5, ingredientes: { masa: 1, banano: 2, huevo: 1 }, precio: 160 },
    { id: 'ensaladaPepinoYogur', nombre: 'Ensalada de pepino y yogur', icono: '🥒', nivelRequerido: 5, ingredientes: { pepino: 2, yogurt: 1 }, precio: 120 },
    { id: 'carneAhumada', nombre: 'Carne ahumada', icono: '🥓', nivelRequerido: 5, ingredientes: { carne: 2, oregano: 1 }, precio: 170 },
    { id: 'quesoAhumado', nombre: 'Queso ahumado', icono: '🧀', nivelRequerido: 5, ingredientes: { queso: 2, oregano: 1 }, precio: 160 },
    { id: 'empanadasCarneQueso', nombre: 'Empanadas de carne y queso', icono: '🥟', nivelRequerido: 6, estacion: 'horno', ingredientes: { masa: 1, carne: 1, queso: 1 }, precio: 210 },
    { id: 'pureCalabaza', nombre: 'Puré de calabaza', icono: '🎃', nivelRequerido: 6, ingredientes: { calabaza: 2, mantequilla: 1, leche: 1 }, precio: 190 },
    { id: 'batidoBananoMiel', nombre: 'Batido de banano y miel', icono: '🍌', nivelRequerido: 6, estacion: 'licuadora', ingredientes: { leche: 2, banano: 2, miel: 1 }, precio: 210 },
    { id: 'tartaManzanaCanela', nombre: 'Tarta de manzana y canela', icono: '🥧', nivelRequerido: 7, estacion: 'horno', ingredientes: { masa: 1, manzana: 2, azucar: 1 }, precio: 250 },
    { id: 'tamalesCarne', nombre: 'Tamales de maíz con carne', icono: '🫔', nivelRequerido: 8, ingredientes: { masa: 1, maiz: 2, carne: 2 }, precio: 400 },
    // Avanzadas: pollo, mango, avena y café
    { id: 'polloAsado', requiereNFT: true, nombre: 'Pollo asado', icono: '🍗', nivelRequerido: 10, ingredientes: { pollo: 2, oregano: 1, cebolla: 1 }, precio: 500 },
    { id: 'sopaPollo', requiereNFT: true, nombre: 'Sopa de pollo', icono: '🍲', nivelRequerido: 10, ingredientes: { pollo: 2, zanahoria: 2, cebolla: 1 }, precio: 480 },
    { id: 'tacosPollo', requiereNFT: true, nombre: 'Tacos de pollo', icono: '🌮', nivelRequerido: 12, ingredientes: { pollo: 2, masa: 1, salsa: 1, cebolla: 1 }, precio: 600 },
    { id: 'polloMango', requiereNFT: true, nombre: 'Pollo con mango', icono: '🍗', nivelRequerido: 11, ingredientes: { pollo: 2, mango: 2, aderezo: 1 }, precio: 700 },
    { id: 'ensaladaMango', nombre: 'Ensalada de mango', icono: '🥭', nivelRequerido: 11, ingredientes: { mango: 2, lechuga: 2, aderezo: 1 }, precio: 640 },
    { id: 'batidoMango', nombre: 'Batido de mango', icono: '🥭', nivelRequerido: 11, estacion: 'licuadora', ingredientes: { mango: 2, leche: 2, miel: 1 }, precio: 650 },
    { id: 'avenaLeche', nombre: 'Avena con leche', icono: '🥣', nivelRequerido: 12, estacion: 'lecheria', ingredientes: { avena: 2, leche: 2 }, precio: 560 },
    { id: 'avenaLecheFresa', nombre: 'Avena con leche y fresa', icono: '🥣', nivelRequerido: 12, estacion: 'lecheria', ingredientes: { avena: 2, leche: 2, fresa: 2 }, precio: 600 },
    { id: 'galletasAvena', nombre: 'Galletas de avena', icono: '🍪', nivelRequerido: 11, estacion: 'horno', ingredientes: { avena: 2, masa: 1, azucar: 1 }, precio: 550 },
    { id: 'cafeEspresso', nombre: 'Café espresso', icono: '☕', nivelRequerido: 12, estacion: 'lecheria', ingredientes: { cafe: 2 }, precio: 500 },
    { id: 'cafeLeche', nombre: 'Café con leche', icono: '☕', nivelRequerido: 12, estacion: 'lecheria', ingredientes: { cafe: 2, leche: 2, azucar: 1 }, precio: 620 },
    { id: 'cafeLecheHuevos', nombre: 'Café con leche y huevos', icono: '🍳', nivelRequerido: 13, estacion: 'lecheria', ingredientes: { cafe: 2, leche: 2, huevo: 2 }, precio: 680 },
    // Recetas secretas: aparecen como "Receta secreta" hasta que alguien las cocina. Pagan el doble.
    { id: 'secretoCafeCanela', nombre: 'Pastel de café y canela', icono: '☕', nivelRequerido: 11, estacion: 'horno', secreta: true, ingredientes: { cafe: 1, masa: 1, azucar: 1, leche: 1 }, precio: 1100 },
    { id: 'secretoCremaMango', nombre: 'Crema de mango y miel', icono: '🥭', nivelRequerido: 9, estacion: 'licuadora', secreta: true, ingredientes: { mango: 2, miel: 1, yogurt: 1 }, precio: 900 },
    { id: 'secretoAceitunasQueso', nombre: 'Aceitunas con queso', icono: '🫒', nivelRequerido: 6, secreta: true, ingredientes: { aceituna: 2, queso: 2 }, precio: 600 },
    { id: 'secretoTrioGranja', nombre: 'Trío de la granja', icono: '🌟', nivelRequerido: 9, secreta: true, ingredientes: { carne: 1, maiz: 1, calabaza: 1, tomate: 1, cebolla: 1 }, precio: 950 }
];

// El precio nunca queda por debajo de 1.3 veces el costo de sus ingredientes (así no se pierde dinero al venderlo ni al entregarlo).
RECETAS_COCINA.forEach(receta => { receta.precio = Math.max(receta.precio, Math.round(costoReceta(receta) * 1.3)); });

// Cuántos platillos pide un NPC según la dificultad de la receta.
export function cantidadPedidoPlato(receta) {
    if (receta.nivelRequerido <= 3) return 1;
    if (receta.nivelRequerido <= 7) return 2;
    if (receta.nivelRequerido <= 11) return 3;
    return 4;
}

// Tiempo que tarda cada platillo en la parrillera (en ms), según su nivel.
export function duracionCocina(receta) {
    const minutos = receta.nivelRequerido <= 3 ? 5
        : receta.nivelRequerido <= 5 ? 10
        : receta.nivelRequerido <= 7 ? 20
        : receta.nivelRequerido <= 11 ? 40
        : 90;
    return minutos * 60000;
}
