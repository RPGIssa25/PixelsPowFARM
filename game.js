 import { CULTIVOS } from './data/cultivos.js';
import { ARBOLES } from './data/arboles.js';
import { MINAS } from './data/minas.js';
import { EXPANSIONES } from './data/expansion.js';
import { ANIMALES } from './data/animales.js';
import { ESTACIONES } from './data/estaciones.js';
import { HABILIDADES } from './data/habilidades.js';
import { RECETAS_COCINA, NOMBRES_INGREDIENTES, cantidadPedidoPlato } from './data/recetas.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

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

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const TAMANO_CUADRO = 40;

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
    parcelas: 4,
    semillasTrigo: 5,
    semillasZanahoria: 3,
    semillasLechuga: 0,
    semillasTomate: 0,
    semillasPepino: 0,
    semillasMaiz: 0,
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
    comidaGallina: 0,
    comidaCerdo: 0,
    comidaVaca: 0,
    maiz: 0,
    huevo: 0,
    leche: 0,
    carne: 0,
    animalesEnMochila: {},
    nivel: 1,
    xp: 0,
    hornos: 1,
    parrillas: 1,
    mesas: 1,
    fundiciones: 1
};
// Cada platillo es un producto más del inventario; se inicializa en 0 para que se guarde y se cargue.
RECETAS_COCINA.forEach(receta => { estado[receta.id] = 0; });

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
    cebolla: { creciendo: 48, listo: 49 }
};
const cultivoCreciendoPorId = Object.fromEntries(
    Object.entries(cultivosMapa).map(([tipo, ids]) => [ids.creciendo, tipo])
);
const cultivoListoPorId = Object.fromEntries(
    Object.entries(cultivosMapa).map(([tipo, ids]) => [ids.listo, tipo])
);

