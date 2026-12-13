import { defineConfig } from 'astro/config';

export default defineConfig({
  /* De acÃ¡ salen el canonical y las URL absolutas de og:image y og:url. Tiene
     que ser un dominio que resuelva: mientras apuntaba a vivifyux.com â€”que
     todavÃ­a no estÃ¡ conectadoâ€” Telegram pedÃ­a la imagen ahÃ­, no la encontraba,
     y armaba la tarjeta sin ella.

     Cuando el dominio propio estÃ© apuntando a Vercel, cambiar esta lÃ­nea por
     'https://vivifyux.com' y volver a desplegar. */
  site: 'https://vivifyux.wisslabx.com',
});
