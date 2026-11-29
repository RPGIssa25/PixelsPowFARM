export const HABILIDADES = {
    agricultura: {
        nftEfectos: ["cosecha"],
        nombre: "Agricultura",
        icono: "🌱",
        descripcion: "Plantar y cosechar cultivos. Mejora la probabilidad de obtener 2 cultivos al cosechar.",
        xpPorAccion: { plantar: 1, cosechar: 2 },
        xpParaSubir: (nivel) => nivel * 1000,
        maxNivel: 100,
        beneficioDoble: "cosechar",
        mejora: "probabilidadCultivoExtra"
    },
    tala: {
        nftEfectos: ["madera"],
        nombre: "Leñador",
        icono: "🪓",
        descripcion: "Talar árboles. Mejora la probabilidad de obtener más madera.",
        xpPorAccion: { talar: 2 },
        xpParaSubir: (nivel) => nivel * 1000,
        maxNivel: 100,
        beneficioDoble: "talar",
        mejora: "probabilidadMaderaExtra"
    },
    mineria: {
        nftEfectos: ["mineria"],
        nombre: "Minería",
        icono: "⛏️",
        descripcion: "Minar. Mejora la probabilidad de obtener más minerales.",
        xpPorAccion: { minar: 2 },
        xpParaSubir: (nivel) => nivel * 1000,
        maxNivel: 100,
        beneficioDoble: "minar",
        mejora: "probabilidadMineralExtra"
    },
    cocina: {
        nftEfectos: ["cocina"],
        nombre: "Cocina",
        icono: "🧑‍🍳",
        descripcion: "Cocinar en parrilla, horno y demás estaciones de cocina. Cada receta da XP.",
        xpPorAccion: { cocinar: 3 },
        xpParaSubir: (nivel) => nivel * 1000,
        maxNivel: 100,
        sinBeneficio: "Sin beneficio por ahora: las recetas se desbloquean con tu nivel de usuario.",
        mejora: "desbloqueoRecetas"
    },
    carpinteria: {
        nftEfectos: [],
        nombre: "Carpintería",
        icono: "🪚",
        descripcion: "Fabricar en la Mesa. Cada fabricación da XP.",
        xpPorAccion: { fabricar: 2 },
        xpParaSubir: (nivel) => nivel * 1000,
        maxNivel: 100,
        sinBeneficio: "Sin beneficio por ahora: las recetas se desbloquean con tu nivel de usuario.",
        mejora: "desbloqueoRecetas"
    },
    ganaderia: {
        nftEfectos: ["animales", "pollo"],
        nombre: "Ganadería",
        icono: "🐄",
        descripcion: "Cuidar animales. Mejora la probabilidad de obtener más huevos, leche y carne.",
        xpPorAccion: { recolectar: 2, alimentar: 1 },
        xpParaSubir: (nivel) => nivel * 1000,
        maxNivel: 100,
        beneficioDoble: "recolectar animales",
        mejora: "probabilidadProductoExtra"
    },
    fruticultura: {
        nftEfectos: [],
        nombre: "Fruticultura",
        icono: "🍎",
        descripcion: "Recolectar frutas. Mejora la probabilidad de obtener más frutas.",
        xpPorAccion: { recolectar: 2 },
        xpParaSubir: (nivel) => nivel * 1000,
        maxNivel: 100,
        beneficioDoble: "recolectar frutas",
        mejora: "probabilidadFrutaExtra"
    }
};