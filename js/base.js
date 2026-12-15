/* Lo común a todas las páginas: encabezado, pie, carrito, buscador, combos y avisos. */
export const T = window.TIENDA;
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const money = (n) => '$' + Math.round(n).toLocaleString('es-AR');
export const byId = (id) => T.productos.find((p) => p.id === id);
export const stockTotal = (p) => Object.values(p.talles).reduce((a, b) => a + b, 0);
export const catName = (id) => T.categorias.find((c) => c.id === id)?.nombre || '';
export const fotoDe = (p, n = 1) => `images/productos/${p.id}${n > 1 ? `-${n}` : ''}.webp`;
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
export const off = (p) => (p.precioAnterior ? Math.round((1 - p.precio / p.precioAnterior) * 100) : 0);
export const transfer = (n) => n * (1 - T.descuentoTransferencia);
export const comboDe = (id) => T.alturas.find((a) => a.items.includes(id));
const ZAPIEN = '<a href="https://zapien-desarrollo.vercel.app" target="_blank" rel="noopener">Zapien</a>';
const ICON = {
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  buscar: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  bolsa: '<path d="M5 8h14l-1.2 11.1a2 2 0 0 1-2 1.9H8.2a2 2 0 0 1-2-1.9z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  cerrar: '<path d="M6 6l12 12M18 6 6 18"/>',
};
export const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;

/* ---------- Medición: deja los eventos listos en dataLayer, sin ninguna cuenta conectada ---------- */
export const track = (event, items = [], extra = {}) => {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event,
    ecommerce: {
      currency: 'ARS',
      value: Math.round(items.reduce((s, i) => s + byId(i.id).precio * (i.qty || 1), 0)),
      items: items.map((i) => ({ item_id: i.id, item_name: byId(i.id).nombre, item_category: catName(byId(i.id).categoria), item_variant: i.talle, price: byId(i.id).precio, quantity: i.qty || 1 })),
      ...extra,
    },
  });
};

/* ---------- Encabezado y pie ---------- */
const promos = [`Envío gratis desde ${money(T.envioGratisDesde)}`, `${T.cuotasSinInteres} cuotas sin interés`, '10% off pagando por transferencia', 'Cambios gratis por 30 días'];
$('[data-header]').innerHTML = `
  <div class="demo-bar">Tienda de demostración hecha por ${ZAPIEN}. Los productos no están a la venta.</div>
  <div class="promo-bar" role="region" aria-label="Beneficios"><div class="promo-bar__track">
    ${promos.map((p) => `<span>${p}</span>`).join('')}${promos.map((p) => `<span class="dup" aria-hidden="true">${p}</span>`).join('')}
  </div></div>
  <header class="header"><div class="header__inner">
    <button class="icon-btn header__menu" type="button" aria-label="Menú" aria-expanded="false" aria-controls="menu">${icon('menu')}</button>
    <a class="logo" href="index.html" aria-label="Coirón, inicio">Coirón</a>
    <nav class="nav" id="menu" aria-label="Categorías">
      ${T.categorias.map((c) => `<a href="index.html?cat=${c.id}#tienda">${c.nombre}</a>`).join('')}
      <a class="nav__sale" href="index.html?cat=ofertas#tienda">Ofertas</a>
    </nav>
    <button class="search-btn" type="button" data-open-search>${icon('buscar')}<span>Buscar</span></button>
    <button class="icon-btn cart-btn" type="button" aria-label="Abrir carrito" data-open-cart>${icon('bolsa')}<span class="cart-btn__count" data-cart-count hidden>0</span></button>
  </div></header>`;

