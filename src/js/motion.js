// Coopa — animaciones: scroll suave (Lenis) + GSAP ScrollTrigger.
// Solo se ejecuta si <html> tiene la clase "motion" (JS activo y sin prefers-reduced-motion).
// GSAP, ScrollTrigger y Lenis van empaquetados en src/vendor/motion-libs.js porque
// el sitio se publica sin compilar: el navegador no puede resolver paquetes de npm.
import { gsap, ScrollTrigger, Lenis } from '../vendor/motion-libs.js';

const EASE = 'expo.out';

// Envuelve cada palabra en una máscara para que entre desde abajo.
function splitWords(el) {
  const words = [];
  const walk = (node) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const mask = document.createElement('span');
          mask.className = 'split-mask';
          const word = document.createElement('span');
          word.className = 'split-word';
          word.textContent = part;
          mask.appendChild(word);
          frag.appendChild(mask);
          words.push(word);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        walk(child);
      }
    });
  };
  // El texto original queda disponible para lectores de pantalla.
  el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  walk(el);
  return words;
}

export function initMotion() {
  const root = document.documentElement;
  if (!root.classList.contains('motion')) return null;

  gsap.registerPlugin(ScrollTrigger);

  // ---------- Scroll suave ----------
  const lenis = new Lenis({ duration: 1.05, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // ---------- Barra de progreso ----------
  const progress = document.getElementById('scrollProgress');
  if (progress) {
    gsap.to(progress, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
    });
  }

  // ---------- Hero ----------
  const heroTitle = document.querySelector('[data-split]');
  if (heroTitle) {
    const words = splitWords(heroTitle);
    gsap.set(heroTitle, { visibility: 'visible' });
    const tl = gsap.timeline({ defaults: { ease: EASE } });
    tl.from(words, { yPercent: 115, duration: 1.2, stagger: 0.07 }, 0.1)
      .fromTo('[data-hero]', { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 1, stagger: 0.09 }, 0.35)
      .from('#heroStage', { opacity: 0, y: 90, duration: 1.5 }, 0.55);

    const win = document.getElementById('heroWindow');
    if (win) {
      gsap.fromTo(win,
        { rotateX: 16, scale: 0.93 },
        {
          rotateX: 0, scale: 1, ease: 'none',
          scrollTrigger: { trigger: '#heroStage', start: 'top 92%', end: 'top 18%', scrub: 0.6 },
        });
    }
  }

  // ---------- Reveals ----------
  const reveals = gsap.utils.toArray('.reveal');
  gsap.set(reveals, { y: 34 });
  ScrollTrigger.batch(reveals, {
    start: 'top 88%',
    once: true,
    onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1.1, ease: EASE, stagger: 0.12, overwrite: true }),
  });

  gsap.utils.toArray('[data-stagger]').forEach((group) => {
    const items = Array.from(group.children);
    gsap.set(items, { y: 48 });
    ScrollTrigger.batch(items, {
      start: 'top 90%',
      once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1.1, ease: EASE, stagger: 0.09, overwrite: true, clearProps: 'transform' }),
    });
  });

  // ---------- Antes / con Coopa ----------
  const papers = gsap.utils.toArray('.paper');
  if (papers.length) {
    gsap.from(papers, {
      opacity: 0, y: -40, rotation: () => gsap.utils.random(-14, 14), duration: 0.9, ease: 'back.out(1.4)', stagger: 0.12,
      scrollTrigger: { trigger: '.paper-stack', start: 'top 80%', once: true },
    });
  }
  const flow = document.querySelector('.flow');
  if (flow) {
    const paths = flow.querySelectorAll('.draw');
    paths.forEach((p) => {
      const len = p.getTotalLength();
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
    });
    const tl = gsap.timeline({ scrollTrigger: { trigger: flow, start: 'top 78%', once: true }, defaults: { ease: EASE } });
    tl.from('.flow-source', { opacity: 0, scale: 0.8, duration: 0.7, ease: 'back.out(1.8)' })
      .to(paths, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut', stagger: 0.08 }, '-=0.2')
      .from('.flow-targets .flow-node', { opacity: 0, y: -12, duration: 0.6, stagger: 0.1 }, '-=0.35');
  }

  // ---------- Parallax suave en el video explicativo ----------
  const player = document.getElementById('player');
  if (player) {
    gsap.fromTo(player, { scale: 0.92 }, {
      scale: 1, ease: 'none',
      scrollTrigger: { trigger: player, start: 'top 95%', end: 'top 35%', scrub: 0.6 },
    });
  }

  // ---------- Botones magnéticos ----------
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('[data-magnetic]').forEach((btn) => {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'power3.out' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'power3.out' });
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.22);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.3);
      });
      btn.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
    });
  }

  // Recalcular posiciones cuando cargan fuentes e imágenes.
  if (document.fonts?.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());

  return lenis;
}
