# PixelsPowFARM

## Colisiones de sprites y colocación libre

Al añadir un PNG movible, la colisión debe seguir el área visible del dibujo, no el tamaño completo del archivo. Los PNG suelen tener márgenes transparentes que, si se incluyen en la colisión, impiden acercar objetos y muestran falsamente «Ese lugar está ocupado».

- Mide el rectángulo mínimo que contiene todos los píxeles con alfa mayor que cero. Guarda sus límites como `[izq, arr, der, aba]`, con `der` y `aba` exclusivos, junto con el ancho y alto originales del PNG. Incluye sombras solo si forman parte del arte visible.
- Añade esos datos como `huella` en la definición del sprite de `game.js` (`SPRITES_POR_TIPO` o `SPRITES_ANIMALES`) y calcula sus dimensiones con `dimensionesDesdeSprite` de `colocacion.js`. No uses las dimensiones completas del lienzo ni agregues márgenes de seguridad arbitrarios.
- La huella debe corresponder a la escala y al punto de apoyo usados por `dibujarSpriteCanvas`. Usa la misma huella al colocar, mover, seleccionar y comprobar obstáculos; no mantengas tamaños de colisión alternativos en esas rutas.
- La colocación es continua, sin cuadrícula ni distancia mínima. Se permite que dos huellas se toquen por los bordes; solo se rechaza una intersección real entre sus rectángulos, o que la huella quede sobre el agua o fuera del mapa.
- Para objetos dibujados proceduralmente o con partes animadas, define una huella ajustada a lo que realmente se dibuja e incluye el rango completo de movimiento de sus partes.
- Añade una prueba que compruebe que el margen transparente no bloquea un objeto cercano y que una intersección de las huellas sí se rechaza.

## Instrucción para Claude: investigar el cuadrado blanco de la isla

Analiza el repositorio actual y determina qué elemento dibuja el cuadrado blanco que aparece detrás de la isla. No asumas que existe `land.png`: verifica los archivos de imagen disponibles y sigue el orden real de renderizado en `index.html`, `style.css` y `game.js`, incluidos los fondos CSS, las llamadas a `fillRect` y los PNG.

Respeta estas restricciones:

- Conserva el agua azul (`AGUA`, `#2980b9`) y la tierra jugable.
- No cambies colisiones, hitboxes, coordenadas, dimensiones, escalas ni la apariencia propia de la isla.
- No elimines un relleno de tierra si es la superficie jugable, ni edites un PNG sin identificar primero sus píxeles transparentes y opacos.
- No hagas cambios especulativos. Si no encuentras una capa blanca independiente en este repositorio, informa los archivos y líneas revisados y qué recurso o información falta.

Primero entrega el diagnóstico con la ruta y las líneas exactas que producen el cuadrado. Solo si identificas una capa blanca independiente, propón el cambio mínimo para quitar esa capa y conservar el agua y la isla. Si haces un cambio autorizado, verifica sintaxis y revisa el diff para confirmar que no alteraste las restricciones anteriores.
