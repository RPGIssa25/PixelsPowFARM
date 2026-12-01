# PixelsPowFARM

## Colocación libre y colisiones con PNG

- La posición guardada de cada objeto se interpreta con el desplazamiento de dibujo de su sprite. Colocación, movimiento, selección y validación usan el mismo punto y los píxeles visibles del PNG.
- Las colisiones se calculan con los píxeles visibles (alfa) del PNG a su escala real de dibujo; las zonas transparentes no ocupan espacio. Se rechaza solo un solapamiento visible entre objetos o píxeles visibles sobre agua.
- La colocación es continua: sin cuadrícula ni límites de mapa adicionales. Al confirmar la colocación o el movimiento, las parcelas se autoalinean en sus cuatro lados si quedan a 5 px o menos, dejando 1 px de separación.
- Los árboles, el molino y el pozo pueden extender su cuerpo fuera del borde de la land. Para ellos se comprueba que la zona visible de apoyo permanezca sobre tierra; la imagen completa sigue contando para evitar solapamientos con otros objetos.
- Los cambios de posición se validan y guardan al confirmar el movimiento.


## Molino alto y objetos con voladizo

- El molino usa un PNG único con las aspas integradas y se escala conservando su proporción original.
- El PNG completo evita solapamientos; solo el área visible de apoyo del 32 % inferior debe quedar en tierra. El cuerpo puede sobresalir de la land.
- El molino y el personaje son objetos libres: se pueden seleccionar y mover con la herramienta «Mover». Sus posiciones guardadas no se fuerzan al iniciar la partida.


## Minas con carrito

- Las cuatro minas usan los PNG de `assets/minas/`: metal, hierro, cobre y oro, cada una con estado de carrito vacío y lleno.
- Todas se dibujan con una caja visual común de 128 px de alto y la misma proporción, para que el cambio de estado no altere su tamaño.
- La colisión se calcula desde los píxeles visibles del PNG de cada estado.
- No se debe animar desplazando la imagen completa de la mina. Para mover el carrito de forma independiente sin deformar la estructura, se necesita una capa PNG del carrito con transparencia o una secuencia de fotogramas del carrito.


## Nuevas industrias PNG

- La lechería, la prensa, la licuadora y el pozo usan los archivos de `assets/industrias/`.
- Sus máscaras de colisión se calculan al cargar cada PNG usando únicamente los píxeles visibles con alfa mayor que cero. La escala y el punto de apoyo corresponden al dibujo existente.
- El pozo conserva el tipo libre `91` y su interacción original: llenar el vaso con la herramienta «Vaso». Su altura de render se ajusta a 2 veces el tamaño de cuadro para compensar el margen transparente y darle presencia equivalente a los árboles normales.
- La prensa usa una altura de render de 1.35 veces el tamaño de cuadro para reducir ligeramente su tamaño sin cambiar su proporción ni sus interacciones.
- Los diseños anteriores de lechería, prensa y licuadora dejan de utilizarse.

## Árboles y tocones con voladizo

- Los árboles normales y frutales (con y sin fruta) usan los píxeles visibles del PNG completo para evitar solapamientos y para seleccionarlos.
- La zona de apoyo del árbol debe permanecer en tierra; la copa puede sobresalir del borde de la land.
- El tocón usa sus píxeles visibles completos al comprobar el terreno y los solapamientos.
- Con la herramienta «Mover», un objeto seleccionado se puede mover con arrastre o con clic en origen y destino; la nueva posición se valida y guarda al soltarlo.
- No se modifican el tamaño ni el punto de dibujo de los PNG.

## Regla común para todos los objetos movibles
- Los objetos libres, industrias, minas, animales, personaje, cartel y parcelas usan las máscaras alfa de sus PNG para validar terreno, solapamiento y selección.
- Las parcelas pueden quedar con 1 px de separación y se alinean en sus cuatro lados al confirmar la colocación o el movimiento, con una tolerancia de hasta 5 px; en cualquier otra posición la colocación sigue siendo libre.
- Las pruebas verifican agua, píxeles transparentes, solapamientos reales, voladizos, alineamiento de parcelas y movimiento sin dejar ocupada la posición anterior.