const c = T.contacto;
$('[data-footer]').innerHTML = `
  <div class="footer__inner wrap">
    <div>
      <p class="logo logo--light">Coirón</p>
      <p class="footer__text">Trail running desde Bariloche. Zapatillas, ropa y equipo para correr en la montaña.</p>
      <ul class="footer__social">
        ${['Instagram', 'Facebook', 'TikTok'].map((r) => `<li><a href="#" data-demo>${r}</a></li>`).join('')}
      </ul>
    </div>
    <div>
      <h3>Contacto</h3>
      <ul>
        <li><a href="#" data-demo>WhatsApp ${c.telefono}</a></li>
        <li><a href="#" data-demo>${c.email}</a></li>
        <li>${c.direccion}</li>
        <li>${c.horario}</li>
      </ul>
    </div>
    <div>
      <h3>Ayuda</h3>
      <ul>
        <li><a href="ayuda.html#envios">Envíos y entregas</a></li>
        <li><a href="ayuda.html#cambios">Cambios y garantía</a></li>
        <li><a href="ayuda.html#talles">Guía de talles</a></li>
        <li><a href="ayuda.html#seguimiento">Seguir un pedido</a></li>
        <li><a href="ayuda.html#terminos">Términos y condiciones</a></li>
        <li><a href="ayuda.html#privacidad">Privacidad</a></li>
      </ul>
    </div>
    <div>
      <h3>Medios de pago</h3>
      <ul class="pay-list">${['Visa', 'Mastercard', 'Amex', 'Cabal', 'Naranja X', 'Mercado Pago', 'Transferencia'].map((m) => `<li>${m}</li>`).join('')}</ul>
      <a class="btn btn--outline-light btn--sm" href="ayuda.html#arrepentimiento">Botón de arrepentimiento</a>
    </div>
  </div>
  <div class="footer__legal wrap">
    <p>Coirón S.R.L. (ejemplo), CUIT 30-00000000-0. ${c.direccion}.<br>Demo de tienda online hecha por ${ZAPIEN}. Coirón es una marca ficticia.</p>
    <a class="data-fiscal" href="#" data-demo>Data Fiscal<span>Acá va el QR de ARCA</span></a>
  </div>`;

/* ---------- Ventanas ---------- */
const shell = document.createElement('div');
shell.innerHTML = `
  <dialog class="drawer" data-drawer closedby="any" aria-labelledby="cart-title">
    <header class="drawer__head"><h2 id="cart-title">Tu carrito</h2><button type="button" class="icon-btn" data-close aria-label="Cerrar carrito">${icon('cerrar')}</button></header>
    <div class="drawer__ship" data-free-ship></div>
    <ul class="drawer__items" data-cart-items></ul>
    <p class="drawer__empty" data-cart-empty>Tu carrito está vacío. <a href="index.html#tienda">Ver la tienda</a></p>
    <footer class="drawer__foot" data-cart-foot>
      <div data-cupon></div>
      <div data-cart-totales></div>
      <a class="btn btn--accent btn--block" href="compra.html">Iniciar compra</a>
      <button type="button" class="link-btn drawer__keep" data-close>Seguir comprando</button>
    </footer>
  </dialog>

  <dialog class="search" data-search closedby="any" aria-label="Buscar productos">
    <form class="search__form" data-search-form role="search">
      ${icon('buscar')}
      <input type="search" name="q" placeholder="Zapatillas, abrigo, bastones…" aria-label="Qué buscás" autocomplete="off" enterkeyhint="search" autofocus />
      <button type="button" class="icon-btn" data-close aria-label="Cerrar buscador">${icon('cerrar')}</button>
    </form>
    <p class="search__msg" data-search-msg role="status"></p>
    <ul class="search__list" data-search-list></ul>
  </dialog>

  <dialog class="modal" data-combo closedby="any" aria-labelledby="combo-title"><form data-combo-form></form></dialog>

  <dialog class="modal" data-modal closedby="any" aria-labelledby="modal-title">
    <h2 id="modal-title"></h2><div data-modal-body></div>
    <button type="button" class="btn btn--dark btn--block" data-close>Entendido</button>
  </dialog>

  <p class="toast" data-toast role="status" hidden></p>`;
document.body.append(shell);

document.addEventListener('click', (e) => {
  if (e.target.closest('[data-close]')) e.target.closest('dialog')?.close();
  // Respaldo para navegadores sin closedby: tocar afuera también cierra
  else if (e.target.matches?.('dialog[open]')) {
    const r = e.target.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.target.close();
  }
});

export const showModal = (title, html) => {
  $('#modal-title').textContent = title;
  $('[data-modal-body]').innerHTML = html;
  $('[data-modal]').showModal();
};
export const demoModal = () => showModal('Esto es una tienda de demostración',
  `<p>En una tienda real, este enlace lleva a los datos del negocio. Esta demo la hizo ${ZAPIEN} para mostrar cómo puede quedar la tuya.</p>`);
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-demo]')) { e.preventDefault(); demoModal(); }
  const g = e.target.closest('[data-guia]');
  if (g) showModal('Guía de talles', tablaGuia(g.dataset.guia));
});
export const tablaGuia = (id) => {
  const g = T.guias[id];
  return `<p>${g.texto}</p><table class="tabla"><thead><tr>${g.columnas.map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead>
    <tbody>${g.filas.map(([a, ...r]) => `<tr><th scope="row">${a}</th>${r.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
};

let toastTimer;
export const toast = (msg) => {
  const t = $('[data-toast]');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2800);
};

