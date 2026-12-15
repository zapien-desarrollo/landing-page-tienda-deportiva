# Demo · Tienda de trail running (Coirón)

Demo de portfolio de Zapien: una tienda online de trail running con estética de montaña
patagónica, para mostrar cómo queda una tienda hecha por nosotros. Coirón es una marca ficticia; productos, precios, stock, envíos y
reseñas son de ejemplo. El carrito y la compra funcionan como simulación: no
se cobra ni se envía nada.

## Stack

Sitio estático sin build. Usa módulos de JavaScript, así que hace falta un servidor (abrir el archivo
con doble clic no alcanza):

```bash
npx serve .
```

| Archivo | Qué tiene |
|---|---|
| `data.js` | Productos, combos, guías de talles, reseñas, preguntas, cupones y contacto |
| `js/base.js` | Lo común a todas las páginas: encabezado, pie, carrito, descuentos, buscador, tarjetas |
| `js/asistente.js` | El chat |
| `js/inicio.js`, `producto.js`, `compra.js`, `ayuda.js` | Uno por página |
| `styles.css` | Estilos |

## Marca

- **Colores** (apagados, de bajo contraste): niebla `#e8e7e1` de fondo, basalto `#2f342e` para
  el texto, musgo `#56634d` en los botones, liquen `#a7af98`, estepa `#b49a6c` como acento y
  óxido `#9a5a3e` para las ofertas.
- **Tipografías:** Bricolage Grotesque en los títulos, Public Sans en el texto.
- **Elemento propio:** "¿Hasta dónde subís?", un perfil de montaña en el que se elige una altura y
  muestra qué llevar. Cada altura es también un combo. El borde de los banners repite esa silueta.

## Qué muestra

Sigue `../GUIA_ESTANDAR_DISENO_DE_TIENDAS.md`.

- **Inicio:** 4 banners, beneficios, categorías, más vendidos, perfil con combos, tienda con filtros
  (talle, precio, terreno, color), historia, reseñas y preguntas. El aviso de primera compra aparece
  una sola vez, al pasar la tienda y después de 12 segundos.
- **Buscador:** entiende errores de tipeo ("zapatila") y sugiere productos si no encuentra nada.
- **Ficha** (`producto.html?id=zapatillas-huella`): galería, talles con stock, envío por código postal,
  desplegables, combo, reseñas y barra de compra fija en celular.
- **Carrito y compra** (`compra.html`): cupón `PRIMERA10`, combos 15%, 8% desde 4 productos. Se aplica
  solo el descuento más conveniente; el 10% por transferencia se suma siempre. La compra es simulada:
  no envía ni guarda datos personales.
- **Ayuda** (`ayuda.html`): envíos, cambios, talles, seguimiento, arrepentimiento, términos y privacidad,
  con textos de ejemplo.
- **Medición:** los eventos (`view_item`, `add_to_cart`, `begin_checkout`, `purchase`, `search`) quedan en
  `dataLayer`, sin ninguna cuenta conectada.

Los links del menú (`index.html?cat=…#tienda`) filtran sin recargar y bajan directo a la tienda.

## Imágenes

Las fotos publicadas (con modelos) se generaron con Higgsfield (Marketing Studio), con prompts en
`../generar-fotos/demos.json` y `../generar-fotos/coiron-fotos.json`. Las fotos 2 y 3 usan la principal
como referencia (`refs`) para que el producto salga igual. Cada producto dice cuántas tiene en `fotos`. Antes se generaban con `scripts/generar-imagenes.mjs`, con Cloudflare Workers AI (gratis, con tope
diario) o con la API de imágenes de ElevenLabs (pide plan Pro o superior):

- Catálogo (`images/productos/`): `@cf/black-forest-labs/flux-2-klein-4b`, todas con el
  mismo prompt base para que se vean parejas; solo cambia el producto.
- Banners (`images/banners/`): `@cf/black-forest-labs/flux-2-dev` a 1344×768 (con tamaños
  más grandes deja media imagen vacía).

```bash
CF_ACCOUNT_ID=... CF_API_TOKEN=... node scripts/generar-imagenes.mjs              # las que falten
CF_ACCOUNT_ID=... CF_API_TOKEN=... node scripts/generar-imagenes.mjs zapatillas-huella   # solo esa
```

Genera de a una con pausa (el plan gratis tiene límite de velocidad) y no rehace las que ya
existen. Después se pasan a WebP (el comando está en el script).
