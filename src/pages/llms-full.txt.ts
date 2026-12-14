import type { APIRoute } from 'astro';
import { catalogoCompleto, librerias, respuestaTexto } from '../lib/catalogo-ia';

/* el catálogo entero en inglés, en un solo archivo */
export const GET: APIRoute = async ({ site }) =>
  respuestaTexto(catalogoCompleto(await librerias(), 'en', site!));
