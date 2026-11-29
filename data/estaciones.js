 export const ESTACIONES = {
    molino: {
        nombre: "Molino",
        icono: "🌾",
        recetas: [
            { id: "comidaGallina", nombre: "Comida de Gallina", icono: "🌾", ingredientes: { trigo: 2, maiz: 1 }, precio: 30 },
            { id: "comidaCerdo", nombre: "Comida de Cerdo", icono: "🌽", ingredientes: { trigo: 2, zanahoria: 2 }, precio: 40 },
            { id: "comidaVaca", nombre: "Comida de Vaca", icono: "🍎", ingredientes: { trigo: 3, maiz: 1, manzana: 1 }, precio: 60 }
        ]
    },
    // Definimos los productos que se fabrican en el molino
    comidas: {
        comidaGallina: { nombre: "Comida de Gallina", icono: "🌾", precio: 30 },
        comidaCerdo: { nombre: "Comida de Cerdo", icono: "🌽", precio: 40 },
        comidaVaca: { nombre: "Comida de Vaca", icono: "🍎", precio: 60 }
    }
};