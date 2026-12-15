// Coopa — interacciones del sitio (sin dependencias).
// `lenis` es la instancia de scroll suave, o null si las animaciones están desactivadas.

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initSite(lenis) {
  initYear();
  initNav(lenis);
  initAnchors(lenis);
  initTabs();
  initFaq();
  initBilling();
  initVideos();
  initPlayer();
  initHowItWorks();
  initMarquee();
  initContactForm();
  initCookies();
}

// ---------- Año del footer ----------
function initYear() {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

// ---------- Nav: estado al scrollear + menú móvil ----------
function initNav(lenis) {
  const nav = document.getElementById('siteNav');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('primaryNav');

  if (nav) {
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  if (!navToggle || !navLinks) return;
  const setOpen = (open) => {
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    navLinks.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (lenis) { if (open) lenis.stop(); else lenis.start(); }
  };
  navToggle.addEventListener('click', () => setOpen(navToggle.getAttribute('aria-expanded') !== 'true'));
  navLinks.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') { setOpen(false); navToggle.focus(); }
  });
  window.matchMedia('(min-width: 941px)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });
}

// ---------- Scroll a anclas con offset del nav ----------
function initAnchors(lenis) {
  const OFFSET = 92;
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href) return;
      if (href === '#') {
        e.preventDefault();
        if (lenis) lenis.scrollTo(0); else window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        return;
      }
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -OFFSET, duration: 1.3 });
      } else {
        const top = target.getBoundingClientRect().top + window.scrollY - OFFSET;
        window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
      history.pushState(null, '', href);
    });
  });
}

// ---------- Tabs: roles ----------
function initTabs() {
  const tabs = Array.from(document.querySelectorAll('.role-tab'));
  const panels = Array.from(document.querySelectorAll('.role-panel'));
  if (!tabs.length) return;

  const activateTab = (tab) => {
    tabs.forEach((t) => {
      const selected = t === tab;
      t.setAttribute('aria-selected', String(selected));
      t.setAttribute('tabindex', selected ? '0' : '-1');
    });
    panels.forEach((p) => {
      const match = p.id === tab.getAttribute('aria-controls');
      p.classList.toggle('is-active', match);
      if (match) p.removeAttribute('hidden'); else p.setAttribute('hidden', '');
    });
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', (e) => {
      const idx = tabs.indexOf(tab);
      let next = null;
      if (e.key === 'ArrowRight') next = tabs[(idx + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') next = tabs[(idx - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') next = tabs[0];
      else if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); activateTab(next); next.focus(); }
    });
  });
}

// ---------- FAQ ----------
function initFaq() {
  document.querySelectorAll('.faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.setAttribute('aria-expanded', String(btn.getAttribute('aria-expanded') !== 'true'));
    });
  });
}

// ---------- Planes: mensual / anual ----------
// Los valores salen de data-mensual / data-anual (el 10 % anual ya está calculado en el HTML).
function initBilling() {
  const planes = document.getElementById('planes');
  if (!planes) return;
  const billingOpts = Array.from(planes.querySelectorAll('.billing-opt'));
  const priceNums = Array.from(planes.querySelectorAll('.price-num'));
  const annualNotes = Array.from(planes.querySelectorAll('.price-annual-note'));
  const toNumber = (s) => Number(String(s).replace(/\./g, ''));
  const format = (n) => Math.round(n).toLocaleString('es-AR');

  const roll = (el, finalText) => {
    if (prefersReducedMotion) { el.textContent = finalText; return; }
    const from = toNumber(el.textContent);
    const to = toNumber(finalText);
    const start = performance.now();
    const DURATION = 520;
    cancelAnimationFrame(el._raf);
    const tick = (now) => {
      const t = Math.min(1, (now - start) / DURATION);
      const eased = 1 - Math.pow(1 - t, 4);
      el.textContent = t < 1 ? format(from + (to - from) * eased) : finalText;
      if (t < 1) el._raf = requestAnimationFrame(tick);
    };
    el._raf = requestAnimationFrame(tick);
  };

  const setBilling = (mode) => {
    if (planes.getAttribute('data-billing') === mode) return;
    planes.setAttribute('data-billing', mode);
    billingOpts.forEach((opt) => {
      const active = opt.dataset.billingOpt === mode;
      opt.classList.toggle('is-active', active);
      opt.setAttribute('aria-pressed', String(active));
    });
    priceNums.forEach((num) => { const val = num.dataset[mode]; if (val) roll(num, val); });
    annualNotes.forEach((note) => { note.hidden = mode !== 'anual'; });
  };

  billingOpts.forEach((opt) => opt.addEventListener('click', () => setBilling(opt.dataset.billingOpt)));
}

