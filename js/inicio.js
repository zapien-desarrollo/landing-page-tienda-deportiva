import { T, $, $$, money, byId, fotoDe, card, buscar, precioCombo, toggleMenu, usarCupon } from './base.js';
import './asistente.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Carrusel: desplazamiento nativo; los botones solo lo mueven ---------- */
{
  const root = $('[data-carousel]');
  const trackEl = $('[data-track]', root);
  const slides = [...trackEl.children];
  const dots = $('[data-dots]', root);
  const status = $('[data-status]', root);
  const [prev, next] = $$('[data-dir]', root);
  let destino = null;
  let quieto = 0;
  dots.innerHTML = slides.map((s, i) => `<button type="button" aria-label="Ver: ${s.dataset.nombre}" data-i="${i}"></button>`).join('');
  const actual = () => Math.round(trackEl.scrollLeft / trackEl.clientWidth);
  const marcar = (i) => [...dots.children].forEach((d, k) => (k === i ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
  const ir = (i) => {
    destino = Math.max(0, Math.min(slides.length - 1, i));
    marcar(destino);
    trackEl.scrollTo({ left: destino * trackEl.clientWidth, behavior: reduce ? 'instant' : 'smooth' });
  };
  const asentar = (avisar) => {
    const i = actual();
    destino = null;
    marcar(i);
    // Si el botón con foco se desactiva, el foco pasa al otro
    if (i === 0 && document.activeElement === prev) next.focus();
    if (i === slides.length - 1 && document.activeElement === next) prev.focus();
    prev.disabled = i === 0;
    next.disabled = i === slides.length - 1;
    // Solo el banner visible recibe foco con el teclado
    slides.forEach((s, k) => { s.inert = k !== i; });
    if (avisar && i !== quieto) status.textContent = `Banner ${i + 1} de ${slides.length}: ${slides[i].dataset.nombre}`;
    quieto = i;
  };
  prev.addEventListener('click', () => ir((destino ?? actual()) - 1));
  next.addEventListener('click', () => ir((destino ?? actual()) + 1));
  dots.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) ir(+b.dataset.i); });
  let raf = 0;
  trackEl.addEventListener('scroll', () => {
    if (destino !== null || raf) return;
    raf = requestAnimationFrame(() => { raf = 0; marcar(actual()); });
  }, { passive: true });
  if ('onscrollend' in window) trackEl.addEventListener('scrollend', () => asentar(true));
  else { let t; trackEl.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => asentar(true), 140); }, { passive: true }); }
  addEventListener('resize', () => { trackEl.scrollTo({ left: quieto * trackEl.clientWidth, behavior: 'instant' }); });
  asentar(false);
}

/* ---------- Categorías y más vendidos ---------- */
$('[data-categorias]').innerHTML = T.categorias.map((c) => `
  <a class="cat" href="index.html?cat=${c.id}#tienda">
    <img src="${c.img}" alt="" width="1024" height="1024" loading="lazy" />
    <span class="cat__text"><b>${c.nombre}</b><span>${c.bajada}</span></span>
  </a>`).join('');
$('[data-destacados]').innerHTML = T.productos.filter((p) => p.badge === 'Más vendido').slice(0, 4).map(card).join('');

/* ---------- ¿Hasta dónde subís? El perfil muestra qué llevar en cada altura ---------- */
{
  const root = $('[data-subida]');
  const botones = $('[data-alturas]', root);
  botones.innerHTML = T.alturas.map((a) => `
    <button type="button" class="stop" style="--x:${a.x}%;--y:${((a.metros - 780) / 1240) * 68 + 14}%" data-id="${a.id}" aria-pressed="false">
      <span class="stop__name">${a.nombre}</span><span class="stop__m">${a.metros.toLocaleString('es-AR')} m</span><i aria-hidden="true"></i>
    </button>`).join('');
  const elegir = (id) => {
    const a = T.alturas.find((x) => x.id === id);
    $$('.stop', botones).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
    root.style.setProperty('--hasta', `${a.x}%`);
    const { sin, con } = precioCombo(a);
    $('[data-panel]', root).innerHTML = `
      <div class="subida__text">
        <h3>${a.combo}</h3>
        <p>${a.texto}</p>
        <p class="subida__price"><b>${money(con)}</b> <s>${money(sin)}</s></p>
        <p class="subida__why">15% off llevando los tres. ${T.motivoCombo}</p>
        <button type="button" class="btn btn--accent" data-combo-id="${a.id}">Llevar los tres</button>
        <button type="button" class="link-btn" data-ver-terreno="${a.id}">Ver todo para ${['valle', 'bosque'].includes(a.id) ? 'el' : 'la'} ${a.nombre.toLowerCase()}</button>
      </div>
      <ul class="subida__items">${a.items.map((i) => {
        const p = byId(i);
        return `<li><a href="producto.html?id=${i}"><img src="${fotoDe(p)}" alt="" width="1024" height="1024" loading="lazy" /><b>${p.nombre}</b><span>${money(p.precio)}</span></a></li>`;
      }).join('')}</ul>`;
  };
  botones.addEventListener('click', (e) => { const b = e.target.closest('.stop'); if (b) elegir(b.dataset.id); });
  elegir('bosque');
}