const objetosEquipables = [
    { id: 'mover', nombre: 'Mover', icono: '✋', tipo: 'herramienta' },
    { id: 'pico', nombre: 'Pico', icono: '⛏️', tipo: 'herramienta' },
    { id: 'hacha', nombre: 'Hacha', icono: '🪓', tipo: 'herramienta' },
    { id: 'cesta', nombre: 'Cesta', icono: '🧺', tipo: 'herramienta' },
    { id: 'regadera', nombre: 'Regadera', icono: '🚰', tipo: 'herramienta' },
    { id: 'tijera', nombre: 'Tijera', icono: '✂️', tipo: 'herramienta' },
    { id: 'parcela', nombre: 'Parcela', icono: '🟫', tipo: 'inventario', estado: 'parcelas', contador: 'txt-parcelas' },
    { id: 'horno', nombre: 'Horno de pan', icono: '🍞', tipo: 'inventario', estado: 'hornos', contador: 'txt-hornos' },
    { id: 'parrilla', nombre: 'Parrilla', icono: '🍖', tipo: 'inventario', estado: 'parrillas', contador: 'txt-parrillas' },
    { id: 'mesa', nombre: 'Mesa de carpintería', icono: '🪚', tipo: 'inventario', estado: 'mesas', contador: 'txt-mesas' },
    { id: 'fundicion', nombre: 'Fundición', icono: '🏭', tipo: 'inventario', estado: 'fundiciones', contador: 'txt-fundiciones' },
    { id: 'comidaGallina', nombre: ESTACIONES.comidas.comidaGallina.nombre, icono: ESTACIONES.comidas.comidaGallina.icono, tipo: 'inventario', estado: 'comidaGallina' },
    { id: 'comidaCerdo', nombre: ESTACIONES.comidas.comidaCerdo.nombre, icono: ESTACIONES.comidas.comidaCerdo.icono, tipo: 'inventario', estado: 'comidaCerdo' },
    { id: 'comidaVaca', nombre: ESTACIONES.comidas.comidaVaca.nombre, icono: ESTACIONES.comidas.comidaVaca.icono, tipo: 'inventario', estado: 'comidaVaca' }
];
Object.entries(CULTIVOS).forEach(([tipo, cultivo]) => {
    const tipoTitulo = tipo[0].toUpperCase() + tipo.slice(1);
    const tipoId = tipo.replace(/[A-Z]/g, letra => `-${letra.toLowerCase()}`);
    objetosEquipables.push({
        id: tipo,
        nombre: `Semilla de ${cultivo.nombre.toLowerCase()}`,
        icono: cultivo.icono,
        tipo: 'inventario',
        estado: `semillas${tipoTitulo}`,
        contador: tipo === 'trigo' ? 'txt-seeds-wheat' :
            tipo === 'zanahoria' ? 'txt-seeds-carrot' : `txt-seeds-${tipoId}`
    });
});
const recursosMochila = [
    { nombre: 'Trigo', icono: '🌾', id: 'txt-wheat', estado: 'trigo' },
    { nombre: 'Zanahoria', icono: '🥕', id: 'txt-carrot', estado: 'zanahoria' },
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
    { nombre: 'Miel', icono: '🍯', id: 'txt-honey', estado: 'miel' },
    { nombre: 'Comida de Gallina', icono: ESTACIONES.comidas.comidaGallina.icono, id: 'txt-comida-gallina', estado: 'comidaGallina' },
    { nombre: 'Comida de Cerdo', icono: ESTACIONES.comidas.comidaCerdo.icono, id: 'txt-comida-cerdo', estado: 'comidaCerdo' },
    { nombre: 'Comida de Vaca', icono: ESTACIONES.comidas.comidaVaca.icono, id: 'txt-comida-vaca', estado: 'comidaVaca' },
    { nombre: 'Maíz', icono: '🌽', id: 'txt-maiz', estado: 'maiz' },
    { nombre: 'Pan', icono: '🍞', id: 'txt-bread', estado: 'pan' },
    { nombre: 'Tablas', icono: '🪵', id: 'txt-planks', estado: 'tablas' }
];
Object.entries(CULTIVOS).forEach(([tipo, cultivo]) => {
    if (recursosMochila.some(recurso => recurso.estado === tipo)) return;
    const tipoId = tipo.replace(/[A-Z]/g, letra => `-${letra.toLowerCase()}`);
    recursosMochila.push({
        nombre: cultivo.nombre,
        icono: cultivo.icono,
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
const hotbar = [null, null, null, null, null];
let animalesEnMapa = [];
const comidaPorAnimal = {
    gallina: 'comidaGallina',
    cerdo: 'comidaCerdo',
    vaca: 'comidaVaca'
};

const FILAS = 12;
const COLUMNAS = 20;

let mapa = [];
for (let f = 0; f < FILAS; f++) {
    let fila = [];
    for (let c = 0; c < COLUMNAS; c++) {
        fila.push(88);
    }
    mapa.push(fila);
}

const zonaInicioFila = 3;
const zonaInicioCol = 6;
for (let f = zonaInicioFila; f < zonaInicioFila + 6; f++) {
    for (let c = zonaInicioCol; c < zonaInicioCol + 6; c++) {
        mapa[f][c] = 0;
    }
}

mapa[4][7] = 2;
mapa[6][9] = 2;
mapa[5][6] = 2;
mapa[7][8] = 2;
mapa[5][10] = 99;
mapa[3][6] = 54;

const zonasExpansion = [
    { fila: 3, col: 12, puerta: { fila: 4, col: 12 } },
    { fila: 3, col: 15, puerta: { fila: 4, col: 15 } },
    { fila: 6, col: 15, puerta: { fila: 6, col: 16 } },
    { fila: 6, col: 12, puerta: { fila: 6, col: 13 } },
    { fila: 0, col: 12, puerta: { fila: 2, col: 13 } },
    { fila: 0, col: 15, puerta: { fila: 2, col: 16 } },
    { fila: 9, col: 12, puerta: { fila: 9, col: 13 } },
    { fila: 9, col: 15, puerta: { fila: 9, col: 16 } },
    { fila: 3, col: 3, puerta: { fila: 4, col: 5 } },
    { fila: 6, col: 3, puerta: { fila: 6, col: 4 } }
];
mapa[zonasExpansion[0].puerta.fila][zonasExpansion[0].puerta.col] = 77;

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

let cultivosRegados = {};
let tiemposMina = {}; 
let arbolesFrutalesVacios = {}; 
let panalesVacios = {};
// Un panal lleno (casilla 80) se vuelve a llenar tras este tiempo (en ms) de haber sido cosechado (casilla 81).
const tiempoRecargaPanal = 30000;
const claveProgresoLocal = 'pixelsPowFarm.progreso.v1';
let almacenamientoLocalDisponible = true;

// --- SISTEMA DE EXPANSIÓN ---
let expansionActual = 0; 

let pedidosActivos = [];
let pedidoSeleccionado = null;

const tiposDePedido = [
    { id: 'trigo', nombre: 'Trigo', icono: '🌾', cantidad: 2, recompensa: 20 },
    { id: 'zanahoria', nombre: 'Zanahoria', icono: '🥕', cantidad: 1, recompensa: 25 },
    { id: 'madera', nombre: 'Madera', icono: '🌲', cantidad: 10, recompensa: 50 },
    { id: 'pan', nombre: 'Pan', icono: '🍞', cantidad: 1, recompensa: 40 },
    { id: 'tablas', nombre: 'Tablas', icono: '🪵', cantidad: 1, recompensa: 35 },
    { id: 'metal', nombre: 'Metal', icono: '⛏️', cantidad: 2, recompensa: 60 },
    { id: 'manzana', nombre: 'Manzana', icono: '🍎', cantidad: 2, recompensa: 80 },
    { id: 'banano', nombre: 'Banano', icono: '🍌', cantidad: 1, recompensa: 90 },
    { id: 'arandano', nombre: 'Arándano', icono: '🫐', cantidad: 2, recompensa: 70 },
    { id: 'coco', nombre: 'Coco', icono: '🥥', cantidad: 1, recompensa: 100 },
    { id: 'miel', nombre: 'Miel', icono: '🍯', cantidad: 1, recompensa: 120 },
    { id: 'hierro', nombre: 'Hierro', icono: '⚫', cantidad: 2, recompensa: 80 },
    { id: 'cobre', nombre: 'Cobre', icono: '🟤', cantidad: 2, recompensa: 90 },
    { id: 'oro', nombre: 'Oro', icono: '🟡', cantidad: 1, recompensa: 150 },
    { id: 'ingoteMetal', nombre: 'Lingote de Metal', icono: '🔩', cantidad: 1, recompensa: 100 }
];

const nombresNPC = ["Granjero", "Comerciante", "Vecino", "Chef", "Carpintero", "Minero", "Frutero", "Apicultor"];
const carasNPC = ["👨‍🌾", "🧑‍🍳", "👩‍🌾", "🧑‍🦱", "👴", "🧑‍🚒", "🧑‍🍼", "🧑‍🌾"];

let contadorPedidos = 0;

function generarPedido() {
    const nombreAleatorio = nombresNPC[Math.floor(Math.random() * nombresNPC.length)];
    const caraAleatoria = carasNPC[Math.floor(Math.random() * carasNPC.length)];
    const platosDisponibles = RECETAS_COCINA.filter(receta => receta.nivelRequerido <= estado.nivel);
    let pedido;

    if (platosDisponibles.length > 0 && Math.random() < 0.7) {
        // Pide platillos de los niveles cercanos al del jugador: el reto sube junto con su nivel.
        const recientes = platosDisponibles.filter(receta => receta.nivelRequerido >= estado.nivel - 3);
        const lista = recientes.length > 0 ? recientes : platosDisponibles;
        const receta = lista[Math.floor(Math.random() * lista.length)];
        const cantidad = cantidadPedidoPlato(receta);
        pedido = {
            tipo: receta.id,
            producto: receta.nombre,
            icono: receta.icono,
            cantidad,
            recompensa: Math.round(receta.precio * 1.5 * cantidad)
        };
    } else {
        const tipoAleatorio = tiposDePedido[Math.floor(Math.random() * tiposDePedido.length)];
        pedido = {
            tipo: tipoAleatorio.id,
            producto: tipoAleatorio.nombre,
            icono: tipoAleatorio.icono,
            cantidad: tipoAleatorio.cantidad,
            recompensa: tipoAleatorio.recompensa
        };
    }

    return {
        id: Date.now() + contadorPedidos++,
        nombre: nombreAleatorio,
        cara: caraAleatoria,
        ...pedido
    };
}

function actualizarNPCs() {
    const panel = document.getElementById('npc-panel');
    panel.innerHTML = '';
    pedidosActivos.forEach(pedido => {
        const card = document.createElement('div');
        card.className = 'npc-card';
        card.onclick = () => abrirModal(pedido);
        card.innerHTML = `<span>${pedido.cara}</span><span class="exclamation">!</span>`;
        panel.appendChild(card);
    });
}

function guardarProgresoLocal() {
    if (!almacenamientoLocalDisponible) return;

    try {
        localStorage.setItem(claveProgresoLocal, JSON.stringify({
            version: 1,
            estado,
            habilidadesJugador,
            mapa,
            hotbar,
            animalesEnMapa,
            tiemposPlantado,
            tiemposTocon,
            cultivosRegados,
            tiemposMina,
            arbolesFrutalesVacios,
            panalesVacios,
            expansionActual,
            pedidosActivos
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
    if (!progreso || progreso.version !== 1) return false;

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

    if (Array.isArray(progreso.mapa) && progreso.mapa.length === FILAS &&
        progreso.mapa.every(fila => Array.isArray(fila) && fila.length === COLUMNAS &&
            fila.every(tipo => Number.isInteger(tipo)))) {
        mapa = progreso.mapa.map(fila => [...fila]);
    }

    if (Array.isArray(progreso.hotbar) && progreso.hotbar.length === hotbar.length &&
        progreso.hotbar.every(id => id === null || objetosEquipables.some(objeto => objeto.id === id))) {
        hotbar.splice(0, hotbar.length, ...progreso.hotbar);
    }

    if (Array.isArray(progreso.animalesEnMapa)) {
        animalesEnMapa = progreso.animalesEnMapa.filter(animal =>
            animal && typeof animal === 'object' &&
            ANIMALES[animal.tipo] &&
            Number.isInteger(animal.fila) && animal.fila >= 0 && animal.fila < FILAS &&
            Number.isInteger(animal.col) && animal.col >= 0 && animal.col < COLUMNAS &&
            Number.isFinite(animal.tiempoProduccion) &&
            Number.isFinite(animal.comida) && animal.comida >= 0 && animal.comida <= 100 &&
            Number.isFinite(animal.agua) && animal.agua >= 0 && animal.agua <= 100 &&
            typeof animal.productoListo === 'boolean'
        );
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
    tiemposMina = restaurarTiempos(progreso.tiemposMina);
    arbolesFrutalesVacios = restaurarTiempos(progreso.arbolesFrutalesVacios);
    panalesVacios = restaurarTiempos(progreso.panalesVacios);

    if (Number.isInteger(progreso.expansionActual)) {
        expansionActual = Math.max(0, Math.min(Object.keys(EXPANSIONES).length, progreso.expansionActual));
    }

    if (Array.isArray(progreso.pedidosActivos)) {
        const tiposPedido = new Set([
            ...tiposDePedido.map(pedido => pedido.id),
            ...RECETAS_COCINA.map(receta => receta.id)
        ]);
        pedidosActivos = progreso.pedidosActivos.filter(pedido =>
            pedido && typeof pedido === 'object' &&
            tiposPedido.has(pedido.tipo) && Number.isFinite(pedido.id) &&
            typeof pedido.nombre === 'string' && typeof pedido.cara === 'string' &&
            typeof pedido.icono === 'string' && Number.isFinite(pedido.cantidad) &&
            Number.isFinite(pedido.recompensa)
        );
    }

    return true;
}

const progresoLocalCargado = cargarProgresoLocal();
function sincronizarTerrenoExpandido() {
    for (let fila = 0; fila < FILAS; fila++) {
        for (let col = 0; col < COLUMNAS; col++) {
            if (mapa[fila][col] === 77) mapa[fila][col] = 0;
        }
    }

    for (let indice = 0; indice < expansionActual; indice++) {
        const zona = zonasExpansion[indice];
        for (let fila = zona.fila; fila < zona.fila + 3; fila++) {
            for (let col = zona.col; col < zona.col + 3; col++) {
                if (mapa[fila][col] === 88) mapa[fila][col] = 0;
            }
        }
    }

    const siguienteZona = zonasExpansion[expansionActual];
    if (siguienteZona) {
        mapa[siguienteZona.puerta.fila][siguienteZona.puerta.col] = 77;
    }
}

function desbloquearZonaExpansion(mapaGranja, zona, recompensas) {
    const objetos = [
        ...Array(recompensas.parcelas || 0).fill(1),
        ...Array(recompensas.arboles || 0).fill(2)
    ];
    const arbolFrutal = {
        manzano: 70,
        banano: 72,
        arandano: 74,
        coco: 76
    }[recompensas.arbolFrutal];
    const mina = {
        metal: 60,
        hierro: 64,
        cobre: 66,
        oro: 68
    }[recompensas.mina];
    if (arbolFrutal) objetos.push(arbolFrutal);
    if (mina) objetos.push(mina);
    // Los panales se colocan como casillas de colmena llenas (80)
    for (let i = 0; i < (recompensas.panales || 0); i++) objetos.push(80);

    const espacios = [];
    for (let fila = zona.fila; fila < zona.fila + 3; fila++) {
        for (let col = zona.col; col < zona.col + 3; col++) {
            espacios.push([fila, col]);
        }
    }
    if (objetos.length > espacios.length) return false;

    espacios.forEach(([fila, col]) => { mapaGranja[fila][col] = 0; });
    objetos.forEach(tipo => {
        const [fila, col] = espacios.shift();
        mapaGranja[fila][col] = tipo;
    });
    return true;
}

async function intentarExpandirGranja() {
    const exp = EXPANSIONES[expansionActual];
    const zona = zonasExpansion[expansionActual];
    if (!exp || !zona) {
        notificar("¡Felicidades! Has completado las 10 expansiones.");
        return;
    }

    if (estado.nivel < exp.nivel) { notificar("Necesitas Nivel " + exp.nivel + "."); return; }
    if (estado.madera < exp.madera) { notificar("Necesitas " + exp.madera + " Madera."); return; }
    if (estado.dinero < exp.monedas) { notificar("Necesitas " + exp.monedas + " Monedas."); return; }

    const aceptada = await preguntar(`¿Gastar ${exp.madera} de Madera y ${exp.monedas} Monedas para expandir?`);
    if (!aceptada) return;

    // Revisa de nuevo: mientras se decidía, pudo cambiar el inventario.
    if (estado.nivel < exp.nivel || estado.madera < exp.madera || estado.dinero < exp.monedas) {
        notificar("Ya no tienes los recursos necesarios para expandir.");
        return;
    }
    if (!desbloquearZonaExpansion(mapa, zona, exp.recompensas)) {
        notificar("No hay espacio suficiente para las recompensas de esta expansión.");
        return;
    }

    estado.madera -= exp.madera;
    estado.dinero -= exp.monedas;
    expansionActual++;

    const siguienteZona = zonasExpansion[expansionActual];
    if (siguienteZona) {
        mapa[siguienteZona.puerta.fila][siguienteZona.puerta.col] = 77;
    }

    actualizarUI();
    notificar(`¡Expansión ${expansionActual} de 10 completada! Se desbloquearon nuevos terrenos.`);
}

sincronizarTerrenoExpandido();
if (!progresoLocalCargado || pedidosActivos.length === 0) {
    pedidosActivos.push(generarPedido());
    pedidosActivos.push(generarPedido());
}
actualizarNPCs();

function abrirModal(pedido) {
    pedidoSeleccionado = pedido;
    document.getElementById('modal-npc-name').innerText = pedido.nombre;
    const nombreProducto = pedido.producto ||
        RECETAS_COCINA.find(receta => receta.id === pedido.tipo)?.nombre ||
        tiposDePedido.find(tipo => tipo.id === pedido.tipo)?.nombre ||
        pedido.tipo;
    document.getElementById('modal-npc-text').innerText = `Quiero ${pedido.cantidad} ${nombreProducto} ${pedido.icono}`;
    document.getElementById('modal-pedido').style.display = 'block';
}

function cerrarModal() {
    document.getElementById('modal-pedido').style.display = 'none';
    pedidoSeleccionado = null;
}

function entregarPedido() {
    if (!pedidoSeleccionado) return;
    let puedeEntregar = false;
    let cantidadPedida = pedidoSeleccionado.cantidad;
    let tipo = pedidoSeleccionado.tipo;

    if (tipo === 'trigo' && estado.trigo >= cantidadPedida) { estado.trigo -= cantidadPedida; puedeEntregar = true; }
    else if (tipo === 'zanahoria' && estado.zanahoria >= cantidadPedida) { estado.zanahoria -= cantidadPedida; puedeEntregar = true; }
    else if (tipo === 'madera' && estado.madera >= cantidadPedida) { estado.madera -= cantidadPedida; puedeEntregar = true; }
    else if (tipo === 'pan' && estado.pan >= cantidadPedida) { estado.pan -= cantidadPedida; puedeEntregar = true; }
    else if (tipo === 'tablas' && estado.tablas >= cantidadPedida) { estado.tablas -= cantidadPedida; puedeEntregar = true; }
    else if (tipo === 'metal' && estado.metal >= cantidadPedida) { estado.metal -= cantidadPedida; puedeEntregar = true; }
    else if (tipo === 'manzana' && estado.manzana >= cantidadPedida) { estado.manzana -= cantidadPedida; puedeEntregar = true; }
    else if (tipo === 'banano' && estado.banano >= cantidadPedida) { estado.banano -= cantidadPedida; puedeEntregar = true; }
    else if (tipo === 'arandano' && estado.arandano >= cantidadPedida) { estado.arandano -= cantidadPedida; puedeEntregar = true; }
    else if (tipo === 'coco' && estado.coco >= cantidadPedida) { estado.coco -= cantidadPedida; puedeEntregar = true; }
    else if (tipo === 'miel' && estado.miel >= cantidadPedida) { estado.miel -= cantidadPedida; puedeEntregar = true; }
    else if (tipo === 'hierro' && estado.hierro >= cantidadPedida) { estado.hierro -= cantidadPedida; puedeEntregar = true; }
    else if (tipo === 'cobre' && estado.cobre >= cantidadPedida) { estado.cobre -= cantidadPedida; puedeEntregar = true; }
    else if (tipo === 'oro' && estado.oro >= cantidadPedida) { estado.oro -= cantidadPedida; puedeEntregar = true; }
    else if (tipo === 'ingoteMetal' && estado.ingoteMetal >= cantidadPedida) { estado.ingoteMetal -= cantidadPedida; puedeEntregar = true; }
    else if (RECETAS_COCINA.some(receta => receta.id === tipo) && estado[tipo] >= cantidadPedida) { estado[tipo] -= cantidadPedida; puedeEntregar = true; }

    if (puedeEntregar) {
        estado.dinero += pedidoSeleccionado.recompensa;
        ganarXP(Math.floor(pedidoSeleccionado.recompensa / 5));
        pedidosActivos = pedidosActivos.filter(p => p.id !== pedidoSeleccionado.id);
        pedidosActivos.push(generarPedido());
        cerrarModal();
        actualizarNPCs();
        actualizarUI();
    } else {
        notificar("No tienes suficientes recursos para este pedido.");
    }
}

let fabricacionSeleccionada = null;

function abrirModalFab(tipo, fila, col) {
    fabricacionSeleccionada = { tipo, fila, col };
    const modal = document.getElementById('modal-fabricacion');
    
    if (tipo === 'horno') {
        document.getElementById('modal-fab-titulo').innerText = "Horno de Panadería";
        document.getElementById('modal-fab-recipe').innerHTML = "Receta: 2 Trigo → 1 Pan";
        document.getElementById('modal-fab-stock').innerText = `Tienes: ${estado.trigo} Trigo`;
    } else if (tipo === 'parrilla') {
        document.getElementById('modal-fab-titulo').innerText = "Parrillera";
        fabricacionSeleccionada.receta = RECETAS_COCINA.find(receta => receta.nivelRequerido <= estado.nivel)?.id;
        renderizarRecetasParrilla();
    } else if (tipo === 'mesa') {
        document.getElementById('modal-fab-titulo').innerText = "Mesa de Carpintería";
        document.getElementById('modal-fab-recipe').innerHTML = "Receta: 3 Madera → 1 Tabla";
        document.getElementById('modal-fab-stock').innerText = `Tienes: ${estado.madera} Madera`;
    } else if (tipo === 'fundicion') {
        document.getElementById('modal-fab-titulo').innerText = "Horno de Fundición";
        document.getElementById('modal-fab-recipe').innerHTML = `
            <div class="recipe-option" onclick="seleccionarRecetaFundicion('carbon')">3 Madera → 1 Carbón</div>
            <div class="recipe-option" onclick="seleccionarRecetaFundicion('metal')">3 Metal → 1 Lingote Metal</div>
            <div class="recipe-option" onclick="seleccionarRecetaFundicion('hierro')">3 Hierro → 1 Lingote Hierro</div>
            <div class="recipe-option" onclick="seleccionarRecetaFundicion('cobre')">3 Cobre → 1 Lingote Cobre</div>
            <div class="recipe-option" onclick="seleccionarRecetaFundicion('oro')">3 Oro → 1 Lingote Oro</div>
        `;
        document.getElementById('modal-fab-stock').innerText = `Tienes: ${estado.madera} M, ${estado.metal} Me, ${estado.hierro} H, ${estado.cobre} C, ${estado.oro} O`;
    } else if (tipo === 'molino') {
        document.getElementById('modal-fab-titulo').innerText = ESTACIONES.molino.nombre;
        fabricacionSeleccionada.receta = ESTACIONES.molino.recetas[0]?.id;
        renderizarRecetasMolino();
    }
    modal.style.display = 'block';
}

function renderizarRecetasMolino() {
    const contenedor = document.getElementById('modal-fab-recipe');
    contenedor.replaceChildren();
    const recetaSeleccionada = ESTACIONES.molino.recetas.find(receta => receta.id === fabricacionSeleccionada?.receta);

    ESTACIONES.molino.recetas.forEach(receta => {
        const opcion = document.createElement('div');
        opcion.className = `recipe-option${receta.id === recetaSeleccionada?.id ? ' selected' : ''}`;
        const descripcion = document.createElement('span');
        const ingredientes = Object.entries(receta.ingredientes)
            .map(([id, cantidad]) => `${cantidad} ${id === 'maiz' ? 'Maíz' : id[0].toUpperCase() + id.slice(1)}`)
            .join(' + ');
        descripcion.textContent = `${receta.icono} ${receta.nombre}: ${ingredientes}`;
        const boton = document.createElement('button');
        boton.type = 'button';
        boton.textContent = 'Seleccionar';
        boton.addEventListener('click', () => seleccionarRecetaMolino(receta.id));
        opcion.append(descripcion, boton);
        contenedor.appendChild(opcion);
    });

    if (recetaSeleccionada) {
        const stock = Object.entries(recetaSeleccionada.ingredientes)
            .map(([id]) => `${id === 'maiz' ? 'Maíz' : id[0].toUpperCase() + id.slice(1)}: ${estado[id]}`)
            .join(', ');
        document.getElementById('modal-fab-stock').innerText = `Ingredientes — ${stock}`;
    } else {
        document.getElementById('modal-fab-stock').innerText = 'Selecciona una receta.';
    }
}

function seleccionarRecetaMolino(idReceta) {
    if (fabricacionSeleccionada?.tipo !== 'molino' ||
        !ESTACIONES.molino.recetas.some(receta => receta.id === idReceta)) return;
    fabricacionSeleccionada.receta = idReceta;
    renderizarRecetasMolino();
}

function seleccionarRecetaFundicion(tipo) {
    fabricacionSeleccionada = { tipo: 'fundicion', receta: tipo };
    actualizarModalFabStock();
}

function actualizarModalFabStock() {
    if (!fabricacionSeleccionada || fabricacionSeleccionada.tipo !== 'fundicion') return;
    let receta = fabricacionSeleccionada.receta;
    if (receta === 'carbon') {
        document.getElementById('modal-fab-recipe').innerHTML = `<div style="color: #f1c40f; font-weight: bold;">Costo: 3 Madera → 1 Carbón</div><div class="recipe-option" onclick="seleccionarRecetaFundicion('carbon')">3 Madera → 1 Carbón</div><div class="recipe-option" onclick="seleccionarRecetaFundicion('metal')">3 Metal → 1 Lingote Metal</div><div class="recipe-option" onclick="seleccionarRecetaFundicion('hierro')">3 Hierro → 1 Lingote Hierro</div><div class="recipe-option" onclick="seleccionarRecetaFundicion('cobre')">3 Cobre → 1 Lingote Cobre</div><div class="recipe-option" onclick="seleccionarRecetaFundicion('oro')">3 Oro → 1 Lingote Oro</div>`;
    } else if (receta === 'metal') {
        document.getElementById('modal-fab-recipe').innerHTML = `<div style="color: #f1c40f; font-weight: bold;">Costo: 3 Metal → 1 Lingote Metal</div><div class="recipe-option" onclick="seleccionarRecetaFundicion('carbon')">3 Madera → 1 Carbón</div><div class="recipe-option" onclick="seleccionarRecetaFundicion('metal')">3 Metal → 1 Lingote Metal</div><div class="recipe-option" onclick="seleccionarRecetaFundicion('hierro')">3 Hierro → 1 Lingote Hierro</div><div class="recipe-option" onclick="seleccionarRecetaFundicion('cobre')">3 Cobre → 1 Lingote Cobre</div><div class="recipe-option" onclick="seleccionarRecetaFundicion('oro')">3 Oro → 1 Lingote Oro</div>`;
    } else if (receta === 'hierro') {
        document.getElementById('modal-fab-recipe').innerHTML = `<div style="color: #f1c40f; font-weight: bold;">Costo: 3 Hierro → 1 Lingote Hierro</div><div class="recipe-option" onclick="seleccionarRecetaFundicion('carbon')">3 Madera → 1 Carbón</div><div class="recipe-option" onclick="seleccionarRecetaFundicion('metal')">3 Metal → 1 Lingote Metal</div><div class="recipe-option" onclick="seleccionarRecetaFundicion('hierro')">3 Hierro → 1 Lingote Hierro</div><div class="recipe-option" onclick="seleccionarRecetaFundicion('cobre')">3 Cobre → 1 Lingote Cobre</div><div class="recipe-option" onclick="seleccionarRecetaFundicion('oro')">3 Oro → 1 Lingote Oro</div>`;
    } else if (receta === 'cobre') {
        document.getElementById('modal-fab-recipe').innerHTML = `<div style="color: #f1c40f; font-weight: bold;">Costo: 3 Cobre → 1 Lingote Cobre</div><div class="recipe-option" onclick="seleccionarRecetaFundicion('carbon')">3 Madera → 1 Carbón</div><div class="recipe-option" onclick="seleccionarRecetaFundicion('metal')">3 Metal → 1 Lingote Metal</div><div class="recipe-option" onclick="seleccionarRecetaFundicion('hierro')">3 Hierro → 1 Lingote Hierro</div><div class="recipe-option" onclick="seleccionarRecetaFundicion('cobre')">3 Cobre → 1 Lingote Cobre</div><div class="recipe-option" onclick="seleccionarRecetaFundicion('oro')">3 Oro → 1 Lingote Oro</div>`;
    } else if (receta === 'oro') {
        document.getElementById('modal-fab-recipe').innerHTML = `<div style="color: #f1c40f; font-weight: bold;">Costo: 3 Oro → 1 Lingote Oro</div><div class="recipe-option" onclick="seleccionarRecetaFundicion('carbon')">3 Madera → 1 Carbón</div><div class="recipe-option" onclick="seleccionarRecetaFundicion('metal')">3 Metal → 1 Lingote Metal</div><div class="recipe-option" onclick="seleccionarRecetaFundicion('hierro')">3 Hierro → 1 Lingote Hierro</div><div class="recipe-option" onclick="seleccionarRecetaFundicion('cobre')">3 Cobre → 1 Lingote Cobre</div><div class="recipe-option" onclick="seleccionarRecetaFundicion('oro')">3 Oro → 1 Lingote Oro</div>`;
    }
    document.getElementById('modal-fab-stock').innerText = `Tienes: ${estado.madera} M, ${estado.metal} Me, ${estado.hierro} H, ${estado.cobre} C, ${estado.oro} O`;
}

function renderizarRecetasParrilla() {
    const contenedor = document.getElementById('modal-fab-recipe');
    contenedor.replaceChildren();
    contenedor.style.maxHeight = '50vh';
    contenedor.style.overflowY = 'auto';
    const seleccionada = RECETAS_COCINA.find(receta => receta.id === fabricacionSeleccionada?.receta);

    RECETAS_COCINA.forEach(receta => {
        const desbloqueada = estado.nivel >= receta.nivelRequerido;
        const opcion = document.createElement('div');
        opcion.className = `recipe-option${receta.id === seleccionada?.id ? ' selected' : ''}`;
        const descripcion = document.createElement('span');
        const ingredientes = Object.entries(receta.ingredientes)
            .map(([id, cantidad]) => `${cantidad} ${NOMBRES_INGREDIENTES[id]}`)
            .join(' + ');
        descripcion.textContent = desbloqueada
            ? `${receta.icono} ${receta.nombre}: ${ingredientes}`
            : `🔒 Nivel ${receta.nivelRequerido} · ${receta.nombre}`;
        opcion.appendChild(descripcion);
        if (desbloqueada) {
            const boton = document.createElement('button');
            boton.type = 'button';
            boton.textContent = 'Seleccionar';
            boton.addEventListener('click', () => seleccionarRecetaParrilla(receta.id));
            opcion.appendChild(boton);
        }
        contenedor.appendChild(opcion);
    });

    if (seleccionada) {
        const stock = Object.keys(seleccionada.ingredientes)
            .map(id => `${NOMBRES_INGREDIENTES[id]}: ${estado[id]}`)
            .join(', ');
        document.getElementById('modal-fab-stock').innerText = `Ingredientes — ${stock}`;
    } else {
        document.getElementById('modal-fab-stock').innerText = 'Selecciona una receta.';
    }
}

function seleccionarRecetaParrilla(idReceta) {
    if (fabricacionSeleccionada?.tipo !== 'parrilla') return;
    const receta = RECETAS_COCINA.find(item => item.id === idReceta);
    if (!receta || estado.nivel < receta.nivelRequerido) return;
    fabricacionSeleccionada.receta = idReceta;
    renderizarRecetasParrilla();
}

function cocinarPlato(idReceta) {
    const receta = RECETAS_COCINA.find(item => item.id === idReceta);
    if (!receta) return;
    if (estado.nivel < receta.nivelRequerido) {
        notificar(`Necesitas nivel ${receta.nivelRequerido} para cocinar ${receta.nombre}.`);
        return;
    }
    const faltantes = Object.entries(receta.ingredientes)
        .filter(([id, cantidad]) => estado[id] < cantidad)
        .map(([id, cantidad]) => `${cantidad} ${NOMBRES_INGREDIENTES[id]}`);
    if (faltantes.length > 0) {
        notificar(`Ingredientes insuficientes. Necesitas: ${faltantes.join(', ')}.`);
        return;
    }
    Object.entries(receta.ingredientes).forEach(([id, cantidad]) => { estado[id] -= cantidad; });
    estado[receta.id] += 1;
    ganarXPHabilidad('cocina', 'cocinar');
    actualizarUI();
    renderizarRecetasParrilla();
}

function cerrarModalFab() {
    document.getElementById('modal-fabricacion').style.display = 'none';
    fabricacionSeleccionada = null;
}

function fabricar() {
    if (!fabricacionSeleccionada) return;
    const { tipo, receta } = fabricacionSeleccionada;
    if (tipo === 'parrilla') {
        cocinarPlato(receta);
        return;
    }
    let exito = false;

    if (tipo === 'horno') {
        if (estado.trigo >= 2) { estado.trigo -= 2; estado.pan += 1; exito = true; }
        else { notificar("Necesitas 2 Trigo."); }
    } else if (tipo === 'mesa') {
        if (estado.madera >= 3) { estado.madera -= 3; estado.tablas += 1; exito = true; } 
        else { notificar("Necesitas 3 Madera."); }
    } else if (tipo === 'fundicion') {
        if (receta === 'carbon') {
            if (estado.madera >= 3) { estado.madera -= 3; estado.carbon += 1; exito = true; } 
            else { notificar("Necesitas 3 Madera."); }
        } else if (receta === 'metal') {
            if (estado.metal >= 3) { estado.metal -= 3; estado.ingoteMetal += 1; exito = true; } 
            else { notificar("Necesitas 3 Metal."); }
        } else if (receta === 'hierro') {
            if (estado.hierro >= 3) { estado.hierro -= 3; estado.ingoteHierro += 1; exito = true; } 
            else { notificar("Necesitas 3 Hierro."); }
        } else if (receta === 'cobre') {
            if (estado.cobre >= 3) { estado.cobre -= 3; estado.ingoteCobre = (estado.ingoteCobre || 0) + 1; exito = true; } 
            else { notificar("Necesitas 3 Cobre."); }
        } else if (receta === 'oro') {
            if (estado.oro >= 3) { estado.oro -= 3; estado.ingoteOro = (estado.ingoteOro || 0) + 1; exito = true; } 
            else { notificar("Necesitas 3 Oro."); }
        }
    } else if (tipo === 'molino') {
        const recetaMolino = ESTACIONES.molino.recetas.find(item => item.id === receta);
        if (!recetaMolino) return;
        const tieneIngredientes = Object.entries(recetaMolino.ingredientes)
            .every(([ingrediente, cantidad]) => estado[ingrediente] >= cantidad);
        if (tieneIngredientes) {
            Object.entries(recetaMolino.ingredientes).forEach(([ingrediente, cantidad]) => {
                estado[ingrediente] -= cantidad;
            });
            estado[recetaMolino.id] += 1;
            exito = true;
        } else {
            const faltantes = Object.entries(recetaMolino.ingredientes)
                .filter(([ingrediente, cantidad]) => estado[ingrediente] < cantidad)
                .map(([ingrediente, cantidad]) => `${cantidad} ${ingrediente === 'maiz' ? 'Maíz' : ingrediente}`);
            notificar(`Ingredientes insuficientes. Necesitas: ${faltantes.join(', ')}.`);
        }
    }

    if (exito) {
        if (tipo === 'horno' || tipo === 'parrilla') {
            ganarXPHabilidad('cocina', 'cocinar');
        } else if (tipo === 'mesa') {
            ganarXPHabilidad('carpinteria', 'fabricar');
        }
        actualizarUI();
        if (tipo === 'fundicion') {
            actualizarModalFabStock();
        } else if (tipo === 'molino') {
            renderizarRecetasMolino();
        } else {
            cerrarModalFab();
        }
    }
}

function abrirTienda() {
    const modal = document.getElementById('modal-tienda');
    const contenedorItems = document.getElementById('tienda-items-container');
    contenedorItems.replaceChildren();

    Object.entries(CULTIVOS).forEach(([tipo, cultivo]) => {
        const item = document.createElement('div');
        item.className = 'shop-item';
        const detalle = document.createElement('span');
        detalle.textContent = `Semilla de ${cultivo.nombre} ${cultivo.icono} (${cultivo.costo} monedas)`;
        const boton = document.createElement('button');
        boton.className = 'btn-comprar';
        boton.textContent = 'Comprar';
        boton.addEventListener('click', () => comprarSemilla(tipo));
        item.append(detalle, boton);
        contenedorItems.appendChild(item);
    });

    modal.style.display = 'flex';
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

    estado.dinero -= animal.precio;
    estado.animalesEnMochila[tipo] = (estado.animalesEnMochila[tipo] || 0) + 1;
    actualizarUI();
}

function comprarSemilla(tipo) {
    const cultivo = CULTIVOS[tipo];
    if (!cultivo) return;

    const estadoSemillas = `semillas${tipo[0].toUpperCase()}${tipo.slice(1)}`;
    if (estado.dinero < cultivo.costo) {
        notificar(`Necesitas ${cultivo.costo} monedas.`);
        return;
    }

    estado.dinero -= cultivo.costo;
    estado[estadoSemillas] += 1;
    actualizarUI();
}

function abrirMochila() {
    actualizarUI();
    document.getElementById('modal-backpack').style.display = 'block';
}

function renderizarRecursosMochila() {
    const lista = document.getElementById('backpack-resources-list');

    recursosMochila.forEach(recurso => {
        const cantidad = estado[recurso.estado];
        let item = lista.querySelector(`[data-resource="${recurso.estado}"]`);
        if (!item) {
            item = document.createElement('div');
            item.className = 'backpack-resource-item';
            item.dataset.resource = recurso.estado;
            const nombre = document.createElement('span');
            nombre.textContent = `${recurso.icono} ${recurso.nombre}`;
            const contador = document.createElement('span');
            contador.id = recurso.id;
            item.append(nombre, contador);
            lista.appendChild(item);
        }
        item.hidden = cantidad <= 0;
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

function renderizarHotbar() {
    document.querySelectorAll('.hotbar-slot').forEach((slot, indice) => {
        const objeto = objetosEquipables.find(item => item.id === hotbar[indice]);
        slot.replaceChildren();
        slot.classList.toggle('selected', indice === espacioHotbarSeleccionado);

        if (!objeto) {
            slot.setAttribute('aria-label', `Espacio ${indice + 1} vacío`);
            const vacio = document.createElement('span');
            vacio.className = 'hotbar-slot-empty';
            vacio.textContent = `Espacio ${indice + 1}`;
            slot.appendChild(vacio);
            return;
        }

        slot.setAttribute('aria-label', `Espacio ${indice + 1}: ${objeto.nombre}`);
        const icono = document.createElement('span');
        icono.className = 'hotbar-slot-icon';
        icono.textContent = objeto.icono;
        const nombre = document.createElement('span');
        nombre.className = 'hotbar-slot-name';
        nombre.textContent = objeto.nombre;
        slot.append(icono, nombre);

        if (objeto.tipo === 'inventario' || objeto.tipo === 'animal') {
            const cantidad = document.createElement('span');
            cantidad.className = 'hotbar-slot-count';
            cantidad.textContent = `x${obtenerCantidadObjeto(objeto)}`;
            slot.appendChild(cantidad);
        }
    });
}

function renderizarMochila() {
    const lista = document.getElementById('backpack-equipment-list');
    lista.replaceChildren();

    objetosEquipables.forEach(objeto => {
        const cantidad = obtenerCantidadObjeto(objeto);
        if (cantidad <= 0) return;

        const tarjeta = document.createElement('div');
        tarjeta.className = 'backpack-equipment';

        const detalles = document.createElement('div');
        detalles.className = 'backpack-equipment-name';
        const nombre = document.createElement('span');
        nombre.textContent = `${objeto.icono} ${objeto.nombre}`;
        detalles.appendChild(nombre);

        if (objeto.tipo === 'inventario' || objeto.tipo === 'animal') {
            const contador = document.createElement('span');
            contador.className = 'backpack-equipment-count';
            if (objeto.contador) contador.id = objeto.contador;
            contador.textContent = cantidad;
            detalles.appendChild(contador);
        }
        tarjeta.appendChild(detalles);

        const indiceEquipado = hotbar.indexOf(objeto.id);
        if (indiceEquipado !== -1) {
            const equipado = document.createElement('span');
            equipado.className = 'backpack-equipped';
            equipado.textContent = `En Hotbar ${indiceEquipado + 1}`;
            tarjeta.appendChild(equipado);

            const botonQuitar = document.createElement('button');
            botonQuitar.className = 'backpack-equip-button';
            botonQuitar.type = 'button';
            botonQuitar.textContent = 'Devolver a Mochila';
            botonQuitar.addEventListener('click', () => devolverAMochila(objeto.id));
            tarjeta.appendChild(botonQuitar);
        } else {
            const boton = document.createElement('button');
            boton.className = 'backpack-equip-button';
            boton.type = 'button';
            boton.textContent = 'Equipar en Hotbar';
            boton.addEventListener('click', () => equiparEnHotbar(objeto.id));
            tarjeta.appendChild(boton);
        }

        lista.appendChild(tarjeta);
    });
}

function actualizarContadoresProductos() {
    const modal = document.getElementById('modal-backpack');
    let seccion = document.getElementById('backpack-animal-resources');
    if (!seccion) {
        seccion = document.createElement('div');
        seccion.id = 'backpack-animal-resources';
        const titulo = document.createElement('h3');
        titulo.textContent = 'Productos animales';
        seccion.appendChild(titulo);
        modal.insertBefore(seccion, document.getElementById('backpack-equipment-list'));
    }

    [
        { id: 'txt-huevo', nombre: 'Huevos', icono: '🥚', recurso: 'huevo' },
        { id: 'txt-leche', nombre: 'Leche', icono: '🥛', recurso: 'leche' },
        { id: 'txt-carne', nombre: 'Carne', icono: '🥩', recurso: 'carne' }
    ].forEach(({ id, nombre, icono, recurso }) => {
        let contador = document.getElementById(id);
        if (!contador) {
            const item = document.createElement('div');
            item.className = 'backpack-item';
            item.textContent = `${icono} ${nombre} `;
            contador = document.createElement('span');
            contador.id = id;
            item.appendChild(contador);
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
        notificar('La Hotbar está llena. Libera un espacio antes de equipar otro objeto.');
        return;
    }

    hotbar[espacioLibre] = idObjeto;
    actualizarUI();
}

function devolverAMochila(idObjeto) {
    retirarDeHotbar(idObjeto);
    actualizarUI();
}

function retirarDeHotbar(idObjeto) {
    const indice = hotbar.indexOf(idObjeto);
    if (indice === -1) return;

    hotbar[indice] = null;
    if (espacioHotbarSeleccionado === indice) {
        espacioHotbarSeleccionado = null;
        herramientaSeleccionada = null;
        objetoMoviendose = null;
        canvas.style.cursor = 'crosshair';
    }
}

function retirarSiAgotado(idObjeto) {
    const objeto = objetosEquipables.find(item => item.id === idObjeto);
    if (objeto && obtenerCantidadObjeto(objeto) <= 0) retirarDeHotbar(idObjeto);
}

function abrirMercadoP2P() {
    notificar("El Mercado P2P estará disponible próximamente.");
}

function seleccionarHerramienta(indiceEspacio) {
    const objeto = objetosEquipables.find(item => item.id === hotbar[indiceEspacio]);
    if (!Number.isInteger(indiceEspacio) || !objeto || obtenerCantidadObjeto(objeto) <= 0) return;

    if (espacioHotbarSeleccionado === indiceEspacio) {
        espacioHotbarSeleccionado = null;
        herramientaSeleccionada = null;
        canvas.style.cursor = "crosshair";
        renderizarHotbar();
        return;
    }

    espacioHotbarSeleccionado = indiceEspacio;
    herramientaSeleccionada = objeto.id;
    
    if (objeto.id === 'hacha') canvas.style.cursor = "url('data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"40\" height=\"40\" viewport=\"0 0 40 40\"><text y=\"30\" font-size=\"30\">🪓</text></svg>') 20 20, auto";
    else if (objeto.id === 'regadera') canvas.style.cursor = "url('data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"40\" height=\"40\" viewport=\"0 0 40 40\"><text y=\"30\" font-size=\"30\">🚰</text></svg>') 20 20, auto";
    else if (objeto.id === 'tijera') canvas.style.cursor = "url('data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"40\" height=\"40\" viewport=\"0 0 40 40\"><text y=\"30\" font-size=\"30\">✂️</text></svg>') 20 20, auto";
    else if (objeto.id === 'pico') canvas.style.cursor = "url('data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"40\" height=\"40\" viewport=\"0 0 40 40\"><text y=\"30\" font-size=\"30\">⛏️</text></svg>') 20 20, auto";
    else if (objeto.id === 'cesta') canvas.style.cursor = "url('data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"40\" height=\"40\" viewport=\"0 0 40 40\"><text y=\"30\" font-size=\"30\">🧺</text></svg>') 20 20, auto";
    else canvas.style.cursor = "crosshair";

    if (objetoMoviendose) {
        objetoMoviendose = null;
    }
}

function dibujar() {
    ctx.fillStyle = "#2980b9"; 
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const anchoMapa = COLUMNAS * TAMANO_CUADRO;
    const altoMapa = FILAS * TAMANO_CUADRO;
    const offsetX = (canvas.width - anchoMapa) / 2;
    const offsetY = (canvas.height - altoMapa) / 2 + 30;

    for (let f = 0; f < FILAS; f++) {
        for (let c = 0; c < COLUMNAS; c++) {
            let llave = f + "-" + c;
            
            if (mapa[f][c] === 3 && tiemposTocon[llave] && Date.now() - tiemposTocon[llave] >= tiempoCrecimiento.arbol) {
                mapa[f][c] = 2; 
                delete tiemposTocon[llave];
            }
            if (mapa[f][c] === 61 && tiemposMina[llave] && Date.now() - tiemposMina[llave] >= MINAS.metal.tiempoRecarga) {
                mapa[f][c] = 60;
                delete tiemposMina[llave];
            }
            if (mapa[f][c] === 62 && tiemposMina[llave] && Date.now() - tiemposMina[llave] >= MINAS.hierro.tiempoRecarga) {
                mapa[f][c] = 64;
                delete tiemposMina[llave];
            }
            if (mapa[f][c] === 63 && tiemposMina[llave] && Date.now() - tiemposMina[llave] >= MINAS.cobre.tiempoRecarga) {
                mapa[f][c] = 66;
                delete tiemposMina[llave];
            }
            if (mapa[f][c] === 65 && tiemposMina[llave] && Date.now() - tiemposMina[llave] >= MINAS.oro.tiempoRecarga) {
                mapa[f][c] = 68;
                delete tiemposMina[llave];
            }
            if (mapa[f][c] === 81 && panalesVacios[llave] && Date.now() - panalesVacios[llave] >= tiempoRecargaPanal) {
                mapa[f][c] = 80;
                delete panalesVacios[llave];
            }
            if ((mapa[f][c] === 70 || mapa[f][c] === 71) && arbolesFrutalesVacios[llave] && Date.now() - arbolesFrutalesVacios[llave] >= ARBOLES.manzano.tiempo) {
                mapa[f][c] = 70;
                delete arbolesFrutalesVacios[llave];
            }
            if ((mapa[f][c] === 72 || mapa[f][c] === 73) && arbolesFrutalesVacios[llave] && Date.now() - arbolesFrutalesVacios[llave] >= ARBOLES.banano.tiempo) {
                mapa[f][c] = 72;
                delete arbolesFrutalesVacios[llave];
            }
            if ((mapa[f][c] === 74 || mapa[f][c] === 75) && arbolesFrutalesVacios[llave] && Date.now() - arbolesFrutalesVacios[llave] >= ARBOLES.arandano.tiempo) {
                mapa[f][c] = 74;
                delete arbolesFrutalesVacios[llave];
            }
            if ((mapa[f][c] === 76 || mapa[f][c] === 78) && arbolesFrutalesVacios[llave] && Date.now() - arbolesFrutalesVacios[llave] >= ARBOLES.coco.tiempo) {
                mapa[f][c] = 76;
                delete arbolesFrutalesVacios[llave];
            }
        }
    }

    for (let f = 0; f < FILAS; f++) {
        for (let c = 0; c < COLUMNAS; c++) {
            let x = offsetX + (c * TAMANO_CUADRO);
            let y = offsetY + (f * TAMANO_CUADRO);
            let tipo = mapa[f][c];
            let llave = f + "-" + c;

            let esElMoviendose = objetoMoviendose && objetoMoviendose.fila === f && objetoMoviendose.col === c;
            if (esElMoviendose) ctx.globalAlpha = 0.5;

            if (tipo === 88) {
                ctx.fillStyle = "#3498db"; ctx.fillRect(x, y, TAMANO_CUADRO, TAMANO_CUADRO);
                ctx.strokeStyle = "rgba(255,255,255,0.2)"; ctx.beginPath(); ctx.moveTo(x + 10, y + 20); ctx.lineTo(x + 30, y + 20); ctx.stroke();
            } else if (tipo === 77) {
                ctx.fillStyle = "#d4b483"; ctx.fillRect(x, y, TAMANO_CUADRO, TAMANO_CUADRO);
                ctx.strokeStyle = "#8b5a2b"; ctx.strokeRect(x, y, TAMANO_CUADRO, TAMANO_CUADRO);
                ctx.fillStyle = "#2e7d32"; ctx.font = "bold 24px Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
                ctx.fillText("+", x + 20, y + 20);
            } else {
                if (tipo === 1 || tipo >= 10) ctx.fillStyle = "#6d4c41";
                else if (tipo >= 50 && tipo <= 54) ctx.fillStyle = "#8d6e63";
                else if (tipo === 60 || tipo === 61 || tipo === 62 || tipo === 63 || tipo === 64 || tipo === 65 || tipo === 66 || tipo === 68) ctx.fillStyle = "#7f8c8d";
                else if (tipo === 70 || tipo === 71 || tipo === 72 || tipo === 73 || tipo === 74 || tipo === 75 || tipo === 76 || tipo === 78) ctx.fillStyle = (f + c) % 2 === 0 ? "#8bc34a" : "#7cb342";
                else ctx.fillStyle = (f + c) % 2 === 0 ? "#8bc34a" : "#7cb342";
                
                ctx.fillRect(x, y, TAMANO_CUADRO, TAMANO_CUADRO);
                ctx.strokeStyle = "rgba(0,0,0,0.1)"; ctx.strokeRect(x, y, TAMANO_CUADRO, TAMANO_CUADRO);

                if (tipo === 2) {
                    ctx.fillStyle = "#5d4037"; ctx.fillRect(x + 15, y + 20, 10, 20);
                    ctx.fillStyle = "#2e7d32"; ctx.beginPath(); ctx.arc(x + 20, y + 15, 15, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = "#388e3c"; ctx.beginPath(); ctx.arc(x + 15, y + 10, 10, 0, Math.PI * 2); ctx.fill();
                } 
                else if (tipo === 3) { ctx.fillStyle = "#5d4037"; ctx.fillRect(x + 15, y + 25, 10, 10); }
                else if (tipo === 70) { 
                    ctx.fillStyle = "#5d4037"; ctx.fillRect(x + 15, y + 20, 10, 20);
                    ctx.fillStyle = "#2e7d32"; ctx.beginPath(); ctx.arc(x + 20, y + 15, 15, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = "#e74c3c"; ctx.beginPath(); ctx.arc(x + 15, y + 12, 4, 0, Math.PI * 2); ctx.fill();
                    ctx.beginPath(); ctx.arc(x + 25, y + 15, 4, 0, Math.PI * 2); ctx.fill();
                }
                else if (tipo === 71) { 
                    ctx.fillStyle = "#5d4037"; ctx.fillRect(x + 15, y + 20, 10, 20);
                    ctx.fillStyle = "#2e7d32"; ctx.beginPath(); ctx.arc(x + 20, y + 15, 15, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = "#388e3c"; ctx.beginPath(); ctx.arc(x + 15, y + 10, 10, 0, Math.PI * 2); ctx.fill();
                }
                else if (tipo === 72) { 
                    ctx.fillStyle = "#5d4037"; ctx.fillRect(x + 15, y + 20, 10, 20);
                    ctx.fillStyle = "#2e7d32"; ctx.beginPath(); ctx.arc(x + 20, y + 15, 15, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = "#f1c40f"; ctx.beginPath(); ctx.arc(x + 15, y + 12, 5, 0, Math.PI * 2); ctx.fill();
                    ctx.beginPath(); ctx.arc(x + 25, y + 15, 5, 0, Math.PI * 2); ctx.fill();
                }
                else if (tipo === 73) { 
                    ctx.fillStyle = "#5d4037"; ctx.fillRect(x + 15, y + 20, 10, 20);
                    ctx.fillStyle = "#2e7d32"; ctx.beginPath(); ctx.arc(x + 20, y + 15, 15, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = "#388e3c"; ctx.beginPath(); ctx.arc(x + 15, y + 10, 10, 0, Math.PI * 2); ctx.fill();
                }
                else if (tipo === 74) { 
                    ctx.fillStyle = "#5d4037"; ctx.fillRect(x + 15, y + 20, 10, 20);
                    ctx.fillStyle = "#2e7d32"; ctx.beginPath(); ctx.arc(x + 20, y + 15, 15, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = "#2980b9"; ctx.beginPath(); ctx.arc(x + 15, y + 12, 4, 0, Math.PI * 2); ctx.fill();
                    ctx.beginPath(); ctx.arc(x + 25, y + 15, 4, 0, Math.PI * 2); ctx.fill();
                }
                else if (tipo === 75) { 
                    ctx.fillStyle = "#5d4037"; ctx.fillRect(x + 15, y + 20, 10, 20);
                    ctx.fillStyle = "#2e7d32"; ctx.beginPath(); ctx.arc(x + 20, y + 15, 15, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = "#388e3c"; ctx.beginPath(); ctx.arc(x + 15, y + 10, 10, 0, Math.PI * 2); ctx.fill();
                }
                else if (tipo === 76) { 
                    ctx.fillStyle = "#5d4037"; ctx.fillRect(x + 15, y + 20, 10, 20);
                    ctx.fillStyle = "#2e7d32"; ctx.beginPath(); ctx.arc(x + 20, y + 15, 15, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = "#a0522d"; ctx.beginPath(); ctx.arc(x + 15, y + 12, 5, 0, Math.PI * 2); ctx.fill();
                    ctx.beginPath(); ctx.arc(x + 25, y + 15, 5, 0, Math.PI * 2); ctx.fill();
                }
                else if (tipo === 78) { 
                    ctx.fillStyle = "#5d4037"; ctx.fillRect(x + 15, y + 20, 10, 20);
                    ctx.fillStyle = "#2e7d32"; ctx.beginPath(); ctx.arc(x + 20, y + 15, 15, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = "#388e3c"; ctx.beginPath(); ctx.arc(x + 15, y + 10, 10, 0, Math.PI * 2); ctx.fill();
                }
                else if (tipo === 99) {
                    ctx.fillStyle = "#c0392b"; ctx.fillRect(x + 5, y + 5, 30, 30);
                    ctx.fillStyle = "#f1c40f"; ctx.font = "bold 20px Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
                    ctx.fillText("$", x + 20, y + 20);
                }
                else if (tipo === 50) { ctx.font = "24px Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("🍞", x + 20, y + 20); }
                else if (tipo === 51) { ctx.font = "24px Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("🍖", x + 20, y + 20); }
                else if (tipo === 52) { ctx.font = "24px Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("🪚", x + 20, y + 20); }
                else if (tipo === 53) { ctx.font = "24px Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("🏭", x + 20, y + 20); }
                else if (tipo === 80 || tipo === 81) { ctx.font = "24px Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(tipo === 80 ? "🍯" : "🪹", x + 20, y + 20); }
                else if (tipo === 54) { ctx.font = "24px Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ESTACIONES.molino.icono, x + 20, y + 20); }
                
                else if (tipo === 60 || tipo === 61 || tipo === 62 || tipo === 63 || tipo === 64 || tipo === 65 || tipo === 66 || tipo === 68) {
                    ctx.fillStyle = "#2c3e50";
                    ctx.beginPath(); ctx.arc(x + 20, y + 30, 12, Math.PI, 0); ctx.fill();
                    
                    let carritoPos = 0;
                    if (tipo === 61 || tipo === 62 || tipo === 63 || tipo === 65) {
                        let tiempoPasado = Date.now() - tiemposMina[llave];
                        carritoPos = Math.min(20, (tiempoPasado / 1000) * 10);
                    } else {
                        carritoPos = 0;
                    }

                    ctx.fillStyle = "#d35400";
                    ctx.fillRect(x + 10 + carritoPos, y + 15, 15, 10);
                    ctx.fillStyle = "#000";
                    ctx.beginPath(); ctx.arc(x + 12 + carritoPos, y + 27, 3, 0, Math.PI * 2); ctx.fill();
                    ctx.beginPath(); ctx.arc(x + 23 + carritoPos, y + 27, 3, 0, Math.PI * 2); ctx.fill();
                }

                else if (cultivoCreciendoPorId[tipo]) {
                    const tipoCultivo = cultivoCreciendoPorId[tipo];
                    const cultivo = CULTIVOS[tipoCultivo];
                    if (!cultivosRegados[llave]) {
                        ctx.fillStyle = "#9e9e9e";
                        ctx.fillRect(x + 10, y + 10, 20, 20);
                        ctx.font = "18px Arial";
                        ctx.textAlign = "center";
                        ctx.textBaseline = "middle";
                        ctx.fillText(cultivo.icono, x + 20, y + 20);
                        ctx.font = "bold 10px Arial";
                        ctx.fillText("💧", x + 32, y + 8);
                    } else {
                        const progreso = calcularProgreso(f, c, tipoCultivo);
                        ctx.font = "20px Arial";
                        ctx.textAlign = "center";
                        ctx.textBaseline = "middle";
                        ctx.fillText(cultivo.icono, x + 20, y + 19);
                        ctx.fillStyle = "#222";
                        ctx.fillRect(x + 5, y + 33, 30, 4);
                        ctx.fillStyle = "#2ecc71";
                        ctx.fillRect(x + 5, y + 33, 30 * progreso, 4);

                        const restante = Math.max(0, Math.ceil((cultivo.tiempo - (Date.now() - tiemposPlantado[llave])) / 1000));
                        if (restante === 0) {
                            mapa[f][c] = cultivosMapa[tipoCultivo].listo;
                        } else {
                            ctx.fillStyle = "rgba(0,0,0,0.7)";
                            ctx.fillRect(x + 5, y + 5, 30, 12);
                            ctx.fillStyle = "#fff";
                            ctx.font = "bold 10px Arial";
                            ctx.fillText(`${restante}s`, x + 20, y + 11);
                        }
                    }
                }
                else if (cultivoListoPorId[tipo]) {
                    const cultivo = CULTIVOS[cultivoListoPorId[tipo]];
                    ctx.font = "24px Arial";
                    ctx.textAlign = "center";
                    ctx.textBaseline = "middle";
                    ctx.fillText(cultivo.icono, x + 20, y + 22);
                    ctx.fillStyle = "#2ecc71";
                    ctx.font = "bold 12px Arial";
                    ctx.fillText("¡Listo!", x + 20, y + 5);
                }
            }
            ctx.globalAlpha = 1.0;
        }
    }

    animalesEnMapa.forEach(animal => {
        const definicion = ANIMALES[animal.tipo];
        if (!definicion) return;

        if (!animal.productoListo && Date.now() - animal.tiempoProduccion >= definicion.tiempoProduccion && animal.comida > 0 && animal.agua > 0) {
            animal.comida -= 1;
            animal.agua -= 1;
            animal.productoListo = true;
        }

        const x = offsetX + animal.col * TAMANO_CUADRO;
        const y = offsetY + animal.fila * TAMANO_CUADRO;
        const anchoBarra = 18;
        ctx.fillStyle = "#222";
        ctx.fillRect(x + 11, y + 1, anchoBarra, 3);
        ctx.fillStyle = animal.comida > 0 ? "#2ecc71" : "#e74c3c";
        ctx.fillRect(x + 11, y + 1, anchoBarra * Math.max(0, animal.comida) / 100, 3);
        ctx.fillStyle = "#222";
        ctx.fillRect(x + 11, y + 5, anchoBarra, 3);
        ctx.fillStyle = animal.agua > 0 ? "#3498db" : "#e74c3c";
        ctx.fillRect(x + 11, y + 5, anchoBarra * Math.max(0, animal.agua) / 100, 3);
        ctx.font = "28px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(definicion.icono, x + 20, y + 22);
        if (animal.productoListo) {
            ctx.font = "16px Arial";
            ctx.fillText(definicion.iconoProducto, x + 34, y + 7);
        }
    });
}

function calcularProgreso(f, c, tipo) {
    let llave = f + "-" + c;
    if (!tiemposPlantado[llave]) return 0;
    let transcurrido = Date.now() - tiemposPlantado[llave];
    return Math.min(transcurrido / CULTIVOS[tipo].tiempo, 1);
}

function ganarXP(cantidad) {
    estado.xp += cantidad;
    if (estado.xp >= 10) {
        estado.xp -= 10;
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

        tarjeta.append(encabezado, barra, experiencia);
        lista.appendChild(tarjeta);
    });
}

function actualizarPerfilUI() {
    const nivel = document.getElementById('txt-profile-level');
    const xp = document.getElementById('txt-profile-xp');
    const progreso = document.getElementById('profile-account-progress');
    if (!nivel || !xp || !progreso) return;

    nivel.textContent = estado.nivel;
    xp.textContent = `${estado.xp} / 10 XP`;
    progreso.value = estado.xp;
}

function abrirPerfil() {
    actualizarPerfilUI();
    actualizarHabilidadesUI();
    document.getElementById('modal-profile').style.display = 'block';
}

function cerrarPerfil() {
    document.getElementById('modal-profile').style.display = 'none';
}

function calcularExtra(nivelHabilidad) {
    return Math.random() < (nivelHabilidad / 100) * 0.5;
}

canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const anchoMapa = COLUMNAS * TAMANO_CUADRO;
    const altoMapa = FILAS * TAMANO_CUADRO;
    const offsetX = (canvas.width - anchoMapa) / 2;
    const offsetY = (canvas.height - altoMapa) / 2 + 30;

    const col = Math.floor((mouseX - offsetX) / TAMANO_CUADRO);
    const fila = Math.floor((mouseY - offsetY) / TAMANO_CUADRO);

    if (col >= 0 && col < COLUMNAS && fila >= 0 && fila < FILAS) {
        let tipoActual = mapa[fila][col];
        let llave = fila + "-" + col;

        if (e.button === 0 && tipoActual === 77) {
            intentarExpandirGranja();
            return;
        }

        if (herramientaSeleccionada === "mover") {
            if (e.button === 0) {
                if (!objetoMoviendose) {
                    if ([1, 2, 3, 10, 11, 20, 21, 50, 51, 52, 53, 60, 61, 62, 63, 64, 65, 66, 68, 70, 71, 72, 73, 74, 75, 76, 78].includes(tipoActual)) {
                        objetoMoviendose = { fila: fila, col: col };
                    } else { notificar("Ese objeto no se puede mover."); }
                } else {
                    if (objetoMoviendose.fila === fila && objetoMoviendose.col === col) {
                        objetoMoviendose = null; 
                    } else if (tipoActual === 0) {
                        mapa[fila][col] = mapa[objetoMoviendose.fila][objetoMoviendose.col];
                        mapa[objetoMoviendose.fila][objetoMoviendose.col] = 0;
                        
                        let llaveVieja = objetoMoviendose.fila + "-" + objetoMoviendose.col;
                        let llaveNueva = fila + "-" + col;
                        if (tiemposPlantado[llaveVieja]) { tiemposPlantado[llaveNueva] = tiemposPlantado[llaveVieja]; delete tiemposPlantado[llaveVieja]; }
                        if (tiemposTocon[llaveVieja]) { tiemposTocon[llaveNueva] = tiemposTocon[llaveVieja]; delete tiemposTocon[llaveVieja]; }
                        if (cultivosRegados[llaveVieja]) { cultivosRegados[llaveNueva] = true; delete cultivosRegados[llaveVieja]; }
                        if (tiemposMina[llaveVieja]) { tiemposMina[llaveNueva] = tiemposMina[llaveVieja]; delete tiemposMina[llaveVieja]; }
                        if (arbolesFrutalesVacios[llaveVieja]) { arbolesFrutalesVacios[llaveNueva] = arbolesFrutalesVacios[llaveVieja]; delete arbolesFrutalesVacios[llaveVieja]; }
                        objetoMoviendose = null;
                    } else { notificar("Solo puedes mover a pasto vacío."); }
                }
            }
            return;
        }

        if (e.button === 0 && herramientaSeleccionada === "hacha") {
            if (tipoActual === 2) {
                mapa[fila][col] = 3; tiemposTocon[llave] = Date.now();
                const maderaExtra = calcularExtra(habilidadesJugador.tala.nivel);
                estado.madera += maderaExtra ? 20 : 10;
                if (maderaExtra) notificar("¡Has obtenido madera extra!");
                ganarXPHabilidad('tala', 'talar');
                ganarXP(1); actualizarUI();
            } else if ([70, 71, 72, 73, 74, 75, 76, 78].includes(tipoActual)) {
                notificar("Los árboles frutales no se pueden talar.");
            } else { notificar("Usa el hacha en un árbol."); }
            return;
        }

        if (e.button === 0 && herramientaSeleccionada === "pico") {
            if (tipoActual === 60) {
                mapa[fila][col] = 61; 
                tiemposMina[llave] = Date.now(); 
                const mineralExtra = calcularExtra(habilidadesJugador.mineria.nivel);
                estado.metal += mineralExtra ? 2 : 1;
                if (mineralExtra) notificar("¡Has obtenido mineral extra!");
                ganarXPHabilidad('mineria', 'minar');
                ganarXP(2); actualizarUI();
            } else if (tipoActual === 64) {
                mapa[fila][col] = 62; 
                tiemposMina[llave] = Date.now(); 
                const mineralExtra = calcularExtra(habilidadesJugador.mineria.nivel);
                estado.hierro += mineralExtra ? 2 : 1;
                if (mineralExtra) notificar("¡Has obtenido mineral extra!");
                ganarXPHabilidad('mineria', 'minar');
                ganarXP(2); actualizarUI();
            } else if (tipoActual === 66) {
                mapa[fila][col] = 63; 
                tiemposMina[llave] = Date.now(); 
                const mineralExtra = calcularExtra(habilidadesJugador.mineria.nivel);
                estado.cobre += mineralExtra ? 2 : 1;
                if (mineralExtra) notificar("¡Has obtenido mineral extra!");
                ganarXPHabilidad('mineria', 'minar');
                ganarXP(2); actualizarUI();
            } else if (tipoActual === 68) {
                mapa[fila][col] = 65; 
                tiemposMina[llave] = Date.now(); 
                const mineralExtra = calcularExtra(habilidadesJugador.mineria.nivel);
                estado.oro += mineralExtra ? 2 : 1;
                if (mineralExtra) notificar("¡Has obtenido mineral extra!");
                ganarXPHabilidad('mineria', 'minar');
                ganarXP(2); actualizarUI();
            } else if (tipoActual === 61 || tipoActual === 62 || tipoActual === 63 || tipoActual === 65) {
                // Inactiva
            } else {
                notificar("Usa el pico en una mina.");
            }
            return;
        }

        const animalEnCasilla = animalesEnMapa.find(animal => animal.fila === fila && animal.col === col);
        if (e.button === 0 && animalEnCasilla && Object.values(comidaPorAnimal).includes(herramientaSeleccionada)) {
            const comidaRequerida = comidaPorAnimal[animalEnCasilla.tipo];
            if (herramientaSeleccionada !== comidaRequerida) {
                notificar('Esta comida no es para este animal.');
            } else if (estado[herramientaSeleccionada] > 0) {
                animalEnCasilla.comida = Math.min(100, animalEnCasilla.comida + 20);
                estado[herramientaSeleccionada] -= 1;
                retirarSiAgotado(herramientaSeleccionada);
                ganarXPHabilidad('ganaderia', 'alimentar');
                actualizarUI();
            } else {
                notificar(`No tienes ${ESTACIONES.comidas[herramientaSeleccionada].nombre}.`);
            }
            return;
        }

        if (e.button === 0 && animalEnCasilla && herramientaSeleccionada === 'regadera') {
            animalEnCasilla.agua = Math.min(100, animalEnCasilla.agua + 20);
            return;
        }

        if (e.button === 0 && herramientaSeleccionada === "cesta") {
            if (animalEnCasilla) {
                const definicion = ANIMALES[animalEnCasilla.tipo];
                if (!animalEnCasilla.productoListo && Date.now() - animalEnCasilla.tiempoProduccion >= definicion.tiempoProduccion && animalEnCasilla.comida > 0 && animalEnCasilla.agua > 0) {
                    animalEnCasilla.comida -= 1;
                    animalEnCasilla.agua -= 1;
                    animalEnCasilla.productoListo = true;
                }
                if (animalEnCasilla.productoListo) {
                    estado[definicion.producto] += calcularExtra(habilidadesJugador.ganaderia.nivel) ? 2 : 1;
                    animalEnCasilla.productoListo = false;
                    animalEnCasilla.tiempoProduccion = Date.now();
                    ganarXPHabilidad('ganaderia', 'recolectar');
                    actualizarUI();
                } else {
                    notificar(`${definicion.nombre} todavía no tiene producto listo.`);
                }
                return;
            }

            if (tipoActual === 80) {
                mapa[fila][col] = 81;
                panalesVacios[llave] = Date.now();
                estado.miel += calcularExtra(habilidadesJugador.ganaderia.nivel) ? 2 : 1;
                ganarXPHabilidad('ganaderia', 'recolectar');
                actualizarUI();
                return;
            }
            if (tipoActual === 81) {
                notificar("Este panal todavía se está llenando de miel.");
                return;
            }

            if (tipoActual === 70) {
                mapa[fila][col] = 71; 
                arbolesFrutalesVacios[llave] = Date.now();
                estado.manzana += calcularExtra(habilidadesJugador.fruticultura.nivel) ? 2 : 1;
                ganarXPHabilidad('fruticultura', 'recolectar');
                ganarXP(2); actualizarUI();
            } else if (tipoActual === 72) {
                mapa[fila][col] = 73; 
                arbolesFrutalesVacios[llave] = Date.now();
                estado.banano += calcularExtra(habilidadesJugador.fruticultura.nivel) ? 2 : 1;
                ganarXPHabilidad('fruticultura', 'recolectar');
                ganarXP(2); actualizarUI();
            } else if (tipoActual === 74) {
                mapa[fila][col] = 75; 
                arbolesFrutalesVacios[llave] = Date.now();
                estado.arandano += calcularExtra(habilidadesJugador.fruticultura.nivel) ? 2 : 1;
                ganarXPHabilidad('fruticultura', 'recolectar');
                ganarXP(2); actualizarUI();
            } else if (tipoActual === 76) {
                mapa[fila][col] = 78; 
                arbolesFrutalesVacios[llave] = Date.now();
                estado.coco += calcularExtra(habilidadesJugador.fruticultura.nivel) ? 2 : 1;
                ganarXPHabilidad('fruticultura', 'recolectar');
                ganarXP(2); actualizarUI();
            } else if (tipoActual === 71 || tipoActual === 73 || tipoActual === 75 || tipoActual === 78) {
                notificar("Este árbol no tiene frutas. Espera a que vuelvan a crecer.");
            } else {
                notificar("Usa la cesta en un árbol frutal.");
            }
            return;
        }

        if (e.button === 0 && herramientaSeleccionada === "regadera") {
            if (cultivoCreciendoPorId[tipoActual] && !cultivosRegados[llave]) {
                cultivosRegados[llave] = true;
                tiemposPlantado[llave] = Date.now(); 
                actualizarUI();
            }
            return;
        }

        if (e.button === 0 && herramientaSeleccionada === "tijera") {
            const tipoCultivo = cultivoListoPorId[tipoActual];
            if (tipoCultivo) {
                mapa[fila][col] = 1;
                estado[tipoCultivo] += calcularExtra(habilidadesJugador.agricultura.nivel) ? 2 : 1;
                delete tiemposPlantado[llave];
                delete cultivosRegados[llave];
                ganarXPHabilidad('agricultura', 'cosechar');
                ganarXP(2);
                actualizarUI();
            }
            return;
        }

        if (e.button === 0 && (tipoActual >= 50 && tipoActual <= 53)) {
            if (tipoActual === 50) abrirModalFab('horno', fila, col);
            else if (tipoActual === 51) abrirModalFab('parrilla', fila, col);
            else if (tipoActual === 52) abrirModalFab('mesa', fila, col);
            else if (tipoActual === 53) abrirModalFab('fundicion', fila, col);
            return;
        }
        if (e.button === 0 && tipoActual === 54) {
            abrirModalFab('molino', fila, col);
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
                    estado.dinero += ganancia;
                    notificar("¡Has vendido todo! Ganaste " + ganancia + " monedas.");
                    actualizarUI();
                } else { notificar("No tienes nada para vender."); }
                return;
            }

            if (herramientaSeleccionada && herramientaSeleccionada.startsWith('animal-')) {
                const tipoAnimal = herramientaSeleccionada.slice('animal-'.length);
                if (tipoActual !== 0 || animalesEnMapa.some(animal => animal.fila === fila && animal.col === col)) {
                    notificar('Coloca el animal en una casilla de pasto vacía.');
                    return;
                }

                animalesEnMapa.push({
                    id: `${tipoAnimal}-${Date.now()}-${fila}-${col}`,
                    tipo: tipoAnimal,
                    fila,
                    col,
                    tiempoProduccion: Date.now(),
                    comida: 100,
                    agua: 100,
                    productoListo: false
                });
                estado.animalesEnMochila[tipoAnimal] -= 1;
                retirarDeHotbar(`animal-${tipoAnimal}`);
                actualizarUI();
                return;
            }

            if (herramientaSeleccionada === "parcela" && estado.parcelas > 0 && tipoActual === 0) { mapa[fila][col] = 1; estado.parcelas--; retirarSiAgotado('parcela'); actualizarUI(); }
            else if (herramientaSeleccionada === "horno" && estado.hornos > 0 && tipoActual === 0) { mapa[fila][col] = 50; estado.hornos--; retirarDeHotbar('horno'); actualizarUI(); }
            else if (herramientaSeleccionada === "parrilla" && estado.parrillas > 0 && tipoActual === 0) { mapa[fila][col] = 51; estado.parrillas--; retirarDeHotbar('parrilla'); actualizarUI(); }
            else if (herramientaSeleccionada === "mesa" && estado.mesas > 0 && tipoActual === 0) { mapa[fila][col] = 52; estado.mesas--; retirarDeHotbar('mesa'); actualizarUI(); }
            else if (herramientaSeleccionada === "fundicion" && estado.fundiciones > 0 && tipoActual === 0) { mapa[fila][col] = 53; estado.fundiciones--; retirarDeHotbar('fundicion'); actualizarUI(); }
            else if (cultivosMapa[herramientaSeleccionada] && estado[`semillas${herramientaSeleccionada[0].toUpperCase()}${herramientaSeleccionada.slice(1)}`] > 0 && tipoActual === 1) {
                mapa[fila][col] = cultivosMapa[herramientaSeleccionada].creciendo;
                tiemposPlantado[llave] = Date.now();
                const estadoSemillas = `semillas${herramientaSeleccionada[0].toUpperCase()}${herramientaSeleccionada.slice(1)}`;
                estado[estadoSemillas] -= 1;
                retirarSiAgotado(herramientaSeleccionada);
                ganarXPHabilidad('agricultura', 'plantar');
                ganarXP(1);
                actualizarUI();
            }
        } 
    }
});

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

function actualizarUI() {
    renderizarRecursosMochila();
    renderizarHotbar();
    renderizarMochila();
    actualizarContadoresProductos();
    actualizarHabilidadesUI();
    actualizarPerfilUI();
    const contadores = {
        'txt-energy': `${estado.energia} / ${estado.energiaMaxima}`,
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
    dibujar();
    requestAnimationFrame(gameLoop);
}

window.addEventListener('pagehide', guardarProgresoLocal);
window.setInterval(guardarProgresoLocal, 5000);

Object.assign(window, {
    abrirTienda,
    abrirMercadoP2P,
    entregarPedido,
    cerrarModal,
    fabricar,
    cerrarModalFab,
    comprarSemilla,
    cerrarTienda,
    seleccionarHerramienta,
    seleccionarRecetaFundicion,
    abrirMochila,
    cerrarMochila,
    abrirPerfil,
    cerrarPerfil,
    equiparEnHotbar,
    devolverAMochila,
    abrirTiendaAnimales,
    cerrarTiendaAnimales,
    comprarAnimal,
    seleccionarSlot: seleccionarHerramienta
});

actualizarUI();
gameLoop();