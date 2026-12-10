/* Catálogo de la demo. Marca, productos, precios y stock son de ejemplo.
   Para sumar un producto: agregá una entrada acá y su foto en images/productos/<id>.webp */
window.TIENDA = {
  marca: 'Coirón',
  whatsapp: '5491100000000', // número ficticio: los botones muestran el aviso de demo
  envioGratisDesde: 150000,
  cuotasSinInteres: 6,
  descuentoTransferencia: 0.1,

  categorias: [
    { id: 'calzado', nombre: 'Calzado', bajada: 'Agarre en piedra, barro y ripio', img: 'images/productos/zapatillas-huella.webp' },
    { id: 'ropa', nombre: 'Ropa de carrera', bajada: 'Liviana, para subir sin calor', img: 'images/productos/remera-merino.webp' },
    { id: 'abrigo', nombre: 'Abrigo', bajada: 'Para el viento de la cumbre', img: 'images/productos/campera-temporal.webp' },
    { id: 'equipo', nombre: 'Equipo', bajada: 'Agua, bastones y mochila', img: 'images/productos/chaleco-hidratacion.webp' },
  ],

  productos: [
    {
      id: 'zapatillas-huella', nombre: 'Zapatillas Huella', categoria: 'calzado', genero: 'Unisex',
      precio: 189900, badge: 'Más vendido', color: 'Salvia y piedra',
      talles: { 37: 2, 38: 4, 39: 6, 40: 7, 41: 5, 42: 4, 43: 2, 44: 0 },
      descripcion: 'Zapatilla de trail para terreno técnico: tacos de 5 mm que agarran en piedra mojada y barro.',
      detalles: ['Tacos de 5 mm', 'Placa contra piedras en la suela', 'Peso: 290 g (talle 41)'],
    },
    {
      id: 'zapatillas-baqueano', nombre: 'Zapatillas Baqueano', categoria: 'calzado', genero: 'Unisex',
      precio: 209900, badge: 'Nuevo', color: 'Pizarra y arena',
      talles: { 37: 1, 38: 3, 39: 4, 40: 5, 41: 6, 42: 3, 43: 2, 44: 1 },
      descripcion: 'Zapatilla con más amortiguación para distancias largas, cuando las piernas ya vienen cansadas.',
      detalles: ['Amortiguación alta', 'Horma ancha para pies hinchados', 'Drop de 6 mm'],
    },
    {
      id: 'chaleco-hidratacion', nombre: 'Chaleco de hidratación 8 L', categoria: 'equipo', genero: 'Unisex',
      precio: 94900, badge: 'Más vendido', color: 'Oliva',
      talles: { 'S/M': 5, 'L/XL': 4 },
      descripcion: 'Chaleco que no rebota al bajar, con dos caramañolas blandas de 500 ml al frente.',
      detalles: ['Incluye 2 caramañolas de 500 ml', 'Bolsillo para campera y botiquín', 'Silbato en la correa del pecho'],
    },
    {
      id: 'mochila-travesia', nombre: 'Mochila Travesía 15 L', categoria: 'equipo', genero: 'Unisex',
      precio: 112900, color: 'Piedra con detalles óxido',
      talles: { Único: 6 },
      descripcion: 'Mochila para carreras de un día entero o travesías cortas: entra el abrigo, la comida y el equipo obligatorio.',
      detalles: ['15 litros', 'Compatible con bolsa de hidratación de 2 L', 'Porta bastones lateral'],
    },
    {
      id: 'bastones-plegables', nombre: 'Bastones plegables', categoria: 'equipo', genero: 'Unisex',
      precio: 86900, precioAnterior: 99900, color: 'Carbón',
      talles: { '110 cm': 3, '120 cm': 4, '130 cm': 2 },
      descripcion: 'Bastones de carbono que se pliegan en tres y se guardan en el chaleco cuando termina la subida.',
      detalles: ['Carbono, 170 g cada uno', 'Se pliegan en 3 partes', 'Mango de corcho'],
    },
    {
      id: 'campera-temporal', nombre: 'Campera Temporal', categoria: 'abrigo', genero: 'Unisex',
      precio: 159900, badge: 'Nuevo', color: 'Pizarra',
      talles: { S: 3, M: 6, L: 5, XL: 2 },
      descripcion: 'Campera impermeable con costuras selladas para cuando el tiempo cambia en la cumbre.',
      detalles: ['Impermeable y respirable', 'Costuras selladas', 'Capucha que entra con gorro'],
    },
    {
      id: 'rompevientos-cerro', nombre: 'Rompevientos Cerro', categoria: 'abrigo', genero: 'Unisex',
      precio: 74900, precioAnterior: 86900, color: 'Arena',
      talles: { S: 4, M: 7, L: 5, XL: 1 },
      descripcion: 'Rompevientos de 95 g que corta el viento de la estepa y entra en un bolsillo del chaleco.',
      detalles: ['Pesa 95 g', 'Se guarda en su propio bolsillo', 'Repelente al agua'],
    },
    {
      id: 'polar-lenga', nombre: 'Polar Lenga', categoria: 'abrigo', genero: 'Unisex',
      precio: 68900, badge: 'Más vendido', color: 'Óxido gastado',
      talles: { S: 5, M: 8, L: 6, XL: 3, XXL: 1 },
      descripcion: 'Segunda capa de polar con textura de grilla: abriga parado y respira subiendo.',
      detalles: ['Polar con textura de grilla', 'Medio cierre', 'Para usar debajo de la campera'],
    },
    {
      id: 'remera-merino', nombre: 'Remera Merino manga larga', categoria: 'ropa', genero: 'Unisex',
      precio: 72900, badge: 'Más vendido', color: 'Salvia jaspeado',
      talles: { XS: 3, S: 6, M: 10, L: 8, XL: 4 },
      descripcion: 'Primera capa de lana merino: abriga aunque esté húmeda y no toma olor después de varios días.',
      detalles: ['Lana merino 150 g/m²', 'No toma olor', 'Costuras planas: no raspan bajo la mochila'],
    },
    {
      id: 'calza-termica', nombre: 'Calza térmica larga', categoria: 'ropa', genero: 'Unisex',
      precio: 64900, color: 'Carbón',
      talles: { XS: 2, S: 6, M: 9, L: 6, XL: 2 },
      descripcion: 'Calza larga con interior afelpado para salir con frío y reflectivos en los tobillos.',
      detalles: ['Interior afelpado', 'Reflectivos en los tobillos', 'Bolsillo trasero con cierre'],
    },
    {
      id: 'short-trail', nombre: 'Short de trail', categoria: 'ropa', genero: 'Unisex',
      precio: 49900, color: 'Piedra',
      talles: { S: 5, M: 9, L: 7, XL: 2 },
      descripcion: 'Short con cintura de bolsillos alrededor: celular, geles y llaves sin que nada salte.',
      detalles: ['Cintura con 5 bolsillos', 'Calza interna', 'Seca rápido'],
    },
    {
      id: 'medias-trail', nombre: 'Medias de trail merino x2', categoria: 'equipo', genero: 'Unisex',
      precio: 26900, color: 'Salvia y arena',
      talles: { '35-38': 8, '39-42': 12, '43-45': 5 },
      descripcion: 'Dos pares de medias de merino con refuerzo en talón y puntera para que no aparezcan ampollas.',
      detalles: ['Mezcla con lana merino', 'Refuerzo en talón y puntera', 'Caña media: no entran piedritas'],
    },
  ],
};
