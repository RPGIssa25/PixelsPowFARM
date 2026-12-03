 import { CULTIVOS } from './data/cultivos.js';
import { ARBOLES } from './data/arboles.js';
import { MINAS } from './data/minas.js';
import { EXPANSIONES } from './data/expansion.js';
import { ANIMALES } from './data/animales.js';
import { ESTACIONES } from './data/estaciones.js';
import { HABILIDADES } from './data/habilidades.js';
import { RECETAS_COCINA, NOMBRES_INGREDIENTES, cantidadPedidoPlato, duracionCocina } from './data/recetas.js';
import { NFTS } from './data/nfts.js';
import { ASSETS_PNG } from './data/assets.js';
import { COMEDEROS, CAPACIDAD_COMEDERO, PUNTOS_POR_CARGA_COMEDERO, RADIO_COMEDERO_CASILLAS, CLASE_POR_TIPO_COMEDERO, SPRITES_COMEDEROS } from './data/comederos.js';
import { consumirPasoRed } from './red_comederos.js';
import { CAPACIDAD_INVENTARIO, agregarItemAlStack, normalizarContenidoCofre, tieneEspacioInventario } from './inventario.js';
import { MISIONES, claveDelPeriodo, msHastaRenovacion } from './data/misiones.js';
import { revisarColocacion as revisarGeometriaColocacion, snapParcelaToGrid, ordenarParaDibujar, dimensionesDesdeSprite, puntoDentroDeMascara } from './colocacion.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const SPRITES_POR_TIPO = {
    50: { src: 'assets/horno_pan.png', fallback: '🍞', altura: 1.55, topeVisible: true, huella: { anchoImagen: 307, altoImagen: 432, izq: 34, arr: 58, der: 281, aba: 373 } },
    51: { src: 'assets/parrilla.png', fallback: '🍖', altura: 1.55, topeVisible: true, huella: { anchoImagen: 307, altoImagen: 432, izq: 15, arr: 99, der: 272, aba: 324 } },
    52: { src: 'assets/mesa_carpinteria.png', fallback: '🪚', altura: 1.55, topeVisible: true, huella:{ anchoImagen: 307, altoImagen: 432, izq: 12, arr: 86, der: 288, aba: 321 } },
    53: { src: 'assets/fundicion.png', fallback: '🏭', altura: 1.55, topeVisible: true, huella: { anchoImagen: 308, altoImagen: 432, izq: 51, arr: 63, der: 272, aba: 329 } },
    54: { src: 'assets/molino_alto.png', fallback: '🌾', altura: 3.2, huella: null, esMolino: true },
    55: { src: 'assets/industrias/lecheria_vertical_chibi.png', fallback: '🧀', altura: 1.55, alturaVisual: 2.0, huella: null },
    56: { src: 'assets/industrias/maquina_aceite_chibi.png', fallback: '🫒', altura: 1.35, alturaVisual: 2.0, huella: null },
    57: { src: 'assets/industrias/licuadora_nueva.png', fallback: '🥤', altura: 1.55, huella: null },
    58: { src: 'assets/conserva.png', fallback: '🫙', altura: 1.55, huella: { anchoImagen: 256, altoImagen: 341, izq: 13, arr: 0, der: 243, aba: 256 } },
    60: { src: 'assets/minas/mina_metal_nueva_llena.png', fallback: '⛏️', altura: 2, esMina: true, huella: null },
    61: { src: 'assets/minas/mina_metal_nueva_vacia.png', fallback: '⛏️', altura: 2, esMina: true, huella: null },
    64: { src: 'assets/minas/mina_hierro_nueva_llena.png', fallback: '⚫', altura: 2, esMina: true, huella: null },
    62: { src: 'assets/minas/mina_hierro_nueva_vacia.png', fallback: '⚫', altura: 2, esMina: true, huella: null },
    66: { src: 'assets/minas/mina_cobre_nueva_llena.png', fallback: '🟤', altura: 2, esMina: true, huella: null },
    63: { src: 'assets/minas/mina_cobre_nueva_vacia.png', fallback: '🟤', altura: 2, esMina: true, huella: null },
    68: { src: 'assets/minas/mina_oro_nueva_llena.png', fallback: '🟡', altura: 2, esMina: true, huella: null },
    65: { src: 'assets/minas/mina_oro_nueva_vacia.png', fallback: '🟡', altura: 2, esMina: true, huella: null },
    3: { src: 'assets/arbol_tocon.png', fallback: '🪵', altura: 1, esTocon: true, huella: null },
    2: { src: 'assets/arbol_normal.png', fallback: '🌳', altura: 1.55, esArbol: true, familia: 'normal', huella: null },
    70: { src: 'assets/arbol_manzano.png', fallback: '🍎', altura: 1.55, esArbol: true, familia: 'manzano', huella: null },
    71: { src: 'assets/arbol_manzano_vacio.png', fallback: '🌳', altura: 1.55, esArbol: true, familia: 'manzano', huella: null },
    72: { src: 'assets/arbol_banano.png', fallback: '🍌', altura: 1.55, esArbol: true, familia: 'banano', huella: null },
    73: { src: 'assets/arbol_banano_vacio.png', fallback: '🌴', altura: 1.55, esArbol: true, familia: 'banano', huella: null },
    74: { src: 'assets/arbol_arandano.png', fallback: '🫐', altura: 1.55, esArbol: true, familia: 'arandano', huella: null },
    75: { src: 'assets/arbol_arandano_vacio.png', fallback: '🌳', altura: 1.55, esArbol: true, familia: 'arandano', huella: null },
    76: { src: 'assets/arbol_coco.png', fallback: '🥥', altura: 1.55, esArbol: true, familia: 'coco', huella: null },
    78: { src: 'assets/arbol_coco_vacio.png', fallback: '🌴', altura: 1.55, esArbol: true, familia: 'coco', huella: null },
    79: { src: 'assets/arbol_olivo.png', fallback: '🫒', altura: 1.55, esArbol: true, familia: 'olivo', huella: null },
    82: { src: 'assets/arbol_olivo_vacio.png', fallback: '🌳', altura: 1.55, esArbol: true, familia: 'olivo', huella: null },
    87: { src: 'assets/arbol_mango.png', fallback: '🥭', altura: 1.55, esArbol: true, familia: 'mango', huella: null },
    89: { src: 'assets/arbol_mango_vacio.png', fallback: '🌳', altura: 1.55, esArbol: true, familia: 'mango', huella: null },
    77: { src: 'assets/cartel_expansion.png', fallback: '+', altura: 0.80, huella: { anchoImagen: 512, altoImagen: 384, izq: 31, arr: 22, der: 332, aba: 348 } },
    80: { src: 'assets/colmena_llena.png', fallback: '🍯', altura: 0.95, huella: { anchoImagen: 307, altoImagen: 432, izq: 21, arr: 119, der: 288, aba: 373 } },
    81: { src: 'assets/colmena_llena.png', fallback: '🪹', altura: 0.95, huella: { anchoImagen: 307, altoImagen: 432, izq: 21, arr: 119, der: 288, aba: 373 } },
    90: { src: 'assets/granjero.png', fallback: '🧑‍🌾', altura: 0.8, huella: { anchoImagen: 512, altoImagen: 384, izq: 156, arr: 15, der: 479, aba: 365 } },
    91: { src: 'assets/industrias/pozo_chibi_v2.png', fallback: '🪣', altura: 2, huella: null },
    106: { src: 'assets/industrias/cofre_madera_chibi.png', fallback: '📦', altura: 1, huella: null },
    // Sin PNG todavía: si la imagen no carga se dibuja el emoji de fallback.
    107: { src: 'assets/espantapajaro.png', fallback: '🌾', altura: 1, huella: null }
};
const SPRITE_PARCELA = {
    src: 'assets/cultivos/parcela_seca_2.png',
    altura: 0.865,
    huella: null
};
Object.assign(SPRITES_POR_TIPO, SPRITES_COMEDEROS);

// NFT: un tipo de libre por cada NFT (200 en adelante). Son únicos: cada uno ocupa una casilla de la isla.
const TIPO_BASE_NFT = 200;
const TIPO_NFT = Object.fromEntries(NFTS.map((nft, i) => [nft.id, TIPO_BASE_NFT + i]));
const RUTA_NFT = (nft) => `assets/nft/nft_${nft.archivo ?? nft.id}.png`;
// Altura visible en la isla, en casillas. Por defecto; prepararNFTs la ajusta a cada NFT.
const ALTURA_NFT_TIERRA = 0.92;
// NFT de animales: un poco más grandes que el animal de la granja (medido por su parte visible).
const NFT_ANIMALES = new Set(['gallina_dorada', 'vaca_premium', 'cerdo_feliz']);
const FACTOR_NFT_ANIMAL = 1.12;
// Resto de NFT: altura visible fija, en casillas.
const ALTURA_NFT_DECORACION = 0.6;
// Ancho visible máximo en casillas, para que un NFT muy ancho no se vea enorme.
const ANCHO_MAXIMO_NFT = 1.2;
// Tamaño en el hotbar: 80% de la casilla de 70 px.
const TAMANO_HOTBAR_NFT = 56;
// Recorte del área visible de cada NFT (para el hotbar). Se llena al cargar.
const NFT_RECORTE = {};
NFTS.forEach(nft => {
    SPRITES_POR_TIPO[TIPO_NFT[nft.id]] = { src: RUTA_NFT(nft), fallback: nft.icono, altura: ALTURA_NFT_TIERRA, huella: null };
});

// Normaliza los PNG de NFT: los PNG tienen tamaños y márgenes distintos.
// Calcula la altura en la isla según su parte visible y guarda el recorte para el hotbar.
// Color del halo de cada NFT. Se calcula de su imagen; los fijos se definen aquí.
const COLOR_NFT_FIJO = { vaca_premium: '#b15cff' };
const NFT_COLOR = {};
// Color más brillante de la imagen: pondera los píxeles vivos y luego sube su brillo al máximo.
function colorBrillanteNFT(imagen) {
    const lienzo = document.createElement('canvas');
    lienzo.width = imagen.naturalWidth;
    lienzo.height = imagen.naturalHeight;
    const contexto = lienzo.getContext('2d', { willReadFrequently: true });
    contexto.drawImage(imagen, 0, 0);
    const datos = contexto.getImageData(0, 0, lienzo.width, lienzo.height).data;
    const suma = [0, 0, 0];
    let pesoTotal = 0;
    for (let i = 0; i < datos.length; i += 4) {
        if (datos[i + 3] < 200) continue;
        const r = datos[i] / 255, g = datos[i + 1] / 255, b = datos[i + 2] / 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        const saturacion = max === 0 ? 0 : (max - min) / max;
        if (saturacion < 0.35 || max < 0.35) continue;
        const peso = saturacion * max;
        suma[0] += r * peso; suma[1] += g * peso; suma[2] += b * peso;
        pesoTotal += peso;
    }
    if (pesoTotal === 0) return '#ffd54a';
    const [r, g, b] = suma.map(canal => canal / pesoTotal);
    const escala = 1 / Math.max(r, g, b);
    return `rgb(${Math.round(r * escala * 255)}, ${Math.round(g * escala * 255)}, ${Math.round(b * escala * 255)})`;
}
// Halo fino y brillante alrededor del NFT (dos resplandores pequeños, sin engrosar el contorno).
function filtroNFT(color) {
    return `drop-shadow(0 0 2px ${color}) drop-shadow(0 0 1px ${color})`;
}
function filtroDeTipoNFT(tipo) {
    const nft = NFTS[tipo - TIPO_BASE_NFT];
    return nft && NFT_COLOR[nft.id] ? filtroNFT(NFT_COLOR[nft.id]) : 'none';
}
// Suaviza solo el canal de transparencia de los bordes. Nunca crea píxeles nuevos (los transparentes
// siguen transparentes), así que la silueta, la máscara de colisión y el tamaño no cambian.
const SRC_CONTORNO_SUAVE = new Set(
    Object.values(SPRITES_POR_TIPO).map(sprite => sprite.src).filter(src => /arbol_|granjero/.test(src))
);
// Imagen original de esos sprites: las máscaras de colisión se miden siempre con ella.
const IMAGENES_ORIGINALES = new Map();
function imagenParaMascara(src) {
    return IMAGENES_ORIGINALES.get(src) ?? obtenerImagenSprite(src);
}
async function imagenContornoSuave(imagen) {
    const ancho = imagen.naturalWidth;
    const alto = imagen.naturalHeight;
    const lienzo = document.createElement('canvas');
    lienzo.width = ancho;
    lienzo.height = alto;
    const contexto = lienzo.getContext('2d', { willReadFrequently: true });
    contexto.drawImage(imagen, 0, 0);
    const datos = contexto.getImageData(0, 0, ancho, alto);
    const original = new Uint8ClampedArray(datos.data);
    const alfa = new Uint8ClampedArray(ancho * alto);
    for (let i = 0; i < alfa.length; i++) alfa[i] = original[i * 4 + 3];
    const pesos = [[-1, -1, 1], [0, -1, 2], [1, -1, 1], [-1, 0, 2], [0, 0, 4], [1, 0, 2], [-1, 1, 1], [0, 1, 2], [1, 1, 1]];
    const vecino = (x, y) => [Math.min(ancho - 1, Math.max(0, x)), Math.min(alto - 1, Math.max(0, y))];
    for (let y = 0; y < alto; y++) {
        for (let x = 0; x < ancho; x++) {
            const i = y * ancho + x;
            if (alfa[i] === 0) continue;
            // Píxel de contorno: tiene un vecino transparente. Se promedia su color con los vecinos visibles.
            const esBorde = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
                const [nx, ny] = vecino(x + dx, y + dy);
                return alfa[ny * ancho + nx] === 0;
            });
            let suma = 0;
            let rojo = 0, verde = 0, azul = 0, pesoColor = 0;
            for (const [dx, dy, peso] of pesos) {
                const [nx, ny] = vecino(x + dx, y + dy);
                const j = ny * ancho + nx;
                suma += alfa[j] * peso;
                if (esBorde && alfa[j] > 0) {
                    const p = alfa[j] * peso;
                    rojo += original[j * 4] * p;
                    verde += original[j * 4 + 1] * p;
                    azul += original[j * 4 + 2] * p;
                    pesoColor += p;
                }
            }
            if (esBorde && pesoColor > 0) {
                datos.data[i * 4] = Math.round(rojo / pesoColor);
                datos.data[i * 4 + 1] = Math.round(verde / pesoColor);
                datos.data[i * 4 + 2] = Math.round(azul / pesoColor);
            }
            datos.data[i * 4 + 3] = Math.round(suma / 16);
        }
    }
    contexto.putImageData(datos, 0, 0);
    const suave = new Image();
    suave.src = lienzo.toDataURL('image/png');
    await suave.decode();
    return suave;
}

// Luz y humo de industrias en uso. Solo en horno de pan, fundición y parrilla. Se dibuja encima del PNG.
const EFECTOS_INDUSTRIA = {
    50: { tipo: 'horno', color: [255, 140, 40] },
    53: { tipo: 'fundicion', color: [255, 140, 40] },
    51: { tipo: 'parrilla', color: [255, 50, 30] },
    55: { tipo: 'lecheria', color: [255, 145, 35] }
};
const PUNTOS_EFECTO = {}; // tipo -> { fuego: {x, y}, humo: {x, y} } en fracciones del PNG
const HUMO_INDUSTRIA = new Map(); // id -> partículas de humo
const HUMO_PENDIENTE = []; // humo de este cuadro, dibujado al final
// Localiza el fuego (zona naranja más brillante) y el humo (centro de la parte alta) leyendo el PNG.
function prepararPuntosEfecto(tipo, imagen) {
    const ancho = imagen.naturalWidth, alto = imagen.naturalHeight;
    if (tipo === 55) {
        // Coordenadas relativas al PNG vertical: fuego en la base y vapor sobre el caldero.
        PUNTOS_EFECTO[tipo] = {
            fuego: { x: 0.5, y: 0.875 },
            humo: { x: 0.5, y: 0.645 }
        };
        return;
    }
    const lienzo = document.createElement('canvas');
    lienzo.width = ancho; lienzo.height = alto;
    const contexto = lienzo.getContext('2d', { willReadFrequently: true });
    contexto.drawImage(imagen, 0, 0);
    const datos = contexto.getImageData(0, 0, ancho, alto).data;
    const limites = medirLimitesVisibles(imagen);
    if (!limites) return;
    let fx = 0, fy = 0, peso = 0;
    if (tipo === 51) {
        // Parrilla: brillo debajo de la carne, en el tercio inferior del dibujo.
        PUNTOS_EFECTO[tipo] = {
            fuego: { x: (limites.izq + limites.der) / 2 / ancho, y: (limites.arr + limites.alto * 0.3) / alto },
            humo: null
        };
        return;
    }
    let hx = 0, hy = 0, pesoHumo = 0;
    const altoArriba = limites.arr + limites.alto * 0.2;
    for (let y = 0; y < alto; y++) {
        for (let x = 0; x < ancho; x++) {
            const i = (y * ancho + x) * 4;
            if (datos[i + 3] < 200) continue;
            const r = datos[i], g = datos[i + 1], b = datos[i + 2];
            if (r > 200 && g > 90 && g < 200 && b < 110) { fx += x; fy += y; peso++; }
            if (y < altoArriba) { hx += x; hy += y; pesoHumo++; }
        }
    }
    PUNTOS_EFECTO[tipo] = {
        fuego: peso ? { x: fx / peso / ancho, y: fy / peso / alto } : { x: 0.5, y: 0.7 },
        humo: pesoHumo ? { x: hx / pesoHumo / ancho, y: hy / pesoHumo / alto } : { x: 0.5, y: 0.05 }
    };
}
// Puntos fijos de la lechería (fracciones del PNG chibi): boca del horno y tapa superior del barril.
const PUNTOS_LECHERIA = { fuego: { x: 0.62, y: 0.87 }, humo: { x: 0.47, y: 0.07 } };
// Óvalo de fuego de la lechería: naranja con núcleo amarillo, con pulso suave.
function dibujarLlamaLecheria(px, py, ancho, pulso) {
    const radio = ancho * 0.16;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(px, py);
    ctx.scale(0.7, 1.4);
    const llama = ctx.createRadialGradient(0, 0, 0, 0, 0, radio);
    llama.addColorStop(0, `rgba(255, 235, 120, ${0.9 * pulso})`);
    llama.addColorStop(0.45, `rgba(255, 140, 40, ${0.75 * pulso})`);
    llama.addColorStop(1, 'rgba(255, 90, 20, 0)');
    ctx.fillStyle = llama;
    ctx.beginPath();
    ctx.arc(0, 0, radio, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

// Dibuja la luz y el humo de una industria con la misma geometría que dibujarSpriteCanvas.
function dibujarEfectosIndustria(industria, x, y, sprite) {
    const efecto = EFECTOS_INDUSTRIA[industria.tipo];
    const puntos = industria.tipo === 55 ? PUNTOS_LECHERIA : PUNTOS_EFECTO[industria.tipo];
    if (!efecto || !puntos) return;
    const imagen = obtenerImagenSprite(sprite.src);
    if (!imagen || !imagen.complete || !imagen.naturalWidth) return;
    const alto = TAMANO_CUADRO * (sprite.alturaVisual ?? sprite.altura);
    const ancho = imagen.naturalWidth * alto / imagen.naturalHeight;
    const dx = Math.round(x + (TAMANO_CUADRO - ancho) / 2);
    const dy = Math.round(y + TAMANO_CUADRO - alto - 4);
    const encendida = efecto.tipo === 'parrilla' ? parrillaEncendida(industria.id) : !!trabajosEstaciones[industria.id];
    const esLecheria = efecto.tipo === 'lecheria';
    const ahora = Date.now();
    const particulas = HUMO_INDUSTRIA.get(industria.id) ?? [];

    // Si la estación está inactiva, no se ve ni fuego ni humo (la lechería incluida).
    if (!encendida) {
        HUMO_INDUSTRIA.delete(industria.id);
        return;
    }

    if (puntos.humo) {
        // Compacta el mismo arreglo y elimina partículas vencidas sin crear arreglos temporales.
        let cantidadVivas = 0;
        for (let i = 0; i < particulas.length; i++) {
            const particula = particulas[i];
            if (ahora - particula.nace < 3200) {
                particulas[cantidadVivas++] = particula;
            }
        }
        particulas.length = cantidadVivas;

        if (encendida && particulas.length < 20 &&
            (!particulas.length || ahora - particulas[particulas.length - 1].nace > 220)) {
            particulas.push({ nace: ahora, fase: Math.random() * Math.PI * 2 });
        }

        if (particulas.length) HUMO_INDUSTRIA.set(industria.id, particulas);
        else HUMO_INDUSTRIA.delete(industria.id);
    }

    // El fuego solo aparece mientras existe una receta en progreso.
    if (encendida) {
        const pulso = 0.72 + 0.28 * Math.sin(ahora / 360);
        const px = dx + puntos.fuego.x * ancho;
        const py = dy + puntos.fuego.y * alto;

        if (esLecheria) {
            dibujarLlamaLecheria(px, py, ancho, pulso);
        } else {
            ctx.save();
            const [r, g, b] = efecto.color;
            const radio = ancho * (efecto.tipo === 'parrilla' ? 0.38 : 0.45);
            ctx.globalCompositeOperation = 'lighter';
            const luz = ctx.createRadialGradient(px, py, 0, px, py, radio);
            luz.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${0.95 * pulso})`);
            luz.addColorStop(0.5, `rgba(${r}, ${g}, ${b}, ${0.5 * pulso})`);
            luz.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
            ctx.fillStyle = luz;
            ctx.fillRect(px - radio, py - radio, radio * 2, radio * 2);
            ctx.restore();
        }
    }

    if (efecto.tipo === 'parrilla' || !puntos.humo || !particulas.length) return;
    // El humo se dibuja al final del cuadro, incluso si la lechería acaba de detenerse.
    HUMO_PENDIENTE.push({
        x: dx + puntos.humo.x * ancho,
        y: dy + puntos.humo.y * alto,
        particulas,
        // La lechería usa gris medio: el gris claro se pierde sobre la nieve.
        // Color fijo por bocanada: si cambia con la vida se forma una nube gris marcada al final.
        color: efecto.tipo === 'lecheria' ? [170, 170, 170] : [205, 205, 205],
        transformacion: ctx.getTransform()
    });
}
// Dibuja el humo encima de todo (incluidos los temporizadores). Sube alto y se desvanece.
function dibujarHumoPendiente() {
    const ahora = Date.now();
    HUMO_PENDIENTE.forEach(humo => {
        ctx.save();
        ctx.setTransform(humo.transformacion);
        ctx.globalAlpha = 1;
        const color = humo.color.join(', ');
        humo.particulas.forEach(p => {
            const vida = (ahora - p.nace) / 3200;
            if (vida < 0 || vida >= 1) return;
            // Curva que vale 0 al nacer y al desaparecer: la bocanada se funde sin parpadear ni dejar borde.
            const alfa = Math.sin(Math.PI * vida) * Math.sin(Math.PI * vida) * 0.5;
            const cx = humo.x + Math.sin(vida * 4 + (p.fase ?? 0)) * 3;
            const cy = humo.y - vida * 40;
            const radio = 6 + vida * 8;
            const bocanada = (x, y, r) => {
                const degradado = ctx.createRadialGradient(x, y, 0, x, y, r);
                degradado.addColorStop(0, `rgba(${color}, ${alfa})`);
                degradado.addColorStop(1, `rgba(${color}, 0)`);
                ctx.fillStyle = degradado;
                ctx.beginPath();
                ctx.arc(x, y, r, 0, Math.PI * 2);
                ctx.fill();
            };
            bocanada(cx, cy, radio);
            bocanada(cx - radio * 0.6, cy + radio * 0.25, radio * 0.8);
            bocanada(cx + radio * 0.6, cy + radio * 0.2, radio * 0.85);
        });
        ctx.restore();
    });
    HUMO_PENDIENTE.length = 0;
}

// Halo pre-renderizado a la resolución original del PNG, para que siga nítido al hacer zoom.
// Se calcula una vez; en cada cuadro solo se dibuja escalado (sin volver a aplicar filtros).
const NFT_HALO = {};
const PADDING_HALO_FUENTE = 16;
function prepararHaloNFT(tipo, imagen, altura) {
    const pad = PADDING_HALO_FUENTE;
    const escala = TAMANO_CUADRO * altura / imagen.naturalHeight;
    const k = 1 / escala; // 1 px de pantalla equivale a k px del PNG original
    const lienzo = document.createElement('canvas');
    lienzo.width = imagen.naturalWidth + pad * 2;
    lienzo.height = imagen.naturalHeight + pad * 2;
    const contexto = lienzo.getContext('2d');
    contexto.filter = `${filtroNFT(NFT_COLOR[NFTS[tipo - TIPO_BASE_NFT].id]).replace(/(\d+)px/g, (_, n) => `${n * k}px`)}`;
    contexto.drawImage(imagen, pad, pad);
    NFT_HALO[tipo] = { lienzo, altura, pad };
}
// Dibuja un NFT con su halo, en la misma posición que dibujarSpriteCanvas.
function dibujarNFTHalo(tipo, x, y) {
    const { lienzo, altura, pad } = NFT_HALO[tipo];
    const alto = TAMANO_CUADRO * altura;
    const escala = alto / (lienzo.height - pad * 2);
    const ancho = (lienzo.width - pad * 2) * escala;
    const drawX = Math.round(x + (TAMANO_CUADRO - ancho) / 2);
    const drawY = Math.round(y + TAMANO_CUADRO - alto - 4);
    const suavizadoAnterior = ctx.imageSmoothingEnabled;
    const calidadAnterior = ctx.imageSmoothingQuality;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(lienzo, drawX - pad * escala, drawY - pad * escala, lienzo.width * escala, lienzo.height * escala);
    ctx.imageSmoothingEnabled = suavizadoAnterior;
    ctx.imageSmoothingQuality = calidadAnterior;
}

// Altura visible media de los animales de granja, en casillas.
function alturaVisibleAnimalesGranja() {
    const alturas = Object.values(SPRITES_ANIMALES).map(sprite => {
        const imagen = obtenerImagenSprite(sprite.src);
        if (!imagen || !imagen.complete || !imagen.naturalWidth) return null;
        const limites = medirLimitesVisibles(imagen);
        return limites ? sprite.altura * limites.alto / imagen.naturalHeight : null;
    }).filter(altura => altura !== null);
    return alturas.length ? alturas.reduce((suma, altura) => suma + altura, 0) / alturas.length : ALTURA_NFT_TIERRA;
}

function prepararNFTs() {
    Object.keys(EFECTOS_INDUSTRIA).forEach(tipo => {
        const sprite = SPRITES_POR_TIPO[tipo];
        const imagen = sprite && obtenerImagenSprite(sprite.src);
        if (imagen && imagen.complete && imagen.naturalWidth) prepararPuntosEfecto(Number(tipo), imagen);
    });
    const alturaAnimal = alturaVisibleAnimalesGranja();
    NFTS.forEach(nft => {
        const imagen = obtenerImagenSprite(RUTA_NFT(nft));
        if (!imagen || !imagen.complete || !imagen.naturalWidth) return;
        const limites = medirLimitesVisibles(imagen);
        if (!limites) return;
        const sprite = SPRITES_POR_TIPO[TIPO_NFT[nft.id]];
        NFT_COLOR[nft.id] = COLOR_NFT_FIJO[nft.id] ?? colorBrillanteNFT(imagen);
        const objetivo = NFT_ANIMALES.has(nft.id) ? alturaAnimal * FACTOR_NFT_ANIMAL : ALTURA_NFT_DECORACION;
        sprite.altura = Math.min(
            objetivo * imagen.naturalHeight / limites.alto,
            ANCHO_MAXIMO_NFT * imagen.naturalHeight / limites.ancho
        );
        prepararHaloNFT(TIPO_NFT[nft.id], imagen, sprite.altura);
        const lienzo = document.createElement('canvas');
        lienzo.width = limites.ancho;
        lienzo.height = limites.alto;
        lienzo.getContext('2d').drawImage(imagen, limites.izq, limites.arr, limites.ancho, limites.alto, 0, 0, limites.ancho, limites.alto);
        NFT_RECORTE[nft.id] = { url: lienzo.toDataURL(), ancho: limites.ancho, alto: limites.alto };
    });
}
const SPRITES_ANIMALES = {
    gallina: { src: 'assets/gallina.png', fallback: '🐔', altura: 0.8, huella: { anchoImagen: 308, altoImagen: 432, izq: 43, arr: 123, der: 266, aba: 372 } },
    vaca: { src: 'assets/vaquita_nueva.png', fallback: '🐄', altura: 0.8, huella: { anchoImagen: 307, altoImagen: 432, izq: 25, arr: 114, der: 268, aba: 373 } },
    cerdo: { src: 'assets/cerdo.png', fallback: '🐖', altura: 0.8, huella: { anchoImagen: 307, altoImagen: 432, izq: 47, arr: 142, der: 277, aba: 372 } }
};
const IMAGENES_SPRITES = new Map();
function obtenerImagenSprite(src) {
    if (!IMAGENES_SPRITES.has(src)) {
        const imagen = new Image();
        imagen.onerror = () => { imagen.dataset.failed = 'true'; };
        imagen.src = src;
        IMAGENES_SPRITES.set(src, imagen);
    }
    return IMAGENES_SPRITES.get(src);
}

function dibujarMolinoCanvas(x, y) {
    const sprite = SPRITES_POR_TIPO[54];
    dibujarSpriteCanvas(sprite.src, x, y, sprite.altura, sprite.fallback);
}

function dibujarMinaCanvas(sprite, x, y, alpha = 1) {
    const imagen = obtenerImagenSprite(sprite.src);
    if (!imagen || !imagen.complete || !imagen.naturalWidth) {
        if (sprite.fallback) {
            ctx.font = '24px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(sprite.fallback, x + TAMANO_CUADRO / 2, y + TAMANO_CUADRO / 2);
        }
        return;
    }
    // Todas las minas usan una caja de dibujo común: los estados vacío/lleno
    // nunca cambian de tamaño aunque sus PNG difieran un píxel de ancho.
    // Escala visual +20 %: solo cambia el dibujo; la base sigue anclada al suelo y la colisión no cambia.
    const alto = TAMANO_CUADRO * 2 * 1.2;
    const ancho = alto * (imagen.naturalWidth / imagen.naturalHeight);
    const drawX = x + (TAMANO_CUADRO - ancho) / 2;
    const drawY = y + TAMANO_CUADRO - alto - 4;
    const alphaAnterior = ctx.globalAlpha;
    const suavizadoAnterior = ctx.imageSmoothingEnabled;
    const filtroAnterior = ctx.filter;
    ctx.globalAlpha *= alpha;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.filter = 'none';
    ctx.drawImage(imagen, Math.round(drawX), Math.round(drawY), Math.round(ancho), Math.round(alto));
    ctx.globalAlpha = alphaAnterior;
    ctx.imageSmoothingEnabled = suavizadoAnterior;
    ctx.filter = filtroAnterior;
}

function dibujarSpriteCanvas(src, x, y, alturaRelativa, fallback, alpha = 1, filtro = 'none') {
    const imagen = obtenerImagenSprite(src);
    if (imagen && imagen.complete && imagen.naturalWidth > 0) {
        const alto = TAMANO_CUADRO * alturaRelativa;
        const escala = alto / imagen.naturalHeight;
        const ancho = imagen.naturalWidth * escala;
        const alphaAnterior = ctx.globalAlpha;
        ctx.globalAlpha *= alpha;
        const drawY = y + TAMANO_CUADRO - alto - 4;
        // Coordenadas enteras: evita líneas cortadas o borrosas en los bordes del sprite.
        // Suavizado de alta calidad: los bordes del PNG no quedan dentados al escalarlo.
        const suavizadoAnterior = ctx.imageSmoothingEnabled;
        const filtroAnterior = ctx.filter;
        ctx.filter = filtro;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(imagen, Math.round(x + (TAMANO_CUADRO - ancho) / 2), Math.round(drawY), Math.round(ancho), Math.round(alto));
        ctx.imageSmoothingEnabled = suavizadoAnterior;
        ctx.filter = filtroAnterior;
        ctx.globalAlpha = alphaAnterior;
    } else if (fallback) {
        const alphaAnterior = ctx.globalAlpha;
        ctx.globalAlpha *= alpha;
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(fallback, x + TAMANO_CUADRO / 2, y + TAMANO_CUADRO / 2);
        ctx.globalAlpha = alphaAnterior;
    }
}

// Se conserva el spritesheet en su resolución original. Cada mesa recorta
// directamente su fotograma al dibujarlo y aplica un solo escalado en el canvas.
let CACHE_MESA_CARPINTERIA = null;

function prepararFotogramasMesaCarpinteria(imagen, sprite) {
    const alto = TAMANO_CUADRO * sprite.altura;
    const ancho = 307 * (alto / 432);
    const anchoDestino = Math.round(ancho);
    const altoDestino = Math.round(alto);
    const anchoFotograma = imagen.naturalWidth / 5;

    if (
        CACHE_MESA_CARPINTERIA?.imagen === imagen &&
        CACHE_MESA_CARPINTERIA.ancho === anchoDestino &&
        CACHE_MESA_CARPINTERIA.alto === altoDestino &&
        CACHE_MESA_CARPINTERIA.anchoFotograma === anchoFotograma
    ) {
        return CACHE_MESA_CARPINTERIA;
    }

    CACHE_MESA_CARPINTERIA = {
        imagen,
        anchoFotograma,
        altoFotograma: imagen.naturalHeight,
        ancho: anchoDestino,
        alto: altoDestino
    };
    return CACHE_MESA_CARPINTERIA;
}

// La mesa usa una sola tira horizontal con cinco fotogramas: reposo y cuatro etapas del martillo.
function dibujarMesaCarpinteria(industria, x, y, sprite) {
    const imagen = obtenerImagenSprite('assets/industrias/mesa_carpinteria_nueva_spritesheet.png');
    const trabajoActivo = !!trabajosEstaciones[industria.id];
    const fotograma = trabajoActivo
        ? 1 + (Math.floor(Date.now() / 400) % 4)
        : 0;

    if (!imagen || !imagen.complete || !imagen.naturalWidth || !imagen.naturalHeight) {
        dibujarSpriteCanvas(sprite.src, x, y, sprite.altura, sprite.fallback);
        return;
    }

    const cache = prepararFotogramasMesaCarpinteria(imagen, sprite);
    const drawX = Math.round(x + (TAMANO_CUADRO - cache.ancho) / 2);
    const drawY = Math.round(y + TAMANO_CUADRO - cache.alto - 4);

    // Recorte desde el PNG original: se evita el preescalado que emborronaba los detalles.
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(
        cache.imagen,
        fotograma * cache.anchoFotograma, 0, cache.anchoFotograma, cache.altoFotograma,
        drawX, drawY, cache.ancho, cache.alto
    );
    ctx.restore();
}
function crearImagenSprite(src, fallback, alt, className = 'sprite-ui') {
    const imagen = document.createElement('img');
    imagen.alt = alt;
    imagen.className = className;
    imagen.onerror = () => {
        const reserva = document.createElement('span');
        reserva.className = `${className} sprite-ui-fallback`;
        reserva.textContent = fallback;
        reserva.setAttribute('aria-label', alt);
        imagen.replaceWith(reserva);
    };
    imagen.src = src;
    return imagen;
}

document.querySelectorAll('img.sprite-ui[data-fallback]').forEach(imagen => {
    imagen.onerror = () => {
        const reserva = document.createElement('span');
        reserva.className = `${imagen.className} sprite-ui-fallback`;
        reserva.textContent = imagen.dataset.fallback;
        reserva.setAttribute('aria-label', imagen.alt);
        imagen.replaceWith(reserva);
    };
    if (imagen.complete && imagen.naturalWidth === 0) imagen.onerror();
});

// Notificación del juego: verde si es algo positivo (mensajes que empiezan con ¡), rojo si es una advertencia.
function notificar(mensaje) {
    const contenedor = document.getElementById('notificaciones');
    const aviso = document.createElement('div');
    aviso.className = mensaje.startsWith('¡') ? 'notificacion notificacion-positiva' : 'notificacion notificacion-negativa';
    aviso.textContent = mensaje;
    contenedor.appendChild(aviso);
    setTimeout(() => aviso.classList.add('salir'), 3500);
    setTimeout(() => aviso.remove(), 4000);
}

// Pregunta de sí o no dentro del juego. Devuelve true si el jugador acepta y false si cancela.
function preguntar(mensaje) {
    return new Promise(resolver => {
        const modal = document.getElementById('modal-confirmacion');
        const botonAceptar = document.getElementById('confirmacion-aceptar');
        const botonCancelar = document.getElementById('confirmacion-cancelar');
        document.getElementById('confirmacion-texto').textContent = mensaje;

        const responder = (respuesta) => {
            modal.style.display = 'none';
            botonAceptar.onclick = null;
            botonCancelar.onclick = null;
            resolver(respuesta);
        };
        botonAceptar.onclick = () => responder(true);
        botonCancelar.onclick = () => responder(false);
        modal.style.display = 'block';
    });
}

const DPR = window.devicePixelRatio || 1;
let anchoVista = window.innerWidth;
let altoVista = window.innerHeight;
// El canvas usa píxeles reales del dispositivo para verse nítido; el juego sigue trabajando en píxeles CSS.
function ajustarCanvas() {
    anchoVista = window.innerWidth;
    altoVista = window.innerHeight;
    canvas.width = Math.round(anchoVista * DPR);
    canvas.height = Math.round(altoVista * DPR);
    canvas.style.width = anchoVista + 'px';
    canvas.style.height = altoVista + 'px';
}
ajustarCanvas();
window.addEventListener('resize', ajustarCanvas);


const TAMANO_CUADRO = 64;

let estado = {
    dinero: 100,
    pow: 0,
    energia: 1000,
    energiaMaxima: 1000,
    madera: 0,
    carbon: 0,
    metal: 0,
    hierro: 0,
    cobre: 0,
    oro: 0,
    ingoteMetal: 0,
    ingoteHierro: 0,
    ingoteCobre: 0,
    ingoteOro: 0,
    manzana: 0,
    banano: 0,
    arandano: 0,
    coco: 0,
    miel: 0,
    parcelas: 2,
    semillasTrigo: 4,
    semillasZanahoria: 4,
    semillasLechuga: 0,
    semillasTomate: 0,
    semillasPepino: 0,
    semillasMaiz: 4,
    semillasArroz: 0,
    semillasOregano: 0,
    semillasFresa: 0,
    semillasCanaAzucar: 0,
    semillasCalabaza: 0,
    semillasCebolla: 0,
    trigo: 0,
    zanahoria: 0,
    lechuga: 0,
    tomate: 0,
    pepino: 0,
    arroz: 0,
    oregano: 0,
    fresa: 0,
    canaAzucar: 0,
    calabaza: 0,
    cebolla: 0,
    pan: 0,
    tablas: 0,
    vigaMetal: 0, tornillosMetal: 0,
    vigaHierro: 0, tornillosHierro: 0,
    vigaCobre: 0, tornillosCobre: 0,
    vigaOro: 0, tornillosOro: 0,
    puenteExpansion1: 0, puenteExpansion2: 0, puenteExpansion3: 0, puenteExpansion4: 0, puenteExpansion5: 0,
    puenteExpansion6: 0, puenteExpansion7: 0, puenteExpansion8: 0, puenteExpansion9: 0, puenteExpansion10: 0,
    comidaGallina: 0,
    comidaCerdo: 0,
    comidaVaca: 0,
    comederoGallina: 0, comederoVaca: 0, comederoCerdo: 0,
    cofreMadera: 0,
    espantapajaro: 0,
    harina: 0,
    azucar: 0,
    masa: 0,
    mantequilla: 0,
    queso: 0,
    yogurt: 0,
    lecherias: 0,
    prensas: 0,
    licuadoras: 0,
    conservas: 0,
    aceiteMaiz: 0,
    aceiteOliva: 0,
    aderezo: 0,
    salsa: 0,
    aceituna: 0,
    avena: 0,
    cafe: 0,
    carneVerduras: 0,
    carneSalsaTomate: 0,
    panMaiz: 0,
    panCalabaza: 0,
    empanadasCerdo: 0,
    pizzaCerdoMaiz: 0,
    cajaReforzada: 0,
    bancoReforzado: 0,
    estanteriaHierro: 0,
    armarioCobre: 0,
    placaMetal: 0,
    placaHierro: 0,
    placaCobre: 0,
    placaOro: 0,
    harinaMaiz: 0,
    harinaAvena: 0,
    yogurtMiel: 0,
    cremaQueso: 0,
    avenaCremosa: 0,
    mermeladaArandano: 0,
    mermeladaMango: 0,
    encurtidoCebolla: 0,
    batidoBananoCoco: 0,
    batidoManzanaMiel: 0,
    batidoMangoArandano: 0,
    mango: 0,
    pollo: 0,
    semillasAvena: 0,
    semillasCafe: 0,
    recetasDistintas: 0,
    recetarioNivel: 1,
    nftPollo: 0,
    maiz: 0,
    huevo: 0,
    leche: 0,
    carne: 0,
    animalesEnMochila: { gallina: 1, vaca: 1, cerdo: 1 },
    nivel: 1,
    xp: 0,
    hornos: 1,
    parrillas: 1,
    mesas: 1,
    fundiciones: 1,
    pedidosEntregados: 0,
    hambre: 100,
    sed: 100,
    personajePideAgua: false,
    pideComida: false,
    ultimaNecesidades: 0,
    pozos: 1,
    vasoLleno: 0
};
// Cada platillo es un producto más del inventario; se inicializa en 0 para que se guarde y se cargue.
RECETAS_COCINA.forEach(receta => { estado[receta.id] = 0; });
NFTS.forEach(nft => { estado[`nft_${nft.id}`] = 0; });
RECETAS_COCINA.forEach(receta => {
    estado[`cocinada_${receta.id}`] = 0;
    if (receta.secreta) estado[`descubierta_${receta.id}`] = 0;
});

const habilidadesJugador = {
    agricultura: { nivel: 1, xp: 0 },
    tala: { nivel: 1, xp: 0 },
    mineria: { nivel: 1, xp: 0 },
    cocina: { nivel: 1, xp: 0 },
    carpinteria: { nivel: 1, xp: 0 },
    ganaderia: { nivel: 1, xp: 0 },
    fruticultura: { nivel: 1, xp: 0 }
};

const cultivosMapa = {
    trigo: { creciendo: 10, listo: 11 },
    zanahoria: { creciendo: 20, listo: 21 },
    lechuga: { creciendo: 30, listo: 31 },
    tomate: { creciendo: 32, listo: 33 },
    pepino: { creciendo: 34, listo: 35 },
    maiz: { creciendo: 36, listo: 37 },
    arroz: { creciendo: 38, listo: 39 },
    oregano: { creciendo: 40, listo: 41 },
    fresa: { creciendo: 42, listo: 43 },
    canaAzucar: { creciendo: 44, listo: 45 },
    calabaza: { creciendo: 46, listo: 47 },
    cebolla: { creciendo: 48, listo: 49 },
    avena: { creciendo: 83, listo: 84 },
    cafe: { creciendo: 85, listo: 86 }
};
const cultivoCreciendoPorId = Object.fromEntries(
    Object.entries(cultivosMapa).map(([tipo, ids]) => [ids.creciendo, tipo])
);
const cultivoListoPorId = Object.fromEntries(
    Object.entries(cultivosMapa).map(([tipo, ids]) => [ids.listo, tipo])
);

const objetosEquipables = [
    { id: 'mover', nombre: 'Mover', sprite: 'assets/herramientas/herramienta_mover.png', tipo: 'herramienta' },
    { id: 'pico', nombre: 'Pico', sprite: 'assets/herramientas/herramienta_pico.png', tipo: 'herramienta' },
    { id: 'hacha', nombre: 'Hacha', sprite: 'assets/herramientas/herramienta_hacha.png', tipo: 'herramienta' },
    { id: 'cesta', nombre: 'Cesta', sprite: 'assets/herramientas/herramienta_cesta.png', tipo: 'herramienta' },
    { id: 'regadera', nombre: 'Regadera', sprite: 'assets/herramientas/herramienta_regadera.png', tipo: 'herramienta' },
    { id: 'tijera', nombre: 'Tijera', sprite: 'assets/herramientas/herramienta_tijera.png', tipo: 'herramienta' },
    { id: 'parcela', nombre: 'Parcela', icono: '🟫', sprite: 'assets/cultivos/parcela_seca_2.png', tipo: 'inventario', estado: 'parcelas', contador: 'txt-parcelas' },
    { id: 'horno', nombre: 'Horno de pan', icono: '🍞', sprite: 'assets/horno_pan.png', tipo: 'inventario', estado: 'hornos', contador: 'txt-hornos' },
    { id: 'parrilla', nombre: 'Parrilla', icono: '🍖', sprite: 'assets/parrilla.png', tipo: 'inventario', estado: 'parrillas', contador: 'txt-parrillas' },
    { id: 'mesa', nombre: 'Mesa de carpintería', icono: '🪚', sprite: 'assets/mesa_carpinteria.png', tipo: 'inventario', estado: 'mesas', contador: 'txt-mesas' },
    { id: 'fundicion', nombre: 'Fundición', icono: '🏭', sprite: 'assets/fundicion.png', tipo: 'inventario', estado: 'fundiciones', contador: 'txt-fundiciones' },
    { id: 'pozo', nombre: 'Pozo de agua', icono: '🪣', sprite: 'assets/industrias/pozo_chibi_v2.png', tipo: 'inventario', estado: 'pozos', contador: 'txt-pozos' },
    { id: 'vaso', nombre: 'Vaso', sprite: 'assets/herramientas/herramienta_vaso.png', tipo: 'herramienta' },
    { id: 'pala', nombre: 'Pala', icono: '🪏', tipo: 'herramienta' },
    { id: 'lecheria', nombre: 'Lechería', icono: '🧀', sprite: 'assets/industrias/lecheria_vertical_chibi.png', tipo: 'inventario', estado: 'lecherias', contador: 'txt-lecherias' },
    { id: 'prensa', nombre: 'Prensa', icono: '🫒', sprite: 'assets/industrias/maquina_aceite_chibi.png', tipo: 'inventario', estado: 'prensas', contador: 'txt-prensas' },
    { id: 'licuadora', nombre: 'Licuadora', icono: '🥤', sprite: 'assets/industrias/licuadora_nueva.png', tipo: 'inventario', estado: 'licuadoras', contador: 'txt-licuadoras' },
    { id: 'conserva', nombre: 'Conserva', icono: '🫙', sprite: 'assets/conserva.png', tipo: 'inventario', estado: 'conservas', contador: 'txt-conservas' },
    { id: 'cofreMadera', nombre: 'Cofre de madera', icono: '📦', sprite: 'assets/industrias/cofre_madera_chibi.png', tipo: 'inventario', estado: 'cofreMadera' },
    { id: 'comidaGallina', nombre: ESTACIONES.comidas.comidaGallina.nombre, sprite: ESTACIONES.comidas.comidaGallina.sprite, tipo: 'inventario', estado: 'comidaGallina' },
    { id: 'comidaCerdo', nombre: ESTACIONES.comidas.comidaCerdo.nombre, sprite: ESTACIONES.comidas.comidaCerdo.sprite, tipo: 'inventario', estado: 'comidaCerdo' },
    { id: 'comidaVaca', nombre: ESTACIONES.comidas.comidaVaca.nombre, sprite: ESTACIONES.comidas.comidaVaca.sprite, tipo: 'inventario', estado: 'comidaVaca' }
];
// Comederos: se equipan en la hotbar como cualquier objeto de mochila y se colocan con el mismo flujo de las industrias.
Object.values(COMEDEROS).forEach(c => objetosEquipables.push({ id: c.herramienta, nombre: c.nombre, icono: c.icono, tipo: 'inventario', estado: c.herramienta }));
// Espantapájaros: se compra en la tienda y solo se coloca dentro de la land de la expansión 3 (ver colocarIndustria).
objetosEquipables.push({ id: 'espantapajaro', nombre: 'Espantapájaros', icono: '🌾', tipo: 'inventario', estado: 'espantapajaro' });
NFTS.forEach(nft => objetosEquipables.push({ id: `nft_${nft.id}`, nombre: nft.nombre, icono: nft.icono, tipo: 'inventario', estado: `nft_${nft.id}`, nftId: nft.id, sprite: RUTA_NFT(nft) }));
// Receta de la mesa de carpintería para cada comedero (usa madera).
function recetasComederos() {
    return Object.values(COMEDEROS).map(c => ({
        id: c.herramienta,
        nombre: c.nombre,
        icono: c.icono,
        ingredientes: { madera: c.recetaMadera },
        salida: { [c.herramienta]: 1 },
        duracion: c.duracionMinutos * MINUTO
    }));
}
// Nombre de archivo de cada cultivo en assets/cultivos (sin fondo, lienzo 256x256).
const ARCHIVO_CULTIVO = { canaAzucar: 'cana_azucar' };
Object.entries(CULTIVOS).forEach(([tipo, cultivo]) => {
    const tipoTitulo = tipo[0].toUpperCase() + tipo.slice(1);
    const tipoId = tipo.replace(/[A-Z]/g, letra => `-${letra.toLowerCase()}`);
    objetosEquipables.push({
        id: tipo,
        nombre: `Semilla de ${cultivo.nombre.toLowerCase()}`,
        sprite: `assets/cultivos/saquito_${ARCHIVO_CULTIVO[tipo] || tipo}.png`,
        esSemilla: true,
        tipo: 'inventario',
        estado: `semillas${tipoTitulo}`,
        contador: tipo === 'trigo' ? 'txt-seeds-wheat' :
            tipo === 'zanahoria' ? 'txt-seeds-carrot' : `txt-seeds-${tipoId}`
    });
});
const recursosMochila = [
    { nombre: 'Trigo', icono: '🌾', sprite: 'assets/cultivos/cultivo_trigo_listo.png', id: 'txt-wheat', estado: 'trigo' },
    { nombre: 'Zanahoria', icono: '🥕', sprite: 'assets/cultivos/cultivo_zanahoria_listo.png', id: 'txt-carrot', estado: 'zanahoria' },
    { nombre: 'Madera', icono: '🌲', id: 'txt-wood', estado: 'madera' },
    { nombre: 'Carbón', icono: '🪨', id: 'txt-charcoal', estado: 'carbon' },
    { nombre: 'Metal', icono: '⛏️', id: 'txt-metal', estado: 'metal' },
    { nombre: 'Hierro', icono: '⚫', id: 'txt-iron', estado: 'hierro' },
    { nombre: 'Cobre', icono: '🟤', id: 'txt-copper', estado: 'cobre' },
    { nombre: 'Oro', icono: '🟡', id: 'txt-gold', estado: 'oro' },
    { nombre: 'Lingote Metal', icono: '🔩', id: 'txt-ingot-metal', estado: 'ingoteMetal' },
    { nombre: 'Lingote Hierro', icono: '⚙️', id: 'txt-ingot-iron', estado: 'ingoteHierro' },
    { nombre: 'Lingote Cobre', icono: '🔔', id: 'txt-ingot-copper', estado: 'ingoteCobre' },
    { nombre: 'Lingote Oro', icono: '🏆', id: 'txt-ingot-gold', estado: 'ingoteOro' },
    { nombre: 'Manzana', icono: '🍎', id: 'txt-apple', estado: 'manzana' },
    { nombre: 'Banano', icono: '🍌', id: 'txt-banana', estado: 'banano' },
    { nombre: 'Arándano', icono: '🫐', id: 'txt-blueberry', estado: 'arandano' },
    { nombre: 'Coco', icono: '🥥', id: 'txt-coconut', estado: 'coco' },
    { nombre: 'Aceituna', icono: '🫒', id: 'txt-aceituna', estado: 'aceituna' },
    { nombre: 'Miel', icono: '🍯', id: 'txt-honey', estado: 'miel' },
    { nombre: 'Comida de Gallina', sprite: ESTACIONES.comidas.comidaGallina.sprite, id: 'txt-comida-gallina', estado: 'comidaGallina' },
    { nombre: 'Comida de Cerdo', sprite: ESTACIONES.comidas.comidaCerdo.sprite, id: 'txt-comida-cerdo', estado: 'comidaCerdo' },
    { nombre: 'Comida de Vaca', sprite: ESTACIONES.comidas.comidaVaca.sprite, id: 'txt-comida-vaca', estado: 'comidaVaca' },
    { nombre: 'Maíz', icono: '🌽', sprite: 'assets/cultivos/cultivo_maiz_listo.png', id: 'txt-maiz', estado: 'maiz' },
    { nombre: 'Pan', icono: '🍞', id: 'txt-bread', estado: 'pan' },
    { nombre: 'Harina', icono: '🥣', id: 'txt-harina', estado: 'harina' },
    { nombre: 'Masa', icono: '🫓', id: 'txt-masa', estado: 'masa' },
    { nombre: 'Mantequilla', icono: '🧈', id: 'txt-mantequilla', estado: 'mantequilla' },
    { nombre: 'Queso', icono: '🧀', id: 'txt-queso', estado: 'queso' },
    { nombre: 'Yogur', icono: '🍶', id: 'txt-yogurt', estado: 'yogurt' },
    { nombre: 'Aceite de maíz', icono: '🫗', id: 'txt-aceite-maiz', estado: 'aceiteMaiz' },
    { nombre: 'Aceite de oliva', icono: '🫒', id: 'txt-aceite-oliva', estado: 'aceiteOliva' },
    { nombre: 'Aderezo', icono: '🥫', id: 'txt-aderezo', estado: 'aderezo' },
    { nombre: 'Salsa de tomate', icono: '🍅', id: 'txt-salsa', estado: 'salsa' },
    { nombre: 'Mango', icono: '🥭', id: 'txt-mango', estado: 'mango' },
    { nombre: 'Pollo', icono: '🍗', id: 'txt-pollo', estado: 'pollo' },
    { nombre: 'Azúcar', icono: '🍬', id: 'txt-azucar', estado: 'azucar' },
    { nombre: 'Tablas', icono: '🪵', id: 'txt-planks', estado: 'tablas' },
    { nombre: 'Viga de Metal', icono: '🔩', id: 'txt-viga-metal', estado: 'vigaMetal' },
    { nombre: 'Tornillos de Metal', icono: '⚙️', id: 'txt-tornillos-metal', estado: 'tornillosMetal' },
    { nombre: 'Viga de Hierro', icono: '🔩', id: 'txt-viga-hierro', estado: 'vigaHierro' },
    { nombre: 'Tornillos de Hierro', icono: '⚙️', id: 'txt-tornillos-hierro', estado: 'tornillosHierro' },
    { nombre: 'Viga de Cobre', icono: '🔩', id: 'txt-viga-cobre', estado: 'vigaCobre' },
    { nombre: 'Tornillos de Cobre', icono: '⚙️', id: 'txt-tornillos-cobre', estado: 'tornillosCobre' },
    { nombre: 'Viga de Oro', icono: '🔩', id: 'txt-viga-oro', estado: 'vigaOro' },
    { nombre: 'Tornillos de Oro', icono: '⚙️', id: 'txt-tornillos-oro', estado: 'tornillosOro' },
    ...Array.from({ length: 10 }, (_, i) => ({ nombre: `Puente de madera ${i + 1}`, icono: '🪵', id: `txt-puente-${i + 1}`, estado: `puenteExpansion${i + 1}` }))
];
Object.entries(CULTIVOS).forEach(([tipo, cultivo]) => {
    if (recursosMochila.some(recurso => recurso.estado === tipo)) return;
    const tipoId = tipo.replace(/[A-Z]/g, letra => `-${letra.toLowerCase()}`);
    recursosMochila.push({
        nombre: cultivo.nombre,
        icono: cultivo.icono,
        sprite: `assets/cultivos/cultivo_${ARCHIVO_CULTIVO[tipo] || tipo}_listo.png`,
        id: `txt-${tipoId}`,
        estado: tipo
    });
});
RECETAS_COCINA.forEach(receta => {
    recursosMochila.push({
        nombre: receta.nombre,
        icono: receta.icono,
        id: `txt-plato-${receta.id}`,
        estado: receta.id
    });
});
Object.entries(ANIMALES).forEach(([tipo, animal]) => {
    objetosEquipables.push({
        id: `animal-${tipo}`,
        nombre: animal.nombre,
        icono: animal.icono,
        tipo: 'animal',
        animalTipo: tipo
    });
});
recursosMochila.push({ nombre: 'Vaso con agua', icono: '💧', id: 'txt-vaso-lleno', estado: 'vasoLleno' });
const hotbar = [null, null, null, null, null];
const hotbarDirecto = [null, null, null, null, null];
let animalesEnMapa = [];
const comidaPorAnimal = {
    gallina: 'comidaGallina',
    cerdo: 'comidaCerdo',
    vaca: 'comidaVaca'
};

// Área del mundo: incluye el anillo de expansiones alrededor de la land inicial (puede tener coordenadas negativas).
const MAPA_ORIGEN_X = -12;
const MAPA_ORIGEN_Y = -204;
const MAPA_ANCHO = 1572;
const MAPA_ALTO = 1176;
// Desplazamiento de dibujo: convierte coordenadas del mundo a píxeles de la pantalla.
function desplazamientoMapa() {
    return {
        x: Math.round((anchoVista - MAPA_ANCHO) / 2) - MAPA_ORIGEN_X,
        y: Math.round((altoVista - MAPA_ALTO) / 2) + 30 - MAPA_ORIGEN_Y
    };
}
const FILAS_LEGADAS = 12;
const COLUMNAS_LEGADAS = 20;

let mapaLegado = null;
// Parcelas libres: id, x (centro), y (base), tamaño 64x64. El cultivo se guarda por id de parcela.
let parcelas = [];
let cultivoEnParcela = {};
// Industrias (horno, parrilla, mesa, fundición, lechería, prensa, licuadora, conserva) en posición libre.
let industrias = [];
// Todas las entidades del mundo se guardan en coordenadas; no hay entidades ocupando celdas.
let libres = [];
const TIPOS_LIBRES = [2, 3, 60, 61, 62, 63, 64, 65, 66, 68, 70, 71, 72, 73, 74, 75, 76, 78, 79, 80, 81, 82, 87, 89, 91, 54, 90, 77, 100, 101, 102, 103, 104, 105, 106, 107,...NFTS.map(nft => TIPO_NFT[nft.id])];
const TIPOS_INDUSTRIA = [50, 51, 52, 53, 55, 56, 57, 58];
const TIPOS_ARBOL = [2, 3, 70, 71, 72, 73, 74, 75, 76, 78, 79, 82, 87, 89];
const TIPOS_MINA = [60, 61, 62, 63, 64, 65, 66, 68];
const NOMBRE_ESTACION_POR_TIPO = { 50: 'horno', 51: 'parrilla', 52: 'mesa', 53: 'fundicion', 55: 'lecheria', 56: 'prensa', 57: 'licuadora', 58: 'conserva' };
const HERRAMIENTA_A_TIPO = { horno: 50, parrilla: 51, mesa: 52, fundicion: 53, lecheria: 55, prensa: 56, licuadora: 57, conserva: 58, pozo: 91, comederoGallina: 101, comederoVaca: 103, comederoCerdo: 105, cofreMadera: 106, espantapajaro: 107 };
const CONTEO_ESTACION = { pozo: 'pozos', horno: 'hornos', parrilla: 'parrillas', mesa: 'mesas', fundicion: 'fundiciones', lecheria: 'lecherias', prensa: 'prensas', licuadora: 'licuadoras', conserva: 'conservas', comederoGallina: 'comederoGallina', comederoVaca: 'comederoVaca', comederoCerdo: 'comederoCerdo', cofreMadera: 'cofreMadera', espantapajaro: 'espantapajaro' };
NFTS.forEach(nft => {
    HERRAMIENTA_A_TIPO[`nft_${nft.id}`] = TIPO_NFT[nft.id];
    CONTEO_ESTACION[`nft_${nft.id}`] = `nft_${nft.id}`;
});
const contenidoCofres = {};
let cofreAbiertoId = null;
// Una unidad de cada industria se entrega al completar su expansión correspondiente.
const INDUSTRIAS_POR_EXPANSION = {
    1: { tipo: 55, conteo: 'lecherias', nombre: 'Lechería' },
    2: { tipo: 56, conteo: 'prensas', nombre: 'Prensa' },
    3: { tipo: 58, conteo: 'conservas', nombre: 'Conserva' },
    5: { tipo: 57, conteo: 'licuadoras', nombre: 'Licuadora' }
};
const EXPANSION_POR_INDUSTRIA = Object.fromEntries(
    Object.entries(INDUSTRIAS_POR_EXPANSION).map(([expansion, industria]) => [industria.tipo, Number(expansion)])
);
function dimensionesSprite(sprite, limites = sprite.huella) {
    const { anchoImagen, altoImagen, izq, arr, der, aba } = limites;
    return dimensionesDesdeSprite(anchoImagen, altoImagen, TAMANO_CUADRO * sprite.altura, { izq, arr, der, aba });
}

function dimensionesDesdeMascara(mascara) {
    let izquierda = mascara.ancho;
    let arriba = mascara.alto;
    let derecha = 0;
    let abajo = 0;
    mascara.filas.forEach((tramos, y) => tramos.forEach(([inicio, fin]) => {
        izquierda = Math.min(izquierda, inicio);
        derecha = Math.max(derecha, fin);
        arriba = Math.min(arriba, y);
        abajo = Math.max(abajo, y + 1);
    }));
    return {
        ancho: derecha - izquierda,
        alto: abajo - arriba,
        offsetX: mascara.offsetX + (izquierda + derecha) / 2,
        offsetY: mascara.offsetY + abajo
    };
}

function centroVisualParcela(x, y) {
    const huella = SPRITE_PARCELA.huella;
    if (!huella) return { x: x + TAMANO_CUADRO / 2, y: y + TAMANO_CUADRO / 2 };
    const altoSprite = TAMANO_CUADRO * SPRITE_PARCELA.altura;
    const escala = altoSprite / huella.altoImagen;
    const anchoSprite = huella.anchoImagen * escala;
    const drawX = x + (TAMANO_CUADRO - anchoSprite) / 2;
    const drawY = y + TAMANO_CUADRO - altoSprite - 4;
    return {
        x: drawX + ((huella.izq + huella.der) / 2) * escala,
        y: drawY + ((huella.arr + huella.aba) / 2) * escala
    };
}

function dimensionesParcela() {
    const dimensiones = SPRITE_PARCELA.mascara
        ? dimensionesDesdeMascara(SPRITE_PARCELA.mascara)
        : SPRITE_PARCELA.huella
            ? dimensionesSprite(SPRITE_PARCELA)
            : { ancho: 64, alto: 64 };
    return { ...dimensiones, tipo: 1, usarCajaParcela: true };
}

// La huella se mide sobre los píxeles con alfa visible del PNG, nunca sobre su lienzo transparente.
function medirHuellaParcela(imagen) {
    if (SPRITE_PARCELA.huella || !imagen?.complete || !imagen.naturalWidth || !imagen.naturalHeight) return;
    const lienzo = document.createElement('canvas');
    lienzo.width = imagen.naturalWidth;
    lienzo.height = imagen.naturalHeight;
    const contexto = lienzo.getContext('2d', { willReadFrequently: true });
    if (!contexto) return;
    try {
        contexto.drawImage(imagen, 0, 0);
        const pixeles = contexto.getImageData(0, 0, lienzo.width, lienzo.height).data;
        let izq = lienzo.width;
        let arr = lienzo.height;
        let der = -1;
        let aba = -1;
        for (let y = 0; y < lienzo.height; y++) {
            for (let x = 0; x < lienzo.width; x++) {
                if (pixeles[(y * lienzo.width + x) * 4 + 3] === 0) continue;
                if (x < izq) izq = x;
                if (y < arr) arr = y;
                if (x > der) der = x;
                if (y > aba) aba = y;
            }
        }
        if (der < izq || aba < arr) return;
        SPRITE_PARCELA.huella = {
            anchoImagen: lienzo.width,
            altoImagen: lienzo.height,
            izq,
            arr,
            der: der + 1,
            aba: aba + 1
        };
        const dimensiones = dimensionesParcela();
        parcelas.forEach(parcela => Object.assign(parcela, dimensiones));
    } catch (error) {
        console.error('No se pudo medir la transparencia de parcela_seca_2.png.', error);
    }
}

// Si la máscara de colocación de un sprite aún no existe y su PNG ya está listo, se mide en ese momento.
function asegurarMascaraSprite(sprite) {
    if (!sprite || sprite.mascara) return sprite;
    const imagen = imagenParaMascara(sprite.src);
    if (!imagen.complete || !imagen.naturalWidth) return sprite;
    try {
        medirMascaraSprite(sprite, imagen, new Map());
    } catch (error) {
        console.error(`No se pudo medir la máscara de ${sprite.src}.`, error);
    }
    return sprite;
}

function dimensionesColision(tipo) {
    const sprite = asegurarMascaraSprite(SPRITES_POR_TIPO[tipo]);
    if (sprite?.mascara) return dimensionesDesdeMascara(sprite.mascara);
    const visibles = sprite?.recorte || sprite?.huella;
    if (visibles) return dimensionesSprite(sprite, visibles);
    return { ancho: TAMANO_CUADRO, alto: TAMANO_CUADRO };
}
function dimensionesAnimal(tipo) {
    const sprite = SPRITES_ANIMALES[tipo];
    if (sprite?.mascara) return dimensionesDesdeMascara(sprite.mascara);
    if (sprite?.huella) return dimensionesSprite(sprite);
    return { ancho: TAMANO_CUADRO, alto: TAMANO_CUADRO };
}

function spriteDeObjeto(objeto) {
    if (objeto.tipo === 1) return SPRITE_PARCELA;
    if (Number.isInteger(objeto.tipo)) return SPRITES_POR_TIPO[objeto.tipo];
    if (typeof objeto.tipo === 'string') return SPRITES_ANIMALES[objeto.tipo];
    return undefined;
}

function objetoConMascara(objeto) {
    const sprite = asegurarMascaraSprite(spriteDeObjeto(objeto));
    if (!sprite?.mascara) return objeto;
    return {
        ...objeto,
        mascara: sprite.mascara,
        mascaraTierra: sprite.mascaraTierra || sprite.mascara
    };
}

function revisarColocacion(objeto, lista, terreno, ignorarId = null) {
    return revisarGeometriaColocacion(
        objetoConMascara(objeto),
        lista.map(objetoConMascara),
        terreno,
        ignorarId
    );
}

function moverObjeto(lista, id, x, y, terreno) {
    const objeto = lista.find(elemento => elemento.id === id);
    if (!objeto) return { ok: false, motivo: 'No existe ese objeto.' };
    const revision = revisarColocacion({ ...objeto, x, y }, lista, terreno, id);
    if (!revision.ok) return revision;
    objeto.x = x;
    objeto.y = y;
    return { ok: true, motivo: '' };
}

// Los árboles conservan la escala visual y el punto de apoyo del PNG.
const ARBOL_ANCHO_RENDER = 96;
const ARBOL_ALTO_RENDER = TAMANO_CUADRO * 1.55;

function medirLimitesVisibles(imagen) {
    const lienzo = document.createElement('canvas');
    lienzo.width = imagen.naturalWidth;
    lienzo.height = imagen.naturalHeight;
    const contexto = lienzo.getContext('2d', { willReadFrequently: true });
    if (!contexto) return null;
    contexto.drawImage(imagen, 0, 0);
    const datos = contexto.getImageData(0, 0, lienzo.width, lienzo.height).data;
    let izq = lienzo.width, arr = lienzo.height, der = -1, aba = -1;
    for (let py = 0; py < lienzo.height; py++) {
        for (let px = 0; px < lienzo.width; px++) {
            if (datos[(py * lienzo.width + px) * 4 + 3] === 0) continue;
            if (px < izq) izq = px;
            if (py < arr) arr = py;
            if (px >= der) der = px + 1;
            if (py >= aba) aba = py + 1;
        }
    }
    return der <= izq || aba <= arr ? null : { izq, arr, der, aba, ancho: der - izq, alto: aba - arr };
}

// Mide el alfa real de cada PNG movible y actualiza sus límites visibles.
function asignarHuellaMedida(sprite, imagen, limites = null) {
    const recorte = limites || medirLimitesVisibles(imagen);
    if (!recorte) return false;
    sprite.recorte = recorte;
    sprite.huella = {
        anchoImagen: imagen.naturalWidth,
        altoImagen: imagen.naturalHeight,
        izq: recorte.izq,
        arr: recorte.arr,
        der: recorte.der,
        aba: recorte.aba
    };
    return true;
}

function actualizarHuellaSprite(tipo, categoria = 'libre') {
    const sprites = categoria === 'animal' ? SPRITES_ANIMALES : SPRITES_POR_TIPO;
    const sprite = sprites[tipo];
    if (!sprite) return;
    const imagen = obtenerImagenSprite(sprite.src);
    if (!imagen.complete || !imagen.naturalWidth) return;
    try {
        if (!asignarHuellaMedida(sprite, imagen)) return;
        const dimensiones = categoria === 'animal' ? dimensionesAnimal(tipo) : dimensionesColision(Number(tipo));
        const coleccion = categoria === 'animal' ? animalesEnMapa : [...libres, ...industrias];
        coleccion.forEach(objeto => {
            if (objeto.tipo === tipo) Object.assign(objeto, dimensiones);
        });
    } catch (error) {
        console.error('No se pudo medir la huella de ' + sprite.src + '.', error);
    }
}

function prepararHuellasSpritesGenerales() {
    const tipos = Object.keys(SPRITES_POR_TIPO).map(Number).filter(tipo =>
        !TIPOS_ARBOL.includes(tipo) && !TIPOS_MINA.includes(tipo) && tipo !== 54 &&
        ![55, 56, 57, 91].includes(tipo)
    );
    tipos.forEach(tipo => {
        const imagen = obtenerImagenSprite(SPRITES_POR_TIPO[tipo].src);
        const actualizar = () => actualizarHuellaSprite(tipo);
        if (imagen.complete && imagen.naturalWidth) actualizar();
        else imagen.addEventListener('load', actualizar, { once: true });
    });
    Object.keys(SPRITES_ANIMALES).forEach(tipo => {
        const imagen = obtenerImagenSprite(SPRITES_ANIMALES[tipo].src);
        const actualizar = () => actualizarHuellaSprite(tipo, 'animal');
        if (imagen.complete && imagen.naturalWidth) actualizar();
        else imagen.addEventListener('load', actualizar, { once: true });
    });
}

prepararHuellasSpritesGenerales();

// Las nuevas estaciones se ajustan a la silueta alfa real de sus PNG.
function actualizarHuellaIndustria(tipo) {
    const sprite = SPRITES_POR_TIPO[tipo];
    const imagen = obtenerImagenSprite(sprite.src);
    if (!imagen.complete || !imagen.naturalWidth) return;
    try {
        if (!asignarHuellaMedida(sprite, imagen)) return;
        if (tipo === 91) {
            sprite.apoyoDesdeY = Math.floor(sprite.recorte.arr + sprite.recorte.alto * 0.75);
        }
        const dimensiones = dimensionesColision(tipo);
        libres.forEach(objeto => { if (objeto.tipo === tipo) Object.assign(objeto, dimensiones); });
        industrias.forEach(objeto => { if (objeto.tipo === tipo) Object.assign(objeto, dimensiones); });
    } catch (error) {
        console.error('No se pudo medir la transparencia de ' + sprite.src + '.', error);
    }
}

function prepararHuellasIndustrias() {
    [55, 56, 57, 91].forEach(tipo => {
        const imagen = obtenerImagenSprite(SPRITES_POR_TIPO[tipo].src);
        const actualizar = () => actualizarHuellaIndustria(tipo);
        if (imagen.complete && imagen.naturalWidth) actualizar();
        else imagen.addEventListener('load', actualizar, { once: true });
    });
}

prepararHuellasIndustrias();

// Cada par comparte la huella alfa de su PNG vacío. Así la colisión no cambia
// cuando la mina alterna entre el carrito vacío y el carrito cargado.
function actualizarHuellaMina(tipoVacio, tipoLlena) {
    const spriteVacio = SPRITES_POR_TIPO[tipoVacio];
    const imagen = obtenerImagenSprite(spriteVacio.src);
    if (!imagen.complete || !imagen.naturalWidth) return;
    try {
        const recorte = medirLimitesVisibles(imagen);
        if (!recorte) return;
        const huella = {
            anchoImagen: imagen.naturalWidth,
            altoImagen: imagen.naturalHeight,
            izq: recorte.izq,
            arr: recorte.arr,
            der: recorte.der,
            aba: recorte.aba
        };
        [tipoVacio, tipoLlena].forEach(tipo => {
            SPRITES_POR_TIPO[tipo].huella = { ...huella };
            SPRITES_POR_TIPO[tipo].altura = 2;
        });
        libres.forEach(objeto => {
            if (objeto.tipo === tipoVacio || objeto.tipo === tipoLlena) {
                Object.assign(objeto, dimensionesColision(objeto.tipo));
            }
        });
    } catch (error) {
        console.error('No se pudo medir la transparencia de una mina.', error);
    }
}

function prepararHuellasMinas() {
    [[61, 60], [62, 64], [63, 66], [65, 68]].forEach(([tipoVacio, tipoLlena]) => {
        const imagen = obtenerImagenSprite(SPRITES_POR_TIPO[tipoVacio].src);
        const actualizar = () => actualizarHuellaMina(tipoVacio, tipoLlena);
        if (imagen.complete && imagen.naturalWidth) actualizar();
        else imagen.addEventListener('load', actualizar, { once: true });
    });
}

prepararHuellasMinas();

// El molino conserva la máscara completa para colisiones y usa su base para comprobar el terreno.
function actualizarHuellaMolino() {
    const sprite = SPRITES_POR_TIPO[54];
    const imagen = obtenerImagenSprite(sprite.src);
    if (!imagen.complete || !imagen.naturalWidth) return;
    try {
        const recorte = medirLimitesVisibles(imagen);
        if (!recorte) return;
        sprite.recorte = recorte;
        const inicioBase = Math.floor(recorte.arr + (recorte.aba - recorte.arr) * 0.68);
        const lienzo = document.createElement('canvas');
        lienzo.width = imagen.naturalWidth;
        lienzo.height = imagen.naturalHeight;
        const contexto = lienzo.getContext('2d', { willReadFrequently: true });
        if (!contexto) return;
        contexto.drawImage(imagen, 0, 0);
        const pixeles = contexto.getImageData(0, inicioBase, lienzo.width, recorte.aba - inicioBase).data;
        let izq = lienzo.width, der = -1, aba = -1;
        const altoBase = recorte.aba - inicioBase;
        for (let py = 0; py < altoBase; py++) {
            for (let px = 0; px < lienzo.width; px++) {
                if (pixeles[(py * lienzo.width + px) * 4 + 3] === 0) continue;
                if (px < izq) izq = px;
                if (px > der) der = px;
                if (py + inicioBase >= aba) aba = py + inicioBase;
            }
        }
        if (der < izq || aba < inicioBase) return;
        sprite.huella = {
            anchoImagen: imagen.naturalWidth,
            altoImagen: imagen.naturalHeight,
            izq,
            arr: inicioBase,
            der: der + 1,
            aba: aba + 1
        };
        sprite.apoyoDesdeY = inicioBase;
        libres.forEach(objeto => {
            if (objeto.tipo === 54) Object.assign(objeto, dimensionesColision(54));
        });
    } catch (error) {
        console.error('No se pudo medir la huella inferior de molino_alto.png.', error);
    }
}
const imagenMolino = obtenerImagenSprite(SPRITES_POR_TIPO[54].src);
if (imagenMolino.complete && imagenMolino.naturalWidth) actualizarHuellaMolino();
else imagenMolino.addEventListener('load', actualizarHuellaMolino, { once: true });

function actualizarHuellasFamiliaArbol(familia, tipos) {
    const miembros = tipos.map(tipo => ({ tipo, sprite: SPRITES_POR_TIPO[tipo], imagen: obtenerImagenSprite(SPRITES_POR_TIPO[tipo].src) }));
    if (miembros.some(({ imagen }) => !imagen.complete || !imagen.naturalWidth)) return;
    try {
        miembros.forEach(miembro => { miembro.recorte = medirLimitesVisibles(miembro.imagen); });
        if (miembros.some(miembro => !miembro.recorte)) return;
        miembros.forEach(({ tipo, sprite, imagen, recorte }) => {
            const escala = Math.min(ARBOL_ANCHO_RENDER / recorte.ancho, ARBOL_ALTO_RENDER / recorte.alto);
            sprite.recorte = recorte;
            sprite.escalaArbol = escala;
            // Cada variante se ajusta proporcionalmente a la misma caja visual.
            sprite.altura = (imagen.naturalHeight * escala) / TAMANO_CUADRO;
            const inicioBase = Math.floor(recorte.arr + recorte.alto * 0.82);
            sprite.apoyoDesdeY = inicioBase;
            const lienzoBase = document.createElement('canvas');
            lienzoBase.width = imagen.naturalWidth;
            lienzoBase.height = imagen.naturalHeight;
            const contextoBase = lienzoBase.getContext('2d', { willReadFrequently: true });
            if (!contextoBase) return;
            contextoBase.drawImage(imagen, 0, 0);
            const datosBase = contextoBase.getImageData(0, inicioBase, lienzoBase.width, recorte.aba - inicioBase).data;
            let izqBase = lienzoBase.width, derBase = -1, abaBase = -1;
            for (let py = 0; py < recorte.aba - inicioBase; py++) {
                for (let px = 0; px < lienzoBase.width; px++) {
                    if (datosBase[(py * lienzoBase.width + px) * 4 + 3] === 0) continue;
                    if (px < izqBase) izqBase = px;
                    if (px > derBase) derBase = px;
                    if (py + inicioBase > abaBase) abaBase = py + inicioBase;
                }
            }
            if (derBase < izqBase || abaBase < inicioBase) return;
            sprite.huella = {
                anchoImagen: imagen.naturalWidth,
                altoImagen: imagen.naturalHeight,
                izq: izqBase,
                arr: inicioBase,
                der: derBase + 1,
                aba: abaBase + 1
            };
            libres.forEach(objeto => {
                if (objeto.tipo === tipo) Object.assign(objeto, dimensionesColision(tipo));
            });
        });
    } catch (error) {
        console.error(`No se pudo medir la transparencia de los árboles de la familia ${familia}.`, error);
    }
}

function prepararHuellasArboles() {
    const familias = new Map();
    Object.entries(SPRITES_POR_TIPO).forEach(([tipoTexto, sprite]) => {
        if (!sprite.esArbol) return;
        const tipo = Number(tipoTexto);
        if (!familias.has(sprite.familia)) familias.set(sprite.familia, []);
        familias.get(sprite.familia).push(tipo);
    });
    familias.forEach((tipos, familia) => {
        const actualizar = () => actualizarHuellasFamiliaArbol(familia, tipos);
        tipos.forEach(tipo => {
            const imagen = obtenerImagenSprite(SPRITES_POR_TIPO[tipo].src);
            if (imagen.complete && imagen.naturalWidth) actualizar();
            else imagen.addEventListener('load', actualizar, { once: true });
        });
    });
}

prepararHuellasArboles();

// Ajusta el tamaño visual del tocón sin modificar su PNG ni su punto de apoyo.
const TOCON_ANCHO_RENDER = 30;
const TOCON_ALTO_RENDER = 30;
function actualizarHuellaTocon() {
    const sprite = SPRITES_POR_TIPO[3];
    const imagen = obtenerImagenSprite(sprite.src);
    if (!imagen.complete || !imagen.naturalWidth || sprite.huella) return;
    try {
        const recorte = medirLimitesVisibles(imagen);
        if (!recorte) return;
        const escala = Math.min(TOCON_ANCHO_RENDER / recorte.ancho, TOCON_ALTO_RENDER / recorte.alto);
        sprite.recorte = recorte;
        sprite.escalaTocon = escala;
        sprite.altura = (imagen.naturalHeight * escala) / TAMANO_CUADRO;
        const inicioBase = Math.floor(recorte.arr + recorte.alto * 0.55);
        const lienzoBase = document.createElement('canvas');
        lienzoBase.width = imagen.naturalWidth;
        lienzoBase.height = imagen.naturalHeight;
        const contextoBase = lienzoBase.getContext('2d', { willReadFrequently: true });
        if (!contextoBase) return;
        contextoBase.drawImage(imagen, 0, 0);
        const datosBase = contextoBase.getImageData(0, inicioBase, lienzoBase.width, recorte.aba - inicioBase).data;
        let izqBase = lienzoBase.width, derBase = -1, abaBase = -1;
        for (let py = 0; py < recorte.aba - inicioBase; py++) {
            for (let px = 0; px < lienzoBase.width; px++) {
                if (datosBase[(py * lienzoBase.width + px) * 4 + 3] === 0) continue;
                if (px < izqBase) izqBase = px;
                if (px > derBase) derBase = px;
                if (py + inicioBase > abaBase) abaBase = py + inicioBase;
            }
        }
        if (derBase < izqBase || abaBase < inicioBase) return;
        sprite.huella = { anchoImagen: imagen.naturalWidth, altoImagen: imagen.naturalHeight, izq: izqBase, arr: inicioBase, der: derBase + 1, aba: abaBase + 1 };
        libres.forEach(objeto => { if (objeto.tipo === 3) Object.assign(objeto, dimensionesColision(3)); });
    } catch (error) {
        console.error('No se pudo medir la transparencia de arbol_tocon.png.', error);
    }
}
const imagenTocon = obtenerImagenSprite(SPRITES_POR_TIPO[3].src);
if (imagenTocon.complete && imagenTocon.naturalWidth) actualizarHuellaTocon();
else imagenTocon.addEventListener('load', actualizarHuellaTocon, { once: true });

function dibujarToconCanvas(sprite, x, y) {
    const imagen = obtenerImagenSprite(sprite.src);
    if (!imagen.complete || !imagen.naturalWidth || !sprite.huella || !sprite.escalaTocon) {
        ctx.font = '24px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(sprite.fallback || '🪵', x + TAMANO_CUADRO / 2, y + TAMANO_CUADRO / 2);
        return;
    }
    const ancho = imagen.naturalWidth * sprite.escalaTocon;
    const alto = imagen.naturalHeight * sprite.escalaTocon;
    const suavizadoAnterior = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(imagen, x + (TAMANO_CUADRO - ancho) / 2, y + TAMANO_CUADRO - alto - 4, ancho, alto);
    ctx.imageSmoothingEnabled = suavizadoAnterior;
}

// Talar un árbol normal requiere varios golpes de hacha; cada clic cuenta.
const GOLPES_PARA_TALAR = 3;
const VENTANA_GOLPES_MS = 4000;
const DURACION_BALANCEO_MS = 450;
const golpesArbol = {};   // llave -> { n, ultimo }; solo en sesión, no se guarda
const balanceoArbol = {}; // llave -> instante del último golpe

function anguloBalanceoArbol(llave) {
    const inicio = balanceoArbol[llave];
    if (!inicio) return 0;
    const t = (Date.now() - inicio) / DURACION_BALANCEO_MS;
    if (t >= 1) {
        delete balanceoArbol[llave];
        return 0;
    }
    // Temblor de golpe: varias oscilaciones rápidas que se amortiguan.
    return Math.sin(t * Math.PI * 6) * 0.12 * (1 - t);
}

function dibujarArbolCanvas(sprite, x, y, llave = '') {
    const imagen = obtenerImagenSprite(sprite.src);
    if (!imagen.complete || !imagen.naturalWidth || !sprite.huella || !sprite.escalaArbol) {
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(sprite.fallback || '🌳', x + TAMANO_CUADRO / 2, y + TAMANO_CUADRO / 2);
        return;
    }
    const alphaAnterior = ctx.globalAlpha;
    const suavizadoAnterior = ctx.imageSmoothingEnabled;
    const ancho = imagen.naturalWidth * sprite.escalaArbol;
    const alto = imagen.naturalHeight * sprite.escalaArbol;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    // Se conserva el lienzo original; su escala es compartida por los estados de cada árbol.
    // El balanceo gira el dibujo desde la base; es solo visual (colisiones intactas).
    const angulo = anguloBalanceoArbol(llave);
    const pivotX = x + TAMANO_CUADRO / 2;
    const pivotY = y + TAMANO_CUADRO - 4;
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(angulo);
    ctx.translate(-pivotX, -pivotY);
    // Pequeño empuje lateral en el mismo ritmo del temblor.
    ctx.translate(angulo * 30, 0);
    ctx.drawImage(
        imagen,
        x + (TAMANO_CUADRO - ancho) / 2,
        y + TAMANO_CUADRO - alto - 4,
        ancho,
        alto
    );
    ctx.restore();
    ctx.imageSmoothingEnabled = suavizadoAnterior;
    ctx.globalAlpha = alphaAnterior;
}

function filasDeMascara(datos, ancho, alto, primeraFila = 0) {
    return Array.from({ length: alto }, (_, y) => {
        if (y < primeraFila) return [];
        const tramos = [];
        let inicio = -1;
        for (let x = 0; x <= ancho; x++) {
            const visible = x < ancho && datos[(y * ancho + x) * 4 + 3] > 0;
            if (visible && inicio < 0) inicio = x;
            else if (!visible && inicio >= 0) {
                tramos.push([inicio, x]);
                inicio = -1;
            }
        }
        return tramos;
    });
}

function medirMascaraSprite(sprite, imagen, cache) {
    let anchoRender;
    let altoRender;
    if (sprite.esMina) {
        altoRender = TAMANO_CUADRO * 2;
        anchoRender = altoRender * (imagen.naturalWidth / imagen.naturalHeight);
    } else {
        altoRender = sprite.escalaArbol
            ? imagen.naturalHeight * sprite.escalaArbol
            : sprite.escalaTocon
                ? imagen.naturalHeight * sprite.escalaTocon
                : TAMANO_CUADRO * sprite.altura;
        anchoRender = imagen.naturalWidth * altoRender / imagen.naturalHeight;
    }
    const ancho = Math.max(1, Math.round(anchoRender));
    const alto = Math.max(1, Math.round(altoRender));
    const filaApoyo = Number.isFinite(sprite.apoyoDesdeY)
        ? Math.max(0, Math.min(alto, Math.floor(sprite.apoyoDesdeY * alto / imagen.naturalHeight)))
        : 0;
    const clave = `${sprite.src}:${ancho}x${alto}:${filaApoyo}`;
    if (cache.has(clave)) {
        [sprite.mascara, sprite.mascaraTierra] = cache.get(clave);
        return;
    }

    const lienzo = document.createElement('canvas');
    lienzo.width = ancho;
    lienzo.height = alto;
    const contexto = lienzo.getContext('2d', { willReadFrequently: true });
    if (!contexto) throw new Error(`No se pudo crear la máscara de ${sprite.src}.`);
    contexto.imageSmoothingEnabled = true;
    contexto.imageSmoothingQuality = 'high';
    contexto.drawImage(imagen, 0, 0, ancho, alto);
    const datos = contexto.getImageData(0, 0, ancho, alto).data;
    const offsetY = -alto - 4;
    const mascara = { ancho, alto, offsetX: -ancho / 2, offsetY, filas: filasDeMascara(datos, ancho, alto) };
    if (!mascara.filas.some(tramos => tramos.length)) {
        throw new Error(`El PNG no contiene píxeles visibles: ${sprite.src}.`);
    }
    const mascaraTierra = filaApoyo > 0
        ? { ...mascara, filas: filasDeMascara(datos, ancho, alto, filaApoyo) }
        : mascara;
    cache.set(clave, [mascara, mascaraTierra]);
    sprite.mascara = mascara;
    sprite.mascaraTierra = mascaraTierra;
}

function prepararMascarasColocacion() {
    const cache = new Map();
    const sprites = [...Object.values(SPRITES_POR_TIPO), ...Object.values(SPRITES_ANIMALES), SPRITE_PARCELA];
    sprites.forEach(sprite => {
        const imagen = imagenParaMascara(sprite.src);
        if (!imagen.complete || !imagen.naturalWidth) {
            console.error(`No se pudo preparar la máscara de colocación: ${sprite.src}.`);
            return;
        }
        try {
            medirMascaraSprite(sprite, imagen, cache);
        } catch (error) {
            console.error(`No se pudo preparar la máscara de colocación: ${sprite.src}.`, error);
        }
    });
    libres.forEach(objeto => Object.assign(objeto, dimensionesColision(objeto.tipo)));
    industrias.forEach(objeto => Object.assign(objeto, dimensionesColision(objeto.tipo)));
    animalesEnMapa.forEach(animal => Object.assign(animal, dimensionesAnimal(animal.tipo)));
    parcelas.forEach(parcela => Object.assign(parcela, dimensionesParcela()));
    sincronizarMarcadorExpansion();
}


const ZONA_INICIAL = { x: 384, y: 192, ancho: 384, alto: 384 };

// Cada expansión es una copia de la land (384 × 384), pegada a la anterior con una separación mínima; un puente arcoíris la une.
// El orden rodea la land inicial: derecha, debajo de la 1, debajo de la inicial, izquierda de la 3, etc.
const GAP_LAND = 12;
const PASO_LAND = 384 + GAP_LAND;
// Posición en columnas y filas, tomando la land inicial como (0, 0).
const ORDEN_EXPANSIONES = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1], [2, 0], [2, 1]];
const zonasExpansion = ORDEN_EXPANSIONES.map(([columna, fila]) => ({
    x: ZONA_INICIAL.x + columna * PASO_LAND,
    y: ZONA_INICIAL.y + fila * PASO_LAND,
    ancho: 384,
    alto: 384
}));

function crearObjetoMundo(tipo, id, x, y) {
    return { id, tipo, x, y, ...dimensionesColision(tipo) };
}

function crearMundoInicial() {
    return [
        crearObjetoMundo(2, 'o4-7', 480, 320),
        crearObjetoMundo(2, 'o6-9', 608, 448),
        crearObjetoMundo(54, 'molino-fijo', 576, 384)
    ];
}

const tiempoCrecimiento = { 
    trigo: CULTIVOS.trigo.tiempo, 
    zanahoria: CULTIVOS.zanahoria.tiempo, 
    arbol: ARBOLES.normal.tiempo 
};

let tiemposPlantado = {};
let tiemposTocon = {};
let herramientaSeleccionada = null;
let espacioHotbarSeleccionado = null;
let objetoMoviendose = null;
let posicionCursorLand = null;
let posicionCursorCliente = null;

let cultivosRegados = {};
let tiemposMina = {}; 
let arbolesFrutalesVacios = {}; 
let panalesVacios = {};
// Trabajos en curso de cada estación, identificados por el id de la industria.
let trabajosEstaciones = {};
// Productos terminados que esperan a que el jugador los recoja (clave = id de industria).
let productosListosEstaciones = {};
// Hasta qué momento está encendida cada parrilla (clave = id de industria).
let combustibleEstaciones = {};
const DURACION_COMBUSTIBLE = 1800000; // 30 minutos

// Temporadas: cada una dura 7 días de juego y da +1 unidad a sus cultivos.
const TEMPORADAS = [
    { nombre: 'Primavera', icono: '🌸', cesped: ['#7a9a58', '#6f8e4e'], cultivos: ['fresa', 'lechuga', 'tomate'] },
    { nombre: 'Verano', icono: '☀️', cesped: ['#8ca352', '#7d9446'], cultivos: ['maiz', 'calabaza', 'mango'] },
    { nombre: 'Otoño', icono: '🍂', cesped: ['#c87d4b', '#b86e3e'], cultivos: ['cebolla', 'oregano', 'manzana'] },
    { nombre: 'Invierno', icono: '❄️', cesped: ['#dce8f2', '#cddce8'], cultivos: ['trigo', 'avena', 'cafe'] }
];
let temporadaVistaPrevia = null;
const DURACION_TEMPORADA = 7 * 24 * 3600000;
const INICIO_TEMPORADAS = Date.UTC(2026, 0, 1);
function temporadaActual() {
    const indice = Math.floor((Date.now() - INICIO_TEMPORADAS) / DURACION_TEMPORADA);
    return TEMPORADAS[((indice % TEMPORADAS.length) + TEMPORADAS.length) % TEMPORADAS.length];
}
function bonoTemporada(producto) {
    return temporadaActual().cultivos.includes(producto) ? 1 : 0;
}

function actualizarBotonesTemporada() {
    const seleccion = temporadaVistaPrevia?.nombre || 'auto';
    document.querySelectorAll('[data-estacion-preview]').forEach(boton => {
        boton.setAttribute('aria-pressed', String(boton.dataset.estacionPreview === seleccion));
    });
}

function seleccionarVistaEstacion(nombre) {
    const temporada = nombre === 'auto' ? null : TEMPORADAS.find(item => item.nombre === nombre);
    if (nombre !== 'auto' && !temporada) return;
    temporadaVistaPrevia = temporada;
    actualizarBotonesTemporada();
    actualizarUI();
}

let temporadaAnunciada = null;
function actualizarTemporada() {
    const temporada = temporadaActual();
    if (temporadaAnunciada === temporada.nombre) return;
    temporadaAnunciada = temporada.nombre;
    notificar(`¡Temporada de ${temporada.nombre}! Rinden +1: ${temporada.cultivos.join(', ')}.`);
    actualizarUI();
}
// Progreso de cada misión: { clave del periodo, valor, reclamada }.
let misionesProgreso = {};
// Pedido activo del personaje (un platillo que quiere comer), o null.
let personajePedido = null;
// Cada cuánto bajan hambre y sed, y suben la energía (30 segundos por paso).
const PASO_NECESIDADES = 30000;
// Un panal vacío (tipo 81) se vuelve a llenar una hora después de cosecharlo.
const tiempoRecargaPanal = 3600000;
const claveProgresoLocal = 'pixelsPowFarm.progreso.v1';
let almacenamientoLocalDisponible = true;
// Mientras se reinicia la partida no se guarda nada, para no volver a escribir el progreso viejo.
let reiniciandoPartida = false;

// --- SISTEMA DE EXPANSIÓN ---
let expansionActual = 0; 

let pedidosActivos = [];
let pedidoSeleccionado = null;

const tiposDePedido = [
    { id: 'pan', nombre: 'Pan', icono: '🍞', cantidad: 1, recompensa: 40 },
    { id: 'tablas', nombre: 'Tablas', icono: '🪵', cantidad: 1, recompensa: 35 },
    { id: 'harina', nombre: 'Harina', icono: '🥣', cantidad: 2, recompensa: 30 },
    { id: 'masa', nombre: 'Masa', icono: '🫓', cantidad: 1, recompensa: 50 },
    { id: 'mantequilla', nombre: 'Mantequilla', icono: '🧈', cantidad: 1, recompensa: 45 },
    { id: 'queso', nombre: 'Queso', icono: '🧀', cantidad: 1, recompensa: 60 },
    { id: 'yogurt', nombre: 'Yogur', icono: '🍶', cantidad: 1, recompensa: 40 },
    { id: 'carbon', nombre: 'Carbón', icono: '🪨', cantidad: 2, recompensa: 50 },
    { id: 'aceiteMaiz', nombre: 'Aceite de maíz', icono: '🫗', cantidad: 1, recompensa: 50 },
    { id: 'aderezo', nombre: 'Aderezo', icono: '🥫', cantidad: 1, recompensa: 55 },
    { id: 'salsa', nombre: 'Salsa de tomate', icono: '🍅', cantidad: 1, recompensa: 60 },
    { id: 'ingoteMetal', nombre: 'Lingote de Metal', icono: '🔩', cantidad: 1, recompensa: 100 },
    { id: 'panMaiz', nombre: 'Pan de maíz', icono: '🍞', cantidad: 1, recompensa: 85 },
    { id: 'panCalabaza', nombre: 'Pan de calabaza', icono: '🎃', cantidad: 1, recompensa: 100 },
    { id: 'empanadasCerdo', nombre: 'Empanadas de cerdo', icono: '🥟', cantidad: 1, recompensa: 140 },
    { id: 'pizzaCerdoMaiz', nombre: 'Pizza de cerdo y maíz', icono: '🍕', cantidad: 1, recompensa: 220 },
    { id: 'cajaReforzada', nombre: 'Caja reforzada', icono: '📦', cantidad: 1, recompensa: 100 },
    { id: 'bancoReforzado', nombre: 'Banco reforzado', icono: '🪑', cantidad: 1, recompensa: 150 },
    { id: 'estanteriaHierro', nombre: 'Estantería de hierro', icono: '🗄️', cantidad: 1, recompensa: 220 },
    { id: 'armarioCobre', nombre: 'Armario de cobre', icono: '🗄️', cantidad: 1, recompensa: 300 },
    { id: 'harinaMaiz', nombre: 'Harina de maíz', icono: '🌽', cantidad: 2, recompensa: 60 },
    { id: 'harinaAvena', nombre: 'Harina de avena', icono: '🥣', cantidad: 2, recompensa: 120 },
    { id: 'yogurtMiel', nombre: 'Yogur con miel', icono: '🍯', cantidad: 1, recompensa: 90 },
    { id: 'cremaQueso', nombre: 'Crema de queso', icono: '🧀', cantidad: 1, recompensa: 110 },
    { id: 'avenaCremosa', nombre: 'Avena cremosa', icono: '🥣', cantidad: 1, recompensa: 180 },
    { id: 'mermeladaArandano', nombre: 'Mermelada de arándano', icono: '🫙', cantidad: 1, recompensa: 140 },
    { id: 'mermeladaMango', nombre: 'Mermelada de mango', icono: '🫙', cantidad: 1, recompensa: 220 },
    { id: 'encurtidoCebolla', nombre: 'Encurtido de cebolla', icono: '🧅', cantidad: 1, recompensa: 90 },
    { id: 'batidoBananoCoco', nombre: 'Batido de banano y coco', icono: '🥤', cantidad: 1, recompensa: 160 },
    { id: 'batidoManzanaMiel', nombre: 'Batido de manzana y miel', icono: '🥤', cantidad: 1, recompensa: 180 },
    { id: 'batidoMangoArandano', nombre: 'Batido de mango y arándano', icono: '🥤', cantidad: 1, recompensa: 260 }
];

// Pedidos especiales: productos fabricados más difíciles (lingotes, aceite de oliva). Pagan más.
const PEDIDOS_ESPECIALES = [
    { id: 'aceiteOliva', nombre: 'Aceite de oliva', icono: '🫒', cantidad: 2, recompensa: 300 },
    { id: 'ingoteHierro', nombre: 'Lingote de Hierro', icono: '⚙️', cantidad: 1, recompensa: 400 },
    { id: 'ingoteCobre', nombre: 'Lingote de Cobre', icono: '🔔', cantidad: 1, recompensa: 450 },
    { id: 'ingoteOro', nombre: 'Lingote de Oro', icono: '🏆', cantidad: 1, recompensa: 500 },
    { id: 'placaMetal', nombre: 'Placa de metal', icono: '🔩', cantidad: 2, recompensa: 180 },
    { id: 'placaHierro', nombre: 'Placa de hierro', icono: '⚙️', cantidad: 2, recompensa: 260 },
    { id: 'placaCobre', nombre: 'Placa de cobre', icono: '🟤', cantidad: 2, recompensa: 340 },
    { id: 'placaOro', nombre: 'Placa de oro', icono: '🏆', cantidad: 2, recompensa: 500 }
];

const nombresNPC = ["Granjero", "Comerciante", "Vecino", "Chef", "Carpintero", "Minero", "Frutero", "Apicultor"];
const SPRITES_NPC = {
    Granjero: { src: 'assets/npc_centrados/granjero.png', fallback: '👨‍🌾' },
    Comerciante: { src: 'assets/npc_centrados/comerciante.png', fallback: '🧑‍🍳' },
    Vecino: { src: 'assets/npc_centrados/vecina.png', fallback: '👩‍🌾' },
    Chef: { src: 'assets/npc_centrados/chef.png', fallback: '🧑‍🦱' },
    Carpintero: { src: 'assets/npc_centrados/carpintero.png', fallback: '👴' },
    Minero: { src: 'assets/npc_centrados/minero.png', fallback: '🧑‍🚒' },
    Frutero: { src: 'assets/npc_centrados/frutero.png', fallback: '🧑‍🍼' },
    Apicultor: { src: 'assets/npc_centrados/apicultor.png', fallback: '🧑‍🌾' }
};

let contadorPedidos = 0;
// Platillos pedidos hace poco: un NPC no vuelve a pedir uno de estos (ni uno que ya está pidiendo otro NPC).
const platillosRecientes = [];
// Últimos ítems básicos pedidos: un NPC no vuelve a pedir uno de estos si hay alternativas.
const basicosRecientes = [];
// Estación que hay que tener para cocinar cada receta, y estación que produce cada ingrediente intermedio.
const ESTACION_DE_RECETA = { parrilla: 'parrillas', horno: 'hornos', lecheria: 'lecherias', licuadora: 'licuadoras', conserva: 'conservas' };
const ESTACION_DE_INGREDIENTE = { pan: 'hornos', masa: 'hornos', mantequilla: 'lecherias', queso: 'lecherias', yogurt: 'lecherias', yogurtMiel: 'lecherias', cremaQueso: 'lecherias', avenaCremosa: 'lecherias', aceiteMaiz: 'prensas', aceiteOliva: 'prensas', aderezo: 'prensas', salsa: 'prensas', carbon: 'fundiciones', tablas: 'mesas' };
// Cuántos NPC pueden estar pidiendo al mismo tiempo.
const PEDIDOS_SIMULTANEOS = 4;

// Expansión mínima para desbloquear cada industria usada por las recetas de fabricación.
// Las estaciones iniciales no necesitan expansión.
const EXPANSION_POR_ESTACION = {
    lecheria: 1,
    prensa: 2,
    conserva: 3,
    licuadora: 5
};

// Expansión que hay que completar para que un producto pueda salir de la granja (árbol frutal o mina).
// Los cultivos, animales, madera, trigo y lo que se fabrica con eso siempre están disponibles.
const EXPANSION_PARA_PRODUCTO = {
    manzana: 2,
    banano: 3,
    arandano: 5,
    coco: 6,
    aceituna: 8,
    aceiteOliva: 8,
    avena: 10,
    cafe: 10,
    mango: 10,
    miel: 4,
    metal: 1,
    ingoteMetal: 1,
    hierro: 3,
    ingoteHierro: 3,
    cobre: 5,
    ingoteCobre: 5,
    oro: 8,
    ingoteOro: 8
};

function productoDisponible(id) {
    const requerida = EXPANSION_PARA_PRODUCTO[id];
    return requerida === undefined || expansionActual >= requerida;
}

function recetaDisponible(receta) {
    if (receta.requiereNFT && !(nftActivo('gallina_dorada'))) return false;
    if (estado[ESTACION_DE_RECETA[receta.estacion ?? 'parrilla']] < 1) return false;
    if (Object.keys(receta.ingredientes).some(id => ESTACION_DE_INGREDIENTE[id] && estado[ESTACION_DE_INGREDIENTE[id]] < 1)) return false;
    if (receta.secreta && !estado[`descubierta_${receta.id}`]) return false;
    return Object.keys(receta.ingredientes).every(productoDisponible);
}

// Un pedido solo es válido si el jugador ya puede producir lo que pide.
// Todas las recetas que fabrican algo: estaciones y platillos.
// Los comederos son infraestructura: nunca entran en las recetas que usan los pedidos de NPC.
function esRecetaDeComedero(receta) {
    const productos = Object.keys(receta.salida ?? { [receta.id]: 1 });
    return productos.some(id => Object.values(COMEDEROS).some(c => c.herramienta === id));
}

function recetasDeFabricacion() {
    return [
        ...Object.entries(RECETAS_ESTACION).flatMap(([estacion, recetas]) =>
            recetas.filter(receta => !esRecetaDeComedero(receta)).map(receta => ({ ...receta, estacion }))
        ),
        ...RECETAS_COCINA.map(receta => ({ ...receta, estacion: receta.estacion ?? 'parrilla' }))
    ];
}

// Expansión necesaria para conseguir un producto, incluyendo su industria y toda la cadena de ingredientes.
// No exige poseer ni haber colocado la industria: el pedido puede impulsar al jugador a desbloquearla y comprarla.
function expansionNecesariaPara(id, profundidad = 0) {
    if (profundidad > 8) return Infinity;
    let requerida = EXPANSION_PARA_PRODUCTO[id] ?? 0;
    const receta = recetasDeFabricacion().find(r => (r.salida ? Object.prototype.hasOwnProperty.call(r.salida, id) : r.id === id));
    if (receta) {
        requerida = Math.max(requerida, EXPANSION_POR_ESTACION[receta.estacion] ?? 0);
        Object.keys(receta.ingredientes).forEach(ingrediente => {
            requerida = Math.max(requerida, expansionNecesariaPara(ingrediente, profundidad + 1));
        });
    }
    return requerida;
}

// Comprueba que los requisitos de expansión de las fuentes coincidan con las recompensas reales.
function requisitoExpansionCoherente(id) {
    const configurada = EXPANSION_PARA_PRODUCTO[id] ?? 0;
    if (!Number.isInteger(configurada) || configurada < 0 || configurada > EXPANSIONES.length) return false;

    const arbolFrutal = Object.entries(ARBOLES).find(([tipo, arbol]) => arbol.esFrutal && arbol.recompensa === id);
    if (arbolFrutal) {
        const expansionReal = EXPANSIONES.find(expansion => expansion.recompensas?.arbolFrutal === arbolFrutal[0]);
        return Boolean(expansionReal) && configurada === expansionReal.id;
    }

    const mina = Object.entries(MINAS).find(([, datos]) => datos.recurso === id);
    if (mina) {
        const expansionReal = EXPANSIONES.find(expansion => expansion.recompensas?.mina === mina[0]);
        return Boolean(expansionReal) && configurada === expansionReal.id;
    }

    if (id === 'miel') {
        const expansionReal = EXPANSIONES.find(expansion => (expansion.recompensas?.panales ?? 0) > 0);
        return Boolean(expansionReal) && configurada === expansionReal.id;
    }
    return true;
}

// Verifica que el producto tenga una fuente real o una cadena completa de recetas válidas.
// También detecta ingredientes inexistentes, ciclos y estaciones sin desbloqueo configurado.
function productoTieneFuente(id, visitando = new Set(), recetas = recetasDeFabricacion()) {
    const fuenteDirecta =
        Object.prototype.hasOwnProperty.call(CULTIVOS, id) ||
        Object.values(ARBOLES).some(arbol => arbol.recompensa === id) ||
        Object.values(MINAS).some(mina => mina.recurso === id) ||
        Object.values(ANIMALES).some(animal =>
            animal.producto === id || animal.productoAlternativo?.producto === id
        ) ||
        (id === 'miel' && EXPANSIONES.some(expansion => (expansion.recompensas?.panales ?? 0) > 0));

    if (fuenteDirecta) return requisitoExpansionCoherente(id);
    if (typeof id !== 'string' || visitando.has(id)) return false;

    const receta = recetas.find(item =>
        item.salida
            ? Object.prototype.hasOwnProperty.call(item.salida, id)
            : item.id === id
    );
    if (!receta || !Object.prototype.hasOwnProperty.call(RECETAS_ESTACION, receta.estacion)) return false;

    const estacionesIniciales = new Set(['horno', 'parrilla', 'mesa', 'fundicion', 'molino']);
    if (!estacionesIniciales.has(receta.estacion)) {
        const expansionEstacion = EXPANSION_POR_ESTACION[receta.estacion];
        if (!Number.isInteger(expansionEstacion) || expansionEstacion < 1 ||
            expansionEstacion > EXPANSIONES.length ||
            !EXPANSIONES.some(expansion => expansion.id === expansionEstacion)) return false;
    }

    const cantidadSalida = receta.salida?.[id];
    const ingredientes = Object.entries(receta.ingredientes ?? {});
    if (!Number.isFinite(cantidadSalida) || cantidadSalida <= 0 || ingredientes.length === 0) return false;

    const siguienteVisita = new Set(visitando);
    siguienteVisita.add(id);
    return ingredientes.every(([ingrediente, cantidad]) =>
        Number.isFinite(cantidad) && cantidad > 0 &&
        productoTieneFuente(ingrediente, siguienteVisita, recetas)
    );
}

// Un ítem solo puede entrar en pedidos si tiene una fuente real y toda su cadena de fabricación es válida.
// No exige poseer la industria: la expansión correspondiente permite que el pedido impulse a desbloquearla.
function itemDisponible(tipo) {
    if (!productoTieneFuente(tipo)) return false;

    const receta = recetasDeFabricacion().find(item => item.salida ? Object.prototype.hasOwnProperty.call(item.salida, tipo) : item.id === tipo);
    if (receta?.nivelRequerido !== undefined && (!Number.isInteger(receta.nivelRequerido) || receta.nivelRequerido < 1 || estado.nivel < receta.nivelRequerido)) return false;
    const recetaCocina = RECETAS_COCINA.find(item => item.id === tipo);
    if (recetaCocina?.requiereNFT && !(nftActivo('gallina_dorada'))) return false;
    if (recetaCocina?.secreta && !estado[`descubierta_${recetaCocina.id}`]) return false;
    return expansionNecesariaPara(tipo) <= expansionActual;
}

// Un pedido solo es válido si todos sus ítems se pueden producir.
function pedidoDisponible(pedido) {
    return pedido.items.every(item => itemDisponible(item.tipo));
}

// Categoría de cada producto de pedido: la estación que lo fabrica.
const CATEGORIA_PEDIDO = {
    pan: 'panaderia', masa: 'panaderia', panMaiz: 'panaderia', panCalabaza: 'panaderia', empanadasCerdo: 'panaderia', pizzaCerdoMaiz: 'panaderia', harinaMaiz: 'molino', harinaAvena: 'molino',
    mantequilla: 'lecheria', queso: 'lecheria', yogurt: 'lecheria', yogurtMiel: 'lecheria', cremaQueso: 'lecheria', avenaCremosa: 'lecheria',
    harina: 'molino',
    tablas: 'carpinteria', cajaReforzada: 'carpinteria', bancoReforzado: 'carpinteria', estanteriaHierro: 'carpinteria', armarioCobre: 'carpinteria',
    carbon: 'fundicion', ingoteMetal: 'fundicion', ingoteHierro: 'fundicion', ingoteCobre: 'fundicion', ingoteOro: 'fundicion', placaMetal: 'fundicion', placaHierro: 'fundicion', placaCobre: 'fundicion', placaOro: 'fundicion',
    aceiteMaiz: 'prensa', aceiteOliva: 'prensa', aderezo: 'prensa', salsa: 'prensa', mermeladaArandano: 'conserva', mermeladaMango: 'conserva', encurtidoCebolla: 'conserva', batidoBananoCoco: 'licuadora', batidoManzanaMiel: 'licuadora', batidoMangoArandano: 'licuadora'
};
const CATEGORIA_COCINA = 'cocina';
const TAMANO_TANDA_PEDIDOS = 4;
let colaCategoriasPedido = [];

function categoriaDeItemPedido(id) {
    if (RECETAS_COCINA.some(receta => receta.id === id)) return CATEGORIA_COCINA;
    return CATEGORIA_PEDIDO[id] ?? null;
}

// Categorías con al menos un producto desbloqueado (se revisa al armar cada tanda).
function categoriasDesbloqueadas() {
    const categorias = new Set();
    RECETAS_COCINA.forEach(receta => { if (itemDisponible(receta.id)) categorias.add(CATEGORIA_COCINA); });
    [...tiposDePedido, ...PEDIDOS_ESPECIALES].forEach(item => {
        const categoria = CATEGORIA_PEDIDO[item.id];
        if (categoria && itemDisponible(item.id)) categorias.add(categoria);
    });
    return [...categorias];
}

// Asigna una categoría por NPC y evita repetirla entre pedidos activos mientras haya alternativas.
function siguienteCategoriaDeTanda() {
    const disponibles = categoriasDesbloqueadas();
    if (disponibles.length === 0) return null;

    const categoriasActivas = new Set(pedidosActivos
        .map(pedido => pedido.categoria ?? categoriaDeItemPedido(pedido.items?.[0]?.tipo))
        .filter(Boolean));
    const candidatas = disponibles.filter(categoria => !categoriasActivas.has(categoria));

    colaCategoriasPedido = colaCategoriasPedido.filter(categoria => disponibles.includes(categoria));
    let indice = colaCategoriasPedido.findIndex(categoria => !categoriasActivas.has(categoria));

    if (indice < 0) {
        const mezcladas = candidatas.length > 0 ? candidatas : disponibles;
        for (let i = mezcladas.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [mezcladas[i], mezcladas[j]] = [mezcladas[j], mezcladas[i]];
        }
        colaCategoriasPedido = mezcladas.slice(0, TAMANO_TANDA_PEDIDOS);
        indice = 0;
    }

    return colaCategoriasPedido.splice(indice, 1)[0] ?? null;
}

// Crea un ítem del pedido de la categoría indicada (o de cualquiera si no hay), sin repetir los que ya están en el pedido.
function generarItemPedido(multiplicador, extraCantidad, tiposUsados, categoria = null) {
    const elegir = lista => lista[Math.floor(Math.random() * lista.length)];
    const platosDisponibles = RECETAS_COCINA.filter(receta => itemDisponible(receta.id) && !tiposUsados.has(receta.id));
    const especialesDisponibles = PEDIDOS_ESPECIALES.filter(item => itemDisponible(item.id) && !tiposUsados.has(item.id));
    const basicosDisponibles = tiposDePedido.filter(item => itemDisponible(item.id) && !tiposUsados.has(item.id));

    const ajustar = (lista, categoriaDe) => categoria ? lista.filter(item => categoriaDe(item) === categoria) : lista;
    const platosCategoria = categoria && categoria !== CATEGORIA_COCINA ? [] : ajustar(platosDisponibles, () => CATEGORIA_COCINA);
    const especialesCategoria = ajustar(especialesDisponibles, item => categoriaDeItemPedido(item.id));
    const basicosCategoria = ajustar(basicosDisponibles, item => categoriaDeItemPedido(item.id));
    const hacerEspecial = (fuente = especialesDisponibles) => {
        const item = elegir(fuente);
        const cantidad = item.cantidad + extraCantidad;
        return { tipo: item.id, producto: item.nombre, icono: item.icono, cantidad, recompensa: Math.round(item.recompensa * multiplicador * (cantidad / item.cantidad)) };
    };
    const hacerBasico = (fuente = basicosDisponibles) => {
        const item = elegir(fuente);
        const cantidad = item.cantidad + extraCantidad;
        return { tipo: item.id, producto: item.nombre, icono: item.icono, cantidad, recompensa: Math.round(item.recompensa * multiplicador * (cantidad / item.cantidad)) };
    };
    const hacerPlato = (fuente = platosDisponibles) => {
        // Prioriza platillos de niveles cercanos, permitiendo que varios NPCs pidan el mismo producto.
        const recientes = fuente.filter(receta => receta.nivelRequerido >= estado.nivel - 3);
        const lista = recientes.length > 0 ? recientes : fuente;
        const receta = elegir(lista);
        const cantidad = cantidadPedidoPlato(receta);
        return { tipo: receta.id, producto: receta.nombre, icono: receta.icono, cantidad, recompensa: Math.round(receta.precio * 1.15 * cantidad * multiplicador) };
    };

    if (categoria) {
        if (categoria === CATEGORIA_COCINA && platosCategoria.length > 0) return hacerPlato(platosCategoria);
        if (especialesCategoria.length > 0) return hacerEspecial(especialesCategoria);
        if (basicosCategoria.length > 0) return hacerBasico(basicosCategoria);
    }
    // Sin categoría disponible: se toma cualquier producto desbloqueado.
    if (platosDisponibles.length > 0 && Math.random() < 0.4) return hacerPlato();
    if (basicosDisponibles.length > 0) return hacerBasico();
    if (especialesDisponibles.length > 0) return hacerEspecial();
    if (platosDisponibles.length > 0) return hacerPlato();
    return null;
}

function generarPedido() {
    // Cada 5 pedidos entregados la recompensa sube 15% (máximo x3). Desde 10 entregas pide como máximo una unidad adicional.
    const entregados = estado.pedidosEntregados || 0;
    const multiplicador = Math.min(3, 1 + Math.floor(entregados / 5) * 0.15);
    const extraCantidad = entregados >= 10 ? 1 : 0;
    const nombreAleatorio = nombresNPC[Math.floor(Math.random() * nombresNPC.length)];

    // Pedidos más difíciles: desde 5 entregas puede pedir 2 cosas; desde 15, hasta 3.
    let numeroItems = 1;
    if (entregados >= 5 && Math.random() < 0.35) numeroItems = 2;
    if (entregados >= 15 && Math.random() < 0.3) numeroItems = 3;

    const categoria = siguienteCategoriaDeTanda();
    const tiposUsados = new Set();
    const items = [];
    for (let i = 0; i < numeroItems; i++) {
        const item = generarItemPedido(multiplicador, extraCantidad, tiposUsados, categoria);
        if (!item) break;
        tiposUsados.add(item.tipo);
        items.push(item);
    }
    if (items.length === 0) {
        const respaldo = tiposDePedido.find(item => item.id === 'tablas');
        const cantidad = respaldo.cantidad + extraCantidad;
        items.push({ tipo: respaldo.id, producto: respaldo.nombre, icono: respaldo.icono, cantidad, recompensa: Math.round(respaldo.recompensa * multiplicador * (cantidad / respaldo.cantidad)) });
    }

    return {
        id: Date.now() + contadorPedidos++,
        nombre: nombreAleatorio,
        cara: SPRITES_NPC[nombreAleatorio].fallback,
        categoria,
        items,
        recompensa: items.reduce((total, item) => total + item.recompensa, 0)
    };
}
// Un pedido está listo cuando tienes en la mochila todo lo que pide.
function pedidoListo(pedido) {
    return pedido.items.every(item => (estado[item.tipo] || 0) >= item.cantidad);
}

// Marca verde (!) cuando el pedido ya se puede entregar; roja si todavía faltan cosas.
function refrescarMarcasNPC() {
    document.querySelectorAll('#npc-panel .npc-card').forEach(card => {
        const pedido = pedidosActivos.find(p => String(p.id) === card.dataset.pedidoId);
        const marca = card.querySelector('.exclamation');
        if (!pedido || !marca) return;
        marca.classList.toggle('listo', pedidoListo(pedido));
    });
}

function actualizarNPCs() {
    const panel = document.getElementById('npc-panel');
    panel.innerHTML = '';
    pedidosActivos.forEach(pedido => {
        const card = document.createElement('div');
        card.className = 'npc-card';
        card.dataset.pedidoId = String(pedido.id);
        card.onclick = () => abrirModal(pedido);
        const sprite = SPRITES_NPC[pedido.nombre] ?? SPRITES_NPC.Granjero;
        card.appendChild(crearImagenSprite(sprite.src, sprite.fallback, pedido.nombre));
        const exclamacion = document.createElement('span');
        exclamacion.className = 'exclamation';
        exclamacion.textContent = '!';
        card.appendChild(exclamacion);
        panel.appendChild(card);
    });
    refrescarMarcasNPC();
}

const IDS_INVENTARIO = new Set([
    ...recursosMochila.map(recurso => recurso.estado),
    ...objetosEquipables.flatMap(objeto => objeto.estado ? [objeto.estado] : []),
    ...NFTS.map(nft => `nft_${nft.id}`),
    'huevo', 'leche', 'carne'
]);

function contarItemsInventario() {
    let total = 0;
    IDS_INVENTARIO.forEach(id => {
        const cantidad = estado[id];
        if (Number.isFinite(cantidad)) total += Math.max(0, Math.floor(cantidad));
    });
    total += Object.values(estado.animalesEnMochila).reduce((suma, cantidad) =>
        suma + Math.max(0, Math.floor(Number(cantidad) || 0)), 0);
    return total;
}

function hayEspacioInventario(cantidad = 1) {
    return tieneEspacioInventario(contarItemsInventario(), cantidad);
}

function puedeAgregarAlInventario(idItem, cantidad = 1, mensaje = 'Inventario Lleno') {
    const tipoAnimal = idItem.startsWith('animal-') ? idItem.slice('animal-'.length) : null;
    if ((!IDS_INVENTARIO.has(idItem) && !ANIMALES[tipoAnimal]) || !hayEspacioInventario(cantidad)) {
        notificar(mensaje);
        return false;
    }
    return true;
}

function cantidadEnInventario(idItem) {
    const tipoAnimal = idItem.startsWith('animal-') ? idItem.slice('animal-'.length) : null;
    if (ANIMALES[tipoAnimal]) return estado.animalesEnMochila[tipoAnimal] || 0;
    return Number(estado[idItem]) || 0;
}

function quitarDelInventario(idItem, cantidad = 1) {
    if (cantidadEnInventario(idItem) < cantidad) return false;
    const tipoAnimal = idItem.startsWith('animal-') ? idItem.slice('animal-'.length) : null;
    if (ANIMALES[tipoAnimal]) estado.animalesEnMochila[tipoAnimal] -= cantidad;
    else estado[idItem] -= cantidad;
    return true;
}

function agregarAlInventario(idItem, cantidad = 1, mensaje = 'Inventario Lleno') {
    if (!puedeAgregarAlInventario(idItem, cantidad, mensaje)) return false;
    if (idItem.startsWith('animal-')) {
        const tipo = idItem.slice('animal-'.length);
        estado.animalesEnMochila[tipo] = (estado.animalesEnMochila[tipo] || 0) + cantidad;
    } else {
        estado[idItem] = (estado[idItem] || 0) + cantidad;
    }
    return true;
}

function cantidadDirectaHotbar(idItem) {
    return hotbarDirecto.filter(id => id === idItem).length;
}

function idHotbarParaItem(idItem) {
    return objetosEquipables.find(objeto => objeto.estado === idItem)?.id ?? idItem;
}

function cantidadDisponible(idItem) {
    return cantidadEnInventario(idItem) + cantidadDirectaHotbar(idItem);
}

function consumirUnidad(idItem) {
    const indiceSeleccionado = espacioHotbarSeleccionado;
    const indiceDirecto = hotbarDirecto[indiceSeleccionado] === idItem
        ? indiceSeleccionado
        : hotbarDirecto.findIndex(id => id === idItem);
    if (indiceDirecto !== -1) {
        hotbarDirecto[indiceDirecto] = null;
        hotbar[indiceDirecto] = null;
        if (espacioHotbarSeleccionado === indiceDirecto) {
            espacioHotbarSeleccionado = null;
            herramientaSeleccionada = null;
        }
    } else if (cantidadEnInventario(idItem) > 0) {
        quitarDelInventario(idItem);
    } else {
        return false;
    }
    retirarSiAgotado(idItem);
    return true;
}

function consumirObjetoEquipado(idObjeto, idItem) {
    const indice = hotbar.indexOf(idObjeto);
    if (indice !== -1 && hotbarDirecto[indice] === idItem) {
        hotbarDirecto[indice] = null;
        hotbar[indice] = null;
        if (espacioHotbarSeleccionado === indice) {
            espacioHotbarSeleccionado = null;
            herramientaSeleccionada = null;
        }
    } else if (cantidadEnInventario(idItem) > 0) {
        quitarDelInventario(idItem);
    } else {
        return false;
    }
    retirarSiAgotado(idObjeto);
    return true;
}

function actualizarBarraCapacidadInventario() {
    const barra = document.getElementById('backpack-capacity-progress');
    const texto = document.getElementById('backpack-capacity-label');
    if (!barra || !texto) return;
    const cantidad = contarItemsInventario();
    const porcentaje = Math.min(100, Math.round(cantidad / CAPACIDAD_INVENTARIO * 100));
    barra.value = Math.min(CAPACIDAD_INVENTARIO, cantidad);
    barra.classList.toggle('capacidad-amarilla', porcentaje >= 60 && porcentaje < 85);
    barra.classList.toggle('capacidad-roja', porcentaje >= 85);
    texto.textContent = `${porcentaje}% · ${cantidad}/${CAPACIDAD_INVENTARIO} ítems`;
}

function guardarProgresoLocal() {
    if (!almacenamientoLocalDisponible || reiniciandoPartida) return;

    try {
        localStorage.setItem(claveProgresoLocal, JSON.stringify({
            version: 3,
            estado,
            habilidadesJugador,
            parcelas,
            cultivoEnParcela,
            industrias,
            libres,
            hotbar,
            hotbarDirecto,
            animalesEnMapa,
            tiemposPlantado,
            tiemposTocon,
            cultivosRegados,
            tiemposMina,
            arbolesFrutalesVacios,
            panalesVacios,
            trabajosEstaciones,
            productosListosEstaciones,
            combustibleEstaciones,
            contenidoCofres,
            misionesProgreso,
            personajePedido,
            expansionActual,
            pedidosActivos,
            colaCategoriasPedido
        }));
    } catch (error) {
        almacenamientoLocalDisponible = false;
        console.error('No se pudo guardar el progreso local del juego.', error);
    }
}

function cargarProgresoLocal() {
    if (!almacenamientoLocalDisponible) return false;

    let guardado;
    try {
        guardado = localStorage.getItem(claveProgresoLocal);
    } catch (error) {
        almacenamientoLocalDisponible = false;
        console.error('No se pudo acceder al progreso local del juego.', error);
        return false;
    }
    if (!guardado) return false;

    let progreso;
    try {
        progreso = JSON.parse(guardado);
    } catch (error) {
        console.error('El progreso local está dañado; se iniciará una partida nueva.', error);
        try {
            localStorage.removeItem(claveProgresoLocal);
        } catch (storageError) {
            almacenamientoLocalDisponible = false;
            console.error('No se pudo eliminar el progreso local dañado.', storageError);
        }
        return false;
    }
    if (!progreso || ![1, 2, 3].includes(progreso.version)) return false;

    if (progreso.estado && typeof progreso.estado === 'object') {
        Object.entries(progreso.estado).forEach(([clave, valor]) => {
            if (typeof estado[clave] === 'number' && Number.isFinite(valor)) {
                estado[clave] = valor;
            }
        });
        if (progreso.estado.animalesEnMochila && typeof progreso.estado.animalesEnMochila === 'object' &&
            !Array.isArray(progreso.estado.animalesEnMochila)) {
            estado.animalesEnMochila = Object.fromEntries(
                Object.entries(progreso.estado.animalesEnMochila)
                    .filter(([tipo, cantidad]) => ANIMALES[tipo] && Number.isInteger(cantidad) && cantidad >= 0)
            );
        }
    }

    if (progreso.habilidadesJugador && typeof progreso.habilidadesJugador === 'object') {
        Object.entries(habilidadesJugador).forEach(([id, habilidad]) => {
            const guardada = progreso.habilidadesJugador[id];
            if (!guardada || !Number.isInteger(guardada.nivel) || !Number.isFinite(guardada.xp)) return;
            habilidad.nivel = Math.max(1, Math.min(HABILIDADES[id].maxNivel, guardada.nivel));
            habilidad.xp = Math.max(0, guardada.xp);
        });
    }

    if (Array.isArray(progreso.mapa) && progreso.mapa.length === FILAS_LEGADAS &&
        progreso.mapa.every(fila => Array.isArray(fila) && fila.length === COLUMNAS_LEGADAS &&
            fila.every(tipo => Number.isInteger(tipo)))) {
        mapaLegado = progreso.mapa.map(fila => [...fila]);
    }

    const idsHotbarValidos = new Set([
        ...objetosEquipables.map(objeto => objeto.id),
        ...objetosEquipables.flatMap(objeto => objeto.estado ? [objeto.estado] : []),
        ...recursosMochila.map(recurso => recurso.estado),
        ...NFTS.map(nft => `nft_${nft.id}`),
        'huevo', 'leche', 'carne'
    ]);
    if (Array.isArray(progreso.hotbar) && progreso.hotbar.length === hotbar.length &&
        progreso.hotbar.every(id => id === null || idsHotbarValidos.has(id))) {
        hotbar.splice(0, hotbar.length, ...progreso.hotbar);
    }
    if (Array.isArray(progreso.hotbarDirecto) && progreso.hotbarDirecto.length === hotbarDirecto.length) {
        progreso.hotbarDirecto.forEach((id, indice) => {
            if (id === null || (idsHotbarValidos.has(id) && hotbar[indice] === idHotbarParaItem(id))) {
                hotbarDirecto[indice] = id;
            }
        });
    }

    if (Array.isArray(progreso.animalesEnMapa)) {
        // Partidas viejas guardaban fila/col: se convierten a posición libre (centro de la casilla).
        progreso.animalesEnMapa.forEach(animal => {
            if (animal && typeof animal === 'object' && !Number.isFinite(animal.x) && Number.isInteger(animal.fila) && Number.isInteger(animal.col)) {
                animal.x = animal.col * TAMANO_CUADRO + 32;
                animal.y = animal.fila * TAMANO_CUADRO + 64;
            }
        });
        animalesEnMapa = progreso.animalesEnMapa.filter(animal =>
            animal && typeof animal === 'object' &&
            ANIMALES[animal.tipo] &&
            Number.isFinite(animal.x) && Number.isFinite(animal.y) &&
            Number.isFinite(animal.tiempoProduccion) &&
            Number.isFinite(animal.comida) && animal.comida >= 0 && animal.comida <= 100 &&
            typeof animal.productoListo === 'boolean'
        ).map(animal => ({ ...animal, ...dimensionesAnimal(animal.tipo) }));
    }

    const restaurarTiempos = (datos, esBooleano = false) => {
        if (!datos || typeof datos !== 'object' || Array.isArray(datos)) return {};
        return Object.fromEntries(Object.entries(datos).filter(([, valor]) =>
            esBooleano ? typeof valor === 'boolean' : Number.isFinite(valor)
        ));
    };
    tiemposPlantado = restaurarTiempos(progreso.tiemposPlantado);
    tiemposTocon = restaurarTiempos(progreso.tiemposTocon);
    cultivosRegados = restaurarTiempos(progreso.cultivosRegados, true);

    if (Array.isArray(progreso.parcelas)) {
        parcelas = progreso.parcelas.filter(p => p && typeof p.id === 'string' && Number.isFinite(p.x) && Number.isFinite(p.y));
        cultivoEnParcela = progreso.cultivoEnParcela && typeof progreso.cultivoEnParcela === 'object' ? { ...progreso.cultivoEnParcela } : {};
    } else {
        migrarParcelasAntiguas();
    }
    tiemposMina = restaurarTiempos(progreso.tiemposMina);
    arbolesFrutalesVacios = restaurarTiempos(progreso.arbolesFrutalesVacios);
    panalesVacios = restaurarTiempos(progreso.panalesVacios);
    if (progreso.personajePedido && typeof progreso.personajePedido.tipo === 'string') {
        personajePedido = { tipo: progreso.personajePedido.tipo, producto: String(progreso.personajePedido.producto), icono: String(progreso.personajePedido.icono) };
    }
    if (progreso.misionesProgreso && typeof progreso.misionesProgreso === 'object') {
        misionesProgreso = Object.fromEntries(Object.entries(progreso.misionesProgreso).filter(([, p]) =>
            p && typeof p.clave === 'string' && Number.isFinite(p.valor) && typeof p.reclamada === 'boolean'
        ));
    }
    if (progreso.trabajosEstaciones && typeof progreso.trabajosEstaciones === 'object') {
        // Un trabajo sin icono no se descarta (eso borraba recursos al recargar): recibe un icono de respaldo.
        trabajosEstaciones = Object.fromEntries(Object.entries(progreso.trabajosEstaciones).filter(([, trabajo]) =>
            trabajo && typeof trabajo.nombre === 'string' &&
            typeof trabajo.estacion === 'string' && Number.isFinite(trabajo.fin) &&
            trabajo.salida && typeof trabajo.salida === 'object'
        ).map(([llave, trabajo]) => [llave, { ...trabajo, icono: typeof trabajo.icono === 'string' ? trabajo.icono : '📦' }]));
    }

    if (progreso.productosListosEstaciones && typeof progreso.productosListosEstaciones === 'object') {
        productosListosEstaciones = Object.fromEntries(Object.entries(progreso.productosListosEstaciones).filter(([, p]) =>
            p && typeof p.nombre === 'string' && typeof p.estacion === 'string' &&
            typeof p.tipo === 'string' && p.salida && typeof p.salida === 'object'
        ).map(([llave, p]) => [llave, { ...p, icono: typeof p.icono === 'string' ? p.icono : '📦' }]));
    }

    if (progreso.combustibleEstaciones && typeof progreso.combustibleEstaciones === 'object') {
        combustibleEstaciones = Object.fromEntries(Object.entries(progreso.combustibleEstaciones).filter(([, fin]) => Number.isFinite(fin)));
    }

    if (Array.isArray(progreso.industrias)) {
        industrias = progreso.industrias
            .filter(i => i && typeof i.id === 'string' && TIPOS_INDUSTRIA.includes(i.tipo) && Number.isFinite(i.x) && Number.isFinite(i.y))
            .map(i => ({ ...i, ...dimensionesColision(i.tipo) }));
    } else {
        migrarIndustriasAntiguas();
    }

    if (Array.isArray(progreso.libres)) {
        libres = progreso.libres
            .filter(o => o && typeof o.id === 'string' && TIPOS_LIBRES.includes(o.tipo) && Number.isFinite(o.x) && Number.isFinite(o.y))
            .map(o => ({ ...o, ...dimensionesColision(o.tipo) }));
        // Dos cofres con el mismo ID compartirían contenido: el repetido recibe un ID propio y empieza vacío.
        const idsCofresVistos = new Set();
        libres.forEach(objeto => {
            if (objeto.tipo !== 106) return;
            if (idsCofresVistos.has(objeto.id)) objeto.id = nuevoIdCofre();
            idsCofresVistos.add(objeto.id);
        });
    }
    if (progreso.contenidoCofres && typeof progreso.contenidoCofres === 'object' && !Array.isArray(progreso.contenidoCofres)) {
        const idsCofres = new Set(libres.filter(objeto => objeto.tipo === 106).map(objeto => objeto.id));
        Object.entries(progreso.contenidoCofres).forEach(([id, contenido]) => {
            if (!idsCofres.has(id) || !Array.isArray(contenido)) return;
            contenidoCofres[id] = normalizarContenidoCofre(contenido, item => idsHotbarValidos.has(item));
        });
    }
    libres.filter(objeto => objeto.tipo === 106).forEach(cofre => {
        if (!Array.isArray(contenidoCofres[cofre.id])) contenidoCofres[cofre.id] = Array(4).fill(null);
    });

    if (Number.isInteger(progreso.expansionActual)) {
        expansionActual = Math.max(0, Math.min(Object.keys(EXPANSIONES).length, progreso.expansionActual));
    }

    if (Array.isArray(progreso.pedidosActivos)) {
        const tiposPedido = new Set([
            ...tiposDePedido.map(pedido => pedido.id),
            ...PEDIDOS_ESPECIALES.map(pedido => pedido.id),
            ...RECETAS_COCINA.map(receta => receta.id)
        ]);
        const categoriasValidas = new Set([...Object.values(CATEGORIA_PEDIDO), CATEGORIA_COCINA]);
        pedidosActivos = progreso.pedidosActivos.filter(pedido =>
            pedido && typeof pedido === 'object' &&
            Array.isArray(pedido.items) && pedido.items.length > 0 &&
            pedido.items.every(item => tiposPedido.has(item.tipo) && Number.isFinite(item.cantidad)) &&
            Number.isFinite(pedido.id) && typeof pedido.nombre === 'string' && typeof pedido.cara === 'string' &&
            Number.isFinite(pedido.recompensa)
        ).map(pedido => ({
            ...pedido,
            categoria: categoriasValidas.has(pedido.categoria)
                ? pedido.categoria
                : categoriaDeItemPedido(pedido.items[0].tipo)
        }));
    }
    const categoriasGuardadas = new Set([...Object.values(CATEGORIA_PEDIDO), CATEGORIA_COCINA]);
    colaCategoriasPedido = Array.isArray(progreso.colaCategoriasPedido)
        ? progreso.colaCategoriasPedido.filter(categoria => categoriasGuardadas.has(categoria))
        : [];

    return true;
}

const progresoLocalCargado = cargarProgresoLocal();
if (mapaLegado) {
    migrarLibresAntiguos();
    migrarIndustriasAntiguas();
}
if (!progresoLocalCargado) libres = crearMundoInicial();

// Conserva la progresión para partidas guardadas antes de introducir estos desbloqueos.
function sincronizarIndustriasDesbloqueadas() {
    Object.entries(INDUSTRIAS_POR_EXPANSION).forEach(([expansion, industria]) => {
        if (expansionActual < Number(expansion)) return;
        const yaColocada = industrias.some(objeto => objeto.tipo === industria.tipo);
        if (!yaColocada && estado[industria.conteo] < 1) agregarAlInventario(industria.conteo);
    });
}
sincronizarIndustriasDesbloqueadas();

function zonasDeTierra() {
    return [ZONA_INICIAL, ...zonasExpansion.slice(0, expansionActual)];
}

function marcadorExpansionActual() {
    const objetivo = zonasExpansion[expansionActual];
    if (!objetivo) return null;
    const centroX = objetivo.x + objetivo.ancho / 2;
    const centroY = objetivo.y + objetivo.alto / 2;
    const margenX = dimensionesColision(77).ancho / 2;
    const posiciones = [];
    zonasDeTierra().forEach(zona => {
        posiciones.push(
            {
                x: Math.max(zona.x + margenX, Math.min(centroX, zona.x + zona.ancho - margenX)),
                y: Math.max(zona.y + 64, Math.min(centroY + 32, zona.y + zona.alto))
            },
            { x: zona.x + margenX, y: zona.y + 64 },
            { x: zona.x + zona.ancho - margenX, y: zona.y + 64 },
            { x: zona.x + margenX, y: zona.y + zona.alto },
            { x: zona.x + zona.ancho - margenX, y: zona.y + zona.alto }
        );
        for (let y = zona.y + 64; y <= zona.y + zona.alto - 32; y += 32) {
            for (let x = zona.x + margenX; x <= zona.x + zona.ancho - margenX; x += 32) {
                posiciones.push({ x, y });
            }
        }
    });
    return posiciones
        .sort((a, b) => Math.hypot(a.x - centroX, a.y - centroY) - Math.hypot(b.x - centroX, b.y - centroY))
        .find(posicion => revisarColocacion(
            { tipo: 77, x: posicion.x, y: posicion.y, ...dimensionesColision(77) },
            [...parcelas, ...obstaculosParaParcela()],
            terrenoLibre()
        ).ok) || null;
}

function sincronizarMarcadorExpansion() {
    libres = libres.filter(objeto => objeto.tipo !== 77);
    const posicion = marcadorExpansionActual();
    if (posicion) libres.push(crearObjetoMundo(77, `expansion-${expansionActual}`, posicion.x, posicion.y));
}

function desbloquearZonaExpansion(zona, recompensas) {
    const tipos = [
        ...Array(recompensas.parcelas || 0).fill(1),
        ...Array(recompensas.arboles || 0).fill(2)
    ];
    const arbolFrutal = {
        manzano: 70, banano: 72, arandano: 74, coco: 76, olivo: 79, mango: 87
    }[recompensas.arbolFrutal];
    const mina = { metal: 60, hierro: 64, cobre: 66, oro: 68 }[recompensas.mina];
    if (arbolFrutal) tipos.push(arbolFrutal);
    if (mina) tipos.push(mina);
    for (let i = 0; i < (recompensas.panales || 0); i++) tipos.push(80);

    const parcelasNuevas = [];
    const objetosNuevos = [];
    const obstaculos = [...parcelas, ...obstaculosParaParcela()];
    const terrenoExpansion = { ...terrenoLibre(), zonas: [...zonasDeTierra(), zona] };
    for (const [indice, tipo] of tipos.entries()) {
        const esParcela = tipo === 1;
        const dimensiones = esParcela ? dimensionesParcela() : dimensionesColision(tipo);
        const margenX = dimensiones.ancho / 2;
        let candidatoValido = null;
        for (let intento = 0; intento < 100; intento++) {
            const x = zona.x + margenX + Math.random() * (zona.ancho - dimensiones.ancho);
            const y = zona.y + dimensiones.alto + Math.random() * (zona.alto - dimensiones.alto);
            const candidato = {
                id: `exp${expansionActual}-${indice}-${Date.now()}`,
                tipo,
                x,
                y,
                ...dimensiones
            };
            const revision = revisarColocacion(candidato, [...obstaculos, ...parcelasNuevas, ...objetosNuevos], terrenoExpansion);
            if (revision.ok) {
                candidatoValido = candidato;
                break;
            }
        }
        if (!candidatoValido) return false;
        (esParcela ? parcelasNuevas : objetosNuevos).push(candidatoValido);
    }

    parcelas.push(...parcelasNuevas);
    libres.push(...objetosNuevos);
    return true;
}

// Ventana de expansión: muestra requisitos, lo que tienes y lo que falta. El botón Expandir solo aparece si cumples todo.
function cumpleRequisitosExpansion(exp) {
    return estado.nivel >= exp.nivel && estado.madera >= exp.madera && estado.dinero >= exp.monedas && (estado[exp.puente] || 0) >= 1;
}

function abrirExpansion() {
    renderizarExpansion();
    document.getElementById('modal-expansion').style.display = 'block';
}

function cerrarExpansion() {
    document.getElementById('modal-expansion').style.display = 'none';
}

function renderizarExpansion() {
    const exp = EXPANSIONES[expansionActual];
    const titulo = document.getElementById('modal-expansion-titulo');
    const lista = document.getElementById('expansion-requisitos');
    const boton = document.getElementById('btn-expandir');
    lista.replaceChildren();
    if (!exp) {
        titulo.textContent = 'Granja completa';
        boton.style.display = 'none';
        const mensaje = document.createElement('p');
        mensaje.textContent = 'Has completado las 10 expansiones.';
        lista.appendChild(mensaje);
        return;
    }
    titulo.textContent = `Expansión ${expansionActual + 1} de 10`;
    const requisitos = [
        { nombre: 'Nivel', tengo: estado.nivel, necesito: exp.nivel },
        { nombre: 'Madera', tengo: estado.madera, necesito: exp.madera },
        { nombre: 'Monedas', tengo: estado.dinero, necesito: exp.monedas },
        { nombre: `Puente ${expansionActual + 1}`, tengo: estado[exp.puente] || 0, necesito: 1 }
    ];
    requisitos.forEach(({ nombre, tengo, necesito }) => {
        const cumple = tengo >= necesito;
        const fila = document.createElement('div');
        fila.className = `expansion-fila${cumple ? ' cumple' : ''}`;
        const etiqueta = document.createElement('span');
        etiqueta.textContent = nombre;
        const valor = document.createElement('span');
        valor.textContent = `${tengo} / ${necesito}`;
        const estadoTexto = document.createElement('span');
        estadoTexto.className = 'expansion-estado';
        estadoTexto.textContent = cumple ? 'Cumplido' : `Te faltan ${necesito - tengo}`;
        fila.append(etiqueta, valor, estadoTexto);
        lista.appendChild(fila);
    });
    boton.style.display = cumpleRequisitosExpansion(exp) ? 'inline-block' : 'none';
}

function expandirGranja() {
    const exp = EXPANSIONES[expansionActual];
    const zona = zonasExpansion[expansionActual];
    if (!exp || !zona) {
        notificar("¡Felicidades! Has completado las 10 expansiones.");
        cerrarExpansion();
        return;
    }
    if (!cumpleRequisitosExpansion(exp)) {
        renderizarExpansion();
        return;
    }
    const industriaDesbloqueada = INDUSTRIAS_POR_EXPANSION[expansionActual + 1];
    if (industriaDesbloqueada && !puedeAgregarAlInventario(industriaDesbloqueada.conteo)) return;
    if (!desbloquearZonaExpansion(zona, exp.recompensas)) {
        notificar("No hay espacio suficiente para las recompensas de esta expansión.");
        return;
    }

    estado[exp.puente] -= 1;
    estado.madera -= exp.madera;
    estado.dinero -= exp.monedas;
    expansionActual++; registrarMision('expandir');
    if (industriaDesbloqueada) {
        agregarAlInventario(industriaDesbloqueada.conteo);
        notificar(`¡Desbloqueaste la ${industriaDesbloqueada.nombre}! Ya puedes colocarla desde tu mochila.`);
    }
    sincronizarMarcadorExpansion();
    encuadrarGranja();

    actualizarUI();
    notificar(`¡Expansión ${expansionActual} de 10 completada! Se desbloquearon nuevos terrenos.`);
    cerrarExpansion();
}

const POSICION_FIJA = {
    54: { x: 576, y: 384 },
    90: { x: 640, y: 384 }
};


asegurarPersonaje();
sincronizarMarcadorExpansion();
mapaLegado = null;

function abrirModal(pedido) {
    pedidoSeleccionado = pedido;
    document.getElementById('modal-npc-name').innerText = pedido.nombre;
    const lineas = pedido.items.map(item => `Quiero ${item.cantidad} ${item.producto} ${item.icono}`);
    document.getElementById('modal-npc-text').innerText = [...lineas, `💰 Paga ${pedido.recompensa} monedas`].join('\n');
    document.getElementById('modal-pedido').style.display = 'block';
}
function cerrarModal() {
    document.getElementById('modal-pedido').style.display = 'none';
    pedidoSeleccionado = null;
}

function entregarPedido() {
    if (!pedidoSeleccionado) return;
    const faltan = pedidoSeleccionado.items.some(item => (estado[item.tipo] || 0) < item.cantidad);
    if (faltan) {
        notificar("No tienes suficientes recursos para este pedido.");
        return;
    }
    pedidoSeleccionado.items.forEach(item => { estado[item.tipo] -= item.cantidad; });
    estado.dinero += Math.round(pedidoSeleccionado.recompensa * (1 + sumaEfectoNFT('recompensa')));
    estado.pedidosEntregados = (estado.pedidosEntregados || 0) + 1;
    registrarMision('pedido');
    ganarXP(Math.floor(pedidoSeleccionado.recompensa / 5));
    pedidosActivos = pedidosActivos.filter(p => p.id !== pedidoSeleccionado.id);
    pedidosActivos.push(generarPedido());
    cerrarModal();
    actualizarNPCs();
    actualizarUI();
}
let fabricacionSeleccionada = null;

const MINUTO = 60000;
const TITULOS_ESTACION = {
    horno: 'Horno de Panadería',
    parrilla: 'Parrillera',
    mesa: 'Mesa de Carpintería',
    fundicion: 'Horno de Fundición',
    molino: 'Molino',
    lecheria: 'Lechería',
    prensa: 'Prensa',
    licuadora: 'Licuadora',
    conserva: 'Conserva'
};
const NOMBRES_EXTRA = { madera: 'Madera', metal: 'Metal', hierro: 'Hierro', cobre: 'Cobre', oro: 'Oro', vigaMetal: 'Viga de Metal', tornillosMetal: 'Tornillos de Metal', vigaHierro: 'Viga de Hierro', tornillosHierro: 'Tornillos de Hierro', vigaCobre: 'Viga de Cobre', tornillosCobre: 'Tornillos de Cobre', vigaOro: 'Viga de Oro', tornillosOro: 'Tornillos de Oro', puenteExpansion1: 'Puente de madera 1', puenteExpansion2: 'Puente de madera 2', puenteExpansion3: 'Puente de madera 3', puenteExpansion4: 'Puente de madera 4', puenteExpansion5: 'Puente de madera 5', puenteExpansion6: 'Puente de madera 6', puenteExpansion7: 'Puente de madera 7', puenteExpansion8: 'Puente de madera 8', puenteExpansion9: 'Puente de madera 9', puenteExpansion10: 'Puente de madera 10', harina: 'Harina', azucar: 'Azúcar', carbon: 'Carbón', aceiteMaiz: 'Aceite de maíz', aceiteOliva: 'Aceite de oliva', aderezo: 'Aderezo', salsa: 'Salsa de tomate', aceituna: 'Aceituna', mango: 'Mango', pollo: 'Pollo', avena: 'Avena', cafe: 'Café', carneVerduras: 'Carne con verduras', carneSalsaTomate: 'Carne en salsa de tomate', panMaiz: 'Pan de maíz', panCalabaza: 'Pan de calabaza', empanadasCerdo: 'Empanadas de cerdo', pizzaCerdoMaiz: 'Pizza de cerdo y maíz', cajaReforzada: 'Caja reforzada', bancoReforzado: 'Banco reforzado', estanteriaHierro: 'Estantería de hierro', armarioCobre: 'Armario de cobre', placaMetal: 'Placa de metal', placaHierro: 'Placa de hierro', placaCobre: 'Placa de cobre', placaOro: 'Placa de oro', harinaMaiz: 'Harina de maíz', harinaAvena: 'Harina de avena', yogurtMiel: 'Yogur con miel', cremaQueso: 'Crema de queso', avenaCremosa: 'Avena cremosa', mermeladaArandano: 'Mermelada de arándano', mermeladaMango: 'Mermelada de mango', encurtidoCebolla: 'Encurtido de cebolla', batidoBananoCoco: 'Batido de banano y coco', batidoManzanaMiel: 'Batido de manzana y miel', batidoMangoArandano: 'Batido de mango y arándano' };

// Recetas de cada estación. Cada estación puede preparar una cosa a la vez, pero hay varias estaciones en paralelo.
// Recetas de cocina que van en una estación (por defecto, la parrilla).
function recetasDeEstacion(estacion) {
    return RECETAS_COCINA.filter(receta => (receta.estacion ?? 'parrilla') === estacion).map(receta => ({
        id: receta.id,
        nombre: receta.nombre,
        icono: receta.icono,
        ingredientes: receta.ingredientes,
        salida: { [receta.id]: 1 },
        duracion: duracionCocina(receta),
        nivelRequerido: receta.nivelRequerido,
        secreta: receta.secreta,
        requiereNFT: receta.requiereNFT,
        id: receta.id
    }));
}

const RECETAS_ESTACION = {
    horno: [
        { id: 'pan', nombre: 'Pan', icono: '🍞', ingredientes: { harina: 1 }, salida: { pan: 1 }, duracion: 10 * MINUTO },
        { id: 'masa', nombre: 'Masa', icono: '🫓', ingredientes: { harina: 2 }, salida: { masa: 1 }, duracion: 5 * MINUTO },
        ...recetasDeEstacion('horno'),
        { id: 'panMaiz', nombre: 'Pan de maíz', icono: '🍞', ingredientes: {"harina":1,"maiz":2}, salida: { panMaiz: 1 }, duracion: 10 * MINUTO, nivelRequerido: 3 },
        { id: 'panCalabaza', nombre: 'Pan de calabaza', icono: '🎃', ingredientes: {"harina":1,"calabaza":1,"huevo":1}, salida: { panCalabaza: 1 }, duracion: 15 * MINUTO, nivelRequerido: 5 },
        { id: 'empanadasCerdo', nombre: 'Empanadas de cerdo', icono: '🥟', ingredientes: {"masa":1,"carne":2,"cebolla":1}, salida: { empanadasCerdo: 1 }, duracion: 20 * MINUTO, nivelRequerido: 7 },
        { id: 'pizzaCerdoMaiz', nombre: 'Pizza de cerdo y maíz', icono: '🍕', ingredientes: {"masa":1,"carne":2,"maiz":2,"queso":1,"salsa":1}, salida: { pizzaCerdoMaiz: 1 }, duracion: 30 * MINUTO, nivelRequerido: 9 }
    ],
    lecheria: [
        { id: 'mantequilla', nombre: 'Mantequilla', icono: '🧈', ingredientes: { leche: 2 }, salida: { mantequilla: 1 }, duracion: 10 * MINUTO },
        { id: 'queso', nombre: 'Queso', icono: '🧀', ingredientes: { leche: 3 }, salida: { queso: 1 }, duracion: 20 * MINUTO },
        { id: 'yogurt', nombre: 'Yogur', icono: '🍶', ingredientes: { leche: 2 }, salida: { yogurt: 1 }, duracion: 10 * MINUTO },
        ...recetasDeEstacion('lecheria'),
        { id: 'yogurtMiel', nombre: 'Yogur con miel', icono: '🍯', ingredientes: {"yogurt":1,"miel":1}, salida: { yogurtMiel: 1 }, duracion: 10 * MINUTO, nivelRequerido: 5 },
        { id: 'cremaQueso', nombre: 'Crema de queso', icono: '🧀', ingredientes: {"queso":1,"leche":2}, salida: { cremaQueso: 1 }, duracion: 15 * MINUTO, nivelRequerido: 7 },
        { id: 'avenaCremosa', nombre: 'Avena cremosa', icono: '🥣', ingredientes: {"avena":2,"leche":2,"mantequilla":1}, salida: { avenaCremosa: 1 }, duracion: 20 * MINUTO, nivelRequerido: 12 }
    ],
    mesa: [
        ...recetasComederos(),
        { id: 'cofreMadera', nombre: 'Cofre de madera', icono: '📦', sprite: 'assets/industrias/cofre_madera_chibi.png', ingredientes: { tablas: 4 }, salida: { cofreMadera: 1 }, duracion: 10 * MINUTO },
        { id: 'tablas', nombre: 'Tablas', icono: '🪵', ingredientes: { madera: 3 }, salida: { tablas: 1 }, duracion: 5 * MINUTO },
        { id: 'puenteExpansion1', nombre: 'Puente de madera 1', icono: '🪵', ingredientes: { tablas: 8 }, salida: { puenteExpansion1: 1 }, duracion: 5 * MINUTO },
        { id: 'puenteExpansion2', nombre: 'Puente de madera 2', icono: '🪵', ingredientes: { tablas: 8, vigaMetal: 4, tornillosMetal: 6 }, salida: { puenteExpansion2: 1 }, duracion: 5 * MINUTO },
        { id: 'puenteExpansion3', nombre: 'Puente de madera 3', icono: '🪵', ingredientes: { tablas: 10, vigaMetal: 5, tornillosMetal: 8 }, salida: { puenteExpansion3: 1 }, duracion: 5 * MINUTO },
        { id: 'puenteExpansion4', nombre: 'Puente de madera 4', icono: '🪵', ingredientes: { tablas: 12, vigaHierro: 6, tornillosHierro: 8 }, salida: { puenteExpansion4: 1 }, duracion: 5 * MINUTO },
        { id: 'puenteExpansion5', nombre: 'Puente de madera 5', icono: '🪵', ingredientes: { tablas: 14, vigaHierro: 8, tornillosHierro: 10 }, salida: { puenteExpansion5: 1 }, duracion: 5 * MINUTO },
        { id: 'puenteExpansion6', nombre: 'Puente de madera 6', icono: '🪵', ingredientes: { tablas: 16, vigaCobre: 8, tornillosCobre: 10 }, salida: { puenteExpansion6: 1 }, duracion: 5 * MINUTO },
        { id: 'puenteExpansion7', nombre: 'Puente de madera 7', icono: '🪵', ingredientes: { tablas: 18, vigaCobre: 10, tornillosCobre: 12 }, salida: { puenteExpansion7: 1 }, duracion: 5 * MINUTO },
        { id: 'puenteExpansion8', nombre: 'Puente de madera 8', icono: '🪵', ingredientes: { tablas: 20, vigaHierro: 12, tornillosHierro: 14 }, salida: { puenteExpansion8: 1 }, duracion: 5 * MINUTO },
        { id: 'puenteExpansion9', nombre: 'Puente de madera 9', icono: '🪵', ingredientes: { tablas: 24, vigaOro: 14, tornillosOro: 16 }, salida: { puenteExpansion9: 1 }, duracion: 5 * MINUTO },
        { id: 'puenteExpansion10', nombre: 'Puente de madera 10', icono: '🪵', ingredientes: { tablas: 28, vigaOro: 16, tornillosOro: 18 }, salida: { puenteExpansion10: 1 }, duracion: 5 * MINUTO },
        { id: 'cajaReforzada', nombre: 'Caja reforzada', icono: '📦', ingredientes: {"tablas":3,"madera":2,"tornillosMetal":2}, salida: { cajaReforzada: 1 }, duracion: 10 * MINUTO, nivelRequerido: 2 },
        { id: 'bancoReforzado', nombre: 'Banco reforzado', icono: '🪑', ingredientes: {"tablas":4,"vigaMetal":1,"tornillosMetal":4}, salida: { bancoReforzado: 1 }, duracion: 15 * MINUTO, nivelRequerido: 4 },
        { id: 'estanteriaHierro', nombre: 'Estantería de hierro', icono: '🗄️', ingredientes: {"tablas":5,"vigaHierro":1,"tornillosHierro":4,"madera":2}, salida: { estanteriaHierro: 1 }, duracion: 20 * MINUTO, nivelRequerido: 6 },
        { id: 'armarioCobre', nombre: 'Armario de cobre', icono: '🗄️', ingredientes: {"tablas":6,"vigaCobre":2,"tornillosCobre":6,"madera":3}, salida: { armarioCobre: 1 }, duracion: 25 * MINUTO, nivelRequerido: 8 }
    ],
    fundicion: [
        { id: 'carbon', nombre: 'Carbón', icono: '🪨', ingredientes: { madera: 3 }, salida: { carbon: 1 }, duracion: 20 * MINUTO },
        { id: 'ingoteMetal', nombre: 'Lingote de Metal', icono: '🔩', ingredientes: { metal: 3 }, salida: { ingoteMetal: 1 }, duracion: 30 * MINUTO },
        { id: 'ingoteHierro', nombre: 'Lingote de Hierro', icono: '⚙️', ingredientes: { hierro: 3 }, salida: { ingoteHierro: 1 }, duracion: 30 * MINUTO },
        { id: 'ingoteCobre', nombre: 'Lingote de Cobre', icono: '🔔', ingredientes: { cobre: 3 }, salida: { ingoteCobre: 1 }, duracion: 30 * MINUTO },
        { id: 'ingoteOro', nombre: 'Lingote de Oro', icono: '🏆', ingredientes: { oro: 3 }, salida: { ingoteOro: 1 }, duracion: 30 * MINUTO },
        { id: 'vigaMetal', nombre: 'Viga de Metal', icono: '🔩', ingredientes: { ingoteMetal: 2 }, salida: { vigaMetal: 1 }, duracion: 5 * MINUTO },
        { id: 'tornillosMetal', nombre: 'Tornillos de Metal', icono: '⚙️', ingredientes: { ingoteMetal: 1 }, salida: { tornillosMetal: 6 }, duracion: 5 * MINUTO },
        { id: 'vigaHierro', nombre: 'Viga de Hierro', icono: '🔩', ingredientes: { ingoteHierro: 2 }, salida: { vigaHierro: 1 }, duracion: 5 * MINUTO },
        { id: 'tornillosHierro', nombre: 'Tornillos de Hierro', icono: '⚙️', ingredientes: { ingoteHierro: 1 }, salida: { tornillosHierro: 6 }, duracion: 5 * MINUTO },
        { id: 'vigaCobre', nombre: 'Viga de Cobre', icono: '🔩', ingredientes: { ingoteCobre: 2 }, salida: { vigaCobre: 1 }, duracion: 5 * MINUTO },
        { id: 'tornillosCobre', nombre: 'Tornillos de Cobre', icono: '⚙️', ingredientes: { ingoteCobre: 1 }, salida: { tornillosCobre: 6 }, duracion: 5 * MINUTO },
        { id: 'vigaOro', nombre: 'Viga de Oro', icono: '🔩', ingredientes: { ingoteOro: 2 }, salida: { vigaOro: 1 }, duracion: 5 * MINUTO },
        { id: 'tornillosOro', nombre: 'Tornillos de Oro', icono: '⚙️', ingredientes: { ingoteOro: 1 }, salida: { tornillosOro: 6 }, duracion: 5 * MINUTO },
        { id: 'placaMetal', nombre: 'Placa de metal', icono: '🔩', ingredientes: {"ingoteMetal":1}, salida: { placaMetal: 2 }, duracion: 10 * MINUTO, nivelRequerido: 2 },
        { id: 'placaHierro', nombre: 'Placa de hierro', icono: '⚙️', ingredientes: {"ingoteHierro":1}, salida: { placaHierro: 2 }, duracion: 10 * MINUTO, nivelRequerido: 4 },
        { id: 'placaCobre', nombre: 'Placa de cobre', icono: '🟤', ingredientes: {"ingoteCobre":1}, salida: { placaCobre: 2 }, duracion: 10 * MINUTO, nivelRequerido: 6 },
        { id: 'placaOro', nombre: 'Placa de oro', icono: '🏆', ingredientes: {"ingoteOro":1}, salida: { placaOro: 2 }, duracion: 10 * MINUTO, nivelRequerido: 9 }
    ],
    molino: ESTACIONES.molino.recetas.map(receta => ({
        id: receta.id,
        nombre: receta.nombre,
        // Las comidas de animales no traen icono: sin él el trabajo se descartaba al recargar.
        icono: receta.icono ?? '🌾',
        sprite: receta.sprite,
        ingredientes: receta.ingredientes,
        salida: { [receta.id]: 1 },
        duracion: receta.duracionMinutos * MINUTO,
        nivelRequerido: receta.nivelRequerido
    })),
    parrilla: recetasDeEstacion('parrilla'),
    prensa: [
        { id: 'aceiteMaiz', nombre: 'Aceite de maíz', icono: '🫗', ingredientes: { maiz: 3 }, salida: { aceiteMaiz: 1 }, duracion: 10 * MINUTO },
        { id: 'aceiteOliva', nombre: 'Aceite de oliva', icono: '🫒', ingredientes: { aceituna: 2 }, salida: { aceiteOliva: 1 }, duracion: 15 * MINUTO },
        { id: 'aderezo', nombre: 'Aderezo', icono: '🥫', ingredientes: { aceiteMaiz: 1, oregano: 1 }, salida: { aderezo: 1 }, duracion: 5 * MINUTO },
        { id: 'salsa', nombre: 'Salsa de tomate', icono: '🍅', ingredientes: { tomate: 2, cebolla: 1 }, salida: { salsa: 1 }, duracion: 10 * MINUTO }
    ],
    licuadora: [...recetasDeEstacion('licuadora'),
        { id: 'batidoBananoCoco', nombre: 'Batido de banano y coco', icono: '🥤', ingredientes: {"banano":1,"coco":1,"leche":2}, salida: { batidoBananoCoco: 1 }, duracion: 15 * MINUTO, nivelRequerido: 7 },
        { id: 'batidoManzanaMiel', nombre: 'Batido de manzana y miel', icono: '🥤', ingredientes: {"manzana":2,"leche":1,"miel":1}, salida: { batidoManzanaMiel: 1 }, duracion: 15 * MINUTO, nivelRequerido: 9 },
        { id: 'batidoMangoArandano', nombre: 'Batido de mango y arándano', icono: '🥤', ingredientes: {"mango":2,"arandano":2,"leche":2}, salida: { batidoMangoArandano: 1 }, duracion: 20 * MINUTO, nivelRequerido: 12 }
    ],
    conserva: [...recetasDeEstacion('conserva'),
        { id: 'mermeladaArandano', nombre: 'Mermelada de arándano', icono: '🫙', ingredientes: {"arandano":3,"canaAzucar":2}, salida: { mermeladaArandano: 1 }, duracion: 15 * MINUTO, nivelRequerido: 6 },
        { id: 'mermeladaMango', nombre: 'Mermelada de mango', icono: '🫙', ingredientes: {"mango":3,"canaAzucar":2}, salida: { mermeladaMango: 1 }, duracion: 20 * MINUTO, nivelRequerido: 12 },
        { id: 'encurtidoCebolla', nombre: 'Encurtido de cebolla', icono: '🧅', ingredientes: {"cebolla":3,"oregano":1}, salida: { encurtidoCebolla: 1 }, duracion: 10 * MINUTO, nivelRequerido: 8 }
    ],
};

// Productos de estaciones, recetas de cocina y puentes que no están en la lista de recursos de la mochila.
// Sin estar registrados no se pueden recoger (salía "Inventario Lleno") y no cuentan para la capacidad.
const PRODUCTOS_EXTRA_INVENTARIO = [
    ...Object.keys(NOMBRES_EXTRA),
    ...Object.values(RECETAS_ESTACION).flat().flatMap(receta => Object.keys(receta.salida ?? {})),
    ...RECETAS_COCINA.map(receta => receta.id)
];
PRODUCTOS_EXTRA_INVENTARIO.forEach(id => IDS_INVENTARIO.add(id));

// Nombre e icono de un producto extra, para mostrarlo en el cofre.
function datosProductoExtra(id) {
    const receta = Object.values(RECETAS_ESTACION).flat().find(item => item.salida && id in item.salida)
        ?? RECETAS_COCINA.find(item => item.id === id);
    const icono = receta?.icono ?? (id.startsWith('puenteExpansion') ? '🌉' : '📦');
    return { nombre: receta?.nombre ?? NOMBRES_EXTRA[id] ?? id, icono };
}
Object.entries(RECETAS_ESTACION).forEach(([estacion, recetas]) => recetas.forEach(receta => {
    Object.keys(receta.salida ?? {}).forEach(id => {
        // Los objetos que se colocan en la land (como el cofre) van en Equipo, no en Recursos.
        if (objetosEquipables.some(objeto => objeto.estado === id)) return;
        if (!recursosMochila.some(recurso => recurso.estado === id)) recursosMochila.push({ nombre: receta.nombre, icono: receta.icono, sprite: receta.sprite, id: `txt-producto-${id}`, estado: id });
    });
}));
// Se hace aquí, después de declarar las recetas, porque la regla de pedidos las consulta.
pedidosActivos = pedidosActivos.map(pedido => (pedidoDisponible(pedido) ? pedido : generarPedido()));
while (pedidosActivos.length < PEDIDOS_SIMULTANEOS) {
    pedidosActivos.push(generarPedido());
}
actualizarNPCs();

function formatoTiempo(ms) {
    const minutos = Math.ceil(ms / MINUTO);
    if (minutos < 60) return `${minutos} min`;
    const horas = Math.floor(minutos / 60);
    const resto = minutos % 60;
    return resto ? `${horas} h ${resto} min` : `${horas} h`;
}

// Tiempo restante en formato de reloj, por ejemplo 4:59 o 1:02:10.
// Rayo: solo con la energía en 0. Recarga 100 y luego espera 4 horas.
const RAYO_ENERGIA_CANTIDAD = 100;
const RAYO_ESPERA_MS = 4 * 60 * 60 * 1000;
function recargarEnergiaRayo() {
    if (estado.energia > 0) {
        notificar('El rayo solo se usa cuando la energía está en 0.');
        return;
    }
    const restante = (estado.recargaRayoHasta ?? 0) - Date.now();
    if (restante > 0) {
        notificar(`El rayo se recarga en ${formatoRestante(restante)}.`);
        return;
    }
    estado.energia = Math.min(estado.energiaMaxima, RAYO_ENERGIA_CANTIDAD);
    estado.recargaRayoHasta = Date.now() + RAYO_ESPERA_MS;
    notificar('⚡ Recargaste 100 de energía. El rayo estará listo de nuevo en 4 horas.');
    actualizarUI();
    actualizarBotonRayo();
}

let ultimoTextoRayo = '';
let ultimoEstadoVisibleRayo = null;
function actualizarBotonRayo() {
    const boton = document.getElementById('btn-rayo-energia');
    if (!boton) return;
    const mostrar = estado.energia <= 0;
    if (mostrar !== ultimoEstadoVisibleRayo) {
        boton.style.display = mostrar ? 'inline-block' : 'none';
        ultimoEstadoVisibleRayo = mostrar;
    }
    if (!mostrar) return;
    const restante = (estado.recargaRayoHasta ?? 0) - Date.now();
    const texto = restante > 0 ? `⏳ ${formatoRestante(restante)}` : '⚡ Recargar';
    if (texto === ultimoTextoRayo) return;
    ultimoTextoRayo = texto;
    boton.textContent = texto;
    boton.disabled = restante > 0;
}

function formatoRestante(ms) {
    const segundos = Math.max(0, Math.ceil(ms / 1000));
    const horas = Math.floor(segundos / 3600);
    const minutos = Math.floor((segundos % 3600) / 60);
    const seg = segundos % 60;
    const dosDigitos = (n) => String(n).padStart(2, '0');
    return horas ? `${horas}:${dosDigitos(minutos)}:${dosDigitos(seg)}` : `${minutos}:${dosDigitos(seg)}`;
}

function nombreRecurso(id) {
    return NOMBRES_INGREDIENTES[id] || NOMBRES_EXTRA[id] || id;
}

function estaDesbloqueada(receta) {
    if (receta.requiereNFT && !(nftActivo('gallina_dorada'))) return false;
    return receta.nivelRequerido === undefined || estado.nivel >= receta.nivelRequerido;
}

function llaveEstacion() {
    return fabricacionSeleccionada.llave;
}

function abrirModalFab(tipo, fila, col, llave = `${fila}-${col}`) {
    fabricacionSeleccionada = { tipo, llave, receta: null };
    const primera = RECETAS_ESTACION[tipo].find(estaDesbloqueada);
    fabricacionSeleccionada.receta = primera?.id ?? null;
    document.getElementById('modal-fab-titulo').innerText = TITULOS_ESTACION[tipo] + (tipo === 'parrilla' ? (parrillaEncendida(llave) ? ' 🔥 encendida' : ' 🧊 apagada') : '');
    renderizarEstacion();
    document.getElementById('modal-fabricacion').style.display = 'block';
}

function renderizarEstacion() {
    if (!fabricacionSeleccionada) return;
    const { tipo, llave, receta: idReceta } = fabricacionSeleccionada;
    const botonEncender = document.getElementById('btn-encender-fab');
    botonEncender.style.display = tipo === 'parrilla' && !parrillaEncendida(llave) ? 'inline-block' : 'none';
    document.getElementById('modal-fab-titulo').innerText = TITULOS_ESTACION[tipo] + (tipo === 'parrilla' ? (parrillaEncendida(llave) ? ' 🔥 encendida' : ' 🧊 apagada') : '');
    const contenedor = document.getElementById('modal-fab-recipe');
    contenedor.replaceChildren();
    contenedor.style.maxHeight = '50vh';
    contenedor.style.overflowY = 'auto';
    const seleccionada = RECETAS_ESTACION[tipo].find(receta => receta.id === idReceta);
    const recetaCofre = tipo === 'mesa'
        ? RECETAS_ESTACION[tipo].find(receta => receta.id === 'cofreMadera')
        : null;
    const recetasVisibles = recetaCofre
        ? [recetaCofre, ...RECETAS_ESTACION[tipo].filter(receta => receta !== recetaCofre)]
        : RECETAS_ESTACION[tipo];

    recetasVisibles.forEach(receta => {
        const desbloqueada = estaDesbloqueada(receta);
        const opcion = document.createElement('div');
        opcion.className = `recipe-option${receta.id === seleccionada?.id ? ' selected' : ''}`;
        if (receta.sprite) {
            opcion.appendChild(crearImagenSprite(receta.sprite, '', receta.nombre, 'recipe-option-icon sprite-ui'));
        }
        const descripcion = document.createElement('span');
        const ingredientes = Object.entries(receta.ingredientes)
            .map(([id, cantidad]) => `${cantidad} ${nombreRecurso(id)}`)
            .join(' + ');
        const oculta = receta.secreta && !estado[`descubierta_${receta.id}`];
        const nombreVisible = oculta ? 'Receta secreta' : receta.nombre;
        descripcion.textContent = !desbloqueada
            ? `🔒 ${receta.requiereNFT && !(nftActivo('gallina_dorada')) ? 'Requiere NFT de gallina' : `Nivel ${receta.nivelRequerido}`} · ${nombreVisible}`
            : oculta
                ? `❔ ${nombreVisible} · ⏱ ${formatoTiempo(receta.duracion)}`
                : `${receta.icono ? `${receta.icono} ` : ''}${receta.nombre}: ${ingredientes} · ⏱ ${formatoTiempo(receta.duracion)}`;
        opcion.appendChild(descripcion);
        if (desbloqueada) {
            const boton = document.createElement('button');
            boton.type = 'button';
            boton.textContent = 'Seleccionar';
            boton.addEventListener('click', () => seleccionarReceta(receta.id));
            opcion.appendChild(boton);
        }
        contenedor.appendChild(opcion);
    });

    const listoRecoger = productosListosEstaciones[llaveEstacion()];
    const trabajo = trabajosEstaciones[llaveEstacion()];
    const textoStock = document.getElementById('modal-fab-stock');
    document.getElementById('btn-recoger-fab').style.display = listoRecoger ? 'inline-block' : 'none';
    const mostrarEstadoProduccion = (mensaje, sprite, icono, nombre) => {
        textoStock.replaceChildren();
        if (sprite) {
            textoStock.appendChild(crearImagenSprite(sprite, '', nombre, 'station-status-icon sprite-ui'));
        } else if (icono) {
            textoStock.appendChild(document.createTextNode(`${icono} `));
        }
        textoStock.appendChild(document.createTextNode(mensaje));
    };
    if (listoRecoger) {
        mostrarEstadoProduccion(
            `¡Listo para recoger: ${listoRecoger.nombre}! Pulsa Recoger.`,
            listoRecoger.sprite ?? ESTACIONES.comidas[listoRecoger.receta]?.sprite,
            listoRecoger.icono,
            listoRecoger.nombre
        );
    } else if (trabajo) {
        mostrarEstadoProduccion(
            `En proceso: ${trabajo.nombre}. Faltan ${formatoRestante(trabajo.fin - Date.now())}.`,
            trabajo.sprite ?? ESTACIONES.comidas[trabajo.receta]?.sprite,
            trabajo.icono,
            trabajo.nombre
        );
    } else if (seleccionada) {
        const stock = Object.keys(seleccionada.ingredientes)
            .map(id => `${nombreRecurso(id)}: ${estado[id]}`)
            .join(', ');
        textoStock.innerText = `Ingredientes — ${stock}`;
    } else {
        textoStock.innerText = 'Selecciona una receta.';
    }
}

function seleccionarReceta(idReceta) {
    if (!fabricacionSeleccionada) return;
    const receta = RECETAS_ESTACION[fabricacionSeleccionada.tipo].find(item => item.id === idReceta);
    if (!receta || !estaDesbloqueada(receta)) return;
    fabricacionSeleccionada.receta = idReceta;
    renderizarEstacion();
}

function cerrarModalFab() {
    document.getElementById('modal-fabricacion').style.display = 'none';
    fabricacionSeleccionada = null;
}

// Empieza a preparar la receta elegida. Los ingredientes se gastan al empezar.
function parrillaEncendida(llave) {
    return (combustibleEstaciones[llave] ?? 0) > Date.now();
}

// Enciende la parrilla (consume 1 Carbón). Cocinar después es una acción aparte.
function encenderParrilla() {
    if (!fabricacionSeleccionada || fabricacionSeleccionada.tipo !== 'parrilla') return;
    const { llave } = fabricacionSeleccionada;
    if (parrillaEncendida(llave)) {
        notificar('La parrilla ya está encendida.');
        return;
    }
    if (estado.carbon < 1) {
        notificar('Necesitas 1 Carbón para encender la parrilla.');
        return;
    }
    estado.carbon -= 1;
    combustibleEstaciones[llave] = Date.now() + DURACION_COMBUSTIBLE * (1 + sumaEfectoNFT('combustible'));
    notificar('¡Encendiste la parrilla por 30 minutos!');
    actualizarUI();
    renderizarEstacion();
}

// Energía que consume una industria al empezar una receta, según su duración base.
// Mínimo 5. Pozo no pasa por aquí (no consume energía).
function costoEnergiaIndustria(duracionMs) {
    const minutos = duracionMs / MINUTO;
    if (minutos <= 5) return 5;
    if (minutos <= 10) return 6;
    if (minutos <= 20) return 9;
    return 12;
}

function fabricar() {
    if (!fabricacionSeleccionada) return;
    const { tipo, llave, receta: idReceta } = fabricacionSeleccionada;
    const receta = RECETAS_ESTACION[tipo].find(item => item.id === idReceta);
    if (!receta) return;

    if (productosListosEstaciones[llave]) {
        notificar(`Primero recoge ${productosListosEstaciones[llave].nombre} de la estación.`);
        return;
    }
    const trabajo = trabajosEstaciones[llave];
    if (trabajo) {
        notificar(`Esta estación está ocupada con ${trabajo.nombre}. Faltan ${formatoRestante(trabajo.fin - Date.now())}.`);
        return;
    }
    if (!estaDesbloqueada(receta)) {
        notificar(`Necesitas nivel ${receta.nivelRequerido} para preparar ${receta.nombre}.`);
        return;
    }
    const faltantes = Object.entries(receta.ingredientes)
        .filter(([id, cantidad]) => estado[id] < cantidad)
        .map(([id, cantidad]) => `${cantidad} ${nombreRecurso(id)}`);
    if (faltantes.length > 0) {
        notificar(`Ingredientes insuficientes. Necesitas: ${faltantes.join(', ')}.`);
        return;
    }

    if (tipo === 'parrilla' && !parrillaEncendida(llave)) {
        notificar('La parrilla está apagada. Primero enciéndela con el botón Encender (1 Carbón).');
        return;
    }

    if (!gastarEnergia(costoEnergiaIndustria(receta.duracion))) return;

    Object.entries(receta.ingredientes).forEach(([id, cantidad]) => { estado[id] -= cantidad; });
    const duracionReal = Math.round(receta.duracion * Math.max(0.3, 1 + sumaEfectoNFT('cocina')));
    trabajosEstaciones[llave] = {
        tipo,
        receta: idReceta,
        nombre: receta.nombre,
        icono: receta.icono,
        sprite: receta.sprite,
        salida: receta.salida,
        estacion: TITULOS_ESTACION[tipo],
        duracion: duracionReal,
        fin: Date.now() + duracionReal
    };
    notificar(`¡Empezó a preparar ${receta.nombre}! Estará listo en ${formatoTiempo(duracionReal)}.`);
    actualizarUI();
    renderizarEstacion();
}

// Pasa al inventario el producto que estaba listo en una estación. Lo llama el botón Recoger.
function recogerProducto(llave) {
    const listo = productosListosEstaciones[llave];
    if (!listo) return;
    const salida = Object.entries(listo.salida);
    const total = salida.reduce((suma, [, cantidad]) => suma + cantidad, 0);
    if (!hayEspacioInventario(total)) {
        notificar('Inventario Lleno');
        return;
    }
    for (const [id, cantidad] of salida) {
        if (!agregarAlInventario(id, cantidad)) return;
    }
    delete productosListosEstaciones[llave];
    registrarMision(listo.tipo === 'parrilla' ? 'cocinar' : 'fabricar');
    if (listo.receta) registrarRecetaCocinada(listo.receta);
    notificar(`Recogiste ${listo.nombre} de tu ${listo.estacion}.`);
    renderizarEstacion();
    actualizarUI();
}

function recogerDesdeFab() {
    if (!fabricacionSeleccionada) return;
    recogerProducto(llaveEstacion());
}
window.recogerDesdeFab = recogerDesdeFab;
window.encenderParrilla = encenderParrilla;
window.recargarEnergiaRayo = recargarEnergiaRayo;

// TEMPORAL (solo pruebas): recarga 100 monedas. Quitar al lanzar el juego oficialmente.
function recargarMonedasPrueba() {
    estado.dinero += 100;
    notificar('+100 monedas (prueba)');
    actualizarUI();
}
document.getElementById('btn-recargar-monedas')?.addEventListener('click', recargarMonedasPrueba);

// Entrega los platillos terminados. Corre en cada cuadro, así también funciona con el juego cerrado.
function registrarRecetaCocinada(idReceta) {
    const receta = RECETAS_COCINA.find(item => item.id === idReceta);
    if (!receta) return;
    if (receta.secreta && !estado[`descubierta_${receta.id}`]) {
        estado[`descubierta_${receta.id}`] = 1;
        notificar(`¡Descubriste una receta secreta: ${receta.nombre}!`);
    }
    if (!estado[`cocinada_${receta.id}`]) {
        estado[`cocinada_${receta.id}`] = 1;
        estado.recetasDistintas += 1;
    }
    // Recetario: el nivel t pide 3·t recetas distintas. Recompensa: 100·t monedas y 20·t XP.
    while (estado.recetasDistintas >= 3 * estado.recetarioNivel) {
        const nivel = estado.recetarioNivel;
        estado.dinero += 100 * nivel;
        ganarXP(20 * nivel);
        estado.recetarioNivel += 1;
        notificar(`¡Recetario nivel ${nivel} completado! Ganaste ${100 * nivel} monedas.`);
    }
}

function procesarTrabajos() {
    const ahora = Date.now();
    Object.entries(trabajosEstaciones).forEach(([llave, trabajo]) => {
        if (ahora < trabajo.fin) return;
        // El producto queda esperando en la estación hasta que el jugador lo recoja.
        productosListosEstaciones[llave] = {
            tipo: trabajo.tipo,
            receta: trabajo.receta,
            nombre: trabajo.nombre,
            icono: trabajo.icono,
            sprite: trabajo.sprite,
            salida: trabajo.salida,
            estacion: trabajo.estacion
        };
        delete trabajosEstaciones[llave];
        notificar(`¡${trabajo.nombre} listo en tu ${trabajo.estacion}! Ve a recogerlo.`);
        if (fabricacionSeleccionada) renderizarEstacion();
        actualizarUI();
    });
}

// Dibuja el tiempo restante arriba del objeto y una barra de progreso abajo.
// arriba = número: es la altura donde empieza el sprite (su cabeza); la etiqueta queda justo encima.
function dibujarEtiquetaTiempo(x, y, restanteMs, duracionMs, arriba = false) {
    const restante = Math.max(0, restanteMs);
    const texto = formatoRestante(restante);
    const centroX = x + TAMANO_CUADRO / 2;
    const yCaja = typeof arriba === 'number' ? arriba - 21 : (arriba ? y - 26 : y + 5);
    const yBarra = typeof arriba === 'number' ? arriba - 9 : (arriba ? y - 8 : y + 33);
    ctx.font = 'bold 10px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const ancho = Math.max(30, ctx.measureText(texto).width + 6);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(centroX - ancho / 2, yCaja, ancho, 12);
    ctx.fillStyle = '#fff';
    ctx.fillText(texto, centroX, yCaja + 6);
    if (duracionMs) {
        const progreso = Math.min(1, Math.max(0, 1 - restante / duracionMs));
        const xBarra = centroX - 15;
        ctx.fillStyle = '#222';
        ctx.fillRect(xBarra, yBarra, 30, 4);
        ctx.fillStyle = '#2ecc71';
        ctx.fillRect(xBarra, yBarra, 30 * progreso, 4);
    }
}

// Etiqueta de texto corto (por ejemplo "Listo" o "Sin comida") sobre una entidad.
// arriba = true: la etiqueta va sobre la casilla, encima de la cabeza del animal.
function dibujarEtiquetaTexto(x, y, texto, colorFondo, arriba = false) {
    const centroX = x + TAMANO_CUADRO / 2;
    const yCaja = typeof arriba === 'number' ? arriba - 21 : (arriba ? y - 26 : y + 5);
    ctx.font = 'bold 10px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const ancho = Math.max(30, ctx.measureText(texto).width + 6);
    ctx.fillStyle = colorFondo;
    ctx.fillRect(centroX - ancho / 2, yCaja, ancho, 12);
    ctx.fillStyle = '#fff';
    ctx.fillText(texto, centroX, yCaja + 6);
}

// Altura (píxeles) donde empieza el sprite de un animal: aquí van sus barras y etiquetas.
function topeSpriteAnimal(y, tipo) {
    const sprite = SPRITES_ANIMALES[tipo];
    const altura = sprite ? sprite.altura : 0.8;
    let tope = y + TAMANO_CUADRO - TAMANO_CUADRO * altura - 4;
    // El PNG del animal tiene aire transparente arriba: las barras se pegan a la cabeza visible.
    if (sprite?.huella) tope += sprite.huella.arr * (TAMANO_CUADRO * altura / sprite.huella.altoImagen);
    // Separación entre la cabeza y las barras de comida y tiempo.
    const ESPACIO_SOBRE_CABEZA = 6;
    return Math.round(tope) - ESPACIO_SOBRE_CABEZA;
}

// Altura (píxeles) donde empieza el PNG de un objeto según su tipo: sus barras de tiempo van justo encima.
function topeDeSprite(y, tipo) {
    const sprite = SPRITES_POR_TIPO[tipo];
    const altura = sprite && sprite.altura ? sprite.altura : 1;
    let tope = y + TAMANO_CUADRO - TAMANO_CUADRO * altura - 4;
    // Algunos PNG tienen aire transparente arriba: la barra se pega al dibujo visible, no al borde del PNG.
    if (sprite && sprite.topeVisible && sprite.huella) {
        tope += sprite.huella.arr * (TAMANO_CUADRO * altura / sprite.huella.altoImagen);
    }
    return Math.round(tope);
}

// Muestra el tiempo de todo lo que está esperando: árboles, minas, panales, animales y estaciones.
function dibujarTemporizadores() {
    const { x: offsetX, y: offsetY } = desplazamientoMapa();
    const ahora = Date.now();
    ctx.globalAlpha = 1;

    const frutalesVacios = { 71: 'manzano', 73: 'banano', 75: 'arandano', 78: 'coco', 82: 'olivo', 89: 'mango' };
    const minasVacias = { 61: 'metal', 62: 'hierro', 63: 'cobre', 65: 'oro' };

    for (const el of elementosDeMundo(offsetX, offsetY)) {
        {
            const tipo = el.tipo;
            const llave = el.id;
            const x = el.x;
            const y = el.y;

            if (tipo === 3 && tiemposTocon[llave]) {
                const duracion = tiempoCrecimiento.arbol;
                const sprite = SPRITES_POR_TIPO[3];
                const imagen = obtenerImagenSprite(sprite.src);
                if (sprite.recorte && sprite.escalaTocon && imagen.complete && imagen.naturalWidth) {
                    const escala = sprite.escalaTocon;
                    const centroVisibleX = x + TAMANO_CUADRO / 2 + ((sprite.recorte.izq + sprite.recorte.der) / 2 - imagen.naturalWidth / 2) * escala;
                    const topeVisibleY = y + TAMANO_CUADRO - imagen.naturalHeight * escala - 4 + sprite.recorte.arr * escala;
                    dibujarEtiquetaTiempo(centroVisibleX - TAMANO_CUADRO / 2, y, duracion - (ahora - tiemposTocon[llave]), duracion, topeVisibleY);
                } else {
                    dibujarEtiquetaTiempo(x, y, duracion - (ahora - tiemposTocon[llave]), duracion);
                }
            } else if (frutalesVacios[tipo] && arbolesFrutalesVacios[llave]) {
                const duracion = ARBOLES[frutalesVacios[tipo]].tiempo;
                dibujarEtiquetaTiempo(x, y, duracion - (ahora - arbolesFrutalesVacios[llave]), duracion, topeDeSprite(y, tipo));
            } else if (minasVacias[tipo] && tiemposMina[llave]) {
                const duracion = MINAS[minasVacias[tipo]].tiempoRecarga;
                dibujarEtiquetaTiempo(x, y, duracion - (ahora - tiemposMina[llave]), duracion, topeDeSprite(y, tipo));
            } else if (tipo === 81 && panalesVacios[llave]) {
                dibujarEtiquetaTiempo(x, y, tiempoRecargaPanal - (ahora - panalesVacios[llave]), tiempoRecargaPanal, topeDeSprite(y, tipo));
            }
        }
    }

    animalesEnMapa.forEach(animal => {
        const definicion = ANIMALES[animal.tipo];
        const posicion = posicionVisualDeObjeto('animal', animal);
        const x = offsetX + posicion.x - TAMANO_CUADRO / 2;
        const y = offsetY + posicion.y - TAMANO_CUADRO;
        if (!definicion) return;
        const tope = topeSpriteAnimal(y, animal.tipo);
        if (animal.productoListo) {
            // El producto listo se dibuja como icono arriba de las barras (ver dibujarAnimalEnMapa).
        } else if (animal.comida <= 0) {
            dibujarEtiquetaTexto(x, y, 'Sin comida', '#c62828', tope);
        } else {
            const restante = tiempoProduccionAnimal(definicion) - (ahora - animal.tiempoProduccion);
            dibujarEtiquetaTiempo(x, y, restante, tiempoProduccionAnimal(definicion), tope);
        }
    });

    // Tipo del objeto de una estación (industria, molino o estación libre) para saber su altura.
    const tipoDeEstacion = llave => {
        const industria = industrias.find(i => i.id === llave);
        if (industria) return industria.tipo;
        const objeto = libres.find(o => o.id === llave || (o.tipo === 54 && llave === '5-8'));
        return objeto ? objeto.tipo : undefined;
    };

    // Molino: la barra y el LISTO quedan a mitad de su altura, sobre la puerta.
    const topeEstacion = (llave, y) => {
        const tipo = tipoDeEstacion(llave);
        if (tipo === 54) {
            const mitad = y + TAMANO_CUADRO - 4 - TAMANO_CUADRO * SPRITES_POR_TIPO[54].altura / 2;
            return Math.round(mitad + 15);
        }
        return topeDeSprite(y, tipo);
    };

    Object.entries(trabajosEstaciones).forEach(([llave, trabajo]) => {
        const { x, y } = origenDeLlave(llave, offsetX, offsetY);
        dibujarEtiquetaTiempo(x, y, trabajo.fin - ahora, trabajo.duracion, topeEstacion(llave, y));
    });

    Object.keys(productosListosEstaciones).forEach(llave => {
        const { x, y } = origenDeLlave(llave, offsetX, offsetY);
        dibujarEtiquetaTexto(x, y, '✔ Listo', '#2e7d32', topeEstacion(llave, y));
    });
}


// ---- Misiones ----
let ultimoRefrescoMisiones = 0;

// Progreso de una misión en su periodo actual. Si el periodo cambió, empieza de nuevo.
function progresoMision(mision) {
    const clave = claveDelPeriodo(mision.periodo);
    let progreso = misionesProgreso[mision.id];
    if (!progreso || progreso.clave !== clave) {
        progreso = { clave, valor: 0, reclamada: false };
        misionesProgreso[mision.id] = progreso;
    }
    return progreso;
}

function valorMision(mision) {
    if (mision.tipo === 'nivel') return estado.nivel;
    if (mision.tipo === 'expansion') return expansionActual;
    return progresoMision(mision).valor;
}

function misionCompletada(mision) {
    return valorMision(mision) >= mision.meta;
}

// Llama esto cada vez que el jugador hace una acción que cuenta para alguna misión.
function registrarMision(tipo, cantidad = 1) {
    MISIONES.filter(mision => mision.tipo === tipo).forEach(mision => {
        const progreso = progresoMision(mision);
        if (progreso.valor >= mision.meta) return;
        progreso.valor = Math.min(mision.meta, progreso.valor + cantidad);
        if (progreso.valor >= mision.meta) {
            notificar(`¡Misión completada: ${mision.titulo}! Reclama tu recompensa en Misiones.`);
        }
    });
}

// Hay al menos una misión completada que todavía no se ha reclamado.
function hayMisionPorReclamar() {
    return MISIONES.some(mision => !progresoMision(mision).reclamada && misionCompletada(mision));
}

// Muestra u oculta el signo de interrogación rojo en el botón de Misiones.
let marcaMisionVisible = false;
function actualizarMarcaMisiones() {
    const visible = hayMisionPorReclamar();
    if (visible === marcaMisionVisible) return;
    marcaMisionVisible = visible;
    const boton = document.getElementById('btn-misiones');
    if (!boton) return;
    let marca = boton.querySelector('.marca-mision');
    if (visible && !marca) {
        marca = document.createElement('span');
        marca.className = 'marca-mision';
        marca.textContent = '!';
        boton.appendChild(marca);
    } else if (!visible && marca) {
        marca.remove();
    }
}

function reclamarMision(id) {
    const mision = MISIONES.find(item => item.id === id);
    if (!mision) return;
    const progreso = progresoMision(mision);
    if (progreso.reclamada || !misionCompletada(mision)) return;
    progreso.reclamada = true;
    estado.dinero += mision.monedas;
    notificar(`¡Recibiste ${mision.monedas} monedas por "${mision.titulo}"!`);
    actualizarUI();
    renderizarMisiones();
}

function renderizarMisiones() {
    const contenedor = document.getElementById('misiones-contenido');
    contenedor.replaceChildren();
    const periodos = [
        ['diaria', 'Diarias'],
        ['semanal', 'Semanales'],
        ['mensual', 'Mensuales'],
        ['permanente', 'Permanentes']
    ];

    periodos.forEach(([periodo, titulo]) => {
        const encabezado = document.createElement('h3');
        const renovacion = msHastaRenovacion(periodo);
        encabezado.textContent = renovacion === null ? titulo : `${titulo} · se renuevan en ${formatoTiempo(renovacion)}`;
        contenedor.appendChild(encabezado);

        MISIONES.filter(mision => mision.periodo === periodo).forEach(mision => {
            const progreso = progresoMision(mision);
            const valor = valorMision(mision);
            const fila = document.createElement('div');
            fila.className = 'mision';

            const texto = document.createElement('span');
            texto.textContent = `${mision.icono} ${mision.titulo} · ${Math.min(valor, mision.meta)}/${mision.meta} · 💰 ${mision.monedas}`;

            const barra = document.createElement('div');
            barra.className = 'mision-barra';
            const relleno = document.createElement('div');
            relleno.style.width = `${Math.min(100, (valor / mision.meta) * 100)}%`;
            barra.appendChild(relleno);

            const boton = document.createElement('button');
            boton.type = 'button';
            if (progreso.reclamada) {
                boton.textContent = '✔ Reclamada';
                boton.disabled = true;
            } else if (valor >= mision.meta) {
                boton.textContent = 'Reclamar';
                boton.className = 'btn-entregar';
                boton.addEventListener('click', () => reclamarMision(mision.id));
            } else {
                boton.textContent = 'En curso';
                boton.disabled = true;
            }

            fila.append(texto, barra, boton);
            contenedor.appendChild(fila);
        });
    });
}

function abrirMisiones() {
    renderizarMisiones();
    ultimoRefrescoMisiones = Date.now();
    document.getElementById('modal-misiones').style.display = 'block';
}

function cerrarMisiones() {
    document.getElementById('modal-misiones').style.display = 'none';
}

// Mientras la ventana de misiones está abierta, se actualizan los contadores y el progreso.
function refrescarMisionesAbiertas() {
    if (document.getElementById('modal-misiones').style.display !== 'block') return;
    if (Date.now() - ultimoRefrescoMisiones < 1000) return;
    ultimoRefrescoMisiones = Date.now();
    renderizarMisiones();
}

// ---- Energía ----
// Gasta energía de la cuenta. Si no alcanza, avisa y no deja hacer la acción.
// Suma los valores de los NFT que el jugador tiene para un tipo de efecto.
// Un NFT solo hace efecto mientras está colocado en la isla (no en el hotbar ni en la mochila).
function nftActivo(id) { return libres.some(objeto => objeto.nftId === id); }
// El jugador tiene el NFT en cualquier lugar: mochila, hotbar, isla o cofre.
function nftPoseido(id) {
    const item = `nft_${id}`;
    if (cantidadDisponible(item) > 0 || nftActivo(id)) return true;
    return Object.values(contenidoCofres).some(contenido =>
        Array.isArray(contenido) && contenido.some(stack => stack?.item === item));
}
function sumaEfectoNFT(tipo) {
    return NFTS.filter(nft => nftActivo(nft.id) && nft.efecto.tipo === tipo)
        .reduce((suma, nft) => suma + nft.efecto.valor, 0);
}
function factorCrecimiento() { return Math.max(0.25, 1 + sumaEfectoNFT('crecimiento')); }
// Energía que cuesta recoger el producto de cada animal.
const ENERGIA_RECOGER_ANIMAL = { gallina: 1, cerdo: 2, vaca: 4 };
// Tiempo que un cultivo listo puede esperar antes de pudrirse.
const TIEMPO_PUDRICION_CULTIVO = 10 * 60 * 1000;

function tiempoProduccionAnimal(definicion) { return definicion.tiempoProduccion * Math.max(0.3, 1 + sumaEfectoNFT('animales')); }

// Activa un NFT (modo prueba: la compra real con $POW queda pendiente).
function activarNFT(id) {
    const nft = NFTS.find(item => item.id === id);
    if (!nft) { notificar('No existe ese NFT.'); return; }
    estado[`nft_${id}`] = 1;
    notificar(`¡Compraste ${nft.nombre}! Colócalo en tu isla para que haga efecto. (modo prueba)`);
    actualizarHabilidadesUI();
    actualizarUI();
}

function gastarEnergia(cantidad) {
    if (estado.energia < cantidad) {
        notificar('Te quedaste sin energía. Da de comer al personaje o espera a que se recargue.');
        return false;
    }
    estado.energia -= cantidad * Math.max(0, 1 + sumaEfectoNFT('gasto_energia'));
    return true;
}

// ---- Personaje (quieto, pero puede moverse con ✋ Mover) ----

// Cuánto llena de hambre un platillo: de 20 (nivel 1) a 100 (nivel 14).
function valorHambre(receta) {
    return Math.round(20 + ((receta.nivelRequerido - 1) * 80) / 13);
}

// Elige un platillo al azar entre los que el jugador ya puede fabricar (mismas reglas que los pedidos de los NPC).
function pedirPlatoAleatorio() {
    const disponibles = RECETAS_COCINA.filter(receta => itemDisponible(receta.id));
    if (disponibles.length === 0) return null;
    const receta = disponibles[Math.floor(Math.random() * disponibles.length)];
    return { tipo: receta.id, producto: receta.nombre, icono: receta.icono };
}

// Crea al personaje solo si la partida todavía no tiene uno; su posición se conserva.
function asegurarPersonaje() {
    if (libres.some(objeto => objeto.tipo === 90)) return;
    const posicion = POSICION_FIJA[90];
    libres.push(crearObjetoMundo(90, 'personaje-fijo', posicion.x, posicion.y));
}

// Hambre y sed bajan poco a poco. La energía sube mientras al menos una de las dos esté por encima de 50.
// Solo baja cuando hambre y sed están las dos en 50 o menos: 20 puntos por paso de 30 s, solo con el jugador online.
const PUNTOS_POR_CICLO_ANIMAL = 20;  // comida que gasta un animal en cada ciclo de producción
const ENERGIA_BAJA_RAPIDA = 20;  // puntos por paso de 30 s con hambre y sed en 50 o menos (~25 min de 1000 a cero)
// Se calcula por pasos de 30 segundos desde la última vez, mientras el juego está abierto.
let ultimaLlamadaNecesidades = null;
function actualizarNecesidades() {
    const ahora = Date.now();
    // Sin conexión o con la pestaña oculta el tiempo no cuenta: hambre, sed y energía quedan congeladas.
    if (ultimaLlamadaNecesidades === null || document.hidden || !estado.ultimaNecesidades) {
        estado.ultimaNecesidades = ahora;
        ultimaLlamadaNecesidades = ahora;
        return;
    }
    ultimaLlamadaNecesidades = ahora;
    // Rescate único para partidas que quedaron con la energía en 0 por el tiempo ausente.
    if (!estado.rescateEnergiaV1) {
        estado.rescateEnergiaV1 = true;
        estado.energia = Math.max(estado.energia, 100);
    }
    let pasos = 0;
    while (ahora - estado.ultimaNecesidades >= PASO_NECESIDADES && pasos < 50000) {
        estado.ultimaNecesidades += PASO_NECESIDADES;
        pasos++;
        estado.hambre = Math.max(0, estado.hambre - 0.1);   // 1 punto cada 5 minutos
        estado.sed = Math.max(0, estado.sed - 0.125);       // 1 punto cada 4 minutos
        const hambreBaja = estado.hambre <= 50;
        const sedBaja = estado.sed <= 50;
        if (hambreBaja && sedBaja) {
            estado.energia = Math.max(0, estado.energia - ENERGIA_BAJA_RAPIDA);
        } else if (estado.energia < estado.energiaMaxima) {
            estado.energia = Math.min(estado.energiaMaxima, estado.energia + (1 + sumaEfectoNFT('energia')));   // 1 punto cada 30 segundos
        }
        // Animales sin comida al empezar el paso: su producción estuvo pausada durante el paso.
        const sinComidaAlInicio = new Set(animalesEnMapa.filter(animal => animal.comida <= 0).map(animal => animal.id));
        // Red de comederos: cada animal alimentado gasta 1 punto por paso y, si su comedero está vacío, come de otro del mismo tipo.
        const comederosRed = libres
            .filter(objeto => CLASE_POR_TIPO_COMEDERO[objeto.tipo])
            .map(objeto => ({ ref: objeto, id: objeto.id, clase: CLASE_POR_TIPO_COMEDERO[objeto.tipo], x: objeto.x, y: objeto.y, comida: objeto.comida ?? 0 }));
        const alimentados = consumirPasoRed(animalesEnMapa, comederosRed, RADIO_COMEDERO_CASILLAS * TAMANO_CUADRO);
        comederosRed.forEach(c => {
            c.ref.comida = c.comida;
            actualizarTipoComedero(c.ref);
        });
        // Los animales alimentados por la red mantienen la comida llena; los demás la pierden con el tiempo.
        animalesEnMapa.forEach(animal => {
            const definicion = ANIMALES[animal.tipo];
            if (!definicion) return;
            if (alimentados.has(animal.id)) {
                animal.comida = 100;
                return;
            }
            const bajada = PUNTOS_POR_CICLO_ANIMAL * PASO_NECESIDADES / definicion.tiempoProduccion;
            animal.comida = Math.max(0, animal.comida - bajada);
        });
        // Producción pausada: mientras el animal no tiene comida, su tiempo de producción no avanza.
        // Cada paso sin comida corre el inicio del tiempo un paso, así el contador no cuenta esas esperas.
        animalesEnMapa.forEach(animal => {
            if (!ANIMALES[animal.tipo] || animal.productoListo) return;
            if (sinComidaAlInicio.has(animal.id) || animal.comida <= 0) animal.tiempoProduccion += PASO_NECESIDADES;
        });
        // Pide comida con hambre en 50 o menos y sigue pidiendo hasta llegar a 100 (saciado).
        // Pide agua con sed en 50 o menos y sigue pidiendo hasta llegar a 100.
        if (estado.hambre >= 100) estado.pideComida = false;
        else if (hambreBaja) estado.pideComida = true;
        if (estado.sed >= 100) estado.personajePideAgua = false;
        else if (sedBaja) estado.personajePideAgua = true;
        if (estado.pideComida && !personajePedido) personajePedido = pedirPlatoAleatorio();
    }
    if (pasos > 0) {
        actualizarUI();
        if (document.getElementById('modal-personaje').style.display === 'block') renderizarPersonaje();
    }
}

function renderizarPersonaje() {
    const hambre = Math.floor(estado.hambre);
    const sed = Math.floor(estado.sed);
    const energia = Math.floor(estado.energia);
    document.getElementById('personaje-estado').textContent =
        `🍖 Hambre: ${hambre}/100 · 💧 Sed: ${sed}/100 · ⚡ Energía: ${energia}/${estado.energiaMaxima}`;
    document.getElementById('personaje-vaso').textContent = `Vaso con agua: ${estado.vasoLleno > 0 ? 'sí' : 'no'}`;
    const pedidos = [];
    if (personajePedido) pedidos.push(`Quiere comer: ${personajePedido.icono} ${personajePedido.producto}`);
    else if (estado.pideComida) pedidos.push('Tiene hambre: aún no tienes platillos que pueda pedir.');
    if (estado.personajePideAgua) pedidos.push('Quiere agua: 💧');
    document.getElementById('personaje-pedido').textContent = pedidos.length > 0
        ? pedidos.join(' · ')
        : 'No te está pidiendo nada por ahora.';
}

function abrirPersonaje() {
    renderizarPersonaje();
    document.getElementById('modal-personaje').style.display = 'block';
}

function cerrarPersonaje() {
    document.getElementById('modal-personaje').style.display = 'none';
}

// Solo acepta el platillo que pide, y debe estar en la mochila.
function darDeComer() {
    if (!personajePedido) {
        notificar('El personaje no te está pidiendo nada ahora.');
        return;
    }
    const receta = RECETAS_COCINA.find(item => item.id === personajePedido.tipo);
    if (!receta || cantidadDisponible(receta.id) < 1) {
        notificar(`No tienes ${personajePedido.producto} para darle.`);
        return;
    }
    if (!consumirUnidad(receta.id)) return;
    estado.hambre = Math.min(100, estado.hambre + valorHambre(receta));
    personajePedido = null;
    if (estado.hambre >= 100) estado.pideComida = false;
    else if (estado.pideComida) personajePedido = pedirPlatoAleatorio();
    notificar(`¡El personaje comió ${receta.nombre}!`);
    actualizarUI();
    renderizarPersonaje();
}

function darDeBeber() {
    if (cantidadDisponible('vasoLleno') < 1) {
        notificar('No tienes un vaso con agua. Llénalo en el pozo primero.');
        return;
    }
    if (!consumirUnidad('vasoLleno')) return;
    estado.sed = Math.min(100, estado.sed + 40 * (1 + sumaEfectoNFT('sed')));
    if (estado.sed >= 100) estado.personajePideAgua = false;
    notificar('¡El personaje bebió agua!');
    actualizarUI();
    renderizarPersonaje();
}

// ---- Pozo y vaso ----
function llenarVaso() {
    if (cantidadDisponible('vasoLleno') >= 1) {
        notificar('El vaso ya está lleno.');
        return;
    }
    if (!agregarAlInventario('vasoLleno')) return;
    notificar('¡Llenaste el vaso de agua!');
    actualizarUI();
}

// Centra el dibujo visible del PNG dentro de su cuadro en la tienda (el PNG tiene transparencia alrededor).
function centrarImagenTienda(imagen) {
    const aplicar = () => {
        const limites = medirLimitesVisibles(imagen);
        if (!limites) return;
        const ancho = imagen.naturalWidth;
        const alto = imagen.naturalHeight;
        const mayor = Math.max(ancho, alto);
        const dx = (((limites.izq + limites.der) / 2) - ancho / 2) / mayor * 100;
        const dy = (((limites.arr + limites.aba) / 2) - alto / 2) / mayor * 100;
        imagen.style.transform = `translate(${-dx}%, ${-dy}%)`;
    };
    if (imagen.complete && imagen.naturalWidth) aplicar();
    else imagen.addEventListener('load', aplicar, { once: true });
}

function abrirTienda() {
    const modal = document.getElementById('modal-tienda');
    const contenedorItems = document.getElementById('tienda-items-container');
    contenedorItems.replaceChildren();

    const panelSemillas = crearPanelTienda('semillas');
    Object.entries(CULTIVOS).forEach(([tipo, cultivo]) => {
        if (!productoDisponible(tipo)) return;
        const item = document.createElement('div');
        item.className = 'shop-item';
        const imagenSemilla = crearImagenSprite(`assets/cultivos/saquito_${ARCHIVO_CULTIVO[tipo] || tipo}.png`, cultivo.nombre, `Saquito de ${cultivo.nombre}`, 'sprite-ui tienda-sprite tienda-sprite-semilla');
        centrarImagenTienda(imagenSemilla);
        item.appendChild(imagenSemilla);
        const detalle = document.createElement('span');
        detalle.textContent = `Semilla de ${cultivo.nombre} · ${cultivo.costo} c/u`;

        const cantidadInput = document.createElement('input');
        cantidadInput.type = 'number';
        cantidadInput.min = '1';
        cantidadInput.max = '999';
        cantidadInput.value = '1';
        cantidadInput.className = 'input-cantidad';
        cantidadInput.setAttribute('aria-label', `Cantidad de semillas de ${cultivo.nombre}`);

        const total = document.createElement('span');
        total.className = 'total-semillas';
        const leerCantidad = () => Math.min(999, Math.max(1, Math.floor(Number(cantidadInput.value) || 1)));
        const actualizarTotal = () => { total.textContent = `Total: ${leerCantidad() * cultivo.costo} monedas`; };
        cantidadInput.addEventListener('input', actualizarTotal);
        cantidadInput.addEventListener('change', () => { cantidadInput.value = leerCantidad(); actualizarTotal(); });
        actualizarTotal();

        const boton = document.createElement('button');
        boton.className = 'btn-comprar';
        boton.textContent = 'Comprar';
        boton.addEventListener('click', () => comprarSemilla(tipo, leerCantidad()));
        item.append(detalle, cantidadInput, total, boton);
        panelSemillas.appendChild(item);
    });

    const panelIndustrias = crearPanelTienda('industrias');
    objetosEquipables.filter(objeto => ESTACIONES_EN_TIENDA.includes(objeto.id)).forEach(objeto => {
        const item = document.createElement('div');
        item.className = 'shop-item';
        if (objeto.sprite) {
            const imagenIndustria = crearImagenSprite(objeto.sprite, objeto.icono, objeto.nombre, 'sprite-ui tienda-sprite tienda-sprite-industria');
            centrarImagenTienda(imagenIndustria);
            item.appendChild(imagenIndustria);
        }
        const detalle = document.createElement('span');
        detalle.textContent = `${objeto.nombre} (${PRECIO_ESTACION_PRUEBA} monedas) · Tienes ${estado[objeto.estado]}`;
        const expansionIndustria = objeto.id === 'lecheria' ? 1 :
            objeto.id === 'prensa' ? 2 :
            objeto.id === 'conserva' ? 3 :
            objeto.id === 'licuadora' ? 5 : null;
        const bloqueada = expansionIndustria !== null && expansionActual < expansionIndustria;
        const boton = document.createElement('button');
        boton.className = 'btn-comprar';
        boton.textContent = bloqueada ? `Requiere expansión ${expansionIndustria}` : 'Comprar';
        boton.disabled = bloqueada;
        boton.addEventListener('click', () => comprarEstacion(objeto.id));
        item.append(detalle, boton);
        panelIndustrias.appendChild(item);
    });
    const itemEspantapajaros = document.createElement('div');
    itemEspantapajaros.className = 'shop-item';
    const detalleEspantapajaros = document.createElement('span');
    detalleEspantapajaros.textContent = `Espantapájaros (${PRECIO_ESPANTAPAJAROS_PRUEBA} monedas) · Tienes ${estado.espantapajaro}`;
    const bloqueadoEspantapajaros = expansionActual < 3;
    const botonEspantapajaros = document.createElement('button');
    botonEspantapajaros.className = 'btn-comprar';
    botonEspantapajaros.textContent = bloqueadoEspantapajaros ? 'Requiere expansión 3' : 'Comprar';
    botonEspantapajaros.disabled = bloqueadoEspantapajaros;
    botonEspantapajaros.addEventListener('click', comprarEspantapajaros);
    itemEspantapajaros.append(detalleEspantapajaros, botonEspantapajaros);
    panelIndustrias.appendChild(itemEspantapajaros);

    const panelAnimales = crearPanelTienda('animales');
    Object.entries(ANIMALES).forEach(([tipo, animal]) => {
        const item = document.createElement('div');
        item.className = 'shop-item';
        const spriteAnimal = SPRITES_ANIMALES[tipo];
        if (spriteAnimal) {
            const imagenAnimal = crearImagenSprite(spriteAnimal.src, spriteAnimal.fallback, animal.nombre, 'sprite-ui tienda-sprite tienda-sprite-animal');
            centrarImagenTienda(imagenAnimal);
            item.appendChild(imagenAnimal);
        }
        const detalle = document.createElement('span');
        detalle.textContent = `${animal.nombre} (${animal.precio} monedas) · Produce ${animal.iconoProducto}`;
        const boton = document.createElement('button');
        boton.className = 'btn-comprar';
        boton.textContent = 'Comprar';
        boton.addEventListener('click', () => comprarAnimal(tipo));
        item.append(detalle, boton);
        panelAnimales.appendChild(item);
    });

    const panelNFT = crearPanelTienda('nft');
    const notaNFT = document.createElement('p');
    notaNFT.className = 'tienda-nota';
    notaNFT.textContent = `Prueba: ${PRECIO_NFT_PRUEBA} monedas cada uno.`;
    panelNFT.appendChild(notaNFT);
    NFTS.forEach(nft => {
        const item = document.createElement('div');
        item.className = 'shop-item';
        const detalle = document.createElement('span');
        detalle.textContent = `${nft.icono} ${nft.nombre} · ${nft.descripcion}`;
        const boton = document.createElement('button');
        boton.className = 'btn-comprar';
        const comprado = nftPoseido(nft.id);
        boton.textContent = comprado ? 'Comprado' : `Comprar ${PRECIO_NFT_PRUEBA} monedas`;
        boton.disabled = comprado;
        boton.addEventListener('click', () => comprarNFT(nft.id));
        item.append(detalle, boton);
        panelNFT.appendChild(item);
    });

    aplicarPestanaTienda();
    modal.style.display = 'flex';
}

// Pestañas de la tienda: cada sección tiene su panel; solo se muestra el activo.
let pestanaTienda = 'semillas';
function crearPanelTienda(clave) {
    const panel = document.createElement('div');
    panel.className = 'tienda-panel';
    panel.dataset.panel = clave;
    document.getElementById('tienda-items-container').appendChild(panel);
    return panel;
}

function cambiarPestanaTienda(clave) {
    pestanaTienda = clave;
    aplicarPestanaTienda();
}

function aplicarPestanaTienda() {
    document.querySelectorAll('#tienda-pestanas button').forEach(boton => {
        boton.classList.toggle('activa', boton.dataset.pestana === pestanaTienda);
    });
    document.querySelectorAll('#tienda-items-container .tienda-panel').forEach(panel => {
        panel.hidden = panel.dataset.panel !== pestanaTienda;
    });
}

// Precio de prueba en monedas. El precio real en $POW queda pendiente (wallet y revisión legal).
const PRECIO_NFT_PRUEBA = 10;

// Estaciones que se venden en la tienda. La primera unidad se compra con monedas; las siguientes irán en POW.
// Por ahora todas cuestan monedas para pruebas.
const ESTACIONES_EN_TIENDA = ['horno', 'parrilla', 'mesa', 'fundicion', 'pozo', 'lecheria', 'prensa', 'licuadora', 'conserva'];
const PRECIO_ESTACION_PRUEBA = 50;

function comprarEstacion(id) {
    const objeto = objetosEquipables.find(item => item.id === id);
    if (!objeto || !ESTACIONES_EN_TIENDA.includes(id)) return;
    const expansionIndustria = id === 'lecheria' ? 1 :
        id === 'prensa' ? 2 :
        id === 'conserva' ? 3 :
        id === 'licuadora' ? 5 : null;
    if (expansionIndustria !== null && expansionActual < expansionIndustria) {
        notificar(`Necesitas completar la expansión ${expansionIndustria} para comprar ${objeto.nombre}.`);
        return;
    }
    if (!puedeAgregarAlInventario(objeto.estado)) return;
    if (estado.dinero < PRECIO_ESTACION_PRUEBA) { notificar(`Necesitas ${PRECIO_ESTACION_PRUEBA} monedas para comprar ${objeto.nombre}.`); return; }
    estado.dinero -= PRECIO_ESTACION_PRUEBA;
    agregarAlInventario(objeto.estado);
    notificar(`¡Compraste ${objeto.nombre}! Ya la puedes colocar.`);
    actualizarUI();
    abrirTienda();
}

// Precio de prueba del espantapájaros. Solo se vende desde la expansión 3.
const PRECIO_ESPANTAPAJAROS_PRUEBA = 10;

function comprarEspantapajaros() {
    if (expansionActual < 3) { notificar('Necesitas completar la expansión 3 para comprar el espantapájaros.'); return; }
    if (!puedeAgregarAlInventario('espantapajaro')) return;
    if (estado.dinero < PRECIO_ESPANTAPAJAROS_PRUEBA) { notificar(`Necesitas ${PRECIO_ESPANTAPAJAROS_PRUEBA} monedas para comprar el espantapájaros.`); return; }
    estado.dinero -= PRECIO_ESPANTAPAJAROS_PRUEBA;
    agregarAlInventario('espantapajaro');
    notificar('¡Compraste un espantapájaros! Colócalo en la land de la expansión 3.');
    actualizarUI();
    abrirTienda();
}

function comprarNFT(id) {
    const nft = NFTS.find(item => item.id === id);
    if (!nft) return;
    if (nftPoseido(id)) { notificar('Ya tienes este NFT.'); return; }
    if (!puedeAgregarAlInventario(`nft_${id}`)) return;
    if (estado.dinero < PRECIO_NFT_PRUEBA) { notificar(`Necesitas ${PRECIO_NFT_PRUEBA} monedas para ${nft.nombre}.`); return; }
    estado.dinero -= PRECIO_NFT_PRUEBA;
    activarNFT(id);
    abrirTienda();
}
function cerrarTienda() { document.getElementById('modal-tienda').style.display = 'none'; }

function abrirTiendaAnimales() {
    document.getElementById('modal-tienda-animales').style.display = 'block';
}

function cerrarTiendaAnimales() {
    document.getElementById('modal-tienda-animales').style.display = 'none';
}

function comprarAnimal(tipo) {
    const animal = ANIMALES[tipo];
    if (!animal) {
        notificar('Animal no válido.');
        return;
    }
    if (estado.dinero < animal.precio) {
        notificar(`Necesitas ${animal.precio} monedas para comprar una ${animal.nombre}.`);
        return;
    }

    if (!puedeAgregarAlInventario(`animal-${tipo}`)) return;
    estado.dinero -= animal.precio;
    agregarAlInventario(`animal-${tipo}`);
    actualizarUI();
}

function comprarSemilla(tipo, cantidad = 1) {
    const cultivo = CULTIVOS[tipo];
    if (!cultivo) return;
    if (!productoDisponible(tipo)) { notificar('Esta semilla se desbloquea en una expansión avanzada.'); return; }
    const unidades = Math.min(999, Math.max(1, Math.floor(cantidad)));
    const total = cultivo.costo * unidades;

    const estadoSemillas = `semillas${tipo[0].toUpperCase()}${tipo.slice(1)}`;
    if (estado.dinero < total) {
        notificar(`Necesitas ${total} monedas para ${unidades} semillas de ${cultivo.nombre}.`);
        return;
    }

    if (!puedeAgregarAlInventario(estadoSemillas, unidades)) return;
    estado.dinero -= total;
    agregarAlInventario(estadoSemillas, unidades);
    notificar(`¡Compraste ${unidades} semillas de ${cultivo.nombre} por ${total} monedas!`);
    actualizarUI();
}

function abrirMochila() {
    actualizarUI();
    aplicarPestanaMochila();
    document.getElementById('modal-backpack').style.display = 'block';
}

// Pestañas de la mochila: Recursos, Animales y Equipo. Solo se ve la pestaña activa.
let pestanaMochila = 'recursos';
function cambiarPestanaMochila(clave) {
    pestanaMochila = clave;
    aplicarPestanaMochila();
}

function aplicarPestanaMochila() {
    document.querySelectorAll('#backpack-pestanas button').forEach(boton => {
        boton.classList.toggle('activa', boton.dataset.pestana === pestanaMochila);
    });
    document.querySelectorAll('#modal-backpack .backpack-panel').forEach(panel => {
        panel.hidden = panel.dataset.panel !== pestanaMochila;
    });
}

// Pie de una tarjeta equipable: indica si el objeto está en la hotbar y ofrece EQUIPAR o DESEQUIPAR.
function crearPieEquipo(idObjeto) {
    const pie = document.createElement('div');
    pie.className = 'backpack-equipment-footer';
    pie.dataset.equipo = idObjeto;
    const estadoEquipo = document.createElement('span');
    estadoEquipo.className = 'backpack-equipped';
    const boton = document.createElement('button');
    boton.className = 'backpack-equip-button';
    boton.type = 'button';
    boton.addEventListener('click', () => {
        if (indiceHotbarDeMochila(idObjeto) !== -1) devolverAMochila(idObjeto);
        else equiparEnHotbar(idObjeto);
    });
    pie.append(estadoEquipo, boton);
    return pie;
}

function actualizarPieEquipo(pie) {
    const indice = indiceHotbarDeMochila(pie.dataset.equipo);
    const enHotbar = indice !== -1;
    pie.querySelector('.backpack-equipped').textContent = enHotbar ? `En Hotbar ${indice + 1}` : '';
    const boton = pie.querySelector('.backpack-equip-button');
    boton.textContent = enHotbar ? 'DESEQUIPAR' : 'EQUIPAR';
    boton.classList.toggle('backpack-equip-button-quitar', enHotbar);
    boton.classList.toggle('backpack-equip-button-equipar', !enHotbar);
}

// Únicas comidas que se equipan desde Recursos (para alimentar animales desde la hotbar).
const ESTADOS_COMIDA_EQUIPABLE = ['comidaGallina', 'comidaCerdo', 'comidaVaca'];

function renderizarRecursosMochila() {
    const lista = document.getElementById('backpack-resources-list');

    recursosMochila.forEach(recurso => {
        const cantidad = estado[recurso.estado];
        let item = lista.querySelector(`[data-resource="${recurso.estado}"]`);
        if (!item) {
            item = document.createElement('div');
            item.className = 'backpack-equipment';
            item.dataset.resource = recurso.estado;
            const cabecera = document.createElement('div');
            cabecera.className = 'backpack-equipment-header';
            const nombre = document.createElement('span');
            nombre.className = 'backpack-equipment-name';
            nombre.textContent = recurso.nombre;
            const contador = document.createElement('span');
            contador.id = recurso.id;
            contador.className = 'backpack-equipment-count';
            cabecera.append(nombre, contador);
            const visual = document.createElement('div');
            visual.className = 'backpack-equipment-visual';
            visual.appendChild(crearIconoMochila(
                recurso.sprite,
                recurso.icono,
                recurso.nombre,
                ['comidaGallina', 'comidaCerdo', 'comidaVaca'].includes(recurso.estado)
            ));
            item.append(cabecera, visual);
            // Los cultivos y recursos no tienen EQUIPAR: solo las comidas se equipan desde aquí.
            if (ESTADOS_COMIDA_EQUIPABLE.includes(recurso.estado)) item.appendChild(crearPieEquipo(recurso.estado));
            marcarComidaArrastrable(item, recurso.estado);
            lista.appendChild(item);
        }
        item.hidden = cantidad <= 0;
        const pie = item.querySelector('.backpack-equipment-footer');
        if (pie) actualizarPieEquipo(pie);
        const contador = document.getElementById(recurso.id);
        if (contador) contador.textContent = cantidad;
    });
}

function cerrarMochila() {
    document.getElementById('modal-backpack').style.display = 'none';
}

function obtenerCantidadObjeto(objeto) {
    if (objeto.tipo === 'herramienta') return 1;
    if (objeto.tipo === 'animal') return estado.animalesEnMochila[objeto.animalTipo] || 0;
    return estado[objeto.estado];
}

// Índice del slot de hotbar que ocupa un objeto de la mochila (no uno traído desde un cofre).
function indiceHotbarDeMochila(idObjeto) {
    const indice = hotbar.indexOf(idObjeto);
    return indice !== -1 && hotbarDirecto[indice] === null ? indice : -1;
}

function obtenerObjetoHotbar(idObjeto) {
    // Un cultivo traído desde un cofre comparte ID con su semilla (ej. 'trigo'): si el slot es directo, manda el cultivo.
    const esDirecto = idObjeto !== null && hotbarDirecto.includes(idObjeto);
    const equipable = esDirecto ? null : objetosEquipables.find(item => item.id === idObjeto);
    if (equipable) return equipable;
    const recurso = recursosInventarioCofre().find(item => item.estado === idObjeto);
    return recurso ? {
        id: idObjeto,
        nombre: recurso.nombre,
        icono: recurso.icono,
        sprite: recurso.sprite,
        tipo: 'inventario',
        estado: idObjeto
    } : null;
}

// Tamaño del PNG en el hotbar para cada industria: el dibujo visible mide ~58 px y queda dentro del cuadro.
const TAMANO_HOTBAR_INDUSTRIA = {
    horno: 80,
    parrilla: 98,
    mesa: 91,
    fundicion: 94,
    pozo: 77,
    lecheria: 59,
    prensa: 65,
    licuadora: 60,
    conserva: 77
};

// Tamaño del PNG de cada animal en el hotbar: el dibujo visible mide ~58 px y queda dentro del cuadro.
const TAMANO_HOTBAR_ANIMAL = { gallina: 101, vaca: 97, cerdo: 109 };

// Desplazamiento (en % del cuadro) entre el centro del dibujo visible del PNG y el centro de su caja.
const CENTROS_HOTBAR = {};
function centrarSpriteHotbar(imagen, src) {
    if (!CENTROS_HOTBAR[src]) {
        const cargada = obtenerImagenSprite(src);
        if (!cargada) return;
        if (!cargada.complete || !cargada.naturalWidth) {
            cargada.addEventListener('load', () => renderizarHotbar(), { once: true });
            return;
        }
        const limites = medirLimitesVisibles(cargada);
        const ancho = cargada.naturalWidth;
        const alto = cargada.naturalHeight;
        const mayor = Math.max(ancho, alto);
        CENTROS_HOTBAR[src] = limites
            ? {
                dx: (((limites.izq + limites.der) / 2) - ancho / 2) / mayor * 100,
                dy: (((limites.arr + limites.aba) / 2) - alto / 2) / mayor * 100
            }
            : { dx: 0, dy: 0 };
    }
    const { dx, dy } = CENTROS_HOTBAR[src];
    imagen.style.transform = `translate(calc(-50% - ${dx}%), calc(-50% - ${dy}%))`;
}

function renderizarHotbar() {
    document.querySelectorAll('.hotbar-slot').forEach((slot, indice) => {
        const objeto = obtenerObjetoHotbar(hotbar[indice]);
        slot.replaceChildren();
        delete slot.dataset.comida;
        slot.draggable = false;
        slot.classList.toggle('selected', indice === espacioHotbarSeleccionado);
        slot.classList.toggle('hotbar-slot-con-saquito', !!objeto?.esSemilla);

        if (!objeto) {
            slot.setAttribute('aria-label', `Espacio ${indice + 1} vacío`);
            const vacio = document.createElement('span');
            vacio.className = 'hotbar-slot-empty';
            vacio.textContent = `Espacio ${indice + 1}`;
            slot.appendChild(vacio);
            return;
        }

        slot.setAttribute('aria-label', `Espacio ${indice + 1}: ${objeto.nombre}`);
        marcarComidaArrastrable(slot, objeto.id);
        const spriteAnimal = objeto.tipo === 'animal' ? SPRITES_ANIMALES[objeto.animalTipo] : null;
        const recorteNFT = objeto.nftId ? NFT_RECORTE[objeto.nftId] : null;
        const esComida = objeto.id === 'comidaGallina' || objeto.id === 'comidaCerdo' || objeto.id === 'comidaVaca';
        const icono = objeto.sprite
            ? crearImagenSprite(recorteNFT?.url ?? objeto.sprite, objeto.icono ?? '', objeto.nombre, `hotbar-slot-icon sprite-ui hotbar-slot-grande${esComida ? ' hotbar-slot-comida' : ''}${TAMANO_HOTBAR_INDUSTRIA[objeto.id] ? ' hotbar-slot-industria' : ''}`)
            : spriteAnimal
                ? crearImagenSprite(spriteAnimal.src, spriteAnimal.fallback, objeto.nombre, 'hotbar-slot-icon sprite-ui hotbar-slot-grande hotbar-slot-animal')
                : document.createElement('span');
        const tamanoHotbar = TAMANO_HOTBAR_INDUSTRIA[objeto.id] ?? TAMANO_HOTBAR_ANIMAL[objeto.animalTipo];
        if (tamanoHotbar) {
            icono.style.width = `${tamanoHotbar}px`;
            icono.style.height = `${tamanoHotbar}px`;
        }
        if (!objeto.sprite && !spriteAnimal) {
            icono.className = 'hotbar-slot-icon';
            icono.textContent = objeto.icono;
        }
        if (recorteNFT) {
            // NFT: ocupa el 80% de la casilla, con su parte visible y proporción propias.
            const escala = TAMANO_HOTBAR_NFT / Math.max(recorteNFT.ancho, recorteNFT.alto);
            icono.style.width = `${Math.round(recorteNFT.ancho * escala)}px`;
            icono.style.height = `${Math.round(recorteNFT.alto * escala)}px`;
            icono.style.filter = filtroNFT(NFT_COLOR[objeto.nftId] ?? '#ffd54a');
        } else if (icono.tagName === 'IMG') centrarSpriteHotbar(icono, objeto.sprite ?? spriteAnimal.src);
        const nombre = document.createElement('span');
        nombre.className = 'hotbar-slot-name';
        nombre.textContent = objeto.nombre;
        slot.append(icono, nombre);

        if (objeto.tipo === 'inventario' || objeto.tipo === 'animal') {
            const cantidad = document.createElement('span');
            cantidad.className = 'hotbar-slot-count';
            cantidad.textContent = `x${hotbarDirecto[indice] !== null ? 1 : obtenerCantidadObjeto(objeto)}`;
            slot.appendChild(cantidad);
        }
        if (hotbarDirecto[indice] !== null) {
            const devolver = document.createElement('button');
            devolver.type = 'button';
            devolver.className = 'hotbar-slot-return';
            devolver.title = 'Devolver a la mochila';
            devolver.setAttribute('aria-label', `Devolver ${objeto.nombre} a la mochila`);
            devolver.textContent = '↩';
            devolver.addEventListener('click', event => {
                event.stopPropagation();
                devolverAMochila(objeto.id);
            });
            slot.appendChild(devolver);
        }
    });
}

// Icono de la mochila: el PNG si existe; si no, el emoji de respaldo.
function crearIconoMochila(sprite, icono, nombre, esComida = false) {
    if (sprite) return crearImagenSprite(sprite, icono, nombre, `mochila-icono sprite-ui${esComida ? ' comida-animal-icono' : ''}`);
    const texto = document.createElement('span');
    texto.className = 'mochila-icono';
    texto.textContent = icono ?? '';
    return texto;
}

function renderizarMochila() {
    const listas = {
        semillas: document.getElementById('backpack-seeds-list'),
        animales: document.getElementById('backpack-animal-list'),
        equipo: document.getElementById('backpack-equipment-list')
    };
    Object.values(listas).forEach(lista => lista.replaceChildren());

    objetosEquipables.forEach(objeto => {
        // Los recursos de la pestaña Recursos (comidas) no se repiten aquí.
        if (objeto.estado && recursosMochila.some(recurso => recurso.estado === objeto.estado)) return;
        const cantidad = obtenerCantidadObjeto(objeto) + cantidadDirectaHotbar(objeto.estado ?? objeto.id);
        if (cantidad <= 0) return;
        const lista = objeto.tipo === 'animal' ? listas.animales : objeto.esSemilla ? listas.semillas : listas.equipo;

        const spriteAnimal = objeto.tipo === 'animal' ? SPRITES_ANIMALES[objeto.animalTipo] : null;
        const tarjeta = document.createElement('div');
        tarjeta.className = 'backpack-equipment';
        marcarComidaArrastrable(tarjeta, objeto.id);

        const cabecera = document.createElement('div');
        cabecera.className = 'backpack-equipment-header';
        const nombre = document.createElement('span');
        nombre.className = 'backpack-equipment-name';
        nombre.textContent = objeto.nombre;
        cabecera.appendChild(nombre);
        if (objeto.tipo === 'inventario' || objeto.tipo === 'animal') {
            const contador = document.createElement('span');
            contador.className = 'backpack-equipment-count';
            if (objeto.contador) contador.id = objeto.contador;
            contador.textContent = cantidad;
            cabecera.appendChild(contador);
        }
        tarjeta.appendChild(cabecera);

        const visual = document.createElement('div');
        visual.className = 'backpack-equipment-visual';
        visual.appendChild(crearIconoMochila(
            objeto.sprite ?? spriteAnimal?.src,
            objeto.icono ?? spriteAnimal?.fallback ?? '',
            objeto.nombre,
            objeto.id === 'comidaGallina' || objeto.id === 'comidaCerdo' || objeto.id === 'comidaVaca'
        ));
        tarjeta.appendChild(visual);

        const pie = document.createElement('div');
        pie.className = 'backpack-equipment-footer';
        const estado = document.createElement('span');
        estado.className = 'backpack-equipped';
        const boton = document.createElement('button');
        boton.className = 'backpack-equip-button';
        boton.type = 'button';
        const indiceEquipado = indiceHotbarDeMochila(objeto.id);
        if (indiceEquipado !== -1) {
            estado.textContent = `En Hotbar ${indiceEquipado + 1}`;
            boton.textContent = 'DESEQUIPAR';
            boton.classList.add('backpack-equip-button-quitar');
            boton.addEventListener('click', () => devolverAMochila(objeto.id));
        } else {
            boton.textContent = 'EQUIPAR';
            boton.classList.add('backpack-equip-button-equipar');
            boton.addEventListener('click', () => equiparEnHotbar(objeto.id));
        }
        pie.append(estado, boton);
        tarjeta.appendChild(pie);

        lista.appendChild(tarjeta);
    });
}

function actualizarContadoresProductos() {
    // Huevo, leche y carne viven en la pestaña Recursos.
    const seccion = document.getElementById('backpack-resources-list');

    [
        { id: 'txt-huevo', nombre: 'Huevos', icono: '🥚', recurso: 'huevo' },
        { id: 'txt-leche', nombre: 'Leche', icono: '🥛', recurso: 'leche' },
        { id: 'txt-carne', nombre: 'Carne', icono: '🥩', recurso: 'carne' }
    ].forEach(({ id, nombre, icono, recurso }) => {
        let contador = document.getElementById(id);
        if (!contador) {
            const item = document.createElement('div');
            item.className = 'backpack-equipment';
            const cabecera = document.createElement('div');
            cabecera.className = 'backpack-equipment-header';
            const etiqueta = document.createElement('span');
            etiqueta.className = 'backpack-equipment-name';
            etiqueta.textContent = nombre;
            contador = document.createElement('span');
            contador.id = id;
            contador.className = 'backpack-equipment-count';
            cabecera.append(etiqueta, contador);
            const visual = document.createElement('div');
            visual.className = 'backpack-equipment-visual';
            visual.appendChild(crearIconoMochila(null, icono, nombre));
            item.append(cabecera, visual);
            seccion.appendChild(item);
        }
        contador.textContent = estado[recurso];
    });
}

function equiparEnHotbar(idObjeto) {
    const objeto = objetosEquipables.find(item => item.id === idObjeto);
    if (!objeto || obtenerCantidadObjeto(objeto) <= 0 || hotbar.includes(idObjeto)) return;

    const espacioLibre = hotbar.indexOf(null);
    if (espacioLibre === -1) {
        notificar('Hotbar Lleno');
        return;
    }

    hotbar[espacioLibre] = idObjeto;
    actualizarUI();
}

function devolverAMochila(idObjeto) {
    const indice = hotbar.indexOf(idObjeto);
    const itemDirecto = indice === -1 ? null : hotbarDirecto[indice];
    if (itemDirecto) {
        if (!agregarAlInventario(itemDirecto, 1, 'Inventario Lleno-usa tus cofres')) return;
    }
    retirarDeHotbar(idObjeto);
    actualizarUI();
}

function retirarDeHotbar(idObjeto) {
    const indice = hotbar.indexOf(idObjeto);
    if (indice === -1) return;

    hotbar[indice] = null;
    hotbarDirecto[indice] = null;
    if (espacioHotbarSeleccionado === indice) {
        espacioHotbarSeleccionado = null;
        herramientaSeleccionada = null;
        objetoMoviendose = null;
        canvas.style.cursor = 'crosshair';
    }
}

function retirarSiAgotado(idObjeto) {
    const objeto = obtenerObjetoHotbar(idObjeto);
    if (objeto && obtenerCantidadObjeto(objeto) <= 0 &&
        cantidadDirectaHotbar(objeto.estado ?? objeto.id) === 0) retirarDeHotbar(idObjeto);
}

function abrirCofre(id) {
    const cofre = libres.find(objeto => objeto.id === id && objeto.tipo === 106);
    if (!cofre) return;
    if (!Array.isArray(contenidoCofres[id])) contenidoCofres[id] = Array(4).fill(null);
    cofreAbiertoId = id;
    document.getElementById('cofre-nombre-input').value = cofre.nombreCofre ?? '';
    renderizarCofre();
    document.getElementById('modal-cofre').style.display = 'flex';
}

// Nombre visible del cofre; si el jugador no le puso nombre, se usa el genérico.
function nombreVisibleCofre(cofre) {
    return cofre?.nombreCofre || 'Cofre de madera';
}

// Guarda el nombre que el jugador escribió para el cofre abierto.
function guardarNombreCofre() {
    const cofre = libres.find(objeto => objeto.id === cofreAbiertoId && objeto.tipo === 106);
    if (!cofre) return;
    const nombre = document.getElementById('cofre-nombre-input').value.trim().slice(0, 24);
    if (nombre) cofre.nombreCofre = nombre;
    else delete cofre.nombreCofre;
    document.getElementById('cofre-titulo').textContent = nombreVisibleCofre(cofre);
    guardarProgresoLocal();
    notificar(nombre ? `Cofre renombrado a «${nombre}».` : 'Nombre del cofre quitado.');
}

function cerrarCofre() {
    document.getElementById('modal-cofre').style.display = 'none';
    cofreAbiertoId = null;
}

function recursosInventarioCofre() {
    const recursos = [
        ...recursosMochila,
        ...NFTS.map(nft => ({ nombre: nft.nombre, icono: nft.icono, estado: `nft_${nft.id}` })),
        ...Object.entries(ANIMALES).map(([tipo, animal]) => ({
            nombre: animal.nombre,
            icono: animal.icono,
            sprite: SPRITES_ANIMALES[tipo]?.src,
            estado: `animal-${tipo}`
        })),
        { nombre: 'Huevos', icono: '🥚', id: 'txt-huevo', estado: 'huevo' },
        { nombre: 'Leche', icono: '🥛', id: 'txt-leche', estado: 'leche' },
        { nombre: 'Carne', icono: '🥩', id: 'txt-carne', estado: 'carne' }
    ];
    const estadosIncluidos = new Set(recursos.map(recurso => recurso.estado));
    objetosEquipables.forEach(objeto => {
        if (typeof objeto.estado !== 'string' || estadosIncluidos.has(objeto.estado)) return;
        recursos.push({
            nombre: objeto.nombre,
            icono: objeto.icono,
            sprite: objeto.sprite,
            estado: objeto.estado
        });
        estadosIncluidos.add(objeto.estado);
    });
    // Productos de carpintería, cocina, conservas y puentes: el cofre los acepta igual que el inventario.
    PRODUCTOS_EXTRA_INVENTARIO.forEach(id => {
        if (estadosIncluidos.has(id)) return;
        recursos.push({ ...datosProductoExtra(id), estado: id });
        estadosIncluidos.add(id);
    });
    return recursos;
}

function renderizarCofre() {
    const cofreActual = libres.find(objeto => objeto.id === cofreAbiertoId && objeto.tipo === 106);
    if (cofreActual) document.getElementById('cofre-titulo').textContent = nombreVisibleCofre(cofreActual);
    const inventario = document.getElementById('cofre-inventario');
    const casillas = document.getElementById('cofre-casillas');
    const contenido = contenidoCofres[cofreAbiertoId] ?? Array(4).fill(null);
    inventario.replaceChildren();
    casillas.replaceChildren();

    const recursos = recursosInventarioCofre();
    const recursosDisponibles = recursos.filter(recurso => cantidadEnInventario(recurso.estado) > 0);
    if (recursosDisponibles.length === 0) {
        const vacio = document.createElement('p');
        vacio.className = 'cofre-vacio';
        vacio.textContent = 'No tienes ítems en el inventario.';
        inventario.appendChild(vacio);
    }
    recursosDisponibles.forEach(recurso => {
        const fila = document.createElement('div');
        fila.className = 'cofre-inventario-item';
        fila.appendChild(crearIconoMochila(recurso.sprite, recurso.icono, recurso.nombre));
        const detalle = document.createElement('span');
        detalle.className = 'cofre-item-nombre';
        detalle.textContent = `${recurso.nombre} ×${cantidadEnInventario(recurso.estado)}`;
        const cantidadInput = document.createElement('input');
        cantidadInput.type = 'number';
        cantidadInput.min = '1';
        cantidadInput.max = String(Math.max(1, cantidadEnInventario(recurso.estado)));
        cantidadInput.className = 'cofre-cantidad';
        cantidadInput.setAttribute('aria-label', `Cantidad de ${recurso.nombre} a guardar`);
        cantidadInput.value = String(cantidadGuardarCofre[recurso.estado] ?? 1);
        cantidadInput.addEventListener('input', () => { cantidadGuardarCofre[recurso.estado] = Number(cantidadInput.value); });
        const guardar = document.createElement('button');
        guardar.type = 'button';
        guardar.textContent = 'Guardar';
        guardar.addEventListener('click', () => guardarItemEnCofre(cofreAbiertoId, recurso.estado, Number(cantidadInput.value)));
        fila.append(detalle, cantidadInput, guardar);
        inventario.appendChild(fila);
    });

    contenido.forEach((stack, indice) => {
        const casilla = document.createElement('div');
        casilla.className = 'cofre-casilla';
        if (stack === null) {
            casilla.textContent = `Casilla ${indice + 1} · Vacía`;
        } else {
            const idItem = stack.item;
            const recurso = recursos.find(item => item.estado === idItem);
            if (recurso) casilla.appendChild(crearIconoMochila(recurso.sprite, recurso.icono, recurso.nombre));
            const nombre = document.createElement('span');
            nombre.className = 'cofre-item-nombre';
            nombre.textContent = `${recurso?.nombre ?? idItem} ×${stack.cantidad}/99`;
            const retirar = document.createElement('button');
            retirar.type = 'button';
            retirar.textContent = '🎒';
            retirar.title = 'Pasar a la mochila';
            retirar.setAttribute('aria-label', 'Pasar a la mochila');
            retirar.addEventListener('click', () => retirarItemDeCofre(cofreAbiertoId, indice));
            casilla.append(nombre, retirar);
        }
        casillas.appendChild(casilla);
    });
}

// Última cantidad escrita para cada ítem en el campo de «Guardar».
const cantidadGuardarCofre = {};

function guardarItemEnCofre(idCofre, idItem, cantidad = 1) {
    const cofre = libres.find(objeto => objeto.id === idCofre && objeto.tipo === 106);
    const recurso = recursosInventarioCofre().find(item => item.estado === idItem);
    const contenido = contenidoCofres[idCofre];
    if (!cofre || !recurso || !contenido) return;
    const pedida = Math.min(Math.floor(Number(cantidad)) || 0, cantidadEnInventario(idItem));
    if (pedida < 1) return;
    // Guarda de a una unidad hasta completar la cantidad o llenar el cofre.
    let guardadas = 0;
    while (guardadas < pedida && agregarItemAlStack(contenido, idItem)) guardadas += 1;
    if (guardadas === 0) {
        notificar('El cofre está lleno.');
        return;
    }
    quitarDelInventario(idItem, guardadas);
    if (guardadas < pedida) notificar(`El cofre se llenó: se guardaron ${guardadas} de ${pedida}.`);
    retirarSiAgotado(idHotbarParaItem(idItem));
    actualizarUI();
}

function retirarItemDeCofre(idCofre, indice) {
    const contenido = contenidoCofres[idCofre];
    const stack = contenido?.[indice];
    if (!contenido || !stack) return;
    if (!agregarAlInventario(stack.item, 1, 'Inventario Lleno-usa tus cofres')) return;
    stack.cantidad -= 1;
    if (stack.cantidad === 0) contenido[indice] = null;
    actualizarUI();
}

function abrirMercadoP2P() {
    notificar("El Mercado P2P estará disponible próximamente.");
}

function seleccionarHerramienta(indiceEspacio) {
    const objeto = obtenerObjetoHotbar(hotbar[indiceEspacio]);
    const cantidad = hotbarDirecto[indiceEspacio] !== null ? 1 : (objeto ? obtenerCantidadObjeto(objeto) : 0);
    if (!Number.isInteger(indiceEspacio) || !objeto || cantidad <= 0) return;

    if (espacioHotbarSeleccionado === indiceEspacio) {
        espacioHotbarSeleccionado = null;
        herramientaSeleccionada = null;
        objetoMoviendose = null;
        canvas.style.cursor = "crosshair";
        renderizarHotbar();
        return;
    }

    espacioHotbarSeleccionado = indiceEspacio;
    herramientaSeleccionada = objeto.id;

    canvas.style.cursor = cursorDeHerramienta(objeto);

    if (objetoMoviendose) {
        objetoMoviendose = null;
    }
    renderizarHotbar();
}

// Quita la selección del hotbar (el cuadro deja de brillar) al soltar un objeto en la land.
function soltarSeleccionHotbar() {
    espacioHotbarSeleccionado = null;
    herramientaSeleccionada = null;
    objetoMoviendose = null;
    canvas.style.cursor = 'crosshair';
}

// Mini barra con los puntos del comedero (0-100), a 1 px por encima de la parte visible del PNG.
// Verde: más de 50. Amarillo: 21 a 50. Rojo: 20 o menos.
function dibujarNivelComedero(x, y, tipo, puntos) {
    const mascara = SPRITES_POR_TIPO[tipo]?.mascara;
    if (!mascara) return;
    const primeraFilaVisible = Math.max(0, mascara.filas.findIndex(tramos => tramos.length > 0));
    // El sprite se dibuja con su base en y + TAMANO_CUADRO - alto - 4 (ver dibujarSpriteCanvas).
    const topeVisible = y + TAMANO_CUADRO - mascara.alto - 4 + primeraFilaVisible;
    const ancho = TAMANO_CUADRO * 0.5;
    const barraX = x + (TAMANO_CUADRO - ancho) / 2;
    // Barra de 3 px con 1 px libre entre la barra y el PNG: su última fila queda en topeVisible - 2.
    const barraY = topeVisible - 4;
    const nivel = Math.max(0, Math.min(CAPACIDAD_COMEDERO, puntos));
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.fillRect(barraX - 1, barraY - 1, ancho + 2, 4);
    ctx.fillStyle = nivel > 50 ? "#2ecc71" : nivel > 20 ? "#f1c40f" : "#e74c3c";
    ctx.fillRect(barraX, barraY, ancho * nivel / CAPACIDAD_COMEDERO, 3);
}

function dibujarAnimalEnMapa(animal, x, y) {
    const definicion = ANIMALES[animal.tipo];
    if (!definicion) return;

    if (!animal.productoListo && Date.now() - animal.tiempoProduccion >= tiempoProduccionAnimal(definicion) && animal.comida > 0) {
        animal.productoListo = true;
    }

    const spriteAnimal = SPRITES_ANIMALES[animal.tipo];
    if (spriteAnimal) {
        dibujarSpriteCanvas(spriteAnimal.src, x, y, spriteAnimal.altura, spriteAnimal.fallback);
    } else {
        ctx.font = "28px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(definicion.icono, x + TAMANO_CUADRO / 2, y + TAMANO_CUADRO / 2);
    }

    // Barra de comida pegada a la cabeza del animal.
    const tope = topeSpriteAnimal(y, animal.tipo);
    const anchoBarra = TAMANO_CUADRO * 0.44;
    const barraX = x + (TAMANO_CUADRO - anchoBarra) / 2;
    const yComida = tope - 5;
    ctx.fillStyle = "#222";
    ctx.fillRect(barraX, yComida, anchoBarra, 3);
    ctx.fillStyle = animal.comida > 0 ? "#2ecc71" : "#e74c3c";
    ctx.fillRect(barraX, yComida, anchoBarra * Math.max(0, animal.comida) / 100, 3);
    if (animal.productoListo) dibujarBurbujaProducto(x, tope, definicion.iconoProducto);
}

// Globo de pensamiento (assets/pensar.png) a la izquierda del animal, con la colita hacia su cabeza.
// Muestra "+1" y el producto listo. Desaparece sola al recoger, porque productoListo vuelve a false.
const SPRITE_PENSAR = 'assets/pensar.png';
function dibujarBurbujaProducto(x, tope, icono) {
    const imagen = obtenerImagenSprite(SPRITE_PENSAR);
    if (!imagen || !imagen.complete || !imagen.naturalWidth) return;
    const hx = x + TAMANO_CUADRO / 2;
    const cabeza = tope + 6; // tope ya deja 6 px sobre la cabeza
    const ancho = 46;
    const alto = ancho * imagen.naturalHeight / imagen.naturalWidth;
    // En el PNG, la colita cae al 49 % del ancho y al 87 % del alto: la punta entra un poco en la cabeza.
    // Es temporal, así que puede tapar la barra de comida.
    const dx = (hx - 2) - 0.49 * ancho;
    const dy = (cabeza + 2) - 0.87 * alto;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(imagen, Math.round(dx), Math.round(dy), Math.round(ancho), Math.round(alto));
    // "+1" y el icono centrados en el cuerpo blanco del globo.
    const cx = dx + ancho / 2;
    const cy = dy + alto * 0.45;
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#333";
    ctx.font = "bold 8px Arial";
    ctx.textAlign = "right";
    ctx.fillText("+1", cx - 1, cy);
    ctx.font = "9px Arial";
    ctx.textAlign = "left";
    ctx.fillText(icono, cx + 1, cy);
    ctx.restore();
}

const AGUA = "#2980b9";

// Aplica zoom y posición de la cámara con el factor DPR, y deja el suavizado apagado para que los sprites se vean nítidos.
function aplicarTransformacion() {
    ctx.setTransform(DPR * camara.zoom, 0, 0, DPR * camara.zoom, DPR * camara.x, DPR * camara.y);
    ctx.imageSmoothingEnabled = false;
    ctx.mozImageSmoothingEnabled = false;
    ctx.webkitImageSmoothingEnabled = false;
    ctx.msImageSmoothingEnabled = false;
}

const LAND_POR_TEMPORADA = {
    Invierno: 'assets/land_invierno.png',
    Primavera: 'assets/land_primavera.png',
    Verano: 'assets/land_verano.png',
    Otoño: 'assets/land_otoño.png'
};
const RECORTE_LAND = { x: 96, y: 109, w: 836, h: 786 };

function landTemporadaLista(ruta) {
    const imagen = obtenerImagenSprite(ruta);
    return imagen.complete && imagen.naturalWidth > 0;
}

// Dibuja el PNG de la land dentro de una zona (la inicial o una expansión).
function dibujarLand(ruta, offsetX, offsetY, zona = ZONA_INICIAL) {
    const imagen = obtenerImagenSprite(ruta);
    const { x, y, w, h } = RECORTE_LAND;
    const escalaX = zona.ancho / w;
    const escalaY = zona.alto / h;
    const origenX = offsetX + zona.x;
    const origenY = offsetY + zona.y;
    const suavizadoAnterior = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(
        imagen,
        Math.round(origenX - x * escalaX),
        Math.round(origenY - y * escalaY),
        Math.round(imagen.naturalWidth * escalaX),
        Math.round(imagen.naturalHeight * escalaY)
    );
    ctx.imageSmoothingEnabled = suavizadoAnterior;
}

// Puentes: cada expansión tiene su PNG (assets/estructuras/puente_nivel_1.png a _9.png), sin modificar el archivo.
// Sus extremos se apoyan APOYO_PUENTE px sobre la tierra de cada land, a ambos lados del hueco.
const APOYO_PUENTE = 54;
// Margen extra a cada lado de la franja caminable, para que el granjero cruce aunque no esté exactamente centrado.
const TOLERANCIA_PUENTE = 16;
// Medidas del PNG (1536 × 1152): columna izquierda y derecha de los extremos, fila de cada extremo y alto de los pilares.
const PUENTE_MEDIDAS = {
    1: { izq: 22, der: 1514, yIzq: 641, yDer: 641, pilar: 424 },
    2: { izq: 26, der: 1510, yIzq: 764, yDer: 764, pilar: 281 },
    3: { izq: 19, der: 1514, yIzq: 688, yDer: 688, pilar: 278 },
    4: { izq: 52, der: 1483, yIzq: 702, yDer: 700, pilar: 349 },
    5: { izq: 29, der: 1506, yIzq: 700, yDer: 701, pilar: 297 },
    6: { izq: 42, der: 1493, yIzq: 780, yDer: 781, pilar: 386 },
    7: { izq: 22, der: 1513, yIzq: 762, yDer: 762, pilar: 400 },
    8: { izq: 28, der: 1507, yIzq: 728, yDer: 728, pilar: 418 },
    9: { izq: 17, der: 1518, yIzq: 779, yDer: 779, pilar: 274 }
};

// Nivel del puente que une dos lands: la expansión más avanzada del par (la inicial cuenta como 0).
function nivelPuenteEntre(a, b) {
    const indice = zona => (zona === ZONA_INICIAL ? 0 : zonasExpansion.indexOf(zona) + 1);
    return Math.max(indice(a), indice(b));
}

// Pares de lands que quedan una al lado de la otra y tienen su puente (horizontal o vertical).
function paresPuentes(zonas) {
    const pares = [];
    zonas.forEach(a => zonas.forEach(b => {
        if (a === b) return;
        const horizontal = a.y === b.y && b.x === a.x + a.ancho + GAP_LAND;
        const vertical = a.x === b.x && b.y === a.y + a.alto + GAP_LAND;
        if (!horizontal && !vertical) return;
        const nivel = nivelPuenteEntre(a, b);
        if (PUENTE_MEDIDAS[nivel]) pares.push({ a, b, horizontal, nivel });
    }));
    return pares;
}

// Extremos del puente en coordenadas del mundo: sobre el borde de cada land.
function extremosPuente({ a, b, horizontal }) {
    if (horizontal) {
        const yc = a.y + a.alto / 2;
        return [[a.x + a.ancho - APOYO_PUENTE, yc], [b.x + APOYO_PUENTE, yc]];
    }
    const xc = a.x + a.ancho / 2;
    return [[xc, a.y + a.alto - APOYO_PUENTE], [xc, b.y + APOYO_PUENTE]];
}

function puenteImagenLista(nivel) {
    const imagen = obtenerImagenSprite(`assets/estructuras/puente_nivel_${nivel}.png`);
    return imagen.complete && imagen.naturalWidth > 0;
}

// Dibuja el PNG escalado y girado para que sus extremos caigan exactamente en P0 y P1.
function dibujarPuenteNivel(nivel, [x0, y0], [x1, y1]) {
    const medida = PUENTE_MEDIDAS[nivel];
    const imagen = obtenerImagenSprite(`assets/estructuras/puente_nivel_${nivel}.png`);
    const dxA = medida.der - medida.izq;
    const dyA = medida.yDer - medida.yIzq;
    const dxP = x1 - x0;
    const dyP = y1 - y0;
    const escala = Math.hypot(dxP, dyP) / Math.hypot(dxA, dyA);
    const giro = Math.atan2(dyP, dxP) - Math.atan2(dyA, dxA);
    ctx.save();
    // Suavizado de alta calidad, igual que los NPC: el canvas tiene el suavizado apagado por defecto.
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.translate(x0, y0);
    ctx.rotate(giro);
    ctx.scale(escala, escala);
    ctx.drawImage(imagen, -medida.izq, -medida.yIzq);
    ctx.restore();
}

function dibujarPuentes(zonas, offsetX, offsetY) {
    paresPuentes(zonas).forEach(par => {
        if (!puenteImagenLista(par.nivel)) return;
        const [[x0, y0], [x1, y1]] = extremosPuente(par);
        dibujarPuenteNivel(par.nivel, [offsetX + x0, offsetY + y0], [offsetX + x1, offsetY + y1]);
    });
}

// Franja caminable sobre cada puente: el granjero puede cruzar el hueco como si fuera tierra firme.
// Su grosor es el alto del granjero más TOLERANCIA_PUENTE a cada lado.
function rectangulosPuentes() {
    return paresPuentes(zonasDeTierra()).map(par => {
        const [[x0, y0], [x1, y1]] = extremosPuente(par);
        const medida = PUENTE_MEDIDAS[par.nivel];
        const escala = Math.hypot(x1 - x0, y1 - y0) / Math.hypot(medida.der - medida.izq, medida.yDer - medida.yIzq);
        const grosor = Math.max(medida.pilar * escala, dimensionesColision(90).alto + 2 * TOLERANCIA_PUENTE);
        return par.horizontal
            ? { x: x0, y: y0 - grosor / 2, ancho: x1 - x0, alto: grosor }
            : { x: x0 - grosor / 2, y: y0, ancho: grosor, alto: y1 - y0 };
    });
}

// ---- Mar animado: olas suaves y peces que nadan por debajo de las lands ----
const PECES = [];
let proximaManadaMs = 0;
let proximoPezGrandeMs = 0;

// Olas: líneas claras muy suaves que se desplazan lentamente en pantalla.
function dibujarOlas(ahora) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 30; i++) {
        const velocidad = 0.012 + (i % 3) * 0.006;
        const x = ((i * 157 + ahora * velocidad) % (anchoVista + 160)) - 80;
        const y = (i * 91) % altoVista;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 14, y - 5, x + 28, y);
        ctx.quadraticCurveTo(x + 42, y + 5, x + 56, y);
        ctx.stroke();
    }
    ctx.restore();
}

// Crea una manada de 3 peces pequeños que cruza el mar en línea (sin salirse del camino).
function crearManada(ahora) {
    const haciaDerecha = Math.random() < 0.5;
    const x0 = haciaDerecha ? MAPA_ORIGEN_X - 120 : MAPA_ORIGEN_X + MAPA_ANCHO + 120;
    return {
        grande: false,
        x0, y0: MAPA_ORIGEN_Y - 40 + Math.random() * (MAPA_ALTO + 80),
        dir: haciaDerecha ? 1 : -1,
        velocidad: 14 + Math.random() * 8,
        t0: ahora,
        peces: [
            { ox: 0, oy: 0, tam: 16 },
            { ox: -22, oy: 9, tam: 14 },
            { ox: -40, oy: -6, tam: 15 }
        ]
    };
}

// Pez grande: se mueve despacio por los alrededores y pasa por debajo de las lands.
function crearPezGrande(ahora) {
    const haciaDerecha = Math.random() < 0.5;
    return {
        grande: true,
        x0: haciaDerecha ? MAPA_ORIGEN_X - 160 : MAPA_ORIGEN_X + MAPA_ANCHO + 160,
        y0: MAPA_ORIGEN_Y - 60 + Math.random() * (MAPA_ALTO + 120),
        dir: haciaDerecha ? 1 : -1,
        velocidad: 9 + Math.random() * 5,
        t0: ahora,
        peces: [{ ox: 0, oy: 0, tam: 64 }]
    };
}

// Silueta de pez: cuerpo con hocico, aleta dorsal y cola bifurcada. dir = 1 (derecha) o -1 (izquierda).
function dibujarPez(x, y, tam, dir, grande) {
    const L = tam;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.fillStyle = grande ? 'rgba(8, 40, 70, 0.15)' : 'rgba(8, 40, 70, 0.24)';
    ctx.beginPath();
    ctx.moveTo(L * 0.5, 0);
    ctx.quadraticCurveTo(L * 0.2, -L * 0.3, -L * 0.3, -L * 0.16);
    ctx.lineTo(-L * 0.5, -L * 0.34);
    ctx.quadraticCurveTo(-L * 0.4, 0, -L * 0.5, L * 0.34);
    ctx.lineTo(-L * 0.3, L * 0.16);
    ctx.quadraticCurveTo(L * 0.2, L * 0.3, L * 0.5, 0);
    ctx.closePath();
    ctx.fill();
    // Aleta dorsal.
    ctx.beginPath();
    ctx.moveTo(L * 0.08, -L * 0.22);
    ctx.lineTo(-L * 0.08, -L * 0.42);
    ctx.lineTo(-L * 0.2, -L * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}

// Aparecen peces cada cierto tiempo y se quitan al salir del área del mapa.
function dibujarPeces(ahora) {
    if (ahora >= proximaManadaMs) {
        PECES.push(crearManada(ahora));
        proximaManadaMs = ahora + 4000 + Math.random() * 3000;
    }
    if (ahora >= proximoPezGrandeMs) {
        PECES.push(crearPezGrande(ahora));
        proximoPezGrandeMs = ahora + 10000 + Math.random() * 6000;
    }
    for (let i = PECES.length - 1; i >= 0; i--) {
        const grupo = PECES[i];
        const segundos = (ahora - grupo.t0) / 1000;
        const avance = grupo.velocidad * segundos;
        if (Math.abs(avance) > MAPA_ANCHO + 400) {
            PECES.splice(i, 1);
            continue;
        }
        const x = grupo.x0 + grupo.dir * avance;
        grupo.peces.forEach((pez, indice) => {
            const oleaje = Math.sin(segundos * 1.6 + indice) * 3;
            dibujarPez(x + pez.ox, grupo.y0 + pez.oy + oleaje, pez.tam, grupo.dir, grupo.grande);
        });
    }
}

// Notificación verde al recoger de árboles, animales y minas. Dura 3 segundos.
const DURACION_NOTIFICACION_RECOGIDA_MS = 3000;
const notificacionesRecogida = [];

function mostrarRecogidaVerde(x, y, texto) {
    notificacionesRecogida.push({ x, y, texto, inicio: Date.now() });
}

function dibujarNotificacionesRecogida(offsetX, offsetY) {
    const ahora = Date.now();
    for (let i = notificacionesRecogida.length - 1; i >= 0; i--) {
        const notificacion = notificacionesRecogida[i];
        const transcurrido = ahora - notificacion.inicio;
        if (transcurrido >= DURACION_NOTIFICACION_RECOGIDA_MS) {
            notificacionesRecogida.splice(i, 1);
            continue;
        }
        const avance = transcurrido / DURACION_NOTIFICACION_RECOGIDA_MS;
        const x = offsetX + notificacion.x;
        const y = offsetY + notificacion.y - TAMANO_CUADRO * 1.5 - avance * 14;
        ctx.save();
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#0b3d1e';
        ctx.strokeText(notificacion.texto, x, y);
        ctx.fillStyle = '#2ecc71';
        ctx.fillText(notificacion.texto, x, y);
        ctx.restore();
    }
}

function dibujar() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    const ahoraMar = performance.now();
    ctx.fillStyle = AGUA;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    dibujarOlas(ahoraMar);
    aplicarTransformacion();
    // Los peces van antes que las lands: pasan por debajo de ellas.
    dibujarPeces(ahoraMar);

    const { x: offsetX, y: offsetY } = desplazamientoMapa();
    const temporadaDeVista = temporadaVistaPrevia || temporadaActual();
    const coloresCesped = temporadaDeVista.cesped;
    if (objetoMoviendose && posicionCursorCliente) {
        const cursor = coordenadasMapa(posicionCursorCliente.x, posicionCursorCliente.y);
        posicionCursorLand = { x: cursor.x - offsetX, y: cursor.y - offsetY };
    }

    // Cada land desbloqueada usa el mismo PNG de la temporada; los puentes unen las lands vecinas.
    const zonasTierra = zonasDeTierra();
    const rutaLand = LAND_POR_TEMPORADA[temporadaDeVista.nombre];
    const usarLand = rutaLand && landTemporadaLista(rutaLand);
    if (usarLand) {
        zonasTierra.forEach(zona => dibujarLand(rutaLand, offsetX, offsetY, zona));
    } else {
        ctx.fillStyle = coloresCesped[0];
        zonasTierra.forEach(zona => ctx.fillRect(offsetX + zona.x, offsetY + zona.y, zona.ancho, zona.alto));
    }
    dibujarPuentes(zonasTierra, offsetX, offsetY);
    dibujarParcelas(offsetX, offsetY);

    for (const el of elementosDeMundo()) {
        {
            let llave = el.id;
            
            if (el.tipo === 3 && tiemposTocon[llave] && Date.now() - tiemposTocon[llave] >= tiempoCrecimiento.arbol) {
                el.tipo = 2; 
                delete tiemposTocon[llave];
            }
            if (el.tipo === 61 && tiemposMina[llave] && Date.now() - tiemposMina[llave] >= MINAS.metal.tiempoRecarga) {
                el.tipo = 60;
                delete tiemposMina[llave];
            }
            if (el.tipo === 62 && tiemposMina[llave] && Date.now() - tiemposMina[llave] >= MINAS.hierro.tiempoRecarga) {
                el.tipo = 64;
                delete tiemposMina[llave];
            }
            if (el.tipo === 63 && tiemposMina[llave] && Date.now() - tiemposMina[llave] >= MINAS.cobre.tiempoRecarga) {
                el.tipo = 66;
                delete tiemposMina[llave];
            }
            if (el.tipo === 65 && tiemposMina[llave] && Date.now() - tiemposMina[llave] >= MINAS.oro.tiempoRecarga) {
                el.tipo = 68;
                delete tiemposMina[llave];
            }
            if (el.tipo === 81 && panalesVacios[llave] && Date.now() - panalesVacios[llave] >= tiempoRecargaPanal) {
                el.tipo = 80;
                delete panalesVacios[llave];
            }
            if ((el.tipo === 70 || el.tipo === 71) && arbolesFrutalesVacios[llave] && Date.now() - arbolesFrutalesVacios[llave] >= ARBOLES.manzano.tiempo) {
                el.tipo = 70;
                delete arbolesFrutalesVacios[llave];
            }
            if ((el.tipo === 72 || el.tipo === 73) && arbolesFrutalesVacios[llave] && Date.now() - arbolesFrutalesVacios[llave] >= ARBOLES.banano.tiempo) {
                el.tipo = 72;
                delete arbolesFrutalesVacios[llave];
            }
            if ((el.tipo === 74 || el.tipo === 75) && arbolesFrutalesVacios[llave] && Date.now() - arbolesFrutalesVacios[llave] >= ARBOLES.arandano.tiempo) {
                el.tipo = 74;
                delete arbolesFrutalesVacios[llave];
            }
            if ((el.tipo === 76 || el.tipo === 78) && arbolesFrutalesVacios[llave] && Date.now() - arbolesFrutalesVacios[llave] >= ARBOLES.coco.tiempo) {
                el.tipo = 76;
                delete arbolesFrutalesVacios[llave];
            }
            if ((el.tipo === 79 || el.tipo === 82) && arbolesFrutalesVacios[llave] && Date.now() - arbolesFrutalesVacios[llave] >= ARBOLES.olivo.tiempo) {
                el.tipo = 79;
                delete arbolesFrutalesVacios[llave];
            }
            if ((el.tipo === 87 || el.tipo === 89) && arbolesFrutalesVacios[llave] && Date.now() - arbolesFrutalesVacios[llave] >= ARBOLES.mango.tiempo) {
                el.tipo = 87;
                delete arbolesFrutalesVacios[llave];
            }
        }
    }

    for (const el of elementosDeMundo(offsetX, offsetY)) {
        {
            let x = el.x;
            let y = el.y;
            let tipo = el.tipo;
            let llave = el.id;
            const spriteMapa = SPRITES_POR_TIPO[tipo];

            const esElMoviendose = objetoMoviendose?.libreId === el.id;
            if (esElMoviendose) ctx.globalAlpha = 0.5;

            if (tipo === 0 || tipo === 1 || tipo === 88) {
                ctx.globalAlpha = 1;
                continue;
            } else if (tipo === 77) {
                dibujarSpriteCanvas(spriteMapa.src, x, y, spriteMapa.altura, spriteMapa.fallback);
            } else {
                if (spriteMapa) {
                    if (spriteMapa.esMina) dibujarMinaCanvas(spriteMapa, x, y);
                    else if (spriteMapa.esMolino) dibujarMolinoCanvas(x, y, '5-8');
                    else if (spriteMapa.esTocon) dibujarToconCanvas(spriteMapa, x, y);
                    else if (spriteMapa.esArbol) dibujarArbolCanvas(spriteMapa, x, y, llave);
                    else if (NFT_HALO[tipo]) dibujarNFTHalo(tipo, x, y);
                    else dibujarSpriteCanvas(spriteMapa.src, x, y, spriteMapa.altura, spriteMapa.fallback, tipo === 81 ? 0.6 : 1);
                    if (CLASE_POR_TIPO_COMEDERO[tipo]) dibujarNivelComedero(x, y, tipo, libres.find(objeto => objeto.id === llave)?.comida ?? 0);
                    if (tipo === 90 && (estado.pideComida || estado.personajePideAgua)) {
                        ctx.fillStyle = "#e53935";
                        ctx.beginPath(); ctx.arc(x + 33, y + 7, 8, 0, Math.PI * 2); ctx.fill();
                        ctx.fillStyle = "#fff"; ctx.font = "bold 12px Arial";
                        ctx.textAlign = "center"; ctx.textBaseline = "middle";
                        ctx.fillText("!", x + 33, y + 8);
                    }
                } else if (tipo === 3) {
                    // El tocón permanece como estado independiente del árbol talado.
                    ctx.fillStyle = "#5d4037";
                    ctx.fillRect(x + 15, y + 25, 10, 10);
                }

            }
            ctx.globalAlpha = 1.0;
        }
    }
    // Industrias libres, de arriba hacia abajo.
    [...industrias].sort((a, b) =>
        posicionVisualDeObjeto('industria', a).y - posicionVisualDeObjeto('industria', b).y
    ).forEach(industria => {
        const sprite = SPRITES_POR_TIPO[industria.tipo];
        const posicion = posicionVisualDeObjeto('industria', industria);
        const xIndustria = offsetX + posicion.x - TAMANO_CUADRO / 2;
        const yIndustria = offsetY + posicion.y - TAMANO_CUADRO;
        if (industria.tipo === 52) {
            dibujarMesaCarpinteria(industria, xIndustria, yIndustria, sprite);
        } else {
            dibujarSpriteCanvas(sprite.src, xIndustria, yIndustria, sprite.alturaVisual ?? sprite.altura, sprite.fallback);
        }
        dibujarEfectosIndustria(industria, xIndustria, yIndustria, sprite);
    });
    // Los animales ya no están en una casilla: se dibujan al final, de arriba hacia abajo.
    [...animalesEnMapa].sort((a, b) =>
        posicionVisualDeObjeto('animal', a).y - posicionVisualDeObjeto('animal', b).y
    ).forEach(animal => {
        const posicion = posicionVisualDeObjeto('animal', animal);
        dibujarAnimalEnMapa(animal, offsetX + posicion.x - TAMANO_CUADRO / 2, offsetY + posicion.y - TAMANO_CUADRO);
    });
    dibujarNotificacionesRecogida(offsetX, offsetY);

    if (objetoMoviendose?.parcelaId) {
        const parcela = parcelas.find(objeto => objeto.id === objetoMoviendose.parcelaId);
        if (parcela) {
            const posicion = posicionVisualDeObjeto('parcela', parcela);
            const dimensiones = dimensionesParcela();
            const candidato = { ...parcela, ...dimensiones, ...posicion };
            const revision = revisarColocacion(
                candidato,
                [
                    ...parcelas.filter(objeto => objeto.id !== parcela.id),
                    ...obstaculosParaParcela(parcela.id)
                ],
                terrenoLibre(),
                parcela.id
            );

            ctx.save();
            ctx.setLineDash([4, 4]);
            ctx.lineWidth = 2;
            ctx.strokeStyle = revision.ok ? 'rgba(0, 255, 0, 0.8)' : 'rgba(255, 0, 0, 0.8)';
            ctx.strokeRect(
                offsetX + posicion.x + (dimensiones.offsetX || 0) - dimensiones.ancho / 2,
                offsetY + posicion.y + (dimensiones.offsetY || 0) - dimensiones.alto,
                dimensiones.ancho,
                dimensiones.alto
            );
            ctx.setLineDash([]);
            ctx.restore();
        }
    }
}

function calcularProgreso(llave, tipo) {
    if (!tiemposPlantado[llave]) return 0;
    let transcurrido = Date.now() - tiemposPlantado[llave];
    return Math.min(transcurrido / (CULTIVOS[tipo].tiempo * factorCrecimiento()), 1);
}

// ---- Parcelas libres ----
// Las regiones desbloqueadas son rectángulos continuos; los huecos entre ellas son agua.
// conPuentes: solo el granjero puede cruzar los puentes; las demás entidades siguen igual que antes.
function terrenoLibre(conPuentes = false) {
    return { zonas: conPuentes ? [...zonasDeTierra(), ...rectangulosPuentes()] : zonasDeTierra() };
}

// Conserva el tipo de cada objeto para validar sus píxeles PNG al comprobar obstáculos.
function obstaculosParaParcela(ignorarId = null) {
    const lista = libres
        .filter(objeto => objeto.id !== ignorarId)
        .map(objeto => ({ id: objeto.id, tipo: objeto.tipo, x: objeto.x, y: objeto.y, ...dimensionesColision(objeto.tipo) }));
    animalesEnMapa.forEach(animal => {
        if (animal.id === ignorarId) return;
        lista.push({ id: animal.id, tipo: animal.tipo, x: animal.x, y: animal.y, ...dimensionesAnimal(animal.tipo) });
    });
    industrias.forEach(industria => {
        if (industria.id === ignorarId) return;
        lista.push({ id: industria.id, tipo: industria.tipo, x: industria.x, y: industria.y, ...dimensionesColision(industria.tipo) });
    });
    return lista;
}

function entidadSeleccionadaParaMover() {
    if (objetoMoviendose?.libreId) {
        return { categoria: 'libre', objeto: libres.find(objeto => objeto.id === objetoMoviendose.libreId) };
    }
    if (objetoMoviendose?.industriaId) {
        return { categoria: 'industria', objeto: industrias.find(objeto => objeto.id === objetoMoviendose.industriaId) };
    }
    if (objetoMoviendose?.parcelaId) {
        return { categoria: 'parcela', objeto: parcelas.find(objeto => objeto.id === objetoMoviendose.parcelaId) };
    }
    if (objetoMoviendose?.animalId) {
        return { categoria: 'animal', objeto: animalesEnMapa.find(objeto => objeto.id === objetoMoviendose.animalId) };
    }
    return null;
}

function posicionVisualDeObjeto(categoria, objeto) {
    const idSeleccionado = categoria === 'libre' ? objetoMoviendose?.libreId
        : categoria === 'industria' ? objetoMoviendose?.industriaId
            : categoria === 'parcela' ? objetoMoviendose?.parcelaId
                : objetoMoviendose?.animalId;
    if (idSeleccionado !== objeto.id || !posicionCursorLand) return { x: objeto.x, y: objeto.y };
    return {
        x: posicionCursorLand.x,
        y: posicionCursorLand.y + (categoria === 'animal' ? 24 : 32)
    };
}

// ---- Industrias libres ----
function industriaEnPunto(px, py) {
    return industrias.find(industria => puntoDentroDeObjeto(
        { ...industria, ...dimensionesColision(industria.tipo) },
        px,
        py
    )) || null;
}

// ID único para un cofre nuevo: nunca coincide con otro cofre del mundo.
function nuevoIdCofre() {
    let id;
    do {
        id = `cofre-${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
    } while (libres.some(objeto => objeto.id === id) || industrias.some(objeto => objeto.id === id));
    return id;
}

function colocarIndustria(herramienta, px, py) {
    const tipo = HERRAMIENTA_A_TIPO[herramienta];
    const conteo = CONTEO_ESTACION[herramienta];
    const expansionRequerida = EXPANSION_POR_INDUSTRIA[tipo];
    if (expansionRequerida && expansionActual < expansionRequerida) {
        notificar(`${herramienta} se desbloquea al completar la expansión ${expansionRequerida}.`);
        return;
    }
    // El espantapájaros solo puede colocarse dentro de la land de la expansión 3 (índice 2 en zonasExpansion).
    if (tipo === 107) {
        const land = zonasExpansion[2];
        const dentroDeLand = px >= land.x && px < land.x + land.ancho && py >= land.y && py < land.y + land.alto;
        if (!dentroDeLand) { notificar('El espantapájaros solo se puede colocar en la land de la expansión 3.'); return; }
    }
    if (cantidadDisponible(conteo) < 1) { notificar(`No tienes ${herramienta} para colocar.`); return; }
    const candidato = { id: tipo === 106 ? nuevoIdCofre() : `i${Date.now()}-${Math.floor(Math.random() * 1000)}`, tipo, x: px, y: py + 32, ...dimensionesColision(tipo), ...(herramienta.startsWith('nft_') ? { nftId: herramienta.slice(4) } : {}) };
    const revision = revisarColocacion(candidato, [...parcelas, ...obstaculosParaParcela()], terrenoLibre());
    if (!revision.ok) { notificar(revision.motivo); return; }
    if (!consumirObjetoEquipado(herramienta, conteo)) return;
    (TIPOS_INDUSTRIA.includes(tipo) ? industrias : libres).push(candidato);
    if (tipo === 106) contenidoCofres[candidato.id] = Array(4).fill(null);
    retirarDeHotbar(herramienta);
    actualizarUI();
}

function moverIndustria(id, px, py) {
    const industria = industrias.find(i => i.id === id);
    if (!industria) return false;
    const revision = moverObjeto(
        [...parcelas, ...obstaculosParaParcela(id), industria],
        id,
        px,
        py + 32,
        terrenoLibre()
    );
    if (!revision.ok) { notificar(revision.motivo); return false; }
    return true;
}

// La selección usa los píxeles visibles del PNG, igual que la validación de colisiones.
function puntoDentroDeSeleccionVisual(objeto, px, py) {
    return puntoDentroDeObjeto(
        { ...objeto, ...dimensionesColision(objeto.tipo) },
        px,
        py
    );
}

function libreEnPunto(px, py) {
    return ordenarParaDibujar(libres).reverse().find(objeto =>
        puntoDentroDeSeleccionVisual(objeto, px, py)
    ) || null;
}

function moverLibre(id, px, py) {
    const objeto = libres.find(o => o.id === id);
    if (!objeto) return false;

    // Validar la nueva posición sin incluir la huella antigua del mismo objeto.
    // Solo se actualizan sus coordenadas después de aprobar la colocación.
    const dimensiones = dimensionesColision(objeto.tipo);
    const candidato = {
        ...objeto,
        ...dimensiones,
        x: px,
        y: py + 32
    };
    const obstaculos = [
        ...parcelas,
        ...obstaculosParaParcela(id)
    ];
    const revision = revisarColocacion(
        candidato,
        obstaculos,
        terrenoLibre(objeto.tipo === 90),
        id
    );
    if (!revision.ok) { notificar(revision.motivo); return false; }

    objeto.x = candidato.x;
    objeto.y = candidato.y;
    Object.assign(objeto, dimensiones);
    return true;
}

// Lista de entidades posicionadas en coordenadas mundiales.
function elementosDeMundo(offsetX = 0, offsetY = 0) {
    return libres.map(objeto => ({
        id: objeto.id,
        x: offsetX + posicionVisualDeObjeto('libre', objeto).x - 32,
        y: offsetY + posicionVisualDeObjeto('libre', objeto).y - 64,
        get tipo() { return objeto.tipo; },
        set tipo(valor) {
            objeto.tipo = valor;
            Object.assign(objeto, dimensionesColision(valor));
        }
    })).sort((a, b) => a.y - b.y || a.x - b.x);
}

// Importa objetos de la matriz de partidas antiguas a posiciones mundiales continuas.
function migrarLibresAntiguos() {
    if (!mapaLegado) return;
    for (let f = 0; f < FILAS_LEGADAS; f++) {
        for (let c = 0; c < COLUMNAS_LEGADAS; c++) {
            const tipo = mapaLegado[f][c];
            if (!TIPOS_LIBRES.includes(tipo)) continue;
            const id = `o${f}-${c}`;
            const llaveVieja = `${f}-${c}`;
            if (!libres.some(objeto => objeto.id === id)) {
                libres.push(crearObjetoMundo(tipo, id, c * TAMANO_CUADRO + 32, f * TAMANO_CUADRO + 64));
            }
            [tiemposTocon, tiemposMina, arbolesFrutalesVacios, panalesVacios].forEach(registro => {
                if (registro[llaveVieja] !== undefined) { registro[id] = registro[llaveVieja]; delete registro[llaveVieja]; }
            });
            mapaLegado[f][c] = 0;
        }
    }
}

function abrirIndustria(industria) {
    abrirModalFab(NOMBRE_ESTACION_POR_TIPO[industria.tipo], null, null, industria.id);
}

// Origen del elemento que muestra el estado de producción de una estación.
function origenDeLlave(llave, offsetX, offsetY) {
    const industria = industrias.find(i => i.id === llave);
    if (industria) {
        const posicion = posicionVisualDeObjeto('industria', industria);
        return { x: offsetX + posicion.x - 32, y: offsetY + posicion.y - 64 };
    }
    const molino = libres.find(objeto => objeto.tipo === 54 && llave === '5-8');
    if (molino) return { x: offsetX + molino.x - 32, y: offsetY + molino.y - 64 };
    const objeto = libres.find(elemento => elemento.id === llave);
    if (objeto) return { x: offsetX + objeto.x - 32, y: offsetY + objeto.y - 64 };
    return { x: 0, y: 0 };
}

// Animal bajo el punto (px, py): su sprite está centrado en x y apoyado en y.
function puntoDentroDeObjeto(objeto, px, py) {
    const forma = objetoConMascara(objeto);
    return forma.mascara ? puntoDentroDeMascara(forma, px, py) : false;
}

function animalEnPunto(px, py) {
    return animalesEnMapa.find(animal => puntoDentroDeObjeto(
        { ...animal, ...dimensionesAnimal(animal.tipo) },
        px,
        py
    )) || null;
}

function moverAnimal(animal, px, py) {
    const revision = moverObjeto(
        [...parcelas, ...obstaculosParaParcela(animal.id), animal],
        animal.id,
        px,
        py + 24,
        terrenoLibre()
    );
    if (!revision.ok) { notificar(revision.motivo); return false; }
    return true;
}

function parcelaEnPunto(px, py) {
    return parcelas.find(parcela => puntoDentroDeObjeto(
        { ...parcela, ...dimensionesParcela() },
        px,
        py
    )) || null;
}

// Toptip "Listo" al pasar el cursor sobre un cultivo cosechable.
let toptipCultivo = null;
function actualizarToptipCultivo(e) {
    if (!toptipCultivo) {
        toptipCultivo = document.createElement('div');
        toptipCultivo.className = 'toptip-cultivo';
        toptipCultivo.textContent = 'Listo';
        toptipCultivo.style.display = 'none';
        document.body.appendChild(toptipCultivo);
    }
    if (e.target !== canvas) {
        toptipCultivo.style.display = 'none';
        return;
    }
    const { x: mouseX, y: mouseY } = coordenadasMapa(e.clientX, e.clientY);
    const { x: offsetX, y: offsetY } = desplazamientoMapa();
    const parcela = parcelaEnPunto(mouseX - offsetX, mouseY - offsetY);
    const listo = parcela && cultivoListoPorId[cultivoEnParcela[parcela.id]];
    toptipCultivo.style.display = listo ? 'block' : 'none';
    if (listo) {
        toptipCultivo.style.left = `${e.clientX + 14}px`;
        toptipCultivo.style.top = `${e.clientY - 30}px`;
    }
}

// Toptip con el nombre del cofre al pasar el cursor sobre él.
let toptipCofre = null;
function actualizarToptipCofre(e) {
    if (!toptipCofre) {
        toptipCofre = document.createElement('div');
        toptipCofre.className = 'toptip-cofre';
        toptipCofre.style.display = 'none';
        document.body.appendChild(toptipCofre);
    }
    if (e.target !== canvas) {
        toptipCofre.style.display = 'none';
        return;
    }
    const { x: mouseX, y: mouseY } = coordenadasMapa(e.clientX, e.clientY);
    const { x: offsetX, y: offsetY } = desplazamientoMapa();
    const cofre = libreEnPunto(mouseX - offsetX, mouseY - offsetY);
    const esCofre = cofre && cofre.tipo === 106;
    toptipCofre.style.display = esCofre ? 'block' : 'none';
    if (esCofre) {
        toptipCofre.textContent = nombreVisibleCofre(cofre);
        toptipCofre.style.left = `${e.clientX + 14}px`;
        toptipCofre.style.top = `${e.clientY - 30}px`;
    }
}

function colocarParcelaEn(px, py) {
    if (cantidadDisponible('parcelas') <= 0) { notificar("No tienes parcelas para colocar."); return; }
    const id = `p${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const punto = { x: px, y: py + 32 };
    const lista = [...parcelas, ...obstaculosParaParcela()];
    const candidato = { id, ...punto, ...dimensionesParcela() };
    const pegada = snapParcelaToGrid(candidato, parcelas);
    if (pegada && revisarColocacion({ ...candidato, ...pegada }, lista, terrenoLibre()).ok) {
        Object.assign(candidato, pegada);
    }
    const revision = revisarColocacion(candidato, lista, terrenoLibre());
    if (!revision.ok) { notificar(revision.motivo); return; }
    if (!consumirObjetoEquipado('parcela', 'parcelas')) return;
    parcelas.push(candidato);
    soltarSeleccionHotbar();
    actualizarUI();
}

// El ajuste magnético se calcula solo al colocar o soltar la parcela.
function moverParcela(id, px, py) {
    const parcela = parcelas.find(p => p.id === id);
    if (!parcela) return false;
    const otrasParcelas = parcelas.filter(p => p.id !== id);
    const lista = [...otrasParcelas, ...obstaculosParaParcela(), parcela];
    const candidato = { ...parcela, ...dimensionesParcela(), x: px, y: py + 32 };
    const pegada = snapParcelaToGrid(candidato, otrasParcelas);
    const posicion = pegada && revisarColocacion(
        { ...candidato, ...pegada },
        lista,
        terrenoLibre(),
        id
    ).ok ? pegada : { x: candidato.x, y: candidato.y };
    const revision = moverObjeto(
        lista,
        id,
        posicion.x,
        posicion.y,
        terrenoLibre()
    );
    if (!revision.ok) { notificar(revision.motivo); return false; }
    return true;
}

// Riego, cosecha y siembra sobre una parcela. Devuelve true si la acción se atendió aquí.
function manejarParcela(parcela, e) {
    if (e.button !== 0) return false;
    const id = parcela.id;
    const cultivoId = cultivoEnParcela[id];

    if (herramientaSeleccionada === "regadera") {
        if (cultivoCreciendoPorId[cultivoId] && !cultivosRegados[id]) {
            if (!gastarEnergia(1)) return true;
            cultivosRegados[id] = true;
            tiemposPlantado[id] = Date.now();
            actualizarUI();
        }
        return true;
    }

    if (herramientaSeleccionada === "tijera") {
        const tipoCultivo = cultivoListoPorId[cultivoId];
        if (tipoCultivo) {
            const cantidad = (calcularExtra(habilidadesJugador.agricultura.nivel) ? 2 : 1) +
                bonoTemporada(tipoCultivo) + sumaEfectoNFT('cosecha');
            if (!puedeAgregarAlInventario(tipoCultivo, cantidad)) return true;
            if (!gastarEnergia(1)) return true;
            if (!agregarAlInventario(tipoCultivo, cantidad)) return true;
            delete cultivoEnParcela[id];
            delete tiemposPlantado[id];
            delete cultivosRegados[id];
            ganarXPHabilidad('agricultura', 'cosechar'); registrarMision('cosechar');
            ganarXP(2);
            actualizarUI();
        }
        return true;
    }

    const tipoSemilla = herramientaSeleccionada;
    const llaveSemilla = tipoSemilla ? `semillas${tipoSemilla[0].toUpperCase()}${tipoSemilla.slice(1)}` : null;
    // Un cultivo equipado desde un cofre nunca siembra: solo las semillas de la mochila siembran.
    const slotDeCofre = espacioHotbarSeleccionado !== null && hotbarDirecto[espacioHotbarSeleccionado] !== null;
    if (cultivosMapa[tipoSemilla] && !cultivoId && !slotDeCofre && cantidadDisponible(llaveSemilla) > 0) {
        if (!gastarEnergia(1)) return true;
        if (!consumirUnidad(llaveSemilla)) return true;
        cultivoEnParcela[id] = cultivosMapa[tipoSemilla].creciendo;
        tiemposPlantado[id] = Date.now();
        retirarSiAgotado(tipoSemilla);
        ganarXPHabilidad('agricultura', 'plantar');
        ganarXP(1);
        actualizarUI();
        return true;
    }
    return false;
}

// Dibuja cada parcela con su cultivo. Las parcelas están al nivel del suelo: van debajo de los objetos.

// Los PNG de cultivo (lienzo 256x256) apoyan la planta en la fila 236; su altura es fija por fase.
const LIENZO_CULTIVO = 256;
const BASE_CULTIVO = 236;

// Dibuja el PNG del cultivo (fase 'creciendo' o 'listo'): la base de la planta queda en el centro
// de la casilla de la parcela y la parte de arriba puede sobresalir.
function dibujarIconoCultivo(tipoCultivo, fase, x, y) {
    const nombre = ARCHIVO_CULTIVO[tipoCultivo] || tipoCultivo;
    const imagen = obtenerImagenSprite(`assets/cultivos/cultivo_${nombre}_${fase}.png`);
    if (!imagen || !imagen.complete || !imagen.naturalWidth) return;
    const escalaVisual = tipoCultivo === 'lechuga' && fase === 'creciendo' ? 0.5 :
        tipoCultivo === 'lechuga' && fase === 'listo' ? 0.64 : 1;
    const escala = TAMANO_CUADRO / LIENZO_CULTIVO * escalaVisual;
    const DESPLAZAMIENTO_BASE = 5; // bajar la base dentro de la parcela (px del juego)
    const origenY = y + TAMANO_CUADRO / 2 - BASE_CULTIVO * escala + DESPLAZAMIENTO_BASE;
    const tamano = TAMANO_CUADRO * escalaVisual;
    const suavizadoAnterior = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(imagen, Math.round(x + (TAMANO_CUADRO - tamano) / 2), Math.round(origenY), tamano, tamano);
    ctx.imageSmoothingEnabled = suavizadoAnterior;
}

function dibujarParcelas(offsetX, offsetY) {
    const imagenParcela = obtenerImagenSprite(SPRITE_PARCELA.src);
    medirHuellaParcela(imagenParcela);
    [...parcelas].sort((a, b) =>
        posicionVisualDeObjeto('parcela', a).y - posicionVisualDeObjeto('parcela', b).y
    ).forEach(parcela => {
        const posicion = posicionVisualDeObjeto('parcela', parcela);
        const x = offsetX + posicion.x - 32;
        const y = offsetY + posicion.y - 64;
        const id = parcela.id;
        const filtroHumedad = cultivosRegados[id] ? 'brightness(0.78) saturate(0.85) contrast(1.05)' : 'none';
        dibujarSpriteCanvas(SPRITE_PARCELA.src, x, y, SPRITE_PARCELA.altura, null, 1, filtroHumedad);
        const centro = centroVisualParcela(x, y);
        const cx = centro.x;
        const cy = centro.y;
        const tipo = cultivoEnParcela[id];
        if (cultivoCreciendoPorId[tipo]) {
            const tipoCultivo = cultivoCreciendoPorId[tipo];
            const cultivo = CULTIVOS[tipoCultivo];
            if (!cultivosRegados[id]) {
                // La semilla se dibuja directamente sobre la parcela, sin fondo gris.
                dibujarIconoCultivo(tipoCultivo, 'creciendo', x, y);
                ctx.font = "18px Arial";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.font = "bold 10px Arial";
                ctx.fillText("💧", cx + 12, cy - 12);
            } else {
                const progreso = calcularProgreso(id, tipoCultivo);
                dibujarIconoCultivo(tipoCultivo, 'creciendo', x, y);
                ctx.font = "20px Arial";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillStyle = "#222";
                ctx.fillRect(cx - 15, cy + 15, 30, 4);
                ctx.fillStyle = "#2ecc71";
                ctx.fillRect(cx - 15, cy + 15, 30 * progreso, 4);

                const restante = cultivo.tiempo * factorCrecimiento() - (Date.now() - tiemposPlantado[id]);
                if (restante <= 0) {
                    cultivoEnParcela[id] = cultivosMapa[tipoCultivo].listo;
                } else {
                    ctx.fillStyle = "rgba(0,0,0,0.7)";
                    ctx.fillRect(cx - 15, cy - 25, 30, 12);
                    ctx.fillStyle = "#fff";
                    ctx.font = "bold 10px Arial";
                    ctx.fillText(formatoRestante(restante), cx, cy - 19);
                }
            }
        } else if (cultivoListoPorId[tipo]) {
            const tipoCultivo = cultivoListoPorId[tipo];
            const cultivo = CULTIVOS[tipoCultivo];
            dibujarIconoCultivo(tipoCultivo, 'listo', x, y);
        }
    });
}

// Pasa las industrias de las partidas viejas (casillas) a industrias libres, con sus trabajos y combustible.
function migrarIndustriasAntiguas() {
    if (!mapaLegado) return;
    for (let f = 0; f < FILAS_LEGADAS; f++) {
        for (let c = 0; c < COLUMNAS_LEGADAS; c++) {
            const tipo = mapaLegado[f][c];
            if (!TIPOS_INDUSTRIA.includes(tipo)) continue;
            const id = `i${f}-${c}`;
            const llaveVieja = `${f}-${c}`;
            if (!industrias.some(industria => industria.id === id)) {
                industrias.push({ id, tipo, x: c * TAMANO_CUADRO + 32, y: f * TAMANO_CUADRO + 64, ...dimensionesColision(tipo) });
            }
            [trabajosEstaciones, productosListosEstaciones, combustibleEstaciones].forEach(registro => {
                if (registro[llaveVieja] !== undefined) { registro[id] = registro[llaveVieja]; delete registro[llaveVieja]; }
            });
            mapaLegado[f][c] = 0;
        }
    }
}

// Migra parcelas de partidas antiguas a posiciones mundiales continuas.
function migrarParcelasAntiguas() {
    if (!mapaLegado) return;
    parcelas = [];
    cultivoEnParcela = {};
    for (let f = 0; f < FILAS_LEGADAS; f++) {
        for (let c = 0; c < COLUMNAS_LEGADAS; c++) {
            const tipo = mapaLegado[f][c];
            const esCultivo = cultivoCreciendoPorId[tipo] || cultivoListoPorId[tipo];
            if (tipo !== 1 && !esCultivo) continue;
            const id = `p${f}-${c}`;
            const llaveVieja = `${f}-${c}`;
            parcelas.push({ id, x: c * TAMANO_CUADRO + 32, y: f * TAMANO_CUADRO + 64, ancho: 64, alto: 64 });
            if (esCultivo) cultivoEnParcela[id] = tipo;
            if (tiemposPlantado[llaveVieja]) { tiemposPlantado[id] = tiemposPlantado[llaveVieja]; delete tiemposPlantado[llaveVieja]; }
            if (cultivosRegados[llaveVieja]) { cultivosRegados[id] = true; delete cultivosRegados[llaveVieja]; }
            mapaLegado[f][c] = 0;
        }
    }
}

// Experiencia necesaria para pasar del nivel actual al siguiente. Cada nivel cuesta más que el anterior.
function xpParaSubirNivel(nivel) {
    return 35 * nivel * nivel + 35 * nivel;
}

function ganarXP(cantidad) {
    estado.xp += Math.round(cantidad * (1 + sumaEfectoNFT('xp')));
    while (estado.xp >= xpParaSubirNivel(estado.nivel)) {
        estado.xp -= xpParaSubirNivel(estado.nivel);
        estado.nivel++;
        notificar("¡Has subido al Nivel " + estado.nivel + "!");
    }
    actualizarUI();
}

function ganarXPHabilidad(habilidad, accion) {
    const definicion = HABILIDADES[habilidad];
    const jugador = habilidadesJugador[habilidad];
    const xpGanada = definicion?.xpPorAccion[accion];
    if (!definicion || !jugador || !xpGanada || jugador.nivel >= definicion.maxNivel) return;

    jugador.xp += xpGanada;
    while (jugador.nivel < definicion.maxNivel &&
        jugador.xp >= definicion.xpParaSubir(jugador.nivel)) {
        jugador.xp -= definicion.xpParaSubir(jugador.nivel);
        jugador.nivel += 1;
        notificar(`¡Has subido al nivel ${jugador.nivel} de ${definicion.nombre}!`);
    }

    actualizarHabilidadesUI();
}

function actualizarHabilidadesUI() {
    const lista = document.getElementById('profile-skills-list');
    if (!lista) return;
    lista.replaceChildren();

    Object.entries(HABILIDADES).forEach(([id, definicion]) => {
        const habilidad = habilidadesJugador[id];
        const requisito = habilidad.nivel < definicion.maxNivel
            ? definicion.xpParaSubir(habilidad.nivel)
            : 0;
        const tarjeta = document.createElement('div');
        tarjeta.className = 'profile-skill';

        const encabezado = document.createElement('div');
        encabezado.className = 'profile-skill-header';
        const nombre = document.createElement('span');
        nombre.textContent = `${definicion.icono} ${definicion.nombre}`;
        const nivel = document.createElement('strong');
        nivel.textContent = `Nivel ${habilidad.nivel}`;
        encabezado.append(nombre, nivel);

        const barra = document.createElement('progress');
        barra.className = 'profile-skill-progress';
        barra.max = requisito || 1;
        barra.value = requisito ? habilidad.xp : 1;

        const experiencia = document.createElement('div');
        experiencia.className = 'profile-skill-xp';
        const xpActual = document.createElement('span');
        xpActual.textContent = requisito ? `${habilidad.xp} / ${requisito} XP` : 'Nivel máximo';
        experiencia.appendChild(xpActual);

        const beneficio = document.createElement('div');
        beneficio.className = 'profile-skill-beneficio';
        beneficio.textContent = textoBeneficio(id);

        tarjeta.append(encabezado, barra, experiencia, beneficio);

        nftsDeHabilidad(id).forEach(texto => {
            const linea = document.createElement('div');
            linea.className = 'profile-skill-beneficio profile-skill-nft';
            linea.textContent = `NFT ${texto}`;
            tarjeta.appendChild(linea);
        });
        lista.appendChild(tarjeta);
    });
}

function actualizarPerfilUI() {
    const nivel = document.getElementById('txt-profile-level');
    const xp = document.getElementById('txt-profile-xp');
    const progreso = document.getElementById('profile-account-progress');
    if (!nivel || !xp || !progreso) return;

    nivel.textContent = estado.nivel;
    const necesaria = xpParaSubirNivel(estado.nivel);
    xp.textContent = `${estado.xp} / ${necesaria} XP`;
    progreso.max = necesaria;
    progreso.value = estado.xp;
}

function abrirPerfil() {
    actualizarPerfilUI();
    actualizarHabilidadesUI();
    document.getElementById('modal-profile').style.display = 'block';
}

// Borra todo el progreso guardado en este navegador y empieza una partida nueva.
async function reiniciarPartida() {
    const confirmada = await preguntar('¿Borrar todo el progreso y empezar una partida nueva? Esto no se puede deshacer.');
    if (!confirmada) return;
    reiniciandoPartida = true;
    try {
        localStorage.removeItem(claveProgresoLocal);
    } catch (error) {
        console.error('No se pudo borrar el progreso local.', error);
    }
    location.reload();
}

function cerrarPerfil() {
    document.getElementById('modal-profile').style.display = 'none';
}

// Probabilidad de obtener el doble en una acción. Es la única fórmula; el perfil la muestra igual.
function probabilidadExtra(nivelHabilidad) {
    return (nivelHabilidad / 100) * 0.5;
}

function calcularExtra(nivelHabilidad) {
    return Math.random() < probabilidadExtra(nivelHabilidad);
}

// Texto corto de lo que hace un NFT ya activo, para mostrarlo en el perfil.
function textoEfectoNFT(nft) {
    const { tipo, valor } = nft.efecto;
    const porcentaje = `${valor > 0 ? '+' : ''}${Math.round(valor * 100)}%`;
    if (tipo === 'cosecha') return `+${valor} cultivo en cada cosecha`;
    if (tipo === 'madera') return `${porcentaje} de madera al talar`;
    if (tipo === 'mineria') return `${porcentaje} de minerales`;
    if (tipo === 'cocina') return `${porcentaje} de tiempo de cocción`;
    if (tipo === 'animales') return `${porcentaje} de tiempo de producción`;
    if (tipo === 'pollo') return `${porcentaje} de sus productos cambian a pollo`;
    return nft.descripcion;
}

// NFT activos que afectan a esta habilidad. Se suman a su beneficio, no lo reemplazan.
function nftsDeHabilidad(id) {
    const tipos = HABILIDADES[id].nftEfectos ?? [];
    return NFTS.filter(nft => nft.implementado && nftActivo(nft.id) && tipos.includes(nft.efecto.tipo))
        .map(nft => `${nft.icono} ${nft.nombre}: ${textoEfectoNFT(nft)}`);
}

// Texto del beneficio actual (y del siguiente nivel) para la tarjeta de la habilidad.
function textoBeneficio(id) {
    const definicion = HABILIDADES[id];
    const nivel = habilidadesJugador[id].nivel;
    if (definicion.sinBeneficio) return definicion.sinBeneficio;
    const actual = (probabilidadExtra(nivel) * 100).toFixed(1);
    if (nivel >= definicion.maxNivel) {
        return `Al ${definicion.beneficioDoble}: ${actual}% de probabilidad de obtener el doble. Nivel máximo.`;
    }
    const siguiente = (probabilidadExtra(nivel + 1) * 100).toFixed(1);
    return `Al ${definicion.beneficioDoble}: ${actual}% de probabilidad de obtener el doble (siguiente nivel: ${siguiente}%).`;
}

// Cursor de la herramienta: su PNG reducido a 32 px (el navegador no admite cursores de 256 px).
const CURSORES_HERRAMIENTA = {};
function cursorDeHerramienta(objeto) {
    const src = objeto.sprite || SPRITES_ANIMALES[objeto.animalTipo]?.src;
    if (!src) return 'crosshair';
    if (CURSORES_HERRAMIENTA[objeto.id]) return CURSORES_HERRAMIENTA[objeto.id];
    const imagen = obtenerImagenSprite(src);
    if (!imagen) return 'crosshair';
    if (!imagen.complete) {
        imagen.addEventListener('load', () => {
            if (herramientaSeleccionada === objeto.id) canvas.style.cursor = cursorDeHerramienta(objeto);
        }, { once: true });
        return 'crosshair';
    }
    if (!imagen.naturalWidth) return 'crosshair';
    // Industrias: mismo tamaño que en el hotbar (menos de 128 px, límite de los cursores del navegador).
    const tamano = TAMANO_HOTBAR_INDUSTRIA[objeto.id] ?? TAMANO_HOTBAR_ANIMAL[objeto.animalTipo] ?? 32;
    const escala = tamano / Math.max(imagen.naturalWidth, imagen.naturalHeight);
    const ancho = imagen.naturalWidth * escala;
    const alto = imagen.naturalHeight * escala;
    const lienzo = document.createElement('canvas');
    lienzo.width = tamano;
    lienzo.height = tamano;
    lienzo.getContext('2d').drawImage(imagen, (tamano - ancho) / 2, (tamano - alto) / 2, ancho, alto);
    const punto = Math.round(tamano / 2);
    CURSORES_HERRAMIENTA[objeto.id] = `url(${lienzo.toDataURL()}) ${punto} ${punto}, auto`;
    return CURSORES_HERRAMIENTA[objeto.id];
}

// Cada comida devuelve esta cantidad de comida al animal que corresponde.
const COMIDA_POR_ALIMENTACION = 50;

// Alimenta a un animal con una comida de su tipo. Se usa al hacer clic y al soltar la comida sobre el animal.
function alimentarAnimal(animal, idComida) {
    if (comidaPorAnimal[animal.tipo] !== idComida) {
        notificar('Esta comida no es para este animal.');
        return false;
    }
    if (!(cantidadDisponible(idComida) > 0)) {
        notificar(`No tienes ${ESTACIONES.comidas[idComida].nombre}.`);
        return false;
    }
    if (!consumirUnidad(idComida)) return false;
    animal.comida = Math.min(100, animal.comida + COMIDA_POR_ALIMENTACION);
    ganarXPHabilidad('ganaderia', 'alimentar'); registrarMision('alimentar');
    actualizarUI();
    return true;
}

// Cambia el tipo del comedero (lleno o vacío) según sus puntos y actualiza su máscara de colisión.
function actualizarTipoComedero(objeto) {
    const clase = CLASE_POR_TIPO_COMEDERO[objeto.tipo];
    if (!clase) return;
    const definicion = COMEDEROS[clase];
    const tipoNuevo = (objeto.comida ?? 0) > 0 ? definicion.tipoLleno : definicion.tipoVacio;
    if (objeto.tipo === tipoNuevo) return;
    objeto.tipo = tipoNuevo;
    Object.assign(objeto, dimensionesColision(tipoNuevo));
}

// Carga un comedero con una unidad de comida: suma 50 puntos (máximo 100).
function alimentarComedero(objeto, idComida) {
    const clase = CLASE_POR_TIPO_COMEDERO[objeto.tipo];
    if (!clase) return false;
    if (comidaPorAnimal[clase] !== idComida) {
        notificar('Esta comida no es para este comedero.');
        return false;
    }
    if ((objeto.comida ?? 0) >= CAPACIDAD_COMEDERO) {
        notificar('El comedero ya está lleno.');
        return false;
    }
    if (!(cantidadDisponible(idComida) > 0)) {
        notificar(`No tienes ${ESTACIONES.comidas[idComida].nombre}.`);
        return false;
    }
    if (!consumirUnidad(idComida)) return false;
    objeto.comida = Math.min(CAPACIDAD_COMEDERO, (objeto.comida ?? 0) + PUNTOS_POR_CARGA_COMEDERO);
    actualizarTipoComedero(objeto);
    ganarXPHabilidad('ganaderia', 'alimentar'); registrarMision('alimentar');
    actualizarUI();
    return true;
}

// Pala: quita un objeto de la isla y lo devuelve a la mochila (nunca al hotbar).
// No se quitan: árboles (normales, tocones y frutales), el molino, el granjero, el cartel de expansión.
const TIPOS_NO_QUITABLES_PALA = new Set([...TIPOS_ARBOL, 54, 90, 77]);
// Herramienta y clave de conteo en la mochila para un tipo de objeto (null si no tiene ítem).
function itemDeTipoParaPala(tipo) {
    const herramienta = Object.keys(HERRAMIENTA_A_TIPO).find(clave => HERRAMIENTA_A_TIPO[clave] === tipo);
    return herramienta ? { herramienta, conteo: CONTEO_ESTACION[herramienta] } : null;
}
function quitarConPala(px, py) {
    const animal = animalEnPunto(px, py);
    if (animal) {
        if (!agregarAlInventario(`animal-${animal.tipo}`, 1, 'Inventario Lleno')) return;
        animalesEnMapa = animalesEnMapa.filter(a => a !== animal);
        notificar(`Quitaste ${ANIMALES[animal.tipo]?.nombre ?? 'el animal'} a la mochila.`);
        guardarProgresoLocal();
        actualizarUI();
        return;
    }
    const industria = industriaEnPunto(px, py);
    const objeto = industria ?? libreEnPunto(px, py);
    if (!objeto) {
        if (parcelaEnPunto(px, py)) notificar('La pala no quita el terreno.');
        return;
    }
    if (TIPOS_NO_QUITABLES_PALA.has(objeto.tipo)) { notificar('La pala no puede quitar eso.'); return; }
    const item = itemDeTipoParaPala(objeto.tipo);
    if (!item) { notificar('Eso no se puede guardar en la mochila.'); return; }
    if (objeto.tipo === 106 && (contenidoCofres[objeto.id] ?? []).some(stack => stack)) {
        notificar('Vacía el cofre antes de quitarlo.');
        return;
    }
    if (industria && productosListosEstaciones[industria.id]) {
        notificar(`Primero recoge ${productosListosEstaciones[industria.id].nombre} de tu ${productosListosEstaciones[industria.id].estacion}. Luego podrás quitarla.`);
        return;
    }
    if (industria && trabajosEstaciones[industria.id]) {
        notificar(`Espera a que termine ${trabajosEstaciones[industria.id].nombre} antes de quitar la ${trabajosEstaciones[industria.id].estacion}.`);
        return;
    }
    if (!agregarAlInventario(item.conteo, 1, 'Inventario Lleno')) return;
    if (industria) industrias = industrias.filter(i => i !== industria);
    else libres = libres.filter(o => o !== objeto);
    delete contenidoCofres[objeto.id];
    const nombre = objetosEquipables.find(o => o.id === item.herramienta)?.nombre ?? 'el objeto';
    notificar(`Quitaste ${nombre} a la mochila.`);
    guardarProgresoLocal();
    actualizarUI();
}

function manejarAccion(e) {
    const { x: mouseX, y: mouseY } = coordenadasMapa(e.clientX, e.clientY);

    const { x: offsetX, y: offsetY } = desplazamientoMapa();

    const px = mouseX - offsetX;
    const py = mouseY - offsetY;
    posicionCursorLand = { x: px, y: py };
    {
        const libreAqui = libreEnPunto(px, py);
        const tipoActual = libreAqui?.tipo ?? 0;
        const llave = libreAqui?.id ?? '';

        if (herramientaSeleccionada === 'pala') {
            if (e.button === 0) quitarConPala(px, py);
            return;
        }
        const escribirTipo = valor => { if (libreAqui) libreAqui.tipo = valor; };

        if (e.button === 0 && tipoActual === 77 && !objetoMoviendose) {
            abrirExpansion();
            return;
        }

        const parcelaClic = parcelaEnPunto(px, py);
        const industriaClic = parcelaClic ? null : industriaEnPunto(px, py);

        if (herramientaSeleccionada === "mover" && objetoMoviendose?.animalId) {
            if (e.button === 0) {
                const animal = animalesEnMapa.find(a => a.id === objetoMoviendose.animalId);
                const animalAqui = animalEnPunto(px, py);
                if (animalAqui?.id === objetoMoviendose.animalId) objetoMoviendose = null;
                else if (animal && moverAnimal(animal, px, py)) {
                    objetoMoviendose = null;
                    guardarProgresoLocal();
                }
            }
            return;
        }

        if (herramientaSeleccionada === "mover" && objetoMoviendose?.libreId) {
            if (e.button === 0) {
                if (libreAqui && libreAqui.id === objetoMoviendose.libreId) objetoMoviendose = null;
                else if (moverLibre(objetoMoviendose.libreId, px, py)) {
                    objetoMoviendose = null;
                    guardarProgresoLocal();
                }
            }
            return;
        }
        if (herramientaSeleccionada === "mover" && objetoMoviendose && (objetoMoviendose.parcelaId || objetoMoviendose.industriaId)) {
            if (e.button === 0) {
                if (objetoMoviendose.parcelaId) {
                    if (parcelaClic && parcelaClic.id === objetoMoviendose.parcelaId) objetoMoviendose = null;
                    else if (moverParcela(objetoMoviendose.parcelaId, px, py)) {
                        objetoMoviendose = null;
                        guardarProgresoLocal();
                    }
                } else {
                    if (industriaClic && industriaClic.id === objetoMoviendose.industriaId) objetoMoviendose = null;
                    else if (moverIndustria(objetoMoviendose.industriaId, px, py)) {
                        objetoMoviendose = null;
                        guardarProgresoLocal();
                    }
                }
            }
            return;
        }
        if (libreAqui && herramientaSeleccionada === "mover") {
            if (e.button === 0) {
                objetoMoviendose = { libreId: libreAqui.id };
            }
            return;
        }

        if (e.button === 0 && tipoActual === 106) {
            abrirCofre(llave);
            return;
        }

        if (herramientaSeleccionada === "parcela") {
            if (e.button === 0) colocarParcelaEn(px, py);
            return;
        }

        if (herramientaSeleccionada && HERRAMIENTA_A_TIPO[herramientaSeleccionada] !== undefined) {
            if (e.button === 0) {
                if (industriaClic) abrirIndustria(industriaClic);
                else if (!parcelaClic) colocarIndustria(herramientaSeleccionada, px, py);
            }
            return;
        }

        if (parcelaClic) {
            if (herramientaSeleccionada === "mover") {
                if (e.button === 0) objetoMoviendose = { parcelaId: parcelaClic.id };
                return;
            }
            if (manejarParcela(parcelaClic, e)) return;
        }

        if (industriaClic) {
            if (herramientaSeleccionada === "mover") {
                if (e.button === 0) objetoMoviendose = { industriaId: industriaClic.id };
                return;
            }
            if (e.button === 0) { abrirIndustria(industriaClic); return; }
        }

        if (herramientaSeleccionada === "mover") {
            if (e.button === 0) {
                const animalAqui = animalEnPunto(px, py);
                if (animalAqui) objetoMoviendose = { animalId: animalAqui.id };
                else notificar("Haz clic en un objeto o animal para moverlo.");
            }
            return;
        }

        if (e.button === 0 && herramientaSeleccionada === "hacha") {
            if (tipoActual === 2) {
                const ahora = Date.now();
                const previo = golpesArbol[llave];
                const golpes = previo && ahora - previo.ultimo <= VENTANA_GOLPES_MS ? previo.n + 1 : 1;
                balanceoArbol[llave] = ahora;
                if (golpes < GOLPES_PARA_TALAR) {
                    golpesArbol[llave] = { n: golpes, ultimo: ahora };
                    return;
                }
                const maderaExtra = calcularExtra(habilidadesJugador.tala.nivel);
                const cantidadMadera = Math.round((maderaExtra ? 20 : 10) * (1 + sumaEfectoNFT('madera')));
                if (!puedeAgregarAlInventario('madera', cantidadMadera)) return;
                if (!gastarEnergia(3)) return;
                if (!agregarAlInventario('madera', cantidadMadera)) return;
                mostrarRecogidaVerde(px, py, `+${cantidadMadera}`);
                escribirTipo(3); tiemposTocon[llave] = Date.now();
                delete golpesArbol[llave];
                if (maderaExtra) notificar("¡Has obtenido madera extra!");
                ganarXPHabilidad('tala', 'talar'); registrarMision('talar');
                ganarXP(1); actualizarUI();
            } else if ([70, 71, 72, 73, 74, 75, 76, 78, 79, 82, 87, 89].includes(tipoActual)) {
                notificar("Los árboles frutales no se pueden talar.");
            } else { notificar("Usa el hacha en un árbol."); }
            return;
        }

        if (e.button === 0 && herramientaSeleccionada === "pico") {
            if (tipoActual === 60) {
                const mineralExtra = calcularExtra(habilidadesJugador.mineria.nivel);
                const cantidad = Math.round(3 * (mineralExtra ? 2 : 1) * (1 + sumaEfectoNFT('mineria')));
                if (!puedeAgregarAlInventario('metal', cantidad)) return;
                if (!gastarEnergia(3)) return;
                if (!agregarAlInventario('metal', cantidad)) return;
                mostrarRecogidaVerde(px, py, `+${cantidad}`);
                escribirTipo(61); 
                tiemposMina[llave] = Date.now(); 
                if (mineralExtra) notificar("¡Has obtenido mineral extra!");
                ganarXPHabilidad('mineria', 'minar'); registrarMision('minar');
                ganarXP(2); actualizarUI();
            } else if (tipoActual === 64) {
                const mineralExtra = calcularExtra(habilidadesJugador.mineria.nivel);
                const cantidad = Math.round(3 * (mineralExtra ? 2 : 1) * (1 + sumaEfectoNFT('mineria')));
                if (!puedeAgregarAlInventario('hierro', cantidad)) return;
                if (!gastarEnergia(4)) return;
                if (!agregarAlInventario('hierro', cantidad)) return;
                mostrarRecogidaVerde(px, py, `+${cantidad}`);
                escribirTipo(62); 
                tiemposMina[llave] = Date.now(); 
                if (mineralExtra) notificar("¡Has obtenido mineral extra!");
                ganarXPHabilidad('mineria', 'minar'); registrarMision('minar');
                ganarXP(2); actualizarUI();
            } else if (tipoActual === 66) {
                const mineralExtra = calcularExtra(habilidadesJugador.mineria.nivel);
                const cantidad = Math.round(3 * (mineralExtra ? 2 : 1) * (1 + sumaEfectoNFT('mineria')));
                if (!puedeAgregarAlInventario('cobre', cantidad)) return;
                if (!gastarEnergia(6)) return;
                if (!agregarAlInventario('cobre', cantidad)) return;
                mostrarRecogidaVerde(px, py, `+${cantidad}`);
                escribirTipo(63); 
                tiemposMina[llave] = Date.now(); 
                if (mineralExtra) notificar("¡Has obtenido mineral extra!");
                ganarXPHabilidad('mineria', 'minar'); registrarMision('minar');
                ganarXP(2); actualizarUI();
            } else if (tipoActual === 68) {
                const mineralExtra = calcularExtra(habilidadesJugador.mineria.nivel);
                const cantidad = Math.round(3 * (mineralExtra ? 2 : 1) * (1 + sumaEfectoNFT('mineria')));
                if (!puedeAgregarAlInventario('oro', cantidad)) return;
                if (!gastarEnergia(8)) return;
                if (!agregarAlInventario('oro', cantidad)) return;
                mostrarRecogidaVerde(px, py, `+${cantidad}`);
                escribirTipo(65); 
                tiemposMina[llave] = Date.now(); 
                if (mineralExtra) notificar("¡Has obtenido mineral extra!");
                ganarXPHabilidad('mineria', 'minar'); registrarMision('minar');
                ganarXP(2); actualizarUI();
            } else if (tipoActual === 61 || tipoActual === 62 || tipoActual === 63 || tipoActual === 65) {
                // Inactiva
            } else {
                notificar("Usa el pico en una mina.");
            }
            return;
        }

        const animalEnCasilla = animalEnPunto(px, py);
        if (e.button === 0 && animalEnCasilla && Object.values(comidaPorAnimal).includes(herramientaSeleccionada)) {
            alimentarAnimal(animalEnCasilla, herramientaSeleccionada);
            return;
        }

        const comederoAqui = libreEnPunto(px, py);
        if (e.button === 0 && comederoAqui && CLASE_POR_TIPO_COMEDERO[comederoAqui.tipo] && Object.values(comidaPorAnimal).includes(herramientaSeleccionada)) {
            alimentarComedero(comederoAqui, herramientaSeleccionada);
            return;
        }

        if (e.button === 0 && herramientaSeleccionada === "cesta") {
            if (animalEnCasilla) {
                const definicion = ANIMALES[animalEnCasilla.tipo];
                if (!animalEnCasilla.productoListo && Date.now() - animalEnCasilla.tiempoProduccion >= tiempoProduccionAnimal(definicion) && animalEnCasilla.comida > 0) {
                    animalEnCasilla.productoListo = true;
                }
                if (animalEnCasilla.productoListo) {
                    const producto = definicion.productoAlternativo && nftActivo('gallina_dorada') && Math.random() < definicion.productoAlternativo.probabilidad ? definicion.productoAlternativo.producto : definicion.producto;
                    const cantidad = calcularExtra(habilidadesJugador.ganaderia.nivel) ? 2 : 1;
                    if (!puedeAgregarAlInventario(producto, cantidad)) return;
                    // Recoger el producto cuesta energía: gallina 1, cerdo 2, vaca 4.
                    if (!gastarEnergia(ENERGIA_RECOGER_ANIMAL[animalEnCasilla.tipo] ?? 1)) return;
                    if (!agregarAlInventario(producto, cantidad)) return;
                    mostrarRecogidaVerde(px, py, `+${cantidad}`);
                    animalEnCasilla.productoListo = false;
                    animalEnCasilla.tiempoProduccion = Date.now();
                    ganarXPHabilidad('ganaderia', 'recolectar'); registrarMision('recolectar');
                    actualizarUI();
                } else {
                    notificar(`${definicion.nombre} todavía no tiene producto listo.`);
                }
                return;
            }

            if (tipoActual === 80) {
                const cantidad = calcularExtra(habilidadesJugador.ganaderia.nivel) ? 2 : 1;
                if (!agregarAlInventario('miel', cantidad)) return;
                escribirTipo(81);
                panalesVacios[llave] = Date.now();
                ganarXPHabilidad('ganaderia', 'recolectar');
                actualizarUI();
                return;
            }
            if (tipoActual === 81) {
                notificar("Este panal todavía se está llenando de miel.");
                return;
            }

            const recolectarFruta = (producto, arbolVacio, cantidad) => {
                if (!agregarAlInventario(producto, cantidad)) return false;
                escribirTipo(arbolVacio);
                arbolesFrutalesVacios[llave] = Date.now();
                return true;
            };
            const extraFruta = calcularExtra(habilidadesJugador.fruticultura.nivel) ? 2 : 1;
            let frutaRecolectada = false;
            if (tipoActual === 70) {
                frutaRecolectada = recolectarFruta('manzana', 71, extraFruta + bonoTemporada('manzana'));
            } else if (tipoActual === 72) {
                frutaRecolectada = recolectarFruta('banano', 73, extraFruta);
            } else if (tipoActual === 74) {
                frutaRecolectada = recolectarFruta('arandano', 75, extraFruta);
            } else if (tipoActual === 79) {
                frutaRecolectada = recolectarFruta('aceituna', 82, extraFruta);
            } else if (tipoActual === 87) {
                frutaRecolectada = recolectarFruta('mango', 89, extraFruta + bonoTemporada('mango'));
            } else if (tipoActual === 76) {
                frutaRecolectada = recolectarFruta('coco', 78, extraFruta);
            } else if (tipoActual === 71 || tipoActual === 73 || tipoActual === 75 || tipoActual === 78 || tipoActual === 82 || tipoActual === 89) {
                notificar("Este árbol no tiene frutas. Espera a que vuelvan a crecer.");
            } else {
                notificar("Usa la cesta en un árbol frutal.");
            }
            if (frutaRecolectada) {
                ganarXPHabilidad('fruticultura', 'recolectar'); registrarMision('cosechar');
                ganarXP(2); actualizarUI();
            }
            return;
        }

        if (e.button === 0 && tipoActual === 90) {
            abrirPersonaje();
            return;
        }
        if (e.button === 0 && tipoActual === 91) {
            if (herramientaSeleccionada === 'vaso') llenarVaso();
            else notificar('Selecciona el vaso para llenarlo en el pozo.');
            return;
        }
        if (e.button === 0 && tipoActual === 54) {
            abrirModalFab('molino', null, null, '5-8');
            return;
        }

        if (e.button === 0) {
            if (tipoActual === 99) { 
                if (Object.keys(CULTIVOS).some(tipo => estado[tipo] > 0) || RECETAS_COCINA.some(receta => estado[receta.id] > 0) || estado.pan > 0 || estado.tablas > 0 || estado.carbon > 0 || estado.metal > 0 || estado.manzana > 0 || estado.ingoteMetal > 0 || estado.banano > 0 || estado.arandano > 0 || estado.coco > 0 || estado.miel > 0 || estado.hierro > 0 || estado.cobre > 0 || estado.oro > 0) {
                    let ganancia = 0;
                    Object.entries(CULTIVOS).forEach(([tipo, cultivo]) => {
                        if (estado[tipo] > 0) {
                            ganancia += estado[tipo] * cultivo.precio;
                            estado[tipo] = 0;
                        }
                    });
                    if (estado.pan > 0) { ganancia += estado.pan * 40; estado.pan = 0; }
                    if (estado.tablas > 0) { ganancia += estado.tablas * 35; estado.tablas = 0; }
                    if (estado.carbon > 0) { ganancia += estado.carbon * 30; estado.carbon = 0; }
                    if (estado.metal > 0) { ganancia += estado.metal * 50; estado.metal = 0; }
                    if (estado.manzana > 0) { ganancia += estado.manzana * 80; estado.manzana = 0; }
                    if (estado.ingoteMetal > 0) { ganancia += estado.ingoteMetal * 100; estado.ingoteMetal = 0; }
                    if (estado.banano > 0) { ganancia += estado.banano * 90; estado.banano = 0; }
                    if (estado.arandano > 0) { ganancia += estado.arandano * 70; estado.arandano = 0; }
                    if (estado.coco > 0) { ganancia += estado.coco * 100; estado.coco = 0; }
                    if (estado.miel > 0) { ganancia += estado.miel * 120; estado.miel = 0; }
                    if (estado.hierro > 0) { ganancia += estado.hierro * 80; estado.hierro = 0; }
                    if (estado.cobre > 0) { ganancia += estado.cobre * 90; estado.cobre = 0; }
                    if (estado.oro > 0) { ganancia += estado.oro * 150; estado.oro = 0; }
                    RECETAS_COCINA.forEach(receta => {
                        if (estado[receta.id] > 0) {
                            ganancia += estado[receta.id] * receta.precio;
                            estado[receta.id] = 0;
                        }
                    });
                    estado.dinero += ganancia; registrarMision('vender', ganancia);
                    notificar("¡Has vendido todo! Ganaste " + ganancia + " monedas.");
                    actualizarUI();
                } else { notificar("No tienes nada para vender."); }
                return;
            }

            if (herramientaSeleccionada && herramientaSeleccionada.startsWith('animal-')) {
                const tipoAnimal = herramientaSeleccionada.slice('animal-'.length);
                if (cantidadDisponible(herramientaSeleccionada) < 1) {
                    notificar(`No tienes ${ANIMALES[tipoAnimal]?.nombre ?? 'ese animal'} para colocar.`);
                    return;
                }
                const x = px;
                const y = py + 24;
                const revision = revisarColocacion({ x, y, tipo: tipoAnimal, ...dimensionesAnimal(tipoAnimal) }, [...parcelas, ...obstaculosParaParcela()], terrenoLibre());
                if (!revision.ok) { notificar(revision.motivo); return; }

                if (!consumirObjetoEquipado(herramientaSeleccionada, herramientaSeleccionada)) return;
                retirarDeHotbar(`animal-${tipoAnimal}`);
                animalesEnMapa.push({
                    id: `${tipoAnimal}-${Date.now()}-${Math.round(x)}-${Math.round(y)}`,
                    tipo: tipoAnimal,
                    x,
                    y,
                    ...dimensionesAnimal(tipoAnimal),
                    tiempoProduccion: Date.now(),
                    comida: 100,
                    productoListo: false
                });
                actualizarUI();
                return;
            }

        } 
    }
}

// Cámara: se acerca y aleja con la rueda o con los botones, y se mueve arrastrando con el mouse.
// Un clic corto sigue haciendo la acción de siempre; solo se considera arrastre si el mouse se mueve.
const ZOOM_MIN = 0.25;
const ZOOM_MAX = 2.5;
const camara = { zoom: 1, x: 0, y: 0 };

function encuadrarGranja() {
    const zonas = zonasDeTierra();
    const izquierda = Math.min(...zonas.map(zona => zona.x));
    const arriba = Math.min(...zonas.map(zona => zona.y));
    const derecha = Math.max(...zonas.map(zona => zona.x + zona.ancho));
    const abajo = Math.max(...zonas.map(zona => zona.y + zona.alto));
    const anchoZona = derecha - izquierda;
    const altoZona = abajo - arriba;
    camara.zoom = Math.max(ZOOM_MIN, Math.min(
        ZOOM_MAX,
        anchoVista * 0.7 / anchoZona,
        altoVista * 0.7 / altoZona
    ));

    const { x: origenX, y: origenY } = desplazamientoMapa();
    const centroX = origenX + izquierda + anchoZona / 2;
    const centroY = origenY + arriba + altoZona / 2;
    camara.x = anchoVista / 2 - centroX * camara.zoom;
    camara.y = altoVista / 2 - centroY * camara.zoom;
}

encuadrarGranja();

// Convierte la posición del mouse a coordenadas continuas del mundo, con la cámara aplicada.
function coordenadasMapa(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: (clientX - rect.left - camara.x) / camara.zoom,
        y: (clientY - rect.top - camara.y) / camara.zoom
    };
}

function cambiarZoom(factor, centroX = anchoVista / 2, centroY = altoVista / 2) {
    const nuevo = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, camara.zoom * factor));
    const proporcion = nuevo / camara.zoom;
    camara.x = centroX - (centroX - camara.x) * proporcion;
    camara.y = centroY - (centroY - camara.y) * proporcion;
    camara.zoom = nuevo;
}

function centrarCamara() {
    encuadrarGranja();
}

let arrastre = null;

// Las comidas se pueden arrastrar desde la mochila o la hotbar y soltarse sobre un animal.
function marcarComidaArrastrable(elemento, idObjeto) {
    if (!Object.values(comidaPorAnimal).includes(idObjeto)) return;
    elemento.dataset.comida = idObjeto;
    elemento.draggable = true;
}

let comidaArrastrada = null;

document.addEventListener('dragstart', (e) => {
    const origen = e.target.closest?.('[data-comida]');
    if (!origen) return;
    comidaArrastrada = origen.dataset.comida;
    e.dataTransfer.setData('text/plain', comidaArrastrada);
    e.dataTransfer.effectAllowed = 'copy';
    // La mochila queda transparente al puntero mientras dura el arrastre, para que el mapa reciba el soltado.
    const mochila = document.getElementById('modal-backpack');
    if (mochila && mochila.contains(origen)) mochila.style.pointerEvents = 'none';
});

document.addEventListener('dragend', () => {
    comidaArrastrada = null;
    document.getElementById('modal-backpack').style.pointerEvents = '';
});

canvas.addEventListener('dragover', (e) => {
    if (!comidaArrastrada) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
});

canvas.addEventListener('drop', (e) => {
    if (!comidaArrastrada) return;
    e.preventDefault();
    const idComida = comidaArrastrada;
    comidaArrastrada = null;
    const { x: mouseX, y: mouseY } = coordenadasMapa(e.clientX, e.clientY);
    const { x: offsetX, y: offsetY } = desplazamientoMapa();
    const animal = animalEnPunto(mouseX - offsetX, mouseY - offsetY);
    if (animal) {
        alimentarAnimal(animal, idComida);
        return;
    }
    const comedero = libreEnPunto(mouseX - offsetX, mouseY - offsetY);
    if (comedero && CLASE_POR_TIPO_COMEDERO[comedero.tipo]) {
        alimentarComedero(comedero, idComida);
        return;
    }
    notificar('Suelta la comida sobre un animal o un comedero.');
});

canvas.addEventListener('mousedown', (e) => {
    posicionCursorCliente = { x: e.clientX, y: e.clientY };
    if (e.button !== 0) {
        manejarAccion(e);
        return;
    }
    arrastre = {
        x: e.clientX,
        y: e.clientY,
        camaraX: camara.x,
        camaraY: camara.y,
        movido: false,
        mueveObjeto: herramientaSeleccionada === 'mover' && Boolean(objetoMoviendose)
    };
});

window.addEventListener('mousemove', (e) => {
    posicionCursorCliente = { x: e.clientX, y: e.clientY };
    actualizarToptipCultivo(e);
    actualizarToptipCofre(e);
    if (arrastre) {
        const dx = e.clientX - arrastre.x;
        const dy = e.clientY - arrastre.y;
        if (!arrastre.movido && Math.hypot(dx, dy) > 6) arrastre.movido = true;
        if (arrastre.movido && !arrastre.mueveObjeto) {
            camara.x = arrastre.camaraX + dx;
            camara.y = arrastre.camaraY + dy;
        }
    }
});

window.addEventListener('mouseup', (e) => {
    posicionCursorCliente = { x: e.clientX, y: e.clientY };
    if (!arrastre) return;
    const terminado = arrastre;
    arrastre = null;
    if (e.button === 0 && (terminado.mueveObjeto || !terminado.movido)) manejarAccion(e);
});

window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && objetoMoviendose) objetoMoviendose = null;
});

canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    cambiarZoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - rect.left, e.clientY - rect.top);
}, { passive: false });

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

function actualizarUI() {
    if (document.getElementById('modal-expansion').style.display === 'block') renderizarExpansion();
    refrescarMarcasNPC();
    renderizarRecursosMochila();
    renderizarHotbar();
    renderizarMochila();
    actualizarContadoresProductos();
    actualizarHabilidadesUI();
    actualizarPerfilUI();
    actualizarBarraCapacidadInventario();
    if (cofreAbiertoId) renderizarCofre();
    const temporadaMostrada = temporadaVistaPrevia || temporadaActual();
    const contadores = {
        'txt-energy': `${Math.floor(estado.energia)} / ${estado.energiaMaxima}`,
        'txt-temporada': `${temporadaMostrada.icono} ${temporadaMostrada.nombre}${temporadaVistaPrevia ? ' · vista' : ''}`,
        'txt-money': estado.dinero,
        'txt-pow': estado.pow,
        'txt-wood': estado.madera,
        'txt-charcoal': estado.carbon,
        'txt-metal': estado.metal,
        'txt-iron': estado.hierro,
        'txt-copper': estado.cobre,
        'txt-gold': estado.oro,
        'txt-ingot-metal': estado.ingoteMetal,
        'txt-ingot-iron': estado.ingoteHierro,
        'txt-ingot-copper': estado.ingoteCobre,
        'txt-ingot-gold': estado.ingoteOro,
        'txt-apple': estado.manzana,
        'txt-banana': estado.banano,
        'txt-blueberry': estado.arandano,
        'txt-coconut': estado.coco,
        'txt-honey': estado.miel,
        'txt-wheat': estado.trigo,
        'txt-carrot': estado.zanahoria,
        'txt-bread': estado.pan,
        'txt-planks': estado.tablas,
        'txt-level': estado.nivel,
        'txt-xp': estado.xp
    };
    Object.entries(contadores).forEach(([id, value]) => {
        const elemento = document.getElementById(id);
        if (elemento) elemento.innerText = value;
    });
    guardarProgresoLocal();
}

function gameLoop() {
    actualizarTemporada();
    actualizarMarcaMisiones();
    procesarTrabajos();
    actualizarNecesidades();
    actualizarBotonRayo();
    refrescarMisionesAbiertas();
    dibujar();
    dibujarHumoPendiente();
    dibujarTemporizadores();
    requestAnimationFrame(gameLoop);
}

window.addEventListener('pagehide', guardarProgresoLocal);
window.setInterval(guardarProgresoLocal, 5000);

// Un cultivo listo que pasa 10 minutos sin cosecharse se pudre y se pierde.
function revisarCultivosPodridos() {
    const ahora = Date.now();
    parcelas.forEach(parcela => {
        const id = parcela.id;
        const tipoListo = cultivoListoPorId[cultivoEnParcela[id]];
        if (!tipoListo || !tiemposPlantado[id]) return;
        const listoEn = tiemposPlantado[id] + CULTIVOS[tipoListo].tiempo * factorCrecimiento();
        if (ahora - listoEn < TIEMPO_PUDRICION_CULTIVO) return;
        delete cultivoEnParcela[id];
        delete tiemposPlantado[id];
        delete cultivosRegados[id];
        notificar(`Tu ${CULTIVOS[tipoListo].nombre} se pudrió por no cosecharlo a tiempo.`);
        actualizarUI();
    });
}
window.setInterval(revisarCultivosPodridos, 5000);

Object.assign(window, {
    guardarNombreCofre,
    expandirGranja,
    cerrarExpansion,
    cambiarPestanaTienda,
    cambiarPestanaMochila,
    activarNFT,
    activarNFTPollo: () => activarNFT('gallina_dorada'),
    abrirPersonaje,
    cerrarPersonaje,
    darDeComer,
    darDeBeber,
    reiniciarPartida,
    abrirMisiones,
    cerrarMisiones,
    cambiarZoom,
    centrarCamara,
    abrirTienda,
    abrirMercadoP2P,
    entregarPedido,
    cerrarModal,
    fabricar,
    cerrarModalFab,
    comprarSemilla,
    cerrarTienda,
    seleccionarHerramienta,
    abrirMochila,
    cerrarMochila,
    abrirPerfil,
    cerrarPerfil,
    cerrarCofre,
    equiparEnHotbar,
    devolverAMochila,
    abrirTiendaAnimales,
    cerrarTiendaAnimales,
    comprarAnimal,
    seleccionarSlot: seleccionarHerramienta
});

actualizarUI();
// Pantalla de carga: avanza de 0 a 100 según se cargan los PNG del juego.
function iniciarCarga() {
    const pantalla = document.getElementById('pantalla-carga');
    const barra = document.getElementById('carga-barra');
    const texto = document.getElementById('carga-texto');
    if (!pantalla) return;

    // Todos los PNG de assets/ (data/assets.js) más los que se usan en pantalla: se cargan antes de mostrar el juego.
    const rutas = new Set([
        ...ASSETS_PNG,
        ...Object.values(SPRITES_POR_TIPO).map(sprite => sprite.src),
        ...Object.values(SPRITES_ANIMALES).map(sprite => sprite.src),
        ...Object.values(SPRITES_NPC).map(sprite => sprite.src),
        ...Object.values(LAND_POR_TEMPORADA),
        SPRITE_PARCELA.src,
        ...objetosEquipables.map(objeto => objeto.sprite).filter(Boolean),
        ...Object.keys(PUENTE_MEDIDAS).map(nivel => `assets/estructuras/puente_nivel_${nivel}.png`),
        ...recursosMochila.map(recurso => recurso.sprite).filter(Boolean),
        ...Object.keys(CULTIVOS).flatMap(tipo => {
            const nombre = ARCHIVO_CULTIVO[tipo] || tipo;
            return [
                `assets/cultivos/cultivo_${nombre}_creciendo.png`,
                `assets/cultivos/cultivo_${nombre}_listo.png`,
                `assets/cultivos/saquito_${nombre}.png`
            ];
        })
    ]);
    document.querySelectorAll('img[src]').forEach(imagen => rutas.add(imagen.getAttribute('src')));
    const lista = [...rutas];
    const inicio = Date.now();
    let listos = 0;
    let terminado = false;

    const actualizar = () => {
        const porcentaje = Math.round((listos / lista.length) * 100);
        barra.style.width = `${porcentaje}%`;
        texto.textContent = `Cargando ${porcentaje}%`;
    };

    const ocultar = () => {
        if (terminado) return;
        prepararNFTs();
        prepararMascarasColocacion();
        terminado = true;
        listos = lista.length;
        actualizar();
        // Mínimo de tiempo para que se vea la carga; luego se oculta con fundido.
        setTimeout(() => {
            // Dos cuadros de animación: el juego ya está dibujado con todos los PNG antes de mostrarlo.
            requestAnimationFrame(() => requestAnimationFrame(() => {
                pantalla.classList.add('oculta');
                setTimeout(() => { pantalla.style.display = 'none'; }, 450);
            }));
        }, Math.max(0, 600 - (Date.now() - inicio)));
    };

    if (lista.length === 0) { ocultar(); return; }
    // Si alguna imagen tarda demasiado, no se queda bloqueado: se oculta a los 15 s.
    // Sin límite de tiempo: el juego no se muestra hasta que TODOS los PNG estén cargados y decodificados.
    // Una imagen que falla se vuelve a pedir; si nunca carga, la pantalla de carga muestra el error y no se oculta.
    const decodificar = imagen => (imagen.decode ? imagen.decode().catch(() => {}) : Promise.resolve());
    const cargarPng = async src => {
        const ok = await cargarPngBase(src);
        // Contornos suaves solo en granjero, árboles y tocones. Mismo tamaño y misma silueta.
        if (ok && SRC_CONTORNO_SUAVE.has(src)) {
            IMAGENES_ORIGINALES.set(src, obtenerImagenSprite(src));
            IMAGENES_SPRITES.set(src, await imagenContornoSuave(obtenerImagenSprite(src)));
        }
        return ok;
    };
    const cargarPngBase = async src => {
        for (let intento = 1; intento <= 4; intento++) {
            const imagen = obtenerImagenSprite(src);
            if (imagen.complete && imagen.naturalWidth > 0) {
                await decodificar(imagen);
                return true;
            }
            if (!imagen.complete) {
                const ok = await new Promise(resolve => {
                    imagen.addEventListener('load', () => resolve(true), { once: true });
                    imagen.addEventListener('error', () => resolve(false), { once: true });
                });
                if (ok) {
                    await decodificar(imagen);
                    return true;
                }
            }
            // Falló: se descarta de la caché y se pide de nuevo tras una pausa.
            IMAGENES_SPRITES.delete(src);
            await new Promise(resolve => setTimeout(resolve, 500 * intento));
        }
        return false;
    };

    const fallidos = [];
    Promise.all(lista.map(async src => {
        if (await cargarPng(src)) {
            listos += 1;
            actualizar();
        } else {
            fallidos.push(src);
        }
    })).then(() => {
        if (fallidos.length === 0) {
            ocultar();
            return;
        }
        texto.textContent = `No se pudieron cargar ${fallidos.length} imágenes. Recarga la página (F5).`;
        console.error('Imágenes sin cargar:', fallidos);
    });
    actualizar();
}

document.querySelectorAll('[data-estacion-preview]').forEach(boton => {
    boton.addEventListener('click', () => seleccionarVistaEstacion(boton.dataset.estacionPreview));
});
actualizarBotonesTemporada();

iniciarCarga();
gameLoop();