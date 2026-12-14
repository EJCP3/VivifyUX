import type { APIRoute } from 'astro';
import { librerias, llmsIndice, respuestaTexto } from '../lib/catalogo-ia';

/* índice para IAs, formato llmstxt.org */
export const GET: APIRoute = async ({ site }) => respuestaTexto(llmsIndice(await librerias(), site!));