/* ---------- Menú móvil ---------- */
const menu = $('#menu');
const menuBtn = $('.header__menu');
export const toggleMenu = (open) => { menu.classList.toggle('is-open', open); menuBtn.setAttribute('aria-expanded', String(open)); };
menuBtn.addEventListener('click', () => toggleMenu(!menu.classList.contains('is-open')));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggleMenu(false); });

/* ---------- Carrito (se guarda en el navegador) ---------- */
const KEY = 'coiron-carrito';
const KEY_CUPON = 'coiron-cupon';
const leer = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };
export let cart = leer(KEY, []).filter((i) => byId(i.id)?.talles[i.talle]);
let cupon = leer(KEY_CUPON, '');
if (!T.cupones[cupon]) cupon = '';

/* Calcula todos los descuentos posibles y se queda con el mejor */
export const totales = () => {
  const sub = cart.reduce((s, i) => s + byId(i.id).precio * i.qty, 0);
  const lista = cart.reduce((s, i) => s + (byId(i.id).precioAnterior || byId(i.id).precio) * i.qty, 0);
  const unidades = cart.reduce((s, i) => s + i.qty, 0);
  const cant = (id) => cart.filter((i) => i.id === id).reduce((s, i) => s + i.qty, 0);
  const posibles = [];
  const combos = T.alturas.map((a) => ({ a, n: Math.min(...a.items.map(cant)) })).filter((x) => x.n);
  if (combos.length) posibles.push({ tipo: 'combo', texto: `Combo ${combos.map((x) => x.a.combo).join(' y ')}`, monto: combos.reduce((s, { a, n }) => s + n * a.descuento * a.items.reduce((t, id) => t + byId(id).precio, 0), 0) });
  if (unidades >= T.cantidad.minimo) posibles.push({ tipo: 'cantidad', texto: `Llevás ${unidades} productos`, monto: sub * T.cantidad.descuento });
  if (cupon) posibles.push({ tipo: 'cupon', texto: `Cupón ${cupon}`, monto: sub * T.cupones[cupon].descuento });
  const desc = posibles.sort((a, b) => b.monto - a.monto)[0] || null;
  const total = sub - (desc?.monto || 0);
  return { sub, lista, unidades, desc, total, cupon, gratis: total >= T.envioGratisDesde };
};
export const filasTotales = (t) => `
  <p class="drawer__row drawer__row--muted"><span>Subtotal</span><span>${money(t.sub)}</span></p>
  ${t.desc ? `<p class="drawer__row drawer__row--ok"><span>${esc(t.desc.texto)}</span><span>−${money(t.desc.monto)}</span></p>` : ''}`;

const renderCart = () => {
  const t = totales();
  $$('[data-cart-count]').forEach((el) => { el.textContent = t.unidades; el.hidden = !t.unidades; });
  $('[data-open-cart]').setAttribute('aria-label', t.unidades ? `Abrir carrito, ${t.unidades} ${t.unidades === 1 ? 'producto' : 'productos'}` : 'Abrir carrito');
  $('[data-cart-items]').innerHTML = cart.map((i, idx) => {
    const p = byId(i.id);
    return `<li class="line">
      <a class="line__img" href="producto.html?id=${p.id}"><img src="${fotoDe(p)}" alt="" width="80" height="80" /></a>
      <div class="line__info">
        <a class="line__name" href="producto.html?id=${p.id}">${esc(p.nombre)}</a>
        <p class="line__meta">Talle ${esc(i.talle)}</p>
        <div class="qty qty--sm">
          <button type="button" data-line="${idx}" data-delta="-1" aria-label="Restar uno" ${i.qty === 1 ? 'disabled' : ''}>−</button>
          <output>${i.qty}</output>
          <button type="button" data-line="${idx}" data-delta="1" aria-label="Sumar uno" ${i.qty >= p.talles[i.talle] ? 'disabled' : ''}>+</button>
        </div>
      </div>
      <div class="line__end"><b>${money(p.precio * i.qty)}</b><button type="button" class="link-btn" data-remove="${idx}" aria-label="Quitar ${esc(p.nombre)}">Quitar</button></div>
    </li>`;
  }).join('');
  $('[data-cart-empty]').hidden = !!cart.length;
  $('[data-cart-foot]').hidden = !cart.length;
  $('[data-cart-totales]').innerHTML = `${filasTotales(t)}
    <p class="drawer__row"><span>Total</span><b>${money(t.total)}</b></p>
    <p class="drawer__row drawer__row--muted"><span>${T.cuotasSinInteres} cuotas sin interés de</span><span>${money(t.total / T.cuotasSinInteres)}</span></p>
    <p class="drawer__row drawer__row--muted"><span>Por transferencia</span><span>${money(transfer(t.total))}</span></p>`;

  // Lo que falta para el envío gratis y para el próximo descuento
  const falta = T.envioGratisDesde - t.total;
  const incompleto = T.alturas.map((a) => ({ a, f: a.items.filter((id) => !cart.some((i) => i.id === id)) })).find((x) => x.f.length === 1);
  const free = $('[data-free-ship]');
  free.hidden = !cart.length;
  free.innerHTML = `
    <p>${falta > 0 ? `Te faltan <b>${money(falta)}</b> para el envío gratis` : '<b>Tenés envío gratis</b>'}</p>
    <div class="bar"><span style="width:${Math.min(100, (t.total / T.envioGratisDesde) * 100)}%"></span></div>
    ${incompleto ? `<p class="drawer__tip">Sumá <a href="producto.html?id=${incompleto.f[0]}">${esc(byId(incompleto.f[0]).nombre)}</a> y llevás el combo con 15% off.</p>` : ''}`;
  document.dispatchEvent(new CustomEvent('carrito'));
};

/* El cupón se puede cargar en el carrito y en la compra */
const textoCupon = () => {
  const t = totales();
  if (!cupon) return '';
  return t.desc && t.desc.tipo !== 'cupon' ? `Guardamos ${cupon}, pero ya tenés un descuento mejor.` : `Cupón ${cupon} aplicado: ${T.cupones[cupon].descuento * 100}% off.`;
};
export const montarCupon = (root, id) => {
  root.innerHTML = `<details class="cupon" ${cupon ? 'open' : ''}><summary>Tengo un cupón</summary>
    <form class="cupon__row"><label class="sr-only" for="${id}">Código del cupón</label>
    <input id="${id}" name="codigo" placeholder="Código" autocomplete="off" autocapitalize="characters" value="${cupon}" /><button class="btn btn--outline btn--sm">Aplicar</button></form>
    <p class="cupon__msg" role="status"></p></details>`;
  const msg = $('.cupon__msg', root);
  const pintar = () => { msg.textContent = textoCupon(); msg.classList.remove('is-error'); };
  pintar();
  document.addEventListener('carrito', () => { if (!msg.classList.contains('is-error')) pintar(); });
  $('form', root).addEventListener('submit', (e) => {
    e.preventDefault();
    const codigo = e.target.codigo.value.trim().toUpperCase();
    if (codigo && !T.cupones[codigo]) { msg.textContent = 'Ese código no existe o está vencido. Revisá cómo lo escribiste.'; msg.classList.add('is-error'); return; }
    msg.classList.remove('is-error');
    usarCupon(codigo);
  });
};
export const usarCupon = (codigo) => { cupon = codigo; guardar(KEY_CUPON, cupon); renderCart(); };
const save = () => { guardar(KEY, cart); renderCart(); };
export const vaciar = () => { cart = []; cupon = ''; guardar(KEY_CUPON, ''); save(); };

const sumar = (id, talle, qty) => {
  const p = byId(id);
  const ya = cart.find((i) => i.id === id && i.talle === talle);
  const suma = Math.min(qty, (p.talles[talle] ?? 0) - (ya?.qty || 0));
  if (suma <= 0) return false;
  if (ya) ya.qty += suma; else cart.push({ id, talle, qty: suma });
  track('add_to_cart', [{ id, talle, qty: suma }]);
  return true;
};
const drawer = $('[data-drawer]');
export const addToCart = (id, talle, qty = 1) => {
  if (!sumar(id, talle, qty)) { toast(`No queda más stock de ${byId(id).nombre} en talle ${talle}`); return false; }
  save();
  if (!drawer.open) drawer.showModal();
  return true;
};
$('[data-cart-items]').addEventListener('click', (e) => {
  const d = e.target.closest('[data-delta]');
  const r = e.target.closest('[data-remove]');
  if (d) {
    const line = cart[+d.dataset.line];
    line.qty = Math.max(1, Math.min(byId(line.id).talles[line.talle], line.qty + +d.dataset.delta));
  } else if (r) cart.splice(+r.dataset.remove, 1);
  else return;
  save();
});
$('[data-open-cart]').addEventListener('click', () => drawer.showModal());
// Al tocar un enlace dentro de una ventana (por ejemplo, "Ver la tienda"), la ventana se cierra
document.addEventListener('click', (e) => { if (e.target.closest('dialog a[href]:not([target])')) e.target.closest('dialog').close(); });

/* ---------- Combos: se elige el talle de cada producto y van juntos al carrito ---------- */
export const precioCombo = (a) => {
  const sin = a.items.reduce((s, id) => s + byId(id).precio, 0);
  return { sin, con: sin * (1 - a.descuento) };
};
const comboDlg = $('[data-combo]');
export const abrirCombo = (a) => {
  const { sin, con } = precioCombo(a);
  const form = $('[data-combo-form]');
  form.innerHTML = `<h2 id="combo-title">${a.combo}</h2><p>Elegí el talle de cada uno.</p>
    <ul class="combo-list">${a.items.map((id) => {
      const p = byId(id);
      const con = Object.entries(p.talles).filter(([, s]) => s);
      return `<li><img src="${fotoDe(p)}" alt="" width="64" height="64" /><label for="c-${id}">${esc(p.nombre)}</label>
        <select id="c-${id}" name="${id}" required>${con.length > 1 ? '<option value="">Talle</option>' : ''}${con.map(([t]) => `<option>${esc(t)}</option>`).join('')}</select></li>`;
    }).join('')}</ul>
    <p class="combo-total"><s>${money(sin)}</s> <b>${money(con)}</b></p>
    <button class="btn btn--accent btn--block">Agregar los ${a.items.length} al carrito</button>
    <button type="button" class="link-btn combo-no" data-close>Ahora no</button>`;
  form.onsubmit = (e) => {
    e.preventDefault();
    const faltan = a.items.filter((id) => !sumar(id, form.elements[id].value, 1));
    save();
    comboDlg.close();
    if (faltan.length) toast(`No queda más stock de ${faltan.map((id) => byId(id).nombre).join(' y ')} en ese talle`);
    else drawer.showModal();
  };
  comboDlg.showModal();
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-combo-id]');
  if (b) abrirCombo(T.alturas.find((a) => a.id === b.dataset.comboId));
});

/* ---------- Tarjeta de producto ---------- */
export const card = (p) => {
  const total = stockTotal(p);
  const pct = off(p);
  const badge = !total ? 'Sin stock' : pct ? `${pct}% off` : p.badge || '';
  return `
    <article class="card${total ? '' : ' is-out'}">
      <div class="card__media">
        <img src="${fotoDe(p)}" alt="" width="1024" height="1024" loading="lazy" decoding="async" />
        ${p.fotos > 1 ? `<img class="card__alt" src="${fotoDe(p, 2)}" alt="" width="1024" height="1024" loading="lazy" decoding="async" />` : ''}
        ${badge ? `<span class="badge${pct ? ' badge--sale' : ''}">${badge}</span>` : ''}
      </div>
      <div class="card__body">
        <h3 class="card__name"><a href="producto.html?id=${p.id}">${esc(p.nombre)}</a></h3>
        <p class="price"><b>${money(p.precio)}</b>${p.precioAnterior ? `<s>${money(p.precioAnterior)}</s>` : ''}</p>
        <p class="card__transfer"><b>${money(transfer(p.precio))}</b> por transferencia</p>
        <p class="card__cuotas">${T.cuotasSinInteres} cuotas sin interés de ${money(p.precio / T.cuotasSinInteres)}</p>
        ${p.motivo ? `<p class="card__motivo">${esc(p.motivo)}</p>` : ''}
        ${total && total <= 6 ? `<p class="card__motivo">Quedan ${total}</p>` : ''}
      </div>
    </article>`;
};

/* ---------- Buscador: entiende errores de tipeo ---------- */
const SINONIMOS = {
  'zapatillas-huella': 'calzado barro running trail montaña', 'zapatillas-baqueano': 'calzado running trail ultra larga distancia',
  'chaleco-hidratacion': 'agua caramañola', 'mochila-travesia': 'bolso backpack', 'bastones-plegables': 'palos trekking carbono',
  'campera-temporal': 'impermeable lluvia abrigo', 'rompevientos-cerro': 'campera liviana viento', 'polar-lenga': 'buzo segunda capa abrigo frio',
  'remera-merino': 'camiseta primera capa lana', 'calza-termica': 'pantalon frio', 'short-trail': 'pantalon corto calza', 'medias-trail': 'calcetines soquetes lana',
};
const distancia = (a, b) => {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = row;
  }
  return prev[b.length];
};
const indice = T.productos.map((p) => ({ p, palabras: norm(`${p.nombre} ${catName(p.categoria)} ${p.color} ${p.terreno.join(' ')} ${SINONIMOS[p.id] || ''}`).split(/[^a-z0-9]+/).filter((w) => w.length > 1) }));
const puntos = (q, w) => {
  if (w === q) return 4;
  if (w.startsWith(q) || (q.length > 3 && q.startsWith(w) && w.length > 3)) return 3;
  if (q.length < 4) return 0;
  const tol = q.length > 7 ? 2 : 1;
  // compara también contra el comienzo de la palabra, para lo que todavía se está escribiendo
  return Math.min(distancia(q, w), distancia(q, w.slice(0, q.length))) <= tol ? 1.5 : 0;
};
export const buscar = (texto) => {
  const qs = norm(texto).split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !['de', 'para', 'la', 'el', 'los', 'las', 'con', 'en', 'un', 'una'].includes(w));
  if (!qs.length) return [];
  return indice.map(({ p, palabras }) => {
    const s = qs.map((q) => Math.max(0, ...palabras.map((w) => puntos(q, w))));
    return { p, s: s.every(Boolean) ? s.reduce((a, b) => a + b, 0) : 0 };
  }).filter((x) => x.s).sort((a, b) => b.s - a.s).map((x) => x.p);
};
const masVendidos = T.productos.filter((p) => p.badge === 'Más vendido');
const searchDlg = $('[data-search]');
const filaBusqueda = (p) => `<li><a href="producto.html?id=${p.id}"><img src="${fotoDe(p)}" alt="" width="56" height="56" /><span><b>${esc(p.nombre)}</b>${catName(p.categoria)}</span><span class="search__price">${money(p.precio)}</span></a></li>`;
const renderSearch = (q) => {
  const r = buscar(q);
  const limpio = q.trim();
  $('[data-search-msg]').textContent = limpio.length < 2 ? 'Lo más buscado' : r.length ? `${r.length} ${r.length === 1 ? 'resultado' : 'resultados'}` : `No encontramos "${limpio}". Quizás te sirva:`;
  $('[data-search-list]').innerHTML = (r.length ? r : masVendidos).slice(0, 6).map(filaBusqueda).join('');
};
$('[data-open-search]').addEventListener('click', () => { renderSearch($('[data-search-form]').q.value); searchDlg.showModal(); });
$('[data-search-form]').addEventListener('input', (e) => renderSearch(e.target.value));
$('[data-search-form]').addEventListener('submit', (e) => {
  e.preventDefault();
  const q = e.target.q.value.trim();
  if (!q) return;
  track('search', [], { search_term: q });
  const r = buscar(q);
  if (r.length === 1) location.href = `producto.html?id=${r[0].id}`;
  else location.href = `index.html?q=${encodeURIComponent(q)}#tienda`;
});

/* ---------- Envío por código postal (tarifas de ejemplo) ---------- */
export const opcionesEnvio = (cp, monto) => {
  const gratis = monto >= T.envioGratisDesde;
  const sur = +cp >= 8300 && +cp <= 9499;
  const plazo = sur ? '2 a 4 días hábiles' : '3 a 6 días hábiles';
  return [
    +cp === 8400 && { id: 'moto', n: 'Moto en el día', d: 'Bariloche, comprando antes de las 13', c: 3900 },
    { id: 'domicilio', n: 'Correo a domicilio', d: plazo, c: sur ? 6900 : 8900 },
    { id: 'sucursal', n: 'Retiro en sucursal del correo', d: plazo, c: sur ? 5200 : 6400 },
    { id: 'local', n: 'Retiro en el local', d: 'Centro de Bariloche, en el día', c: 0 },
  ].filter(Boolean).map((o) => ({ ...o, costo: gratis ? 0 : o.c }));
};
export const precioEnvio = (o) => (o.costo ? money(o.costo) : o.c ? `<s>${money(o.c)}</s> Gratis` : 'Gratis');

montarCupon($('[data-cupon]'), 'cupon-carrito');
renderCart();
