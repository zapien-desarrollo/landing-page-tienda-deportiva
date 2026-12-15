import { T, $, money, byId, fotoDe, esc, cart, totales, filasTotales, montarCupon, opcionesEnvio, precioEnvio, transfer, vaciar, track } from './base.js';

const form = $('[data-checkout]');
let opciones = [];
let envio = null;

const resumen = () => {
  const vacio = !cart.length;
  $('[data-vacio]').hidden = !vacio;
  $('[data-compra]').hidden = vacio;
  if (vacio) return;
  const t = totales();
  $('[data-items]').innerHTML = cart.map((i) => {
    const p = byId(i.id);
    return `<li><img src="${fotoDe(p)}" alt="" width="56" height="56" /><span><b>${esc(p.nombre)}</b>Talle ${esc(i.talle)}, ${i.qty} ${i.qty === 1 ? 'unidad' : 'unidades'}</span><span>${money(p.precio * i.qty)}</span></li>`;
  }).join('');
  const pago = form.elements.pago.value;
  const descTransfer = pago === 'transferencia' ? t.total * T.descuentoTransferencia : 0;
  const total = t.total - descTransfer + (envio?.costo || 0);
  $('[data-totales]').innerHTML = `${filasTotales(t)}
    ${descTransfer ? `<p class="drawer__row drawer__row--ok"><span>Transferencia, 10% off</span><span>−${money(descTransfer)}</span></p>` : ''}
    <p class="drawer__row drawer__row--muted"><span>Envío</span><span>${envio ? precioEnvio(envio) : 'Poné tu código postal'}</span></p>
    <p class="drawer__row"><span>Total</span><b>${money(total)}</b></p>
    ${pago === 'tarjeta' ? `<p class="drawer__row drawer__row--muted"><span>${T.cuotasSinInteres} cuotas sin interés de</span><span>${money(total / T.cuotasSinInteres)}</span></p>` : ''}`;
  $('[data-pagar]').textContent = `Confirmar compra por ${money(total)}`;
};

const pintarEnvio = () => {
  const cp = form.elements.cp.value.trim();
  const caja = $('[data-envios]');
  if (!/^\d{4}$/.test(cp)) { opciones = []; envio = null; caja.innerHTML = '<p class="hint">Con tu código postal te mostramos las opciones.</p>'; }
  else {
    const previo = envio?.id;
    opciones = opcionesEnvio(cp, totales().total);
    envio = opciones.find((o) => o.id === previo) || opciones[0];
    caja.innerHTML = opciones.map((o) => `<label class="option"><input type="radio" name="envio" value="${o.id}" ${o === envio ? 'checked' : ''} /><span><b>${o.n}</b>${o.d}</span><b>${precioEnvio(o)}</b></label>`).join('');
  }
  direccion();
};
// La dirección se pide solo si hay que llevar el pedido a algún lado
const direccion = () => {
  const hace = !envio || ['moto', 'domicilio'].includes(envio.id);
  const f = $('[data-direccion]');
  f.hidden = !hace;
  f.disabled = !hace;
};
form.addEventListener('input', (e) => {
  if (e.target.name === 'cp') pintarEnvio();
  if (e.target.name === 'envio') { envio = opciones.find((o) => o.id === e.target.value); direccion(); }
  resumen();
});
document.addEventListener('carrito', () => { pintarEnvio(); resumen(); });

form.addEventListener('submit', (e) => {
  e.preventDefault();
  track('purchase', cart, { transaction_id: 'DEMO-1001' });
  $('[data-ok-envio]').textContent = envio ? `${envio.n}: ${envio.d.toLowerCase()}.` : '';
  vaciar();
  $('[data-vacio]').hidden = true;
  $('[data-ok]').hidden = false;
  $('[data-ok] h1').focus();
  scrollTo({ top: 0, behavior: 'instant' });
});

montarCupon($('[data-cupon-compra]'), 'cupon-compra');
pintarEnvio();
resumen();
if (cart.length) track('begin_checkout', cart);

// En pantallas grandes el resumen queda siempre abierto; en celular se pliega para ir directo a los datos
const grande = matchMedia('(min-width: 901px)');
const plegar = () => { $('[data-resumen]').open = grande.matches; };
$('[data-resumen] > summary').addEventListener('click', (e) => { if (grande.matches) e.preventDefault(); });
grande.addEventListener('change', plegar);
plegar();
