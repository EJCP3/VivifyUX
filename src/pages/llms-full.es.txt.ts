import type { APIRoute } from 'astro';
import { catalogoCompleto, librerias, respuestaTexto } from '../lib/catalogo-ia';

/* el catálogo entero en español, en un solo archivo */
export const GET: APIRoute = async ({ site }) =>
  respuestaTexto(catalogoCompleto(await librerias(), 'es', site!));
