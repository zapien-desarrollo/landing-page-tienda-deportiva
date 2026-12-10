# Demo · Tienda de ropa deportiva (TRAZO)

Demo de portfolio de Zapien: una tienda online de ropa deportiva para mostrar cómo queda una
tienda hecha por nosotros. TRAZO es una marca ficticia; productos, precios, stock, envíos y
reseñas son de ejemplo. El carrito funciona, pero "Finalizar compra", la guía de talles y el
asistente no envían nada: muestran un aviso de demo.

## Stack

Sitio estático sin build: `index.html`, `producto.html`, `styles.css`, `main.js`, `data.js`.

```bash
npx serve .
```

## Qué muestra

Pensado para mostrar lo que incluyen los planes de Zapien:

- **Inicio:** banner, beneficios (envío gratis, cuotas, cambios), categorías, lo más vendido,
  banner de colección, tienda con filtros (categoría, para quién, orden) y reseñas.
- **Ficha** (`producto.html?id=calza-core`): talles con stock (los agotados quedan tachados y
  avisa cuando quedan pocas unidades), cuotas, precio por transferencia, cálculo de envío por
  código postal y productos relacionados.
- **Carrito:** se guarda en el navegador, respeta el stock por talle y muestra cuánto falta
  para el envío gratis.
- **Asistente 24 hs:** simula la "vendedora automática" del plan Tienda Automática. Responde
  con los datos del catálogo (stock por talle, envíos, pagos, cambios, ofertas) y manda al
  cliente a la ficha a pagar. Las respuestas están armadas a mano; en una tienda real es IA.

Los productos se cargan en `data.js`.

## Imágenes

Generadas con Cloudflare Workers AI con `scripts/generar-imagenes.mjs`:

- Catálogo (`images/productos/`): `@cf/black-forest-labs/flux-2-klein-4b`, todas con el
  mismo prompt base para que se vean parejas; solo cambia el producto.
- Banners (`images/banners/`): `@cf/black-forest-labs/flux-2-dev` a 1344×768 (con tamaños
  más grandes deja media imagen vacía).

```bash
CF_ACCOUNT_ID=... CF_API_TOKEN=... node scripts/generar-imagenes.mjs              # las que falten
CF_ACCOUNT_ID=... CF_API_TOKEN=... node scripts/generar-imagenes.mjs calza-core   # solo esa
```

Genera de a una con pausa (el plan gratis tiene límite de velocidad) y no rehace las que ya
existen. Después se pasan a WebP (el comando está en el script). Mientras falta una foto, la tienda muestra el nombre del producto en su lugar.
