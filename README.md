# Demo · Tienda de trail running (Coirón)

Demo de portfolio de Zapien: una tienda online de trail running con estética de montaña
patagónica, para mostrar cómo queda una tienda hecha por nosotros. Coirón es una marca ficticia; productos, precios, stock, envíos y
reseñas son de ejemplo. El carrito funciona, pero "Finalizar compra", la guía de talles y el
asistente no envían nada: muestran un aviso de demo.

## Stack

Sitio estático sin build: `index.html`, `producto.html`, `styles.css`, `main.js`, `data.js`.

```bash
npx serve .
```

## Marca

- **Colores** (apagados, de bajo contraste): niebla `#e8e7e1` de fondo, basalto `#2f342e` para
  el texto, musgo `#56634d` en los botones, liquen `#a7af98`, estepa `#b49a6c` como acento y
  óxido `#9a5a3e` para las ofertas.
- **Tipografías:** Bricolage Grotesque en los títulos, Public Sans en el texto.
- **Elemento propio:** el borde de abajo del hero es el perfil de altimetría del sendero, con
  la salida, el refugio y la cumbre marcados.

## Qué muestra

Pensado para mostrar lo que incluyen los planes de Zapien:

- **Inicio:** banner, beneficios (envío gratis, cuotas, cambios), categorías, lo más vendido,
  banner de las zapatillas, tienda con filtros (categoría y orden), historia de la marca y reseñas.
- **Ficha** (`producto.html?id=zapatillas-huella`): talles con stock (los agotados quedan tachados y
  avisa cuando quedan pocas unidades), cuotas, precio por transferencia, cálculo de envío por
  código postal y productos relacionados.
- **Carrito:** se guarda en el navegador, respeta el stock por talle y muestra cuánto falta
  para el envío gratis.
- **Asistente 24 hs:** simula la "vendedora automática" del plan Tienda Automática. Responde
  con los datos del catálogo (stock por talle, envíos, pagos, cambios, ofertas) y manda al
  cliente a la ficha a pagar. Las respuestas están armadas a mano; en una tienda real es IA.

Los productos se cargan en `data.js`.

Los links del menú y de las categorías (`index.html?cat=…#tienda`) filtran la tienda sin recargar
la página y bajan directo a ella; desde la ficha, al llegar al inicio aparece directo en la tienda.

## Imágenes

Las fotos publicadas (con modelos) se generaron con Higgsfield (Marketing Studio), con prompts en
`../generar-fotos/demos.json`. Antes se generaban con `scripts/generar-imagenes.mjs`, con Cloudflare Workers AI (gratis, con tope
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
existen. Después se pasan a WebP (el comando está en el script). Mientras falta una foto, la tienda muestra el nombre del producto en su lugar.
