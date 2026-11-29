export const HABILIDADES = {
    agricultura: {
        nombre: "Agricultura",
        icono: "🌱",
        descripcion: "Plantar y cosechar cultivos. Mejora la probabilidad de obtener 2 cultivos al cosechar.",
        xpPorAccion: { plantar: 1, cosechar: 2 },
        xpParaSubir: (nivel) => nivel * 1000,
        maxNivel: 100,
        mejora: "probabilidadCultivoExtra"
    },
    tala: {
        nombre: "Leñador",
        icono: "🪓",
        descripcion: "Talar árboles. Mejora la probabilidad de obtener más madera.",
        xpPorAccion: { talar: 2 },
        xpParaSubir: (nivel) => nivel * 1000,
        maxNivel: 100,
        mejora: "probabilidadMaderaExtra"
    },
    mineria: {
        nombre: "Minería",
        icono: "⛏️",
        descripcion: "Minar. Mejora la probabilidad de obtener más minerales.",
        xpPorAccion: { minar: 2 },
        xpParaSubir: (nivel) => nivel * 1000,
        maxNivel: 100,
        mejora: "probabilidadMineralExtra"
    },
    cocina: {
        nombre: "Cocina",
        icono: "🧑‍🍳",
        descripcion: "Cocinar. Desbloquea nuevas recetas.",
        xpPorAccion: { cocinar: 3 },
        xpParaSubir: (nivel) => nivel * 1000,
        maxNivel: 100,
        mejora: "desbloqueoRecetas"
    },
    carpinteria: {
        nombre: "Carpintería",
        icono: "🪚",
        descripcion: "Fabricar en la Mesa. Desbloquea nuevas recetas.",
        xpPorAccion: { fabricar: 2 },
        xpParaSubir: (nivel) => nivel * 1000,
        maxNivel: 100,
        mejora: "desbloqueoRecetas"
    },
    ganaderia: {
        nombre: "Ganadería",
        icono: "🐄",
        descripcion: "Cuidar animales. Mejora la probabilidad de obtener más huevos, leche y carne.",
        xpPorAccion: { recolectar: 2, alimentar: 1 },
        xpParaSubir: (nivel) => nivel * 1000,
        maxNivel: 100,
        mejora: "probabilidadProductoExtra"
    },
    fruticultura: {
        nombre: "Fruticultura",
        icono: "🍎",
        descripcion: "Recolectar frutas. Mejora la probabilidad de obtener más frutas.",
        xpPorAccion: { recolectar: 2 },
        xpParaSubir: (nivel) => nivel * 1000,
        maxNivel: 100,
        mejora: "probabilidadFrutaExtra"
    }
};