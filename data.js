/* Catálogo de la demo. Marca, productos, precios y stock son de ejemplo.
   Para sumar un producto: agregá una entrada acá y su foto en images/productos/<id>.webp */
window.TIENDA = {
  marca: 'TRAZO',
  whatsapp: '5491100000000', // número ficticio: los botones muestran el aviso de demo
  envioGratisDesde: 120000,
  cuotasSinInteres: 6,
  descuentoTransferencia: 0.1,

  categorias: [
    { id: 'running', nombre: 'Running', bajada: 'Para sumar kilómetros', img: 'images/productos/zapatillas-zancada.webp' },
    { id: 'training', nombre: 'Training', bajada: 'Gimnasio y funcional', img: 'images/productos/calza-core.webp' },
    { id: 'urbano', nombre: 'Urbano', bajada: 'Del entrenamiento a la calle', img: 'images/productos/buzo-base.webp' },
    { id: 'accesorios', nombre: 'Accesorios', bajada: 'Lo que no puede faltar', img: 'images/productos/bolso-gym.webp' },
  ],

  productos: [
    {
      id: 'remera-sprint', nombre: 'Remera Sprint', categoria: 'running', genero: 'Hombre',
      precio: 38900, badge: 'Más vendido', color: 'Negro',
      talles: { S: 6, M: 12, L: 9, XL: 3, XXL: 0 },
      descripcion: 'Remera técnica de secado rápido para correr con calor sin que se pegue al cuerpo.',
      detalles: ['Tela liviana que seca en minutos', 'Costuras planas: no raspan', 'Vivo reflectivo para correr de noche'],
    },
    {
      id: 'musculosa-ritmo', nombre: 'Musculosa Ritmo', categoria: 'running', genero: 'Mujer',
      precio: 34900, badge: 'Nuevo', color: 'Lima',
      talles: { XS: 4, S: 8, M: 10, L: 5, XL: 2 },
      descripcion: 'Musculosa espalda nadadora, ultraliviana, para entrenar con libertad de movimiento.',
      detalles: ['Espalda nadadora', 'Tela respirable con microperforado', 'Corte al cuerpo'],
    },
    {
      id: 'calza-core', nombre: 'Calza Core', categoria: 'training', genero: 'Mujer',
      precio: 52900, badge: 'Más vendido', color: 'Negro',
      talles: { XS: 3, S: 11, M: 14, L: 7, XL: 2 },
      descripcion: 'Calza larga tiro alto que no se transparenta ni se baja en las sentadillas.',
      detalles: ['Tiro alto con cintura ancha', 'No se transparenta', 'Bolsillo lateral para el celular'],
    },
    {
      id: 'short-split', nombre: 'Short Split 5"', categoria: 'running', genero: 'Hombre',
      precio: 36900, precioAnterior: 45900, color: 'Gris topo',
      talles: { S: 5, M: 9, L: 6, XL: 2 },
      descripcion: 'Short de running con tajo lateral y calza interna, para correr sin roces.',
      detalles: ['Largo 5 pulgadas', 'Calza interna', 'Bolsillo trasero con cierre'],
    },
    {
      id: 'top-impulso', nombre: 'Top Impulso', categoria: 'training', genero: 'Mujer',
      precio: 32900, color: 'Negro',
      talles: { XS: 2, S: 7, M: 9, L: 4 },
      descripcion: 'Top de sujeción media con tiras cruzadas en la espalda, para funcional y gimnasio.',
      detalles: ['Sujeción media', 'Tazas removibles', 'Tiras cruzadas'],
    },
    {
      id: 'buzo-base', nombre: 'Buzo Hoodie Base', categoria: 'urbano', genero: 'Unisex',
      precio: 64900, badge: 'Más vendido', color: 'Gris melange',
      talles: { S: 4, M: 8, L: 8, XL: 5, XXL: 2 },
      descripcion: 'Buzo de algodón frizado con capucha, para antes y después de entrenar.',
      detalles: ['Algodón frizado', 'Bolsillo canguro', 'Puños con elástico'],
    },
    {
      id: 'rompevientos-vuelo', nombre: 'Rompevientos Vuelo', categoria: 'running', genero: 'Unisex',
      precio: 79900, precioAnterior: 94900, badge: 'Nuevo', color: 'Negro',
      talles: { S: 3, M: 5, L: 4, XL: 1 },
      descripcion: 'Campera rompevientos repelente al agua que se guarda en su propio bolsillo.',
      detalles: ['Repelente al agua', 'Se pliega en su bolsillo', 'Capucha ajustable'],
    },
    {
      id: 'jogger-recovery', nombre: 'Jogger Recovery', categoria: 'urbano', genero: 'Unisex',
      precio: 58900, color: 'Negro',
      talles: { S: 5, M: 10, L: 7, XL: 3 },
      descripcion: 'Jogger de corte entallado con puño en el tobillo, cómodo para todo el día.',
      detalles: ['Corte entallado', 'Bolsillos laterales profundos', 'Cintura con cordón'],
    },
    {
      id: 'zapatillas-zancada', nombre: 'Zapatillas Zancada', categoria: 'running', genero: 'Unisex',
      precio: 149900, badge: 'Más vendido', color: 'Negro / Lima',
      talles: { 38: 2, 39: 4, 40: 6, 41: 5, 42: 3, 43: 1, 44: 0 },
      descripcion: 'Zapatillas de running con capellada tejida y suela amortiguada para entrenar todos los días.',
      detalles: ['Capellada tejida respirable', 'Suela con amortiguación', 'Peso: 260 g (talle 41)'],
    },
    {
      id: 'medias-pack', nombre: 'Medias Pack x3', categoria: 'accesorios', genero: 'Unisex',
      precio: 15900, color: 'Negro, blanco y lima',
      talles: { '35-38': 12, '39-42': 15, '43-45': 6 },
      descripcion: 'Pack de tres pares de medias cortas con refuerzo en talón y puntera.',
      detalles: ['Refuerzo en talón y puntera', 'Zona de compresión en el arco', 'Tres colores'],
    },
    {
      id: 'gorra-liviana', nombre: 'Gorra Liviana', categoria: 'accesorios', genero: 'Unisex',
      precio: 21900, color: 'Negro',
      talles: { Único: 9 },
      descripcion: 'Gorra de running con paneles microperforados y ajuste trasero.',
      detalles: ['Paneles perforados', 'Vincha que absorbe el sudor', 'Ajuste trasero'],
    },
    {
      id: 'bolso-gym', nombre: 'Bolso Gym 30 L', categoria: 'accesorios', genero: 'Unisex',
      precio: 46900, precioAnterior: 54900, color: 'Negro',
      talles: { Único: 4 },
      descripcion: 'Bolso de 30 litros con compartimento separado para las zapatillas.',
      detalles: ['30 litros', 'Compartimento para calzado', 'Correa acolchada'],
    },
  ],
};
