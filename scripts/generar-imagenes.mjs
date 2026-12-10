// Genera las imágenes de la demo de a una y con pausa. Dos proveedores:
//   - ElevenLabs (Image & Video API), si está ELEVENLABS_API_KEY: es el que se usa por defecto.
//   - Cloudflare Workers AI (gratis, con tope diario), si están CF_ACCOUNT_ID y CF_API_TOKEN.
//
// Uso:
//   ELEVENLABS_API_KEY=... node scripts/generar-imagenes.mjs                        # todas las que falten
//   ELEVENLABS_API_KEY=... node scripts/generar-imagenes.mjs zapatillas-huella      # solo esas
//
// Las que ya existen (.jpg o .webp) no se regeneran: para rehacer una, borrá el archivo.
// Después pasalas a WebP (pesan ~8 veces menos), por ejemplo:
//   python3 -c "from PIL import Image; import glob,os; [(Image.open(f).convert('RGB').save(f[:-4]+'.webp','WEBP',quality=80), os.remove(f)) for f in glob.glob('images/*/*.jpg')]"
import { writeFile, access } from 'node:fs/promises';

const { CF_ACCOUNT_ID, CF_API_TOKEN, ELEVENLABS_API_KEY } = process.env;
const USAR_ELEVEN = Boolean(ELEVENLABS_API_KEY);
if (!USAR_ELEVEN && (!CF_ACCOUNT_ID || !CF_API_TOKEN)) {
  console.error('Faltan ELEVENLABS_API_KEY, o CF_ACCOUNT_ID y CF_API_TOKEN'); process.exit(1);
}
const API = (modelo) => `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/ai/run/${modelo}`;

const PAUSA_MS = 8000;
const CATALOGO = '@cf/black-forest-labs/flux-2-klein-4b'; // rápido: todo el catálogo
const BANNER = '@cf/black-forest-labs/flux-2-dev';        // más calidad: lo que más se ve
// Equivalentes en ElevenLabs
const ELEVEN = {
  [CATALOGO]: { model_id: 'gemini-3.1-flash-image', aspect_ratio: '1:1', resolution: '1K' },
  [BANNER]: { model_id: 'gemini-3-pro-image', aspect_ratio: '16:9', resolution: '2K' },
};

async function generarEleven(img) {
  const headers = { 'Content-Type': 'application/json', 'xi-api-key': ELEVENLABS_API_KEY };
  const res = await fetch('https://api.elevenlabs.io/v1/flows/image', {
    method: 'POST', headers, body: JSON.stringify({ ...ELEVEN[img.modelo], prompt: img.prompt }),
  });
  if (!res.ok) throw new Error(`${res.status}: ${(await res.text()).slice(0, 300)}`);
  const { id } = await res.json();
  for (let espera = 3000, total = 0; total < 240000; total += espera, espera = Math.min(espera * 1.5, 15000)) {
    await pausa(espera);
    const r = await fetch(`https://api.elevenlabs.io/v1/flows/image/${id}`, { headers });
    if (!r.ok) continue;
    const g = await r.json();
    if (g.status === 'failed') throw new Error(`falló: ${g.failure_reason} ${g.error_message ?? ''}`);
    if (g.status === 'completed') return Buffer.from(await (await fetch(g.content_url)).arrayBuffer());
  }
  throw new Error('no terminó en 4 minutos');
}

// Mismo prompt base en todo el catálogo para que se vea parejo; solo cambia el producto.
// Colores de marca apagados (salvia, pizarra, arena, óxido suave): nada fluo ni muy contrastado.
const BASE = 'product photo on a pale warm grey seamless paper background, soft overcast daylight, gentle natural shadow, '
  + 'centered, outdoor gear catalog style, muted earthy color palette, matte textures, no people, no mannequin, no text, no logos, high detail';
const producto = (que) => `${que}. ${BASE}`;
// Mismo tono en los banners: Patagonia nublada, luz suave, colores desaturados.
const PAISAJE = 'editorial outdoor photography, Patagonian mountains, soft overcast light, muted desaturated earthy tones, '
  + 'film look, photorealistic, no text, no logos';

