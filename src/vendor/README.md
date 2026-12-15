# Librerías empaquetadas

`motion-libs.js` contiene GSAP 3 (con ScrollTrigger) y Lenis en un solo módulo ES.
Está en el repo porque el sitio se publica tal cual, sin paso de build.

Para regenerarlo (por ejemplo, al actualizar versiones):

```bash
npm install --no-save gsap lenis
printf "export { default as gsap } from 'gsap';\nexport { ScrollTrigger } from 'gsap/ScrollTrigger';\nexport { default as Lenis } from 'lenis';\n" > _entry.js
npx esbuild _entry.js --bundle --format=esm --minify --outfile=src/vendor/motion-libs.js
rm _entry.js
```