/* ---------- Tienda: categoría, búsqueda y filtros ---------- */
const params = new URLSearchParams(location.search);
const state = { cat: params.get('cat') || '', q: params.get('q') || '' };
const orden = $('[data-filter-orden]');
const form = $('[data-filtros]');
const PRECIOS = [['0-70000', 'Hasta $70.000'], ['70000-120000', '$70.000 a $120.000'], ['120000-9999999', 'Más de $120.000']];
const ordenTalle = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const check = (name, value, label, extra = '') => `<label class="check"><input type="checkbox" name="${name}" value="${value}" />${extra}<span>${label}</span></label>`;

const armarFiltros = () => {
  // Los talles que se ofrecen dependen de la categoría elegida
  const base = T.productos.filter((p) => !state.cat || state.cat === 'ofertas' || p.categoria === state.cat);
  const de = (g) => [...new Set(base.filter((p) => p.guia === g).flatMap((p) => Object.keys(p.talles)))];
  const calzado = de('calzado');
  const ropa = de('ropa').sort((a, b) => ordenTalle.indexOf(a) - ordenTalle.indexOf(b));
  const talle = (t) => `<label class="pill"><input type="checkbox" name="talle" value="${t}" /><span>${t}</span></label>`;
  form.innerHTML = `
    ${ropa.length || calzado.length ? `<fieldset><legend>Talle</legend>
      ${ropa.length ? `<div class="pills">${ropa.map(talle).join('')}</div>` : ''}
      ${calzado.length ? `<div class="pills">${calzado.map(talle).join('')}</div>` : ''}</fieldset>` : ''}
    <fieldset><legend>Precio</legend>${PRECIOS.map(([v, l]) => check('precio', v, l)).join('')}</fieldset>
    <fieldset><legend>Terreno</legend>${T.alturas.map((a) => check('terreno', a.id, a.nombre)).join('')}</fieldset>
    <fieldset><legend>Color</legend>${Object.entries(T.tonos).map(([k, [n, hex]]) => check('tono', k, n, `<i style="background:${hex}" aria-hidden="true"></i>`)).join('')}</fieldset>
    <button type="reset" class="link-btn">Limpiar filtros</button>`;
};
const chips = $$('[data-filter-cat] .chip');
const aplicar = () => {
  chips.forEach((c) => {
    const on = c.dataset.value === state.cat;
    c.classList.toggle('is-active', on);
    c.setAttribute('aria-pressed', String(on));
  });
  const f = new FormData(form);
  const [talle, precio, terreno, tono] = ['talle', 'precio', 'terreno', 'tono'].map((k) => f.getAll(k));
  const base = state.q ? buscar(state.q) : T.productos;
  let list = base.filter((p) =>
    (!state.cat || (state.cat === 'ofertas' ? p.precioAnterior : p.categoria === state.cat))
    && (!talle.length || talle.some((t) => p.talles[t]))
    && (!precio.length || precio.some((r) => { const [a, b] = r.split('-').map(Number); return p.precio >= a && p.precio < b; }))
    && (!terreno.length || terreno.some((t) => p.terreno.includes(t)))
    && (!tono.length || tono.includes(p.tono)));
  if (orden.value === 'precio-asc') list = [...list].sort((a, b) => a.precio - b.precio);
  if (orden.value === 'precio-desc') list = [...list].sort((a, b) => b.precio - a.precio);
  if (orden.value === 'nombre') list = [...list].sort((a, b) => a.nombre.localeCompare(b.nombre));
  $('[data-catalogo]').innerHTML = list.map(card).join('');
  $('[data-count]').textContent = `${list.length} ${list.length === 1 ? 'producto' : 'productos'}`;
  const n = talle.length + precio.length + terreno.length + tono.length;
  $('[data-filtros-n]').textContent = n ? ` (${n})` : '';
  $('[data-empty]').hidden = !!list.length;
  $('[data-busqueda]').hidden = !state.q;
  $('[data-busqueda] span').textContent = `Resultados para "${state.q}"`;
};
const cambiar = ({ cat = '', q = '' }) => { state.cat = cat; state.q = q; armarFiltros(); aplicar(); };
const url = () => {
  const p = new URLSearchParams();
  if (state.cat) p.set('cat', state.cat);
  if (state.q) p.set('q', state.q);
  const s = p.toString();
  return `${location.pathname}${s ? `?${s}` : ''}#tienda`;
};
chips.forEach((c) => c.addEventListener('click', () => { cambiar({ cat: c.dataset.value, q: state.q }); history.replaceState(null, '', url()); }));
form.addEventListener('change', aplicar);
form.addEventListener('reset', () => requestAnimationFrame(aplicar));
orden.addEventListener('change', aplicar);
document.addEventListener('click', (e) => { if (e.target.closest('[data-clear]')) { cambiar({}); history.replaceState(null, '', url()); } });
cambiar(state);

