(() => {
  'use strict';

  const T = window.TIENDA;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const money = (n) => '$' + Math.round(n).toLocaleString('es-AR');
  const params = new URLSearchParams(location.search);
  const byId = (id) => T.productos.find((p) => p.id === id);
  const stockTotal = (p) => Object.values(p.talles).reduce((a, b) => a + b, 0);
  const catName = (id) => (T.categorias.find((c) => c.id === id) || {}).nombre || '';
  const imgOf = (p) => `images/productos/${p.id}.webp`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  // Si todavía no hay foto, la card muestra un fondo con el nombre en lugar de una imagen rota
  const watchImages = (root = document) => {
    $$('img[data-fallback]', root).forEach((img) => {
      const fail = () => img.closest('[data-media]')?.classList.add('is-missing');
      if (img.complete && !img.naturalWidth && img.getAttribute('src')) fail();
      img.addEventListener('error', fail, { once: true });
    });
  };

  // Banners: si la foto no está, queda el fondo negro en lugar del ícono de imagen rota
  $$('.hero__bg, .feature__bg').forEach((img) => {
    if (img.complete && !img.naturalWidth) img.remove();
    else img.addEventListener('error', () => img.remove(), { once: true });
  });

  /* ---------- Shell: carrito, asistente, aviso de demo ---------- */
  const shell = $('[data-shell]');
  shell.innerHTML = `
    <div class="overlay" data-overlay hidden></div>

    <aside class="drawer" data-drawer aria-label="Carrito" aria-hidden="true">
      <header class="drawer__head">
        <h2>Tu carrito</h2>
        <button type="button" class="icon-btn" data-close-cart aria-label="Cerrar carrito">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
        </button>
      </header>
      <div class="drawer__ship" data-free-ship></div>
      <ul class="drawer__items" data-cart-items></ul>
      <p class="drawer__empty" data-cart-empty>Tu carrito está vacío. <a href="index.html#tienda">Ver la tienda</a></p>
      <footer class="drawer__foot" data-cart-foot>
        <p class="drawer__row"><span>Subtotal</span><b data-cart-subtotal></b></p>
        <p class="drawer__row drawer__row--muted"><span>Pagando por transferencia</span><span data-cart-transfer></span></p>
        <p class="drawer__row drawer__row--muted"><span data-cart-cuotas-label></span><span data-cart-cuotas></span></p>
        <button type="button" class="btn btn--accent btn--block" data-checkout>Finalizar compra</button>
        <button type="button" class="link-btn drawer__keep" data-close-cart>Seguir comprando</button>
      </footer>
    </aside>

    <button type="button" class="chat-fab" data-open-chat aria-label="Abrir asistente">
      <span class="chat-fab__dot" aria-hidden="true"></span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>
      <span class="chat-fab__label">¿Dudas? Te respondo al toque</span>
    </button>

    <section class="chat" data-chat aria-label="Asistente de Coirón" aria-hidden="true">
      <header class="chat__head">
        <div class="chat__avatar" aria-hidden="true">C</div>
        <div>
          <p class="chat__name">Asistente Coirón</p>
          <p class="chat__status">En línea · responde las 24 hs</p>
        </div>
        <button type="button" class="icon-btn" data-close-chat aria-label="Cerrar asistente">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
        </button>
      </header>
      <ol class="chat__log" data-chat-log aria-live="polite"></ol>
      <div class="chat__quick" data-chat-quick></div>
      <form class="chat__form" data-chat-form>
        <input type="text" name="q" placeholder="Escribí tu consulta…" autocomplete="off" aria-label="Tu consulta" />
        <button type="submit" class="icon-btn" aria-label="Enviar">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>
        </button>
      </form>
      <p class="chat__note">Demo del asistente con IA de Zapien: respuestas simuladas.</p>
    </section>

    <dialog class="modal" data-modal>
      <form method="dialog">
        <p class="kicker kicker--dark">Demo</p>
        <h2 data-modal-title>Esto es una tienda de demostración</h2>
        <div data-modal-body></div>
        <button class="btn btn--dark btn--block" value="ok">Entendido</button>
      </form>
    </dialog>

    <p class="toast" data-toast role="status" hidden></p>
  `;

  const overlay = $('[data-overlay]');
  const modal = $('[data-modal]');
  const showModal = (title, html) => {
    $('[data-modal-title]').textContent = title;
    $('[data-modal-body]').innerHTML = html;
    modal.showModal();
  };
  const demoModal = () => showModal('Esto es una tienda de demostración',
    '<p>En una tienda real, acá encontrarías esta información. Esta demo la hizo <a href="https://zapien-desarrollo.vercel.app" target="_blank" rel="noopener">Zapien</a> para mostrar cómo puede quedar la tuya.</p>');
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-demo]')) { e.preventDefault(); demoModal(); }
  });

  let toastTimer;
  const toast = (msg) => {
    const t = $('[data-toast]');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
  };

  /* ---------- Menú móvil ---------- */
  const menuBtn = $('.header__menu');
  const menu = $('#menu');
  menuBtn?.addEventListener('click', () => {
    const open = !menu.classList.contains('is-open');
    menu.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  });

  /* ---------- Paneles laterales (carrito y asistente) ---------- */
  const drawer = $('[data-drawer]');
  const chat = $('[data-chat]');
  const setPanel = (panel, open) => {
    panel.classList.toggle('is-open', open);
    panel.setAttribute('aria-hidden', String(!open));
    overlay.hidden = !(drawer.classList.contains('is-open') || (chat.classList.contains('is-open') && matchMedia('(max-width: 640px)').matches));
    document.body.classList.toggle('no-scroll', !overlay.hidden);
  };
  overlay.addEventListener('click', () => { setPanel(drawer, false); setPanel(chat, false); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (drawer.classList.contains('is-open')) setPanel(drawer, false);
    if (chat.classList.contains('is-open')) setPanel(chat, false);
  });

  /* ---------- Carrito (se guarda en el navegador) ---------- */
  const KEY = 'coiron-carrito';
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch { cart = []; }
  cart = cart.filter((i) => byId(i.id));
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch {} };
  const subtotal = () => cart.reduce((s, i) => s + byId(i.id).precio * i.qty, 0);

  const renderCart = () => {
    const count = cart.reduce((s, i) => s + i.qty, 0);
    $$('[data-cart-count]').forEach((el) => { el.textContent = count; el.hidden = !count; });
    const list = $('[data-cart-items]');
    list.innerHTML = cart.map((i, idx) => {
      const p = byId(i.id);
      return `
        <li class="line">
          <a class="line__img" data-media href="producto.html?id=${p.id}"><img data-fallback src="${imgOf(p)}" alt="" width="80" height="80" /></a>
          <div class="line__info">
            <a class="line__name" href="producto.html?id=${p.id}">${esc(p.nombre)}</a>
            <p class="line__meta">Talle ${esc(i.talle)} · ${esc(p.color)}</p>
            <div class="qty qty--sm">
              <button type="button" data-line="${idx}" data-delta="-1" aria-label="Restar uno">−</button>
              <output>${i.qty}</output>
              <button type="button" data-line="${idx}" data-delta="1" aria-label="Sumar uno">+</button>
            </div>
          </div>
          <div class="line__end">
            <b>${money(p.precio * i.qty)}</b>
            <button type="button" class="link-btn" data-remove="${idx}">Quitar</button>
          </div>
        </li>`;
    }).join('');
    watchImages(list);
    const sub = subtotal();
    $('[data-cart-empty]').hidden = !!cart.length;
    $('[data-cart-foot]').hidden = !cart.length;
    $('[data-cart-subtotal]').textContent = money(sub);
    $('[data-cart-transfer]').textContent = money(sub * (1 - T.descuentoTransferencia));
    $('[data-cart-cuotas-label]').textContent = `${T.cuotasSinInteres} cuotas sin interés de`;
    $('[data-cart-cuotas]').textContent = money(sub / T.cuotasSinInteres);

    // Barra de envío gratis: empuja a sumar un producto más
    const free = $('[data-free-ship]');
    const falta = T.envioGratisDesde - sub;
    const pct = Math.min(100, (sub / T.envioGratisDesde) * 100);
    free.hidden = !cart.length;
    free.innerHTML = falta > 0
      ? `<p>Te faltan <b>${money(falta)}</b> para el <b>envío gratis</b></p><div class="bar"><span style="width:${pct}%"></span></div>`
      : `<p><b>¡Tenés envío gratis!</b></p><div class="bar"><span style="width:100%"></span></div>`;
  };

  const addToCart = (id, talle, qty = 1) => {
    const p = byId(id);
    const ya = cart.find((i) => i.id === id && i.talle === talle);
    const enCarrito = ya ? ya.qty : 0;
    const max = p.talles[talle] ?? 0;
    const suma = Math.min(qty, max - enCarrito);
    if (suma <= 0) { toast(`No hay más stock de ${p.nombre} talle ${talle}`); return false; }
    if (ya) ya.qty += suma; else cart.push({ id, talle, qty: suma });
    save();
    renderCart();
    setPanel(drawer, true);
    return true;
  };

  $('[data-cart-items]').addEventListener('click', (e) => {
    const d = e.target.closest('[data-delta]');
    const r = e.target.closest('[data-remove]');
    if (d) {
      const line = cart[+d.dataset.line];
      const max = byId(line.id).talles[line.talle];
      line.qty = Math.max(1, Math.min(max, line.qty + +d.dataset.delta));
    } else if (r) {
      cart.splice(+r.dataset.remove, 1);
    } else return;
    save();
    renderCart();
  });
  $$('[data-open-cart]').forEach((b) => b.addEventListener('click', () => setPanel(drawer, true)));
  $$('[data-close-cart]').forEach((b) => b.addEventListener('click', () => setPanel(drawer, false)));
  $('[data-checkout]').addEventListener('click', () => {
    const sub = subtotal();
    showModal('Así sigue la compra', `
      <ol class="steps-list">
        <li><b>Datos y envío.</b> El cliente completa su dirección y elige envío a domicilio, a sucursal o retiro.</li>
        <li><b>Pago.</b> Paga con Mercado Pago, tarjeta (hasta ${T.cuotasSinInteres} cuotas sin interés de ${money(sub / T.cuotasSinInteres)}) o transferencia con 10% off.</li>
        <li><b>Listo.</b> El stock se descuenta solo y vos recibís el pedido para prepararlo.</li>
      </ol>
      <p>Es una demo: no se cobra nada. La hizo <a href="https://zapien-desarrollo.vercel.app" target="_blank" rel="noopener">Zapien</a>.</p>`);
  });
  renderCart();

  /* ---------- Cards de producto ---------- */
  const card = (p) => {
    const total = stockTotal(p);
    const off = p.precioAnterior ? Math.round((1 - p.precio / p.precioAnterior) * 100) : 0;
    const badge = !total ? 'Sin stock' : off ? `-${off}%` : p.badge || '';
    return `
      <article class="card${total ? '' : ' is-out'}">
        <a class="card__media" data-media href="producto.html?id=${p.id}" data-name="${esc(p.nombre)}">
          <img data-fallback src="${imgOf(p)}" alt="${esc(p.nombre)}" width="1024" height="1024" loading="lazy" decoding="async" />
          ${badge ? `<span class="badge${off ? ' badge--sale' : ''}">${badge}</span>` : ''}
        </a>
        <div class="card__body">
          <p class="card__cat">${catName(p.categoria)}</p>
          <h3 class="card__name"><a href="producto.html?id=${p.id}">${esc(p.nombre)}</a></h3>
          <div class="price">
            <b>${money(p.precio)}</b>
            ${p.precioAnterior ? `<s>${money(p.precioAnterior)}</s>` : ''}
          </div>
          <p class="card__cuotas">${T.cuotasSinInteres} x ${money(p.precio / T.cuotasSinInteres)} sin interés</p>
          ${total && total <= 6 ? '<p class="card__low">¡Últimas unidades!</p>' : ''}
        </div>
      </article>`;
  };
  const renderGrid = (el, list) => { el.innerHTML = list.map(card).join(''); watchImages(el); };

  /* ---------- Página: inicio ---------- */
  if (document.body.dataset.page === 'inicio') {
    $('[data-categorias]').innerHTML = T.categorias.map((c) => `
      <a class="cat" data-media href="index.html?cat=${c.id}#tienda" data-name="${c.nombre}">
        <img data-fallback src="${c.img}" alt="" width="1024" height="1024" loading="lazy" />
        <span class="cat__text"><b>${c.nombre}</b><span>${c.bajada}</span></span>
      </a>`).join('');
    watchImages($('[data-categorias]'));

    renderGrid($('[data-destacados]'), T.productos.filter((p) => p.badge === 'Más vendido').slice(0, 4));

    const grid = $('[data-catalogo]');
    const chips = $$('[data-filter-cat] .chip');
    const orden = $('[data-filter-orden]');
    const state = { cat: params.get('cat') || '' };

    const apply = () => {
      chips.forEach((c) => {
        const on = c.dataset.value === state.cat;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-pressed', String(on));
      });
      let list = T.productos.filter((p) =>
        (!state.cat || (state.cat === 'ofertas' ? p.precioAnterior : p.categoria === state.cat)));
      if (orden.value === 'precio-asc') list = [...list].sort((a, b) => a.precio - b.precio);
      if (orden.value === 'precio-desc') list = [...list].sort((a, b) => b.precio - a.precio);
      if (orden.value === 'nombre') list = [...list].sort((a, b) => a.nombre.localeCompare(b.nombre));
      renderGrid(grid, list);
      $('[data-count]').textContent = `${list.length} ${list.length === 1 ? 'producto' : 'productos'}`;
      $('[data-empty]').hidden = !!list.length;
    };
    chips.forEach((c) => c.addEventListener('click', () => {
      state.cat = c.dataset.value;
      const url = new URL(location.href);
      if (state.cat) url.searchParams.set('cat', state.cat); else url.searchParams.delete('cat');
      history.replaceState(null, '', url);
      apply();
    }));
    orden.addEventListener('change', apply);
    $('[data-clear]').addEventListener('click', () => { state.cat = ''; apply(); });
    apply();

    // Los links a la tienda (menú, categorías, ofertas) filtran sin recargar la página:
    // así bajan directo desde donde estás, en vez de volver arriba y bajar de nuevo.
    const toTienda = (smooth) => {
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      $('#tienda').scrollIntoView({ behavior: smooth && !reduce ? 'smooth' : 'instant' });
    };
    const samePage = (url) => url.origin === location.origin &&
      url.pathname.replace(/index(\.html)?$/, '') === location.pathname.replace(/index(\.html)?$/, '');
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.target) return;
      const url = new URL(a.href, location.href);
      if (!samePage(url) || url.hash !== '#tienda') return;
      e.preventDefault();
      state.cat = url.searchParams.get('cat') || '';
      history.pushState(null, '', `${location.pathname}${url.search}${url.hash}`);
      apply();
      menu?.classList.remove('is-open');
      menuBtn?.setAttribute('aria-expanded', 'false');
      toTienda(true);
    });
    addEventListener('popstate', () => {
      state.cat = new URLSearchParams(location.search).get('cat') || '';
      apply();
    });
    // Si llegás desde otra página (por ejemplo, la ficha), aparece directo en la tienda
    if (location.hash === '#tienda') requestAnimationFrame(() => toTienda(false));
  }

  /* ---------- Página: producto ---------- */
  let current = null;
  if (document.body.dataset.page === 'producto') {
    current = byId(params.get('id')) || T.productos[0];
    const p = current;
    document.title = `${p.nombre} · Coirón`;
    $('[data-crumbs]').innerHTML = `<a href="index.html">Inicio</a><span>/</span><a href="index.html?cat=${p.categoria}#tienda">${catName(p.categoria)}</a><span>/</span><span aria-current="page">${esc(p.nombre)}</span>`;

    const img = $('[data-pdp-img]');
    img.src = imgOf(p);
    img.alt = p.nombre;
    img.dataset.fallback = '';
    const media = $('.pdp__media');
    media.dataset.media = '';
    media.dataset.name = p.nombre;
    watchImages(media);

    const off = p.precioAnterior ? Math.round((1 - p.precio / p.precioAnterior) * 100) : 0;
    const badge = $('[data-pdp-badge]');
    if (off || p.badge) { badge.textContent = off ? `-${off}%` : p.badge; badge.classList.toggle('badge--sale', !!off); badge.hidden = false; }

    $('[data-pdp-cat]').textContent = catName(p.categoria);
    $('[data-pdp-name]').textContent = p.nombre;
    $('[data-pdp-color]').textContent = `Color: ${p.color}`;
    $('[data-pdp-price]').innerHTML = `<b>${money(p.precio)}</b>${p.precioAnterior ? `<s>${money(p.precioAnterior)}</s>` : ''}`;
    $('[data-pdp-cuotas]').innerHTML = `<b>${T.cuotasSinInteres} cuotas sin interés</b> de ${money(p.precio / T.cuotasSinInteres)}`;
    $('[data-pdp-transfer]').innerHTML = `<b>${money(p.precio * (1 - T.descuentoTransferencia))}</b> pagando por transferencia`;
    $('[data-pdp-desc]').textContent = p.descripcion;
    $('[data-pdp-details]').innerHTML = p.detalles.map((d) => `<li>${esc(d)}</li>`).join('');

    // Talles: los que no tienen stock quedan tachados; al elegir uno se ve cuánto queda
    let talle = null;
    let qty = 1;
    const sizes = $('[data-pdp-sizes]');
    const stockMsg = $('[data-pdp-stock]');
    const qtyOut = $('[data-qty-value]');
    const entradas = Object.entries(p.talles);
    sizes.innerHTML = entradas.map(([t, s]) => `
      <button type="button" class="size" data-size="${esc(t)}" ${s ? '' : 'disabled'} aria-pressed="false">${esc(t)}</button>`).join('');
    const pick = (t) => {
      talle = t;
      qty = 1;
      qtyOut.textContent = qty;
      $$('.size', sizes).forEach((b) => {
        const on = b.dataset.size === t;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      const s = p.talles[t];
      stockMsg.textContent = s <= 3 ? `¡Quedan solo ${s}!` : `Hay stock (${s} unidades)`;
      stockMsg.classList.toggle('is-low', s <= 3);
      $('[data-size-error]').hidden = true;
    };
    sizes.addEventListener('click', (e) => { const b = e.target.closest('.size'); if (b && !b.disabled) pick(b.dataset.size); });
    const disponibles = entradas.filter(([, s]) => s);
    if (disponibles.length === 1) pick(disponibles[0][0]);
    if (!disponibles.length) { stockMsg.textContent = 'Sin stock por ahora.'; $('[data-add]').disabled = true; }

    $$('[data-qty]').forEach((b) => b.addEventListener('click', () => {
      const max = talle ? p.talles[talle] : 1;
      qty = Math.max(1, Math.min(max, qty + +b.dataset.qty));
      qtyOut.textContent = qty;
    }));
    $('[data-add]').addEventListener('click', () => {
      if (!talle) { $('[data-size-error]').hidden = false; return; }
      if (addToCart(p.id, talle, qty)) toast(`Agregaste ${p.nombre} talle ${talle}`);
    });

    // Envío según código postal (tarifas de ejemplo)
    $('[data-ship]').addEventListener('submit', (e) => {
      e.preventDefault();
      const cp = e.target.cp.value.trim();
      const out = $('[data-ship-options]');
      out.hidden = false;
      if (!/^\d{4}$/.test(cp)) { out.innerHTML = '<li class="ship__err">Ingresá un código postal de 4 números.</li>'; return; }
      const gratis = p.precio >= T.envioGratisDesde;
      const amba = +cp < 2000;
      const op = [
        amba && { n: 'Moto en el día', d: 'Comprando antes de las 13 h', c: 4900 },
        { n: 'Correo a domicilio', d: amba ? '2 a 3 días hábiles' : '3 a 6 días hábiles', c: amba ? 6900 : 8900 },
        { n: 'Retiro en sucursal del correo', d: amba ? '2 a 3 días hábiles' : '3 a 6 días hábiles', c: amba ? 5200 : 6400 },
        { n: 'Retiro en el showroom', d: 'Palermo, CABA · lunes a sábado', c: 0 },
      ].filter(Boolean);
      out.innerHTML = op.map((o) => `<li><span><b>${o.n}</b>${o.d}</span><b>${!o.c ? 'Gratis' : gratis ? '<s>' + money(o.c) + '</s> Gratis' : money(o.c)}</b></li>`).join('');
    });

    $('[data-ask]').addEventListener('click', () => {
      openChat();
      setTimeout(() => ask(`¿Qué talle de ${p.nombre} me conviene?`), 200);
    });

    const otros = T.productos.filter((x) => x.id !== p.id);
    const rel = [...otros.filter((x) => x.categoria === p.categoria), ...otros.filter((x) => x.categoria !== p.categoria)].slice(0, 4);
    renderGrid($('[data-relacionados]'), rel);
  }

  /* ---------- Asistente 24 hs (respuestas armadas con el catálogo; en la tienda real es IA) ---------- */
  const log = $('[data-chat-log]');
  const quick = $('[data-chat-quick]');
  let started = false;
  let lastProduct = null;

  const ALIAS = {
    // Se revisan en orden: Baqueano antes que Huella, que se queda con "zapatilla" a secas
    'zapatillas-baqueano': ['baqueano'], 'zapatillas-huella': ['huella', 'zapatilla', 'calzado'],
    'chaleco-hidratacion': ['chaleco', 'hidratacion', 'caramanola'], 'mochila-travesia': ['mochila', 'travesia'],
    'bastones-plegables': ['baston'], 'campera-temporal': ['campera', 'impermeable', 'temporal'],
    'rompevientos-cerro': ['rompevientos', 'cerro'], 'polar-lenga': ['polar', 'lenga', 'segunda capa'],
    'remera-merino': ['remera', 'merino', 'primera capa'], 'calza-termica': ['calza', 'termica'],
    'short-trail': ['short'], 'medias-trail': ['media'],
  };
  const findProduct = (q) => {
    const hit = Object.entries(ALIAS).find(([, words]) => words.some((w) => q.includes(w)));
    return hit ? byId(hit[0]) : null;
  };
  const findSize = (q, p) => {
    const tokens = q.toUpperCase().split(/[^A-Z0-9]+/);
    return Object.keys(p.talles).find((t) => tokens.includes(t.toUpperCase()));
  };
  const plink = (p) => `<a href="producto.html?id=${p.id}">${esc(p.nombre)}</a>`;

  const reply = (raw) => {
    const q = norm(raw);
    const p = findProduct(q) || lastProduct || current;
    if (findProduct(q)) lastProduct = findProduct(q);
    const has = (...w) => w.some((x) => q.includes(x));

    if (has('persona', 'humano', 'hablar con', 'asesor', 'vendedor')) {
      return 'Te paso con alguien del equipo, con toda esta conversación para que no tengas que repetir nada. <i>(En la demo no se envía.)</i>';
    }
    if (has('que talle', 'mi talle', 'medida', 'guia', 'me conviene', 'calce', 'calza grande', 'calza chico')) {
      if (p && p.id === 'medias-trail') return `${plink(p)} vienen por rango de número: 35-38, 39-42 y 43-45.`;
      if (p && p.id === 'bastones-plegables') return `Para los ${plink(p)}: hasta 1,65 m de altura, 110 cm; de 1,65 a 1,80 m, 120 cm; más de 1,80 m, 130 cm.`;
      if (p && p.categoria === 'equipo') return `${plink(p)} se ajusta con correas: ${Object.keys(p.talles).join(' o ')}.`;
      if (p && p.categoria === 'calzado') return `Las ${plink(p)} calzan normal, pero en trail conviene medio número más: en las bajadas el pie se va para adelante y así no se golpean las uñas.`;
      return `${p ? plink(p) + ' tiene' : 'Nuestras prendas tienen'} calce regular. Si estás entre dos talles, elegí el más grande; si te gusta más ajustado, tu talle de siempre. Y si no te queda, el cambio es gratis por 30 días.`;
    }
    if (has('stock', 'hay ', 'tenes', 'tienen', 'queda', 'disponible', 'talle')) {
      if (!p) return '¿De qué producto? Por ejemplo: "¿tenés la campera en M?" o "¿hay zapatillas en 42?".';
      const t = findSize(q, p);
      if (t) {
        const s = p.talles[t];
        return s
          ? `¡Sí! De ${plink(p)} en talle ${t} quedan ${s}. ${s <= 3 ? 'Son las últimas, ' : ''}<a href="producto.html?id=${p.id}">entrá acá</a>, elegí el talle y pagás en la tienda.`
          : `De ${plink(p)} en talle ${t} no nos queda. Tenemos en ${Object.entries(p.talles).filter(([, n]) => n).map(([k]) => k).join(', ')}.`;
      }
      const con = Object.entries(p.talles).filter(([, n]) => n).map(([k]) => k);
      return con.length ? `De ${plink(p)} hay stock en ${con.join(', ')}. ¿Qué talle buscás?` : `${plink(p)} está sin stock por ahora.`;
    }
    if (has('envio', 'envian', 'llega', 'demora', 'tarda', 'correo', 'moto', 'retiro', 'retirar')) {
      return `Enviamos a todo el país por correo (2 a 6 días hábiles) o retirás gratis en nuestro local de Bariloche. El envío es gratis desde ${money(T.envioGratisDesde)}. En cada producto podés calcularlo con tu código postal.`;
    }
    if (has('pago', 'pagar', 'cuota', 'tarjeta', 'transferencia', 'mercado', 'efectivo', 'debito', 'credito')) {
      return `Podés pagar con Mercado Pago, tarjeta de crédito en ${T.cuotasSinInteres} cuotas sin interés, débito o transferencia con 10% off. Todo se paga en la tienda al finalizar la compra.`;
    }
    if (has('cambio', 'devol', 'no me queda', 'cambiar')) {
      return 'Tenés 30 días para cambiarlo y el primer cambio es gratis. Solo tiene que estar sin uso y con la etiqueta.';
    }
    if (has('precio', 'cuanto sale', 'cuanto cuesta', 'vale') && p) {
      return `${plink(p)} sale ${money(p.precio)}: ${T.cuotasSinInteres} cuotas sin interés de ${money(p.precio / T.cuotasSinInteres)} o ${money(p.precio * (1 - T.descuentoTransferencia))} por transferencia.`;
    }
    if (has('oferta', 'descuento', 'promo', 'sale')) {
      const of = T.productos.filter((x) => x.precioAnterior);
      return `Ahora están en oferta: ${of.map(plink).join(', ')}. <a href="index.html?cat=ofertas#tienda">Ver todas las ofertas</a>.`;
    }
    if (has('comprar', 'quiero', 'lo llevo', 'me lo llevo') && p) {
      return `¡Buenísimo! Entrá a ${plink(p)}, elegí tu talle y tocá "Agregar al carrito": pagás ahí mismo, sin esperar a nadie.`;
    }
    if (has('hola', 'buenas', 'buen dia', 'buenas tardes')) {
      return '¡Hola! ¿En qué te ayudo? Te puedo contar de stock, talles, envíos o formas de pago.';
    }
    if (has('gracias', 'genial', 'perfecto')) return '¡De nada! Cualquier cosa, acá estoy.';
    return 'Esa prefiero pasársela al equipo para no responderte cualquier cosa: le llega tu consulta con todo el contexto. <i>(En la demo no se envía.)</i>';
  };

  const push = (who, html) => {
    const li = document.createElement('li');
    li.className = `msg msg--${who}`;
    li.innerHTML = html;
    log.append(li);
    log.scrollTop = log.scrollHeight;
    return li;
  };
  const ask = (text) => {
    if (!text.trim()) return;
    push('me', esc(text));
    const typing = push('bot', '<span class="typing"><i></i><i></i><i></i></span>');
    setTimeout(() => { typing.innerHTML = reply(text); log.scrollTop = log.scrollHeight; }, 650);
  };
  const quickReplies = () => {
    const base = current
      ? [`¿Tenés ${current.nombre} en mi talle?`, '¿Cuánto sale el envío?', '¿Cómo pago?', '¿Puedo cambiarlo?']
      : ['¿Qué número de zapatilla me conviene?', '¿Tienen la campera en M?', '¿Cuánto sale el envío?', '¿Qué hay en oferta?'];
    quick.innerHTML = base.map((q) => `<button type="button" class="chip chip--sm">${esc(q)}</button>`).join('');
  };
  quick.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) ask(b.textContent); });

  function openChat() {
    setPanel(chat, true);
    if (!started) {
      started = true;
      push('bot', current
        ? `¡Hola! Soy el asistente de Coirón. ¿Tenés dudas con ${plink(current)}? Preguntame por talles, stock, envíos o pagos.`
        : '¡Hola! Soy el asistente de Coirón. Te respondo al toque sobre stock, talles, envíos y formas de pago.');
      quickReplies();
    }
    setTimeout(() => $('[data-chat-form] input').focus(), 250);
  }
  document.addEventListener('click', (e) => { if (e.target.closest('[data-open-chat]')) openChat(); });
  $('[data-close-chat]').addEventListener('click', () => setPanel(chat, false));
  $('[data-chat-form]').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = e.target.q;
    ask(input.value);
    input.value = '';
  });
})();
