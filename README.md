# Mamona's — El sabor del Llano

Rediseño frontend de Asadero Bar Mamona's (Guamal, Meta). Sitio estático HTML5, CSS3 y JavaScript Vanilla, sin dependencias activas externas ni instalación de Node para ejecutarlo. Conserva el contenido, los enlaces comerciales, el carrusel y las fotografías originales.

## Ejecutar en local

Extrae el ZIP, abre una terminal en la carpeta `asadero-bar-mamonas` (donde está `index.html`) y ejecuta:

```bash
python3 -m http.server 8000
```

En Windows, si `python3` no está disponible, usa `py -m http.server 8000` o `python -m http.server 8000`. Abre http://localhost:8000/ y http://localhost:8000/menu.html. También puedes abrir la carpeta con VS Code y usar Live Server. Usa un servidor local para que las rutas absolutas funcionen. Para detenerlo, Ctrl+C.

## Publicar en Firebase Hosting

La configuración `firebase.json` y `.firebaserc` del original se mantienen. Desde la raíz, si tienes Firebase CLI y acceso al proyecto:

```bash
firebase login
firebase deploy --only hosting --project asaderobar-mamonas
```

Esto publica en el proyecto real; realiza primero la revisión local. El rediseño no se ha desplegado.

## Dirección artística

Carbón, cobre y marfil, tipografía editorial serif, fotografías de platos y composición asimétrica en portada. El fondo `images/fondo.jpg` queda en una capa fija independiente; el sombreado es localizado, no sustituye la foto. La carta conserva sus dos imágenes y permite ampliarlas en un diálogo nativo. La versión móvil usa una navegación desplegable y CTA de ancho completo.

## Capas y animación

| Capa | Implementación |
|---|---|
| 0 | `.scene`, fotografía original (`.scene-photo`) |
| 1 dentro de scene | `.scene-light`, iluminación localizada |
| 2 | `#ambient-fx`, brasas ascendentes y destellos Canvas |
| 3 | `main` y footer, contenido |
| 4 | navegación sticky |
| 8 | `#celebration-fx`, confeti al pulsar un pedido por WhatsApp |
| Top layer nativa | diálogo de carta ampliada, foco y Escape |

Los lienzos tienen `pointer-events:none` y son hermanos del contenido. No se sitúan dentro de un elemento transformado ni usan z-index negativo. El confeti no espera ni intercepta la apertura de WhatsApp; representa la pulsación, no una confirmación de pedido. Las brasas se ven en áreas donde no hay tarjetas opacas; el confeti se superpone al contenido. La ambientación de parrilla reemplaza la idea de lluvia literal por chispas cálidas. Las animaciones de entrada y scroll reveal no dependen de Animate.css. Los efectos se pueden desactivar en el footer, respetan `prefers-reduced-motion`, se detienen cuando la pestaña está oculta y limitan la resolución de Canvas y la cantidad de partículas en móvil.

## Archivos modificados

- `index.html`: portada, navegación, tarjetas, testimonios, contacto y footer.
- `menu.html`: carta, ampliación accesible, navegación y contacto.
- `404.html`: identidad visual coherente y regreso a inicio.
- `css/styles.css`: sistema visual, responsive y arquitectura de capas.
- `js/scripts.js`: navegación, carrusel, diálogo y efectos.
- `README.md`: instrucciones y controles de calidad.

El Bootstrap local antiguo se conserva como archivo de compatibilidad, pero no se carga. Se retiraron las referencias activas a Bootstrap CDN, Animate.css, Font Awesome y Google Fonts; se usan SVG en línea y fuentes del sistema. Los archivos de imágenes (13), SEO, verificación, licencia y configuración de Hosting se conservaron. Se omitió `.git` en este ZIP de distribución; úsalo sobre una copia de tu repositorio si quieres conservar el historial.

## Control de calidad realizado

- Comparación byte a byte: las 13 imágenes originales son idénticas.
- Comparación de enlaces externos originales: 14 en inicio y 9 en menú conservados (incluidos pedidos, teléfono, redes y créditos).
- `node --check js/scripts.js`: correcto.
- Chromium headless: inicio y menú en 1440×900, 768×1024, 390×844 y 320×640; sin desbordamiento horizontal; navegación móvil, carrusel (anterior, siguiente, selección directa), ampliación de carta, Escape y retorno del foco, botón de ambiente, Canvas ambiental y de celebración con píxeles no transparentes; comprobación de z-index y pointer-events.
- Preferencia de movimiento reducido y página 404 comprobadas. Sin excepciones JavaScript durante los recorridos.

Limitación del entorno: Chromium bloqueó la navegación directa a URL locales y a archivos. Las pruebas se realizaron con el HTML/CSS/JS del proyecto cargados en Chromium y las imágenes originales incorporadas como datos en el documento de prueba; no fue una prueba HTTP real. Se bloqueó la navegación externa durante la prueba de confeti para no enviar pedidos. Pendientes: prueba HTTP real en tu equipo, WhatsApp/teléfono reales, Firebase desplegado, Safari/Firefox y auditoría Lighthouse. El menú sigue siendo una carta en imágenes (sin transcripción accesible de los precios; debe validarla el restaurante). No se certifica WCAG ni puntuación de rendimiento.
