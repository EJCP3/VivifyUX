import { globalState } from '../state';
import { idiomaActual } from '../idioma';
import { TEXTOS } from '../../i18n';

/** el botón "Copiar para IA": copia el prompt de la vista previa, que ya está
 *  en el idioma elegido porque pintarIdioma() reescribe su data-en/data-es */
export function setupCopiarIA() {
  const btn = document.querySelector<HTMLButtonElement>('[data-copiar-ia]');
  const fuente = document.querySelector<HTMLElement>('[data-prompt-ia]');
  if (!btn || !fuente) return;

  const rotulo = btn.querySelector<HTMLElement>('[data-i18n]') ?? btn;
  let timer: number | undefined;

  btn.addEventListener(
    'click',
    async () => {
      const texto = fuente.textContent ?? '';
      let ok = false;
      try {
        await navigator.clipboard.writeText(texto);
        ok = true;
      } catch {
        // sin permiso de portapapeles (http, iframes): el viejo truco del textarea
        const ta = document.createElement('textarea');
        ta.value = texto;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        ta.remove();
      }

      const L = idiomaActual();
      rotulo.textContent = ok ? TEXTOS['ia.copiado'][L] : TEXTOS['ia.error'][L];
      btn.dataset.estado = ok ? 'copiado' : 'error';
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        rotulo.textContent = TEXTOS['ia.copiar'][idiomaActual()];
        delete btn.dataset.estado;
      }, 2200);
    },
    { signal: globalState.abort.signal },
  );
}
