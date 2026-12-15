import { T, $, tablaGuia, showModal } from './base.js';
import './asistente.js';

const NOMBRES = { calzado: 'Zapatillas', ropa: 'Ropa y abrigo', chaleco: 'Chaleco', mochila: 'Mochila', bastones: 'Bastones', medias: 'Medias' };
$('[data-talles]').innerHTML = Object.keys(T.guias).map((g, i) => `<details name="talles" ${i ? '' : 'open'}><summary>${NOMBRES[g]}</summary><div>${tablaGuia(g)}</div></details>`).join('');
$('[data-preguntas]').innerHTML = T.preguntas.map(([q, a]) => `<details name="faq"><summary>${q}</summary><p>${a}</p></details>`).join('');
$('[data-contacto]').innerHTML = `<li>${T.contacto.respuesta}.</li><li>${T.contacto.horario}.</li><li>${T.contacto.direccion}.</li>`;

$('[data-seguir]').addEventListener('submit', (e) => {
  e.preventDefault();
  $('[data-seguir-out]').innerHTML = '<li class="is-done">Pago confirmado</li><li class="is-done">Pedido preparado</li><li class="is-now">En camino, sale de Bariloche</li><li>Entregado</li>';
  $('[data-seguir-out]').hidden = false;
});
$('[data-arrepentir]').addEventListener('submit', (e) => {
  e.preventDefault();
  e.target.reset();
  showModal('Recibimos tu solicitud', '<p>Tu código de trámite es <b>ARR-0001</b>. En una tienda real llega también por email, con los pasos para la devolución.</p><p>Esto es una demo: no se envió ningún dato.</p>');
});
