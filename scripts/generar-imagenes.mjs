// Genera las imágenes de la demo con Vercel AI Gateway, de a una y con pausa
// (el crédito gratis tiene límite de velocidad).
//
// Uso:
//   AI_GATEWAY_API_KEY=... node scripts/generar-imagenes.mjs            # todas las que falten
//   AI_GATEWAY_API_KEY=... node scripts/generar-imagenes.mjs remera-sprint   # solo esas
//
// Las que ya existen no se regeneran: para rehacer una, borrá el archivo.
import { writeFile, access } from 'node:fs/promises';

const API = 'https://ai-gateway.vercel.sh/v1/images/generations';
const KEY = process.env.AI_GATEWAY_API_KEY;
if (!KEY) { console.error('Falta AI_GATEWAY_API_KEY'); process.exit(1); }

const PAUSA_MS = 8000;
const CATALOGO = 'bfl/flux-3-image-klein'; // rápido y barato: todo el catálogo
const BANNER = 'bytedance/seedream-5.5';   // lo que más se ve: banners

// Mismo prompt base en todo el catálogo para que se vea parejo; solo cambia el producto.
const BASE = 'product photo, white background, soft studio light, centered, e-commerce style, '
  + 'no people, no mannequin, no text, no logos, high detail fabric texture';
const producto = (que) => `${que}. ${BASE}`;

const IMAGENES = [
  // Catálogo
  { id: 'remera-sprint', modelo: CATALOGO, prompt: producto('Black short-sleeve technical running t-shirt with thin lime green trim at the collar, laid flat') },
  { id: 'musculosa-ritmo', modelo: CATALOGO, prompt: producto("Women's lime green racerback running tank top, lightweight breathable fabric, laid flat") },
  { id: 'calza-core', modelo: CATALOGO, prompt: producto("Women's black high-waist full-length sports leggings with a subtle lime side stripe, folded neatly") },
  { id: 'short-split', modelo: CATALOGO, prompt: producto("Men's charcoal grey running shorts with split hem and lime drawstring, laid flat") },
  { id: 'top-impulso', modelo: CATALOGO, prompt: producto('Black sports bra with wide underband and crossed back straps, laid flat') },
  { id: 'buzo-base', modelo: CATALOGO, prompt: producto('Heather grey cotton hoodie with kangaroo pocket and black drawstrings, laid flat') },
  { id: 'rompevientos-vuelo', modelo: CATALOGO, prompt: producto('Lightweight black windbreaker running jacket with lime green zipper and hood, laid flat') },
  { id: 'jogger-recovery', modelo: CATALOGO, prompt: producto('Black tapered jogger pants with cuffed ankles and side pockets, laid flat') },
  { id: 'zapatillas-zancada', modelo: CATALOGO, prompt: producto('Single black running shoe with lime green sole and knit upper, side view') },
  { id: 'medias-pack', modelo: CATALOGO, prompt: producto('Three pairs of ankle sports socks in black, white and lime green, arranged side by side') },
  { id: 'gorra-liviana', modelo: CATALOGO, prompt: producto('Black lightweight running cap with perforated panels, three-quarter view') },
  { id: 'bolso-gym', modelo: CATALOGO, prompt: producto('Black gym duffel bag with lime green strap and side shoe compartment, three-quarter view') },

  // Banners
  { id: 'banner-principal', modelo: BANNER, tamano: '1920x1080', carpeta: 'banners',
    prompt: 'Wide editorial sports photo: a runner in black technical clothing sprinting on an empty city street at dawn, '
      + 'motion blur, warm low sunlight, dark moody tones with a hint of lime green, lots of empty space on the left side for text, '
      + 'cinematic, photorealistic, no text, no logos' },
  { id: 'banner-entrenamiento', modelo: BANNER, tamano: '1920x1080', carpeta: 'banners',
    prompt: 'Wide editorial sports photo: a woman in a black sports bra and black leggings training with a kettlebell in a minimal '
      + 'concrete gym, dramatic side light, dark background, empty space on the right side for text, photorealistic, no text, no logos' },
];

const existe = (p) => access(p).then(() => true, () => false);
const pausa = (ms) => new Promise((r) => setTimeout(r, ms));

const elegidas = process.argv.slice(2);
const pendientes = IMAGENES.filter((img) => !elegidas.length || elegidas.includes(img.id));

let primera = true;
for (const img of pendientes) {
  const destino = `images/${img.carpeta ?? 'productos'}/${img.id}.jpg`;
  if (await existe(destino)) { console.log(`= ${destino} (ya existe)`); continue; }
  if (!primera) await pausa(PAUSA_MS);
  primera = false;

  process.stdout.write(`… ${img.id} (${img.modelo}) `);
  const body = { model: img.modelo, prompt: img.prompt, n: 1, response_format: 'b64_json' };
  body.size = img.tamano ?? '1024x1024';
  const res = await fetch(API, {
    method: 'POST',
    headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    console.log(`ERROR ${res.status}: ${(await res.text()).slice(0, 300)}`);
    if (res.status === 429) { console.log('Límite de velocidad: corré el script de nuevo en un rato.'); break; }
    continue;
  }
  const json = await res.json();
  const b64 = json.data?.[0]?.b64_json;
  if (!b64) { console.log('sin imagen en la respuesta'); continue; }
  await writeFile(destino, Buffer.from(b64, 'base64'));
  console.log(`→ ${destino}`);
}
