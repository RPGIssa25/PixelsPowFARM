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

## Efectos visuales de estaciones

- El horno de pan y la fundición muestran fuego únicamente mientras tienen un trabajo en curso.
- La parrilla muestra fuego y humo únicamente mientras conserva combustible.
- Los efectos se dibujan de forma procedural en Canvas, sin modificar los PNG ni crear partículas persistentes.
- El fuego y el humo son decorativos: no modifican la posición, la huella ni las colisiones de las estaciones.
