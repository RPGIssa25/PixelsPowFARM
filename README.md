# PixelsPowFARM

## Colisiones de sprites y colocación libre

Al añadir un PNG movible, la colisión debe seguir el área visible del dibujo, no el tamaño completo del archivo. Los PNG suelen tener márgenes transparentes que, si se incluyen en la colisión, impiden acercar objetos y muestran falsamente «Ese lugar está ocupado».

- Mide el rectángulo mínimo que contiene todos los píxeles con alfa mayor que cero. Guarda sus límites como `[izq, arr, der, aba]`, con `der` y `aba` exclusivos, junto con el ancho y alto originales del PNG. Incluye sombras solo si forman parte del arte visible.
- Añade esos datos como `huella` en la definición del sprite de `game.js` (`SPRITES_POR_TIPO` o `SPRITES_ANIMALES`) y calcula sus dimensiones con `dimensionesDesdeSprite` de `colocacion.js`. No uses las dimensiones completas del lienzo ni agregues márgenes de seguridad arbitrarios.
- La huella debe corresponder a la escala y al punto de apoyo usados por `dibujarSpriteCanvas`. Usa la misma huella al colocar, mover, seleccionar y comprobar obstáculos; no mantengas tamaños de colisión alternativos en esas rutas.
- La colocación es continua, sin cuadrícula ni distancia mínima. Se permite que dos huellas se toquen por los bordes; solo se rechaza una intersección real entre sus rectángulos, o que la huella quede sobre el agua o fuera del mapa.
- Para objetos dibujados proceduralmente o con partes animadas, define una huella ajustada a lo que realmente se dibuja e incluye el rango completo de movimiento de sus partes.
- Añade una prueba que compruebe que el margen transparente no bloquea un objeto cercano y que una intersección de las huellas sí se rechaza.


## Molino alto y objetos con voladizo

- El molino usa un PNG único con las aspas integradas y se escala conservando su proporción original.
- Para este sprite alto, la colisión se calcula únicamente con los píxeles visibles de su base (el 32 % inferior de la silueta). La torre puede sobresalir por el borde superior de la land; la base sí debe permanecer dentro y respetar obstáculos.
- El molino y el personaje son objetos libres: se pueden seleccionar y mover con la herramienta «Mover». Sus posiciones guardadas no se fuerzan al iniciar la partida.


## Minas con carrito

- Las cuatro minas usan los PNG de `assets/minas/`: metal, hierro, cobre y oro, cada una con estado de carrito vacío y lleno.
- Todas se dibujan con una caja visual común de 128 px de alto y la misma proporción, para que el cambio de estado no altere su tamaño.
- La colisión se calcula desde los píxeles visibles del PNG vacío y se comparte con el estado lleno de esa misma mina. La huella se actualiza al cargar el PNG y se reutiliza al colocar, mover y seleccionar.
- No se debe animar desplazando la imagen completa de la mina. Para mover el carrito de forma independiente sin deformar la estructura, se necesita una capa PNG del carrito con transparencia o una secuencia de fotogramas del carrito.


## Nuevas industrias PNG

- La lechería, la prensa, la licuadora y el pozo usan los archivos de `assets/industrias/`.
- Sus huellas de colisión se calculan al cargar cada PNG usando únicamente los píxeles visibles con alfa mayor que cero. La escala y el punto de apoyo se convierten mediante `dimensionesDesdeSprite`.
- La huella medida se aplica a los objetos libres y a las industrias ya guardadas, y se comparte al colocar, seleccionar y mover.
- El pozo conserva el tipo libre `91` y su interacción original: llenar el vaso con la herramienta «Vaso». Su altura de render se ajusta a 2 veces el tamaño de cuadro para compensar el margen transparente y darle presencia equivalente a los árboles normales.
- La prensa usa una altura de render de 1.35 veces el tamaño de cuadro para reducir ligeramente su tamaño sin cambiar su proporción ni sus interacciones.
- Los diseños anteriores de lechería, prensa y licuadora dejan de utilizarse.

## Árboles y tocones con voladizo

- Los árboles normales y frutales (con y sin fruta), así como el tocón, usan una caja de colisión reducida en la parte inferior, alineada con la base/tronco.
- La copa y el cuerpo superior son visuales: pueden sobresalir por los bordes de la land, incluso hasta la mitad superior del sprite. Los límites del terreno y los obstáculos se comprueban usando únicamente la caja inferior.
- Con el hacha o la cesta, la selección de árboles normales y frutales usa el área visible completa del sprite, no solo la huella inferior.
- Con la herramienta «Mover», un objeto seleccionado se puede mover con arrastre o con clic en origen y destino; la nueva posición se valida y guarda al soltarlo.
- La huella inferior se mide desde los píxeles alfa reales de la zona de base/tronco; no se usan cajas fijas arbitrarias.
- La misma huella se aplica al colocar, mover, comprobar obstáculos y restaurar objetos guardados. La selección para mover conserva esa huella; la selección de árboles con hacha o cesta usa aparte su área visual completa.
- No se modifican el tamaño ni el punto de dibujo de los PNG.

## Regla común para todos los objetos movibles
- Se mide el rectángulo alfa real de cada PNG movible (objetos libres, industrias, minas, animales, personaje y cartel), conservando las dimensiones originales del lienzo y convirtiendo la huella a la escala de render y punto de apoyo existentes.
- Las parcelas también usan el rectángulo alfa de parcela_seca.png; se colocan y mueven en coordenadas continuas, sin cuadrícula, ajuste automático ni separación mínima.
- Las huellas calculadas se aplican a colocación, selección, movimiento, obstáculos, migración y restauración de partidas. Los estados vacío/lleno de cada mina comparten la huella del PNG vacío.
- Las pruebas verifican que los márgenes transparentes no bloquean, que una intersección real sí bloquea, que los bordes en contacto se permiten y que mover un objeto no deja una huella en la posición anterior.
