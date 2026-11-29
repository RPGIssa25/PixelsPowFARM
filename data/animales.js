export const ANIMALES = {
    gallina: {
        nombre: "Gallina",
        precio: 50,
        tiempoProduccion: 1800000, // 30 minutos
        producto: "huevo",
        productoAlternativo: { producto: "pollo", probabilidad: 0.1 },
        icono: "🐔",
        iconoProducto: "🥚"
    },
    vaca: {
        nombre: "Vaca",
        precio: 100,
        tiempoProduccion: 2700000, // 45 minutos
        producto: "leche",
        icono: "🐄",
        iconoProducto: "🥛"
    },
    cerdo: {
        nombre: "Cerdo",
        precio: 150,
        tiempoProduccion: 3600000, // 60 minutos
        producto: "carne",
        icono: "🐖",
        iconoProducto: "🥩"
    }
};