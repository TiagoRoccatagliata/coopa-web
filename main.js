// Coopa — punto de entrada. Interacciones en src/js/site.js, animaciones en src/js/motion.js.
// El "?v=" evita que el navegador use una copia vieja en caché: al cambiar JS o CSS,
// subir ese número acá, en styles.css y en los <link>/<script> de los .html.
import { initMotion } from './src/js/motion.js?v=20261221';
import { initSite } from './src/js/site.js?v=20261221';

let lenis = null;
try {
  lenis = initMotion();
  if (lenis) document.documentElement.classList.add('motion-ready');
} catch (err) {
  // Si las animaciones fallan, el contenido tiene que quedar visible igual.
  document.documentElement.classList.remove('motion');
  console.error('[coopa] animaciones desactivadas:', err);
}
initSite(lenis);
