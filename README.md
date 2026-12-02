# PixelsPowFARM

> **REGLA DE ORO PARA AGENTES DE IA:** CUALQUIER AGENTE DE IA (Copilot, Claude, Cursor, etc.) que trabaje en este repositorio DEBE respetar las reglas documentadas en este README. No se permite modificar la lógica de colisiones, el sistema Snap to Grid ni las dimensiones de los sprites sin autorización explícita del dueño del proyecto.
> **REGLA INMUTABLE DE CARTEL Y PNG:** Todo agente de IA DEBE mantener el cartel de expansión (tipo `77`) cargado, visible y funcional para la siguiente expansión disponible; ninguna actualización puede eliminarlo ni romper su renderizado o interacción. Ningún archivo PNG puede dañarse, sustituirse, borrarse ni cambiarse de ruta. También deben preservarse en el código su `src`, máscara/huella, recorte, dimensiones y escala configurados; cualquier cambio requiere autorización explícita del dueño del proyecto.

PixelsPowFARM es un juego de granja en navegador. La escena se dibuja en un canvas 2D; la interfaz HTML y CSS contiene el HUD, los paneles y los modales.

## Arquitectura actual

- `index.html`: estructura de la interfaz y carga `game.js` como módulo ES.
- `game.js`: estado del juego, ciclo de renderizado, controles, interacción con el canvas, validación de objetos y guardado local.
- `inventario.js`: reglas puras de capacidad global y apilamiento/migración de cofres.
- `colocacion.js`: geometría sin dependencias del DOM para máscaras, comprobación de terreno y solapamientos, movimiento, selección y snap de parcelas.
- `data/`: definiciones de cultivos, árboles, animales, recetas, estaciones, expansiones, habilidades, minas, misiones y NFT.
- `assets/`: sprites PNG del juego.
- `style.css`: presentación de la interfaz.
- `tests/`: pruebas unitarias para capacidad/apilamiento del inventario y geometría, colocación, movimiento, colisiones y snap.

El progreso se guarda localmente en el navegador. No hay un paso de compilación configurado: sirve la raíz del repositorio por HTTP para que el navegador pueda cargar los módulos y recursos.

```sh
python3 -m http.server 8000
```

Abre `http://localhost:8000`. Para ejecutar las pruebas:

```sh
node --test
```

## A) Reglas de colisión — INMUTABLES

Las colisiones y la validez del terreno se resuelven mediante `revisarColocacion` y las máscaras de `colocacion.js`. Las máscaras representan los píxeles opacos de los PNG; las zonas transparentes no producen colisión. Una posición se rechaza si invade agua, se solapa con una entidad o no se dispone de una máscara necesaria para validarla.

- Las parcelas se validan contra otras parcelas mediante sus cajas de colisión. En las interacciones con otros tipos de entidad se usan las máscaras PNG.
- El granjero es una entidad libre. Al moverlo con la herramienta «Mover», su posición se valida contra parcelas, edificios, objetos y animales; no se puede dejar superpuesto o atravesando esas entidades. El juego no implementa un sistema independiente de caminar o pathfinding.
- Cada animal usa sus dimensiones y máscara PNG propias. Tanto su colocación como su movimiento se validan contra el terreno, las parcelas, los objetos y los demás animales.
- Si una entidad define una máscara de apoyo separada, esa máscara determina qué parte debe quedar sobre tierra; la máscara visual completa continúa participando en los solapamientos.
- El terreno válido son las zonas de tierra desbloqueadas. Los huecos entre ellas son agua.
- El movimiento solo actualiza la posición cuando la validación del destino es satisfactoria.

**No cambies estas reglas ni sus dimensiones sin autorización explícita. Cualquier cambio futuro relacionado con colisiones debe pasar todas las pruebas unitarias existentes ejecutando `node --test`.**

## B) Colocación de parcelas — Snap to Grid magnético

`snapParcelaToGrid` compara los centros de la parcela que se coloca y sus vecinas, selecciona como referencia la parcela más cercana y elige el destino cardinal más próximo. Ajusta la parcela a uno de sus cuatro lados —arriba, abajo, izquierda o derecha— con **1 px exacto de separación**.

La tolerancia configurada es de **8 px**. En la implementación, el snap se habilita cuando la diferencia entre centros en cada eje es estrictamente menor que la media de las dimensiones de ambas parcelas más esos 8 px. Por tanto, esos 8 px son el margen magnético añadido a la distancia entre centros correspondiente al tamaño de las parcelas; no son la distancia centro-a-centro total.

El ajuste se aplica al colocar o soltar la parcela (`mouseup/drop`), nunca mientras sigue la posición del cursor durante el arrastre.