// ---------- Videos en loop: reproducen solo cuando están en pantalla ----------
function initVideos() {
  const videos = Array.from(document.querySelectorAll('video[data-autoplay]'));
  if (!videos.length) return;
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    // Sin autoplay: queda el poster y el usuario decide con los controles nativos.
    videos.forEach((v) => { v.controls = true; });
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      target._inView = isIntersecting;
      syncVideo(target);
    });
  }, { threshold: 0.25 });
  videos.forEach((v) => io.observe(v));
}

function syncVideo(video) {
  const clip = video.closest('.how-stage .how-clip');
  const shouldPlay = video._inView && (!clip || clip.classList.contains('is-active'));
  if (shouldPlay) {
    const p = video.play();
    if (p && p.catch) p.catch(() => {});
  } else {
    video.pause();
  }
}

// ---------- Video explicativo ----------
function initPlayer() {
  const player = document.getElementById('player');
  const video = document.getElementById('playerVideo');
  const btn = document.getElementById('playerBtn');
  if (!player || !video || !btn) return;
  btn.addEventListener('click', () => {
    video.controls = true;
    player.classList.add('is-playing');
    const p = video.play();
    if (p && p.catch) p.catch(() => {});
    video.focus();
  });
  video.addEventListener('ended', () => {
    video.controls = false;
    player.classList.remove('is-playing');
    video.load(); // vuelve al poster
  });
}

// ---------- Cómo funciona: paso activo según el scroll ----------
function initHowItWorks() {
  const grid = document.getElementById('howGrid');
  if (!grid) return;
  const steps = Array.from(grid.querySelectorAll('.how-step'));
  const clips = Array.from(grid.querySelectorAll('.how-clip'));
  const dots = Array.from(grid.querySelectorAll('.how-progress span'));
  const stageInner = grid.querySelector('.how-stage-inner');
  const progress = grid.querySelector('.how-progress');
  const mobile = window.matchMedia('(max-width: 900px)');

  const setActive = (i) => {
    steps.forEach((s, n) => s.classList.toggle('is-active', n === i));
    clips.forEach((c, n) => {
      c.classList.toggle('is-active', n === i);
      const v = c.querySelector('video');
      if (v && v._inView !== undefined) syncVideo(v);
    });
    dots.forEach((d, n) => d.classList.toggle('is-active', n === i));
  };

  // En pantallas chicas cada clip va dentro de su paso; en escritorio, en el escenario fijo.
  const layout = () => {
    if (mobile.matches) {
      steps.forEach((s, i) => clips[i] && s.appendChild(clips[i]));
      grid.classList.add('is-inline');
    } else {
      clips.forEach((c) => stageInner.insertBefore(c, progress));
      grid.classList.remove('is-inline');
    }
    clips.forEach((c) => { const v = c.querySelector('video'); if (v && v._inView !== undefined) syncVideo(v); });
  };
  layout();
  mobile.addEventListener('change', layout);
  setActive(0);

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (mobile.matches) return;
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(Number(entry.target.dataset.step));
      });
    }, { rootMargin: '-48% 0px -48% 0px', threshold: 0 });
    steps.forEach((s) => io.observe(s));
  }
}

// ---------- Marquesina de localidades ----------
function initMarquee() {
  document.querySelectorAll('.marquee-row').forEach((row) => {
    // Se duplica el contenido para que el loop de -50 % empalme sin corte.
    row.innerHTML += row.innerHTML;
  });
}