const IMAGENES = [
  // Catálogo
  { id: 'zapatillas-huella', modelo: CATALOGO, prompt: producto('Single trail running shoe in sage green and stone grey with an aggressive lugged dark brown outsole, side view') },
  { id: 'zapatillas-baqueano', modelo: CATALOGO, prompt: producto('Single cushioned long-distance trail running shoe in slate blue and sand beige with a thick midsole and lugged sole, side view') },
  { id: 'chaleco-hidratacion', modelo: CATALOGO, prompt: producto('Trail running hydration vest in muted olive green with two soft flasks in the front pockets, front view') },
  { id: 'mochila-travesia', modelo: CATALOGO, prompt: producto('Small 15 liter trail running backpack in stone grey with rust brown details and chest straps, three-quarter view') },
  { id: 'bastones-plegables', modelo: CATALOGO, prompt: producto('Pair of folding carbon trail running poles in matte charcoal with cork handles, folded side by side') },
  { id: 'campera-temporal', modelo: CATALOGO, prompt: producto('Lightweight waterproof hooded trail running jacket in muted slate blue, taped seams, laid flat') },
  { id: 'rompevientos-cerro', modelo: CATALOGO, prompt: producto('Ultralight windbreaker running jacket in sand beige with a half zip and small chest pocket, laid flat') },
  { id: 'polar-lenga', modelo: CATALOGO, prompt: producto('Grid fleece quarter-zip mid layer top in faded rust brown, laid flat') },
  { id: 'remera-merino', modelo: CATALOGO, prompt: producto('Long-sleeve merino wool running base layer t-shirt in heather sage green, laid flat') },
  { id: 'calza-termica', modelo: CATALOGO, prompt: producto('Full-length thermal running tights in charcoal grey with subtle reflective details at the ankles, laid flat') },
  { id: 'short-trail', modelo: CATALOGO, prompt: producto('Trail running shorts in stone grey with a stretch waistband full of small pockets, laid flat') },
  { id: 'medias-trail', modelo: CATALOGO, prompt: producto('Two pairs of crew-length merino trail running socks, one sage green and one sand beige, laid side by side') },

  // Banners
  { id: 'banner-principal', modelo: BANNER, tamano: '1344x768', carpeta: 'banners',
    prompt: 'Wide shot of a lone trail runner on a narrow rocky path along a ridge, jagged granite peaks and a glacier in the distance, '
      + 'the runner small in the right third of the frame, wide calm sky on the left side for text. ' + PAISAJE },
  { id: 'banner-bosque', modelo: BANNER, tamano: '1344x768', carpeta: 'banners',
    prompt: 'Trail runner seen from behind on a muddy single track through a lenga beech forest in autumn, faded rust and ochre leaves, '
      + 'light mist between the trees, empty space on the left side for text. ' + PAISAJE },
  { id: 'banner-estepa', modelo: BANNER, tamano: '1344x768', carpeta: 'banners',
    prompt: 'Two trail runners crossing the windswept Patagonian steppe with golden coiron grass, a pale grey glacial lake and distant snowy mountains, '
      + 'wide open landscape, runners small in the center. ' + PAISAJE },
];

const existe = (p) => access(p).then(() => true, () => false);
const pausa = (ms) => new Promise((r) => setTimeout(r, ms));

const elegidas = process.argv.slice(2);
const pendientes = IMAGENES.filter((img) => !elegidas.length || elegidas.includes(img.id));

let primera = true;
for (const img of pendientes) {
  const destino = `images/${img.carpeta ?? 'productos'}/${img.id}.jpg`;
  if (await existe(destino) || await existe(destino.replace(/\.jpg$/, '.webp'))) { console.log(`= ${destino} (ya existe)`); continue; }
  if (!primera) await pausa(PAUSA_MS);
  primera = false;

  process.stdout.write(`… ${img.id} (${USAR_ELEVEN ? ELEVEN[img.modelo].model_id : img.modelo}) `);
  let datos;
  if (USAR_ELEVEN) {
    try { datos = await generarEleven(img); } catch (e) { console.log(`ERROR ${e.message}`); continue; }
  } else {
    const [ancho, alto] = (img.tamano ?? '1024x1024').split('x');
    const form = new FormData();
    form.append('prompt', img.prompt);
    form.append('width', ancho);
    form.append('height', alto);
    const res = await fetch(API(img.modelo), {
      method: 'POST',
      headers: { Authorization: `Bearer ${CF_API_TOKEN}` },
      body: form,
    });
    if (!res.ok) {
      console.log(`ERROR ${res.status}: ${(await res.text()).slice(0, 300)}`);
      if (res.status === 429) { console.log('Límite de velocidad o tope diario: corré el script de nuevo más tarde.'); break; }
      continue;
    }
    const b64 = (await res.json()).result?.image;
    if (!b64) { console.log('sin imagen en la respuesta'); continue; }
    datos = Buffer.from(b64, 'base64');
  }
  await writeFile(destino, datos);
  console.log(`→ ${destino}`);
}