## C) Feedback visual de validación

Mientras una parcela está seleccionada para mover, el renderizado muestra sobre ella un rectángulo punteado de validación:

- Verde (`rgba(0, 255, 0, 0.8)`) si `revisarColocacion` acepta la posición.
- Rojo (`rgba(255, 0, 0, 0.8)`) si la rechaza.
- El borde usa `ctx.setLineDash([4, 4])` y `ctx.lineWidth = 2`.
- Inmediatamente después de `ctx.strokeRect(...)` se ejecuta `ctx.setLineDash([])` para no dejar el patrón punteado activo para otros dibujos.

El borde solo se dibuja mientras la parcela está en estado de movimiento; al dejar ese estado, desaparece. No requiere animaciones ni efectos de brillo.

## D) ADN visual del juego

Estilo oficial: **Pixel art de 16 bits suavizado** (no realista), con **proporciones chibi regordetas**.

- **Estilo:** pixel art de 16 bits suavizado, no realista. Proporciones chibi regordetas.
- **Contorno:** contorno grueso marrón oscuro (`#3b2314`).
- **Texturas:** colores sólidos con sombreado simple en bloques (cel-shading). Evitar brillos metálicos complejos o vetas de madera fotorrealistas.
- **Perspectiva:** vista 2.5D frontal, con fondo blanco puro (`#FFFFFF`) para recorte.

No cambies las dimensiones ni la escala de los sprites existentes sin autorización explícita.

Cualquier nuevo sprite que se genere DEBE seguir este estilo para mantener la coherencia visual.

## Regla de cambios

Antes de cambiar una regla protegida, solicita autorización explícita al dueño del proyecto. Mantén sincronizados el código, las pruebas y esta documentación; las colisiones solo se consideran válidas si pasan `node --test`.

## E) Regla de precarga de PNG — OBLIGATORIA

Esta regla debe respetarse sagradamente.

```text
REGLA: precarga_png_obligatoria
CUANDO: se agrega, renombra o elimina un archivo .png dentro de assets/
ENTONCES: actualizar la lista ASSETS_PNG en data/assets.js
SI NO: el PNG no se precarga y la pantalla de carga no espera por él.
VERIFICAR: cada ruta de ASSETS_PNG existe en assets/ y todo PNG de assets/ aparece en ASSETS_PNG.
```

Si agregas un PNG nuevo a `assets/`, hay que añadirlo también a esa lista. Si no, no se precargará.

### Reglas de Carga de Assets (Inmutables)

El sistema de carga de imágenes está diseñado para garantizar que el juego nunca se inicie con assets faltantes o corruptos. Cualquier agente de IA o desarrollador debe respetar las siguientes reglas:

- **Bloqueo de Inicio:** El juego NO se muestra hasta que todos los PNG han cargado y se han decodificado correctamente.
- **Sin Límite de Tiempo:** Se ha eliminado el límite de 15 segundos de espera. La carga puede tardar lo que necesite.
- **Reintentos:** Si una imagen falla al cargar, el sistema realiza hasta 4 reintentos automáticos.
- **Fallo Crítico:** Si una imagen falla tras los 4 reintentos, la pantalla de carga muestra cuántos assets fallaron y pide al usuario recargar con F5. El juego no se abre bajo ninguna circunstancia para evitar errores visuales y de lógica.
- **Recarga (F5):** Al recargar la página, la pantalla de carga se muestra siempre (definida en el HTML) hasta que el proceso de carga finalice.

## F) Cofres de almacenamiento

El cofre de madera se fabrica en la mesa de carpintería, se equipa desde la mochila/hotbar y se coloca como objeto libre. Su sprite usa la medición de máscara existente para validar el terreno, colisiones y selección; no se alteran las reglas geométricas. Cada cofre conserva cuatro espacios apilables (hasta 99 unidades del mismo ítem por espacio), identificados por el ID estable del objeto y guardados junto con la partida local. Al hacer clic en un cofre se abre la interfaz para guardar unidades desde la mochila (el botón **Guardar**, que libera espacio en la mochila) o pasarlas de vuelta a la mochila con el botón con icono de mochila 🎒, solo si hay espacio disponible. Los cofres no se equipan en la hotbar.

## G) Capacidad del inventario

El inventario general tiene una capacidad global de 100 unidades; cada unidad ocupa un 1 %. La hotbar conserva sus cinco espacios independientes. La mochila se organiza en cuatro pestañas (Semillas, Recursos, Animales y Equipo) y cada ítem aparece una sola vez. Las adquisiciones que superen el límite se rechazan sin consumir monedas, productos pendientes, plantas maduras ni energía de recolección.
