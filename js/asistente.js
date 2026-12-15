/* Asistente: respuestas armadas con el catálogo. En la tienda real es IA. */
import { T, $, money, byId, esc, norm, icon, comboDe, transfer, demoModal } from './base.js';

const root = document.createElement('div');
root.innerHTML = `
  <button type="button" class="chat-fab" data-open-chat aria-label="Abrir el asistente">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg><span class="chat-fab__label">¿Dudas? Escribinos</span>
  </button>
  <section class="chat" data-chat aria-label="Asistente de Coirón" inert>
    <header class="chat__head">
      <div class="chat__avatar" aria-hidden="true">C</div>
      <div><p class="chat__name">Asistente Coirón</p><p class="chat__status">Responde al momento</p></div>
      <button type="button" class="icon-btn" data-close-chat aria-label="Cerrar asistente">${icon('cerrar')}</button>
    </header>
    <ol class="chat__log" data-chat-log aria-live="polite"></ol>
    <div class="chat__quick" data-chat-quick></div>
    <button type="button" class="chat__wa" data-wa>Seguir por WhatsApp con una persona</button>
    <form class="chat__form" data-chat-form>
      <input type="text" name="q" placeholder="Escribí tu consulta…" autocomplete="off" aria-label="Tu consulta" />
      <button type="submit" class="icon-btn" aria-label="Enviar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></button>
    </form>
    <p class="chat__note">Demo del asistente con IA de Zapien: respuestas simuladas.</p>
  </section>`;
document.body.append(root);
const chat = $('[data-chat]');
const setChat = (open) => {
  chat.classList.toggle('is-open', open);
  chat.inert = !open;
  if (!open) $('.chat-fab').focus();
};
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && chat.classList.contains('is-open') && !$('dialog[open]')) setChat(false); });
$('[data-wa]').addEventListener('click', demoModal);

// La ficha avisa qué producto se está mirando
let current = null;
export const setProducto = (p) => { current = p; };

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
        ? `¡Sí! De ${plink(p)} en talle ${t} quedan ${s}. ${s <= 3 ? 'Son las últimas, ' : ''}<a href="producto.html?id=${p.id}">Entrá acá</a>, elegí el talle y pagás en la tienda.`
        : `De ${plink(p)} en talle ${t} no nos queda. Tenemos en ${Object.entries(p.talles).filter(([, n]) => n).map(([k]) => k).join(', ')}.`;
    }
    const con = Object.entries(p.talles).filter(([, n]) => n).map(([k]) => k);
    return con.length ? `De ${plink(p)} hay stock en ${con.join(', ')}. ¿Qué talle buscás?` : `${plink(p)} está sin stock por ahora.`;
  }
  if (has('envio', 'envian', 'llega', 'demora', 'tarda', 'correo', 'moto', 'retiro', 'retirar')) {
    return `Enviamos a todo el país por correo (2 a 6 días hábiles) o lo retirás sin cargo en nuestro local de Bariloche. El envío es gratis desde ${money(T.envioGratisDesde)}. En cada producto podés calcularlo con tu código postal.`;
  }
  if (has('pago', 'pagar', 'cuota', 'tarjeta', 'transferencia', 'mercado', 'efectivo', 'debito', 'credito')) {
    return `Podés pagar con Mercado Pago, tarjeta de crédito en ${T.cuotasSinInteres} cuotas sin interés, débito o transferencia con 10% off. Todo se paga en la tienda al finalizar la compra.`;
  }
  if (has('cambio', 'devol', 'no me queda', 'cambiar')) {
    return 'Tenés 30 días para cambiarlo y el primer cambio es gratis. Solo tiene que estar sin uso y con la etiqueta.';
  }
  if (has('combo', 'junto', 'pack')) {
    const a = (p && comboDe(p.id)) || T.alturas[1];
    return `El combo ${a.combo} lleva ${a.items.map((i) => plink(byId(i))).join(', ')}. Los tres juntos tienen 15% off.`;
  }
  if (has('precio', 'cuanto sale', 'cuanto cuesta', 'vale') && p) {
    return `${plink(p)} sale ${money(p.precio)}: ${T.cuotasSinInteres} cuotas sin interés de ${money(p.precio / T.cuotasSinInteres)} o ${money(transfer(p.precio))} por transferencia.`;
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
export const ask = (text) => {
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

export function openChat() {
  setChat(true);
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
$('[data-close-chat]').addEventListener('click', () => setChat(false));
$('[data-chat-form]').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = e.target.q;
  ask(input.value);
  input.value = '';
});
