 export const ESTACIONES = {
    molino: {
        nombre: "Molino",
        icono: "🌾",
        recetas: [
            { id: "harina", nombre: "Harina", icono: "🥣", ingredientes: { trigo: 2 }, duracionMinutos: 10 },
            { id: "azucar", nombre: "Azúcar", icono: "🍬", ingredientes: { canaAzucar: 2 }, duracionMinutos: 15 },
            { id: "comidaGallina", nombre: "Comida de Gallina", sprite: "assets/comidas/comida_gallina.png", ingredientes: { trigo: 2, maiz: 1 }, precio: 30, duracionMinutos: 15 },
            { id: "comidaCerdo", nombre: "Comida de Cerdo", sprite: "assets/comidas/comida_cerdo.png", ingredientes: { trigo: 2, zanahoria: 2 }, precio: 40, duracionMinutos: 20 },
            { id: "comidaVaca", nombre: "Comida de Vaca", sprite: "assets/comidas/comida_vaca.png", ingredientes: { trigo: 3, maiz: 1, manzana: 1 }, precio: 60, duracionMinutos: 25 },
            { id: "harinaMaiz", nombre: "Harina de maíz", icono: "🌽", ingredientes: { maiz: 3 }, duracionMinutos: 10, nivelRequerido: 4 },
            { id: "harinaAvena", nombre: "Harina de avena", icono: "🥣", ingredientes: { avena: 3 }, duracionMinutos: 15, nivelRequerido: 12 }
        ]
    },
    // Definimos los productos que se fabrican en el molino
    comidas: {
        comidaGallina: { nombre: "Comida de Gallina", sprite: "assets/comidas/comida_gallina.png", precio: 30 },
        comidaCerdo: { nombre: "Comida de Cerdo", sprite: "assets/comidas/comida_cerdo.png", precio: 40 },
        comidaVaca: { nombre: "Comida de Vaca", sprite: "assets/comidas/comida_vaca.png", precio: 60 }
    }
};