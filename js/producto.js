import { T, $, $$, money, byId, catName, fotoDe, esc, off, transfer, stockTotal, comboDe, precioCombo, card, tablaGuia, addToCart, opcionesEnvio, precioEnvio, track } from './base.js';
import { openChat, ask, setProducto } from './asistente.js';

const p = byId(new URLSearchParams(location.search).get('id')) || T.productos[0];
setProducto(p);
document.title = `${p.nombre} · Coirón`;
$('meta[name="description"]').content = `${p.descripcion} ${money(p.precio)} en ${T.cuotasSinInteres} cuotas sin interés.`;
track('view_item', [{ id: p.id }]);

$('[data-crumbs]').innerHTML = `<a href="index.html">Inicio</a><span>/</span><a href="index.html?cat=${p.categoria}#tienda">${catName(p.categoria)}</a><span>/</span><span aria-current="page">${esc(p.nombre)}</span>`;

/* ---------- Galería: se desliza con el dedo, con miniaturas y contador ---------- */
{
  const g = $('[data-gallery]');
  const n = p.fotos;
  const fotos = Array.from({ length: n }, (_, i) => fotoDe(p, i + 1));
  const pct = off(p);
  g.innerHTML = `
    <div class="gallery__main">
      <div class="gallery__track" data-track ${n > 1 ? 'tabindex="0" role="group" aria-label="Fotos del producto"' : ''}>
        ${fotos.map((f, i) => `<img src="${f}" alt="${esc(p.nombre)}${n > 1 ? `, foto ${i + 1} de ${n}` : ''}" width="1024" height="1024" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} />`).join('')}
      </div>
      ${pct || p.badge ? `<span class="badge${pct ? ' badge--sale' : ''}">${pct ? `${pct}% off` : p.badge}</span>` : ''}
      ${n > 1 ? `<span class="gallery__count" data-n aria-hidden="true">1/${n}</span>` : ''}
    </div>
    ${n > 1 ? `<div class="gallery__thumbs">${fotos.map((f, i) => `<button type="button" data-i="${i}" aria-label="Ver foto ${i + 1}" ${i ? '' : 'aria-current="true"'}><img src="${f}" alt="" width="96" height="96" /></button>`).join('')}</div>` : ''}`;
  const tr = $('[data-track]', g);
  if (n > 1) {
    const marcar = () => {
      const i = Math.round(tr.scrollLeft / tr.clientWidth);
      $('[data-n]', g).textContent = `${i + 1}/${n}`;
      $$('[data-i]', g).forEach((b, k) => (k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
    };
    tr.addEventListener('scroll', () => requestAnimationFrame(marcar), { passive: true });
    g.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) tr.scrollTo({ left: +b.dataset.i * tr.clientWidth }); });
  }
}

/* ---------- Datos y precio ---------- */
$('[data-name]').textContent = p.nombre;
$('[data-desc]').textContent = p.descripcion;
const res = T.resenas.filter((r) => r.producto === p.id);
if (res.length) $('[data-rating]').innerHTML = `<a href="#opiniones"><span aria-hidden="true">${'★'.repeat(res[0].estrellas)}${'☆'.repeat(5 - res[0].estrellas)}</span> ${res[0].estrellas} de 5, ${res.length} ${res.length === 1 ? 'reseña' : 'reseñas'}</a>`;
$('[data-price]').innerHTML = `
  <p class="price price--lg"><b>${money(p.precio)}</b>${p.precioAnterior ? `<s>${money(p.precioAnterior)}</s>` : ''}</p>
  ${p.motivo ? `<p class="pdp__motivo">${off(p)}% off. ${esc(p.motivo)}.</p>` : ''}
  <p><b>${money(transfer(p.precio))}</b> por transferencia, 10% off</p>
  <p><b>${T.cuotasSinInteres} cuotas sin interés</b> de ${money(p.precio / T.cuotasSinInteres)}</p>`;
$('[data-color]').textContent = p.color;
$('[data-guia-btn]').dataset.guia = p.guia;
$('[data-where]').innerHTML = T.alturas.map((a) => `<li class="${p.terreno.includes(a.id) ? 'is-on' : ''}" style="--h:${Math.round(((a.metros - 780) / 1240) * 100)}%">${a.nombre}${p.terreno.includes(a.id) ? '<span class="sr-only">: recomendado</span>' : '<span class="sr-only">: no es lo ideal</span>'}</li>`).join('');

$('[data-acordeon]').innerHTML = [
  ['Características', `<ul>${p.detalles.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>`, true],
  ['Materiales y cuidados', `<p>${esc(p.material)}</p><p>${esc(p.cuidados)}</p>`],
  ['Talles y medidas', tablaGuia(p.guia)],
  ['Cambios, devoluciones y garantía', '<p>Tenés 30 días para cambiarlo y el primer cambio no se paga. Si te arrepentís, podés devolverlo dentro de los 10 días de recibirlo y te reintegramos todo. La garantía por fallas de fabricación es de 6 meses.</p><p><a href="ayuda.html#cambios">Ver cómo se hace</a></p>'],
].map(([t, h, open]) => `<details ${open ? 'open' : ''}><summary>${t}</summary><div>${h}</div></details>`).join('');

/* ---------- Talle, cantidad y compra ---------- */
let talle = null;
let qty = 1;
const sizes = $('[data-sizes]');
const stockMsg = $('[data-stock]');
const err = $('[data-size-error]');
const botones = $$('[data-add]');
const entradas = Object.entries(p.talles);
sizes.innerHTML = entradas.map(([t, s]) => `<button type="button" class="size" data-size="${esc(t)}" ${s ? '' : 'disabled'} aria-pressed="false">${esc(t)}${s ? '' : '<span class="sr-only"> sin stock</span>'}</button>`).join('');
const pintarQty = () => {
  $('[data-qty-value]').textContent = qty;
  $('[data-qty="-1"]').disabled = qty === 1;
  $('[data-qty="1"]').disabled = !!talle && qty >= p.talles[talle];
};
const elegir = (t) => {
  talle = t;
  qty = Math.min(qty, p.talles[t]);
  pintarQty();
  $$('.size', sizes).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.size === t)));
  const s = p.talles[t];
  stockMsg.textContent = s === 1 ? 'Queda 1 unidad' : s <= 3 ? `Quedan ${s} unidades` : `Hay stock, ${s} unidades`;
  stockMsg.classList.toggle('is-low', s <= 3);
  err.hidden = true;
  $('[data-bar-size]').textContent = `Talle ${t}`;
};
sizes.addEventListener('click', (e) => { const b = e.target.closest('.size'); if (b && !b.disabled) elegir(b.dataset.size); });
const hay = entradas.filter(([, s]) => s);
if (hay.length === 1) elegir(hay[0][0]);
if (!hay.length) { stockMsg.textContent = 'Sin stock por ahora.'; botones.forEach((b) => { b.disabled = true; }); }
pintarQty();
$$('[data-qty]').forEach((b) => b.addEventListener('click', () => {
  qty = Math.max(1, Math.min(talle ? p.talles[talle] : 9, qty + +b.dataset.qty));
  pintarQty();
}));
botones.forEach((b) => b.addEventListener('click', () => {
  if (!talle) {
    err.hidden = false;
    sizes.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    $('.size:not(:disabled)', sizes).focus({ preventScroll: true });
    return;
  }
  addToCart(p.id, talle, qty);
}));

/* Barra de compra en celular: visible mientras el botón principal no está en pantalla */
$('[data-bar-price]').textContent = money(p.precio);
new IntersectionObserver(([x]) => {
  $('[data-bar]').classList.toggle('is-on', !x.isIntersecting);
  document.body.classList.toggle('con-barra', !x.isIntersecting);
}).observe($('[data-buy-main]'));

/* ---------- Envío ---------- */
$('[data-ship]').addEventListener('submit', (e) => {
  e.preventDefault();
  const cp = e.target.cp.value.trim();
  const out = $('[data-ship-options]');
  out.hidden = false;
  out.innerHTML = /^\d{4}$/.test(cp)
    ? opcionesEnvio(cp, p.precio).map((o) => `<li><span><b>${o.n}</b>${o.d}</span><b>${precioEnvio(o)}</b></li>`).join('')
    : '<li class="ship__err">Ingresá un código postal de 4 números.</li>';
});
$('[data-ask]').addEventListener('click', () => { openChat(); setTimeout(() => ask(`¿Qué talle de ${p.nombre} me conviene?`), 200); });

/* ---------- Comprá junto con, opiniones y relacionados ---------- */
const a = comboDe(p.id);
if (a && a.items.every((id) => stockTotal(byId(id)))) {
  const { sin, con } = precioCombo(a);
  const items = [p.id, ...a.items.filter((x) => x !== p.id)];
  $('[data-junto]').innerHTML = `
    <div class="junto__items">${items.map((id) => `<a href="producto.html?id=${id}" ${id === p.id ? 'aria-current="page"' : ''}><img src="${fotoDe(byId(id))}" alt="" width="1024" height="1024" loading="lazy" /><b>${id === p.id ? 'Este producto' : esc(byId(id).nombre)}</b><span>${money(byId(id).precio)}</span></a>`).join('')}</div>
    <div class="junto__buy"><h3>${a.combo}</h3><p class="subida__price"><b>${money(con)}</b> <s>${money(sin)}</s></p><p>15% off llevando los tres. ${T.motivoCombo}</p>
    <button type="button" class="btn btn--accent" data-combo-id="${a.id}">Llevar los tres</button></div>`;
} else $('[data-junto-sec]').hidden = true;

$('[data-opiniones]').hidden = !res.length;
$('[data-opiniones-lista]').innerHTML = res.map((r) => `<li><p class="review__stars" role="img" aria-label="${r.estrellas} de 5 estrellas">${'★'.repeat(r.estrellas)}${'☆'.repeat(5 - r.estrellas)}</p><p>"${r.texto}"</p><p class="review__who">${r.autor}</p></li>`).join('');

const otros = T.productos.filter((x) => x.id !== p.id && !a?.items.includes(x.id));
$('[data-relacionados]').innerHTML = [...otros.filter((x) => x.categoria === p.categoria), ...otros.filter((x) => x.categoria !== p.categoria && x.terreno.some((t) => p.terreno.includes(t))), ...otros]
  .filter((x, i, l) => l.indexOf(x) === i).slice(0, 4).map(card).join('');
