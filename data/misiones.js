// Misiones del juego. Las recompensas son en monedas del juego (no $POW).
// periodo: 'diaria' se renueva cada día, 'semanal' cada lunes, 'mensual' cada mes,
//          'permanente' se completa una sola vez.
// tipo: la acción que cuenta para la misión. 'nivel' y 'expansion' se leen directamente del progreso de la cuenta.

export const MISIONES = [
    // Diarias
    { id: 'd_cosechar', periodo: 'diaria', titulo: 'Cosecha 60 cultivos', icono: '🌾', tipo: 'cosechar', meta: 60, monedas: 15 },
    { id: 'd_talar', periodo: 'diaria', titulo: 'Corta 15 árboles', icono: '🪓', tipo: 'talar', meta: 15, monedas: 12 },
    { id: 'd_minar', periodo: 'diaria', titulo: 'Mina 20 veces', icono: '⛏️', tipo: 'minar', meta: 20, monedas: 15 },
    { id: 'd_cocinar', periodo: 'diaria', titulo: 'Cocina 8 platillos', icono: '🍳', tipo: 'cocinar', meta: 8, monedas: 20 },
    { id: 'd_pedidos', periodo: 'diaria', titulo: 'Entrega 5 pedidos', icono: '🤝', tipo: 'pedido', meta: 5, monedas: 18 },
    { id: 'd_alimentar', periodo: 'diaria', titulo: 'Alimenta 15 veces a tus animales', icono: '🐔', tipo: 'alimentar', meta: 15, monedas: 12 },
    { id: 'd_vender', periodo: 'diaria', titulo: 'Vende productos por 800 monedas', icono: '💰', tipo: 'vender', meta: 800, monedas: 25 },

    // Semanales
    { id: 's_cosechar', periodo: 'semanal', titulo: 'Cosecha 300 cultivos', icono: '🌾', tipo: 'cosechar', meta: 300, monedas: 90 },
    { id: 's_cocinar', periodo: 'semanal', titulo: 'Cocina 40 platillos', icono: '🍳', tipo: 'cocinar', meta: 40, monedas: 110 },
    { id: 's_pedidos', periodo: 'semanal', titulo: 'Entrega 25 pedidos', icono: '🤝', tipo: 'pedido', meta: 25, monedas: 100 },
    { id: 's_minar', periodo: 'semanal', titulo: 'Mina 80 veces', icono: '⛏️', tipo: 'minar', meta: 80, monedas: 80 },
    { id: 's_recolectar', periodo: 'semanal', titulo: 'Recolecta 120 productos de tus animales', icono: '🥚', tipo: 'recolectar', meta: 120, monedas: 80 },
    { id: 's_vender', periodo: 'semanal', titulo: 'Vende productos por 6000 monedas', icono: '💰', tipo: 'vender', meta: 6000, monedas: 140 },
    { id: 's_expandir', periodo: 'semanal', titulo: 'Expande tu granja 1 vez', icono: '🗺️', tipo: 'expandir', meta: 1, monedas: 80 },

    // Mensuales
    { id: 'm_pedidos', periodo: 'mensual', titulo: 'Entrega 150 pedidos', icono: '🤝', tipo: 'pedido', meta: 150, monedas: 400 },
    { id: 'm_cocinar', periodo: 'mensual', titulo: 'Cocina 250 platillos', icono: '🍳', tipo: 'cocinar', meta: 250, monedas: 450 },
    { id: 'm_cosechar', periodo: 'mensual', titulo: 'Cosecha 1500 cultivos', icono: '🌾', tipo: 'cosechar', meta: 1500, monedas: 350 },
    { id: 'm_vender', periodo: 'mensual', titulo: 'Vende productos por 40000 monedas', icono: '💰', tipo: 'vender', meta: 40000, monedas: 500 },
    { id: 'm_expandir', periodo: 'mensual', titulo: 'Expande tu granja 2 veces', icono: '🗺️', tipo: 'expandir', meta: 2, monedas: 300 },

    // Permanentes (una sola vez)
    { id: 'p_nivel5', periodo: 'permanente', titulo: 'Llega al nivel 5', icono: '⭐', tipo: 'nivel', meta: 5, monedas: 60 },
    { id: 'p_nivel10', periodo: 'permanente', titulo: 'Llega al nivel 10', icono: '⭐', tipo: 'nivel', meta: 10, monedas: 150 },
    { id: 'p_nivel15', periodo: 'permanente', titulo: 'Llega al nivel 15', icono: '⭐', tipo: 'nivel', meta: 15, monedas: 300 },
    { id: 'p_nivel20', periodo: 'permanente', titulo: 'Llega al nivel 20', icono: '⭐', tipo: 'nivel', meta: 20, monedas: 500 },
    { id: 'p_exp3', periodo: 'permanente', titulo: 'Desbloquea 3 expansiones', icono: '🗺️', tipo: 'expansion', meta: 3, monedas: 150 },
    { id: 'p_exp6', periodo: 'permanente', titulo: 'Desbloquea 6 expansiones', icono: '🗺️', tipo: 'expansion', meta: 6, monedas: 300 },
    { id: 'p_exp10', periodo: 'permanente', titulo: 'Desbloquea las 10 expansiones', icono: '🗺️', tipo: 'expansion', meta: 10, monedas: 600 },
    { id: 'p_cocinar500', periodo: 'permanente', titulo: 'Cocina 500 platillos en total', icono: '🍳', tipo: 'cocinar', meta: 500, monedas: 400 }
];

// Clave que identifica el periodo actual. Cuando cambia, el progreso de esa misión se reinicia.
export function claveDelPeriodo(periodo, ahora = new Date()) {
    const fecha = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (periodo === 'diaria') return fecha(ahora);
    if (periodo === 'semanal') {
        const diasDesdeLunes = (ahora.getDay() + 6) % 7;
        return fecha(new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() - diasDesdeLunes));
    }
    if (periodo === 'mensual') return `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}`;
    return 'permanente';
}

// Milisegundos que faltan para que se renueve el periodo.
export function msHastaRenovacion(periodo, ahora = new Date()) {
    if (periodo === 'permanente') return null;
    let proximo;
    if (periodo === 'diaria') {
        proximo = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + 1);
    } else if (periodo === 'semanal') {
        const diasHastaLunes = 7 - ((ahora.getDay() + 6) % 7);
        proximo = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + diasHastaLunes);
    } else {
        proximo = new Date(ahora.getFullYear(), ahora.getMonth() + 1, 1);
    }
    return proximo - ahora;
}
