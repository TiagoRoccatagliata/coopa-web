// Coopa — punto de entrada. Interacciones en src/js/site.js, animaciones en src/js/motion.js.
import { initMotion } from './src/js/motion.js';
import { initSite } from './src/js/site.js';

let lenis = null;
try {
  lenis = initMotion();
} catch (err) {
  // Si las animaciones fallan, el contenido tiene que quedar visible igual.
  document.documentElement.classList.remove('motion');
  console.error('[coopa] animaciones desactivadas:', err);
}
initSite(lenis);
