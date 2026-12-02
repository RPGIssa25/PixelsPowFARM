// Catálogo de NFT. Se compran con $POW (la compra real queda pendiente: wallet y revisión legal).
// efecto.valor: porcentaje sobre la base (0.25 = +25%; -0.25 = -25% de tiempo). implementado: si ya afecta al juego.
export const NFTS = [
    { id: 'gallina_dorada', nombre: 'Gallina Dorada', icono: '🐔', precioPow: 5, rareza: 'Común', efecto: { tipo: 'pollo', valor: 0.10 }, descripcion: 'La gallina puede dar pollo (10%) y desbloquea las recetas con pollo.', implementado: true },
    { id: 'hacha_plata', nombre: 'Hacha de Plata', icono: '🪓', precioPow: 8, rareza: 'Común', efecto: { tipo: 'madera', valor: 1.0 }, descripcion: 'Doble de madera al talar.', implementado: true },
    { id: 'pico_hierro', nombre: 'Pico de Hierro', icono: '⛏️', precioPow: 8, rareza: 'Común', efecto: { tipo: 'mineria', valor: 1.0 }, descripcion: 'Doble de minerales (metal, hierro, cobre, oro).', implementado: true },
    { id: 'regadera_magica', nombre: 'Regadera Mágica', icono: '🚰', precioPow: 10, rareza: 'Común', efecto: { tipo: 'crecimiento', valor: -0.25 }, descripcion: '-25% de tiempo de crecimiento de cultivos.', implementado: true },
    { id: 'tijera_dorada', nombre: 'Tijera Dorada', icono: '✂️', precioPow: 6, rareza: 'Común', efecto: { tipo: 'cosecha', valor: 1 }, descripcion: '+1 unidad en cada cosecha de cultivo.', implementado: true },
    { id: 'horno_eterno', nombre: 'Horno Eterno', icono: '🔥', precioPow: 12, rareza: 'Poco común', efecto: { tipo: 'cocina', valor: -0.30 }, descripcion: '-30% de tiempo en parrilla, horno, licuadora, conserva y prensa.', implementado: true },
    { id: 'establo_premium', nombre: 'Establo Premium', icono: '🐄', precioPow: 10, rareza: 'Poco común', efecto: { tipo: 'animales', valor: -0.20 }, descripcion: '-20% de tiempo de producción de animales.', implementado: true },
    { id: 'energia_solar', nombre: 'Energía Solar', icono: '☀️', precioPow: 12, rareza: 'Poco común', efecto: { tipo: 'energia', valor: 0.50 }, descripcion: '+50% de energía que recupera el personaje mientras está alimentado.', implementado: true },
    { id: 'estufa_lena', nombre: 'Estufa de Leña', icono: '🪵', precioPow: 9, rareza: 'Común', efecto: { tipo: 'combustible', valor: 0.50 }, descripcion: '+50% de duración de la parrilla encendida.', implementado: true },
    { id: 'monedero_real', nombre: 'Monedero Real', icono: '👑', precioPow: 18, rareza: 'Poco común', efecto: { tipo: 'recompensa', valor: 0.10 }, descripcion: '+10% de monedas al entregar pedidos de NPC.', implementado: true },
    { id: 'bestiario', nombre: 'Bestiario', icono: '📖', precioPow: 9, rareza: 'Común', efecto: { tipo: 'xp', valor: 0.15 }, descripcion: '+15% de XP de nivel de cuenta.', implementado: true },
    { id: 'vaso_infinito', nombre: 'Vaso Infinito', icono: '🥛', precioPow: 9, rareza: 'Común', efecto: { tipo: 'sed', valor: 1.0 }, descripcion: 'Cada vaso de agua da el doble de sed.', implementado: true },
    { id: 'mapa_tesoro', nombre: 'Mapa del Tesoro', icono: '🗺️', precioPow: 22, rareza: 'Raro', efecto: { tipo: 'especiales', valor: 0.15 }, descripcion: '+15% de probabilidad de pedidos especiales de NPC.', implementado: true },
    { id: 'sabio_tierra', nombre: 'Sabio de la Tierra', icono: '🧙', precioPow: 20, rareza: 'Raro', efecto: { tipo: 'gasto_energia', valor: -0.10 }, descripcion: '-10% de energía gastada en cada acción.', implementado: true },
    { id: 'arbol_sagrado', nombre: 'Árbol Sagrado', icono: '🌳', precioPow: 25, rareza: 'Raro', efecto: { tipo: 'frutal', valor: -0.30 }, descripcion: '-30% de tiempo de crecimiento de árboles frutales.', implementado: false },
    { id: 'cosecha_frutal', nombre: 'Cosecha Abundante', icono: '🍎', precioPow: 14, rareza: 'Poco común', efecto: { tipo: 'frutos', valor: 1 }, archivo: 'cosecha_abundante', descripcion: '+1 fruto en cada cosecha de árbol frutal.', implementado: false },
    { id: 'colmena_real', nombre: 'Colmena Real', icono: '🐝', precioPow: 15, rareza: 'Raro', efecto: { tipo: 'colmena', valor: 1.0 }, descripcion: 'Doble de miel de los paneles.', implementado: false },
    { id: 'cerdo_feliz', nombre: 'Cerdo Feliz', icono: '🐖', precioPow: 12, rareza: 'Poco común', efecto: { tipo: 'cerdo', valor: 1 }, descripcion: '+1 carne por cada producción de cerdo.', implementado: false },
    { id: 'vaca_premium', nombre: 'Vaca Premium', icono: '🐄', precioPow: 14, rareza: 'Poco común', efecto: { tipo: 'vaca', valor: 1 }, descripcion: '+1 leche por cada producción de vaca.', implementado: false },
    { id: 'molino_viento', nombre: 'Molino de Viento', icono: '🌬️', precioPow: 7, rareza: 'Común', efecto: { tipo: 'molino', valor: -0.25 }, descripcion: '-25% de tiempo en el molino.', implementado: false },
    { id: 'cuaderno_chef', nombre: 'Cuaderno del Chef', icono: '📓', precioPow: 10, rareza: 'Poco común', efecto: { tipo: 'precio', valor: 0.10 }, descripcion: '+10% de precio al vender platillos.', implementado: false },
    { id: 'semilla_legendaria', nombre: 'Semilla Legendaria', icono: '🌟', precioPow: 30, rareza: 'Épico', efecto: { tipo: 'semilla', valor: 2 }, descripcion: '+2 unidades en cultivos de la temporada actual.', implementado: false },
    { id: 'corona_granja', nombre: 'Corona de la Granja', icono: '🏆', precioPow: 50, rareza: 'Épico', efecto: { tipo: 'corona', valor: 0.05 }, descripcion: '+5% a todas las ganancias.', implementado: false },
    { id: 'granja_dorada', nombre: 'Granja Dorada', icono: '🏰', precioPow: 80, rareza: 'Legendario', efecto: { tipo: 'granja', valor: 0.25 }, descripcion: '+25% de madera, minerales, cosecha y cocina.', implementado: false }
];
