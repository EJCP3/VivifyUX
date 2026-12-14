/* =========================================================
   El catálogo en texto plano, para que una IA lo lea de un tirón.

   Lo usan tres lugares: /llms.txt (índice corto), /llms-full.txt (todo el
   catálogo) y el botón "Copiar para IA" de la portada, que pega lo mismo que
   /llms-full.txt pero con instrucciones delante, en el idioma elegido.

   Sale de la misma colección que pinta las fichas: si se agrega una librería
   al catálogo, aparece acá sin tocar nada.
   ========================================================= */
import { getCollection, type CollectionEntry } from 'astro:content';
import { CATEGORIAS, type Categoria, type Idioma } from '../i18n';

type Lib = CollectionEntry<'librerias'>;

const ORDEN_CATEGORIAS = Object.keys(CATEGORIAS) as Categoria[];

export async function librerias(): Promise<Lib[]> {
  return (await getCollection('librerias')).sort((a, b) => a.data.orden - b.data.orden);
}

const TXT = {
  en: {
    intro:
      'VivifyUX is a curated directory of interaction libraries for the web: scroll, text, transitions, effects, sound, animation engines, UI components, generators and avatars. Every entry below has been reviewed by hand.',
    instrucciones: [
      '# Instructions for the AI',
      '',
      'You are receiving the full VivifyUX catalog. Use it as your reference when helping me build web interfaces:',
      '',
      '1. When I describe an effect, interaction or UI need, recommend the library (or combination) from this catalog that fits best, and explain why in one or two sentences.',
      '2. Prefer libraries from this list over others. If none fits, say so plainly before suggesting something outside it.',
      '3. Respect the "Good to know" notes: they flag real limitations or gotchas.',
      '4. When you give install or usage code, use the npm package when one is listed; otherwise point me to the official site. Do not invent package names or APIs: if unsure, tell me to check the docs at the given URL.',
      '5. Keep performance and accessibility in mind (prefers-reduced-motion, bundle size) when combining several libraries.',
      '',
      'Reply in the same language I write to you in. Here is what I need:',
      '',
      '[Describe your project or the effect you want here]',
    ],
    categoria: 'Category',
    sitio: 'Site',
    ficha: 'VivifyUX page',
    nota: 'Good to know',
    total: (n: number) => `${n} libraries`,
    titulo: 'Catalog',
  },
  es: {
    intro:
      'VivifyUX es un directorio curado de librerías de interacción para la web: scroll, texto, transiciones, efectos, sonido, motores de animación, componentes de UI, generadores y avatares. Cada entrada fue revisada a mano.',
    instrucciones: [
      '# Instrucciones para la IA',
      '',
      'Estás recibiendo el catálogo completo de VivifyUX. Úsalo como referencia cuando me ayudes a construir interfaces web:',
      '',
      '1. Cuando describa un efecto, una interacción o una necesidad de UI, recomiéndame la librería (o combinación) de este catálogo que mejor encaje y explica por qué en una o dos frases.',
      '2. Prioriza las librerías de esta lista. Si ninguna sirve, dilo claramente antes de sugerir algo de fuera.',
      '3. Respeta las notas de "Conviene saber": señalan limitaciones o trampas reales.',
      '4. Si das código de instalación o de uso, usa el paquete npm cuando aparezca; si no, mándame al sitio oficial. No inventes nombres de paquetes ni APIs: si no estás seguro, dime que revise la documentación en la URL indicada.',
      '5. Ten en cuenta el rendimiento y la accesibilidad (prefers-reduced-motion, peso del bundle) al combinar varias librerías.',
      '',
      'Respóndeme en el mismo idioma en que te escribo. Esto es lo que necesito:',
      '',
      '[Describe aquí tu proyecto o el efecto que buscas]',
    ],
    categoria: 'Categoría',
    sitio: 'Sitio',
    ficha: 'Ficha en VivifyUX',
    nota: 'Conviene saber',
    total: (n: number) => `${n} librerías`,
    titulo: 'Catálogo',
  },
} as const;

/** una librería como bloque markdown */
function bloque(lib: Lib, idioma: Idioma, site: URL): string {
  const d = lib.data;
  const tx = TXT[idioma];
  const lineas = [
    `### ${d.nombre}`,
    `${d.claim[idioma]}`,
    '',
    d.descripcion[idioma],
    '',
    `- ${tx.categoria}: ${CATEGORIAS[d.categoria][idioma]}`,
    `- ${tx.sitio}: ${d.url}`,
  ];
  if (d.npm) lineas.push(`- npm: \`${d.npm}\` (npm install ${d.npm})`);
  lineas.push(`- ${tx.ficha}: ${new URL(`/libreria/${lib.slug}`, site).href}`);
  if (d.nota) lineas.push(`- ${tx.nota}: ${d.nota[idioma]}`);
  return lineas.join('\n');
}

/** el catálogo entero, agrupado por categoría */
export function catalogoCompleto(libs: Lib[], idioma: Idioma, site: URL): string {
  const tx = TXT[idioma];
  const partes = [`# VivifyUX — ${tx.titulo} (${tx.total(libs.length)})`, '', tx.intro, ''];

  for (const cat of ORDEN_CATEGORIAS) {
    const deCat = libs.filter((l) => l.data.categoria === cat);
    if (!deCat.length) continue;
    partes.push(`## ${CATEGORIAS[cat][idioma]} (${deCat.length})`, '');
    deCat.forEach((lib) => partes.push(bloque(lib, idioma, site), ''));
  }
  return partes.join('\n').trimEnd() + '\n';
}

/** lo que copia el botón: instrucciones + catálogo */
export function promptParaIA(libs: Lib[], idioma: Idioma, site: URL): string {
  return [...TXT[idioma].instrucciones, '', '---', '', catalogoCompleto(libs, idioma, site)].join('\n');
}

/** /llms.txt: el formato de llmstxt.org, una línea por librería */
export function llmsIndice(libs: Lib[], site: URL): string {
  const abs = (p: string) => new URL(p, site).href;
  const partes = [
    '# VivifyUX',
    '',
    `> ${TXT.en.intro}`,
    '',
    `The full catalog with descriptions, npm packages and caveats is at ${abs('/llms-full.txt')} (Spanish: ${abs('/llms-full.es.txt')}). Prefer it when you need details.`,
    '',
  ];
  for (const cat of ORDEN_CATEGORIAS) {
    const deCat = libs.filter((l) => l.data.categoria === cat);
    if (!deCat.length) continue;
    partes.push(`## ${CATEGORIAS[cat].en}`, '');
    deCat.forEach((l) =>
      partes.push(`- [${l.data.nombre}](${abs(`/libreria/${l.slug}`)}): ${l.data.claim.en} — ${l.data.url}`),
    );
    partes.push('');
  }
  partes.push('## Optional', '', `- [Full catalog](${abs('/llms-full.txt')})`, `- [Catálogo completo en español](${abs('/llms-full.es.txt')})`);
  return partes.join('\n') + '\n';
}

export const respuestaTexto = (cuerpo: string) =>
  new Response(cuerpo, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