// En pantallas grandes los filtros quedan abiertos al costado; en celular se despliegan
const ancho = matchMedia('(min-width: 1025px)');
const caja = $('[data-filtros-caja]');
const ajustar = () => { caja.open = ancho.matches; };
ancho.addEventListener('change', ajustar);
ajustar();

// Los links a la tienda filtran sin recargar y bajan directo desde donde estás
const aTienda = (suave) => $('#tienda').scrollIntoView({ behavior: suave && !reduce ? 'smooth' : 'instant' });
const limpia = (p) => p.replace(/index(\.html)?$/, '');
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-ver-terreno]');
  if (t) {
    cambiar({});
    $(`[name="terreno"][value="${t.dataset.verTerreno}"]`, form).checked = true;
    aplicar();
    aTienda(true);
    return;
  }
  const a = e.target.closest('a[href]');
  if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.target) return;
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || limpia(u.pathname) !== limpia(location.pathname) || u.hash !== '#tienda') return;
  e.preventDefault();
  cambiar({ cat: u.searchParams.get('cat') || '', q: u.searchParams.get('q') || '' });
  history.pushState(null, '', url());
  toggleMenu(false);
  aTienda(true);
});
addEventListener('popstate', () => {
  const p = new URLSearchParams(location.search);
  cambiar({ cat: p.get('cat') || '', q: p.get('q') || '' });
});
if (location.hash === '#tienda') requestAnimationFrame(() => aTienda(false));

/* ---------- Reseñas y preguntas ---------- */
$('[data-resenas]').innerHTML = T.resenas.map((r) => `
  <li class="review"><a href="producto.html?id=${r.producto}"><img src="${fotoDe(byId(r.producto))}" alt="" width="72" height="72" loading="lazy" /></a>
    <div><p class="review__stars" role="img" aria-label="${r.estrellas} de 5 estrellas">${'★'.repeat(r.estrellas)}${'☆'.repeat(5 - r.estrellas)}</p>
    <p>"${r.texto}"</p><p class="review__who">${r.autor}, ${byId(r.producto).nombre}</p></div></li>`).join('');
$('[data-preguntas]').innerHTML = T.preguntas.map(([q, a]) => `<details name="faq"><summary>${q}</summary><p>${a}</p></details>`).join('');

/* ---------- Primera compra: aparece recién cuando ya miraste la tienda, una sola vez ---------- */
{
  const box = $('[data-primera]');
  const KEY = 'coiron-primera';
  let visto = false;
  try { visto = !!localStorage.getItem(KEY); } catch { /* sin almacenamiento */ }
  const cerrar = () => { box.hidden = true; try { localStorage.setItem(KEY, '1'); } catch { /* sin almacenamiento */ } };
  if (!visto) {
    const desde = performance.now();
    const io = new IntersectionObserver((es) => {
      if (!es.some((x) => x.isIntersecting) || performance.now() - desde < 12000 || document.querySelector('dialog[open], .chat.is-open')) return;
      box.hidden = false;
      io.disconnect();
    });
    // Si entró directo a la tienda por un link, se espera a que baje hasta la historia
    io.observe($('[data-tras-tienda]'));
  }
  $('[data-primera-cerrar]').addEventListener('click', cerrar);
  $('form', box).addEventListener('submit', (e) => {
    e.preventDefault();
    usarCupon('PRIMERA10');
    $('[data-primera-cuerpo]').innerHTML = '<h2>Tu código es PRIMERA10</h2><p role="status">Ya lo dejamos puesto en tu carrito. Como es una demo, tu contacto no se guardó.</p>';
    try { localStorage.setItem(KEY, '1'); } catch { /* sin almacenamiento */ }
  });
}