// ---------- Formulario de contacto ----------
// El action del <form> apunta al endpoint clásico de FormSubmit, que solo se
// usa como fallback sin JS (responde 302 hacia _next). Desde JS posteamos al
// endpoint /ajax/, que devuelve JSON con CORS y NO redirige: seguir el 302
// hacia coopa.com.ar hacía fallar la verificación CORS del fetch y mostraba
// un error falso, aunque el mail ya se había enviado.
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;
  const feedback = form.querySelector('#formFeedback');
  const submitBtn = form.querySelector('button[type="submit"]');
  const ajaxAction = form.action.replace(
    /^(https?:\/\/formsubmit\.co)\/(?!ajax\/)/,
    '$1/ajax/'
  );
  let sending = false;
  let sent = false;

  const setFeedback = (msg, isError) => {
    feedback.textContent = msg;
    feedback.classList.toggle('is-error', !!isError);
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Honeypot: bot detectado, no hacemos nada.
    const hp = form.querySelector('input[name="_honey"]');
    if (hp && hp.value) return;

    // Guardas anti-duplicado: ni doble click ni reenvío tras un envío OK.
    if (sending || sent) return;

    if (!form.checkValidity()) {
      setFeedback('Revisá los campos marcados, por favor.', true);
      form.reportValidity();
      return;
    }

    sending = true;
    submitBtn.disabled = true;
    setFeedback('Enviando…', false);

    // _next solo aplica al fallback sin JS; enviarlo por ajax provocaría el redirect.
    const payload = {};
    new FormData(form).forEach((value, key) => {
      if (key === '_next' || key === '_honey') return;
      payload[key] = value;
    });

    try {
      const res = await fetch(ajaxAction, {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      });

      // FormSubmit devuelve {"success":"true"} (success viene como string).
      const data = await res.json().catch(() => null);
      const ok = res.ok && (!data || String(data.success) === 'true');
      if (!ok) throw new Error(data && data.message ? data.message : `HTTP ${res.status}`);

      sent = true;
      form.reset();
      setFeedback('¡Gracias! Te respondemos en menos de 24 hs.', false);
      submitBtn.textContent = 'Mensaje enviado ✓';
    } catch (err) {
      setFeedback(
        'No pudimos enviar el mensaje. Probá de nuevo o escribinos a contacto@coopa.com.ar',
        true
      );
      submitBtn.disabled = false;
    } finally {
      sending = false;
    }
  });

  // Fallback sin JS: FormSubmit redirige a /?ok=1. Confirmamos el envío igual.
  if (new URLSearchParams(location.search).get('ok') === '1') {
    sent = true;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Mensaje enviado ✓';
    setFeedback('¡Gracias! Te respondemos en menos de 24 hs.', false);
  }
}

// ---------- Consentimiento de cookies ----------
// Contrato: localStorage["coopa.cookieConsent.v1"] = JSON {
//   essential: true, analytics: bool, marketing: bool, decidedAt: ISO string, version: 1 }
// Cualquier integración de analítica debe escuchar el CustomEvent "coopa:consent"
// o leer esa clave antes de cargar scripts de seguimiento.
const CONSENT_KEY = 'coopa.cookieConsent.v1';

function readConsent() {
  try { return JSON.parse(localStorage.getItem(CONSENT_KEY) || 'null'); }
  catch { return null; }
}

function writeConsent({ analytics, marketing }) {
  const payload = {
    essential: true,
    analytics: !!analytics,
    marketing: !!marketing,
    decidedAt: new Date().toISOString(),
    version: 1,
  };
  try { localStorage.setItem(CONSENT_KEY, JSON.stringify(payload)); } catch {}
  window.dispatchEvent(new CustomEvent('coopa:consent', { detail: payload }));
  return payload;
}

function initCookies() {
  const banner = document.getElementById('cookieBanner');
  if (banner) {
    const decide = (consent) => {
      writeConsent(consent);
      banner.classList.remove('is-visible');
      setTimeout(() => { banner.hidden = true; }, 280);
    };
    if (!readConsent()) {
      setTimeout(() => {
        banner.hidden = false;
        requestAnimationFrame(() => banner.classList.add('is-visible'));
      }, 1800);
    }
    document.getElementById('cookieAccept')?.addEventListener('click', () => decide({ analytics: true, marketing: true }));
    document.getElementById('cookieReject')?.addEventListener('click', () => decide({ analytics: false, marketing: false }));
  }

  // Página de preferencias (cookies.html#preferencias)
  const prefsForm = document.getElementById('cookiePreferences');
  if (prefsForm) {
    const stored = readConsent();
    const analyticsToggle = prefsForm.querySelector('input[name="analytics"]');
    const marketingToggle = prefsForm.querySelector('input[name="marketing"]');
    if (stored) {
      if (analyticsToggle) analyticsToggle.checked = !!stored.analytics;
      if (marketingToggle) marketingToggle.checked = !!stored.marketing;
    }
    prefsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      writeConsent({ analytics: analyticsToggle?.checked, marketing: marketingToggle?.checked });
      const feedback = prefsForm.querySelector('.prefs-feedback');
      if (feedback) {
        feedback.textContent = 'Preferencias guardadas.';
        feedback.classList.add('is-success');
      }
    });
  }
}
