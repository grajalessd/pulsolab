/* PULSOLAB v3 · Proyectos como canales (sin librerías: Web Animations API)
   La perilla cambia de canal; cada cambio entra con interferencia (franjas que se acomodan).
   Sobre la pantalla, el cursor recorre las capturas del proyecto; en celular, tocar pasa a la siguiente
   y deslizar cambia de canal. */
(() => {
  'use strict';
  const sec = document.getElementById('proyectos');
  if (!sec) return;
  const quieto = document.documentElement.classList.contains('quieto');
  const g = !quieto && 'animate' in Element.prototype;
  const SALIDA = 'cubic-bezier(.22,1,.36,1)';
  const tactil = matchMedia('(hover: none)').matches;

  const tabs = [...sec.querySelectorAll('[role="tab"]')];
  const paneles = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));
  const pantalla = sec.querySelector('.pantalla');
  const base = pantalla.querySelector('.pantalla__base');
  const img = base.querySelector('img');
  const fuente = base.querySelector('source');
  const interf = pantalla.querySelector('.pantalla__interferencia');
  const contador = pantalla.querySelector('.pantalla__contador');
  const perilla = sec.querySelector('.perilla');
  const aguja = sec.querySelector('.perilla__aguja');
  const listaTabs = sec.querySelector('.perilla__canales');
  const movil = matchMedia('(max-width: 899px)');

  const datos = tabs.map(t => ({
    base: t.dataset.base,
    pantallas: t.dataset.pantallas.split('|'),
    nombre: t.querySelector('.perilla__n').textContent,
  }));
  const ruta = (b, n, modo = movil.matches ? 'movil' : 'pc') => `img/p/${b}-${modo}-${n}.webp`;
  const chica = (b, n, modo) => `img/p/${b}-${modo}-${n}-${modo === 'pc' ? 800 : 400}.webp`;
  const juego = (b, n, modo) => `${chica(b, n, modo)} ${modo === 'pc' ? 800 : 400}w, ${ruta(b, n, modo)} ${modo === 'pc' ? 1600 : 780}w`;
  const dos = n => String(n).padStart(2, '0');

  let actual = 0, nPantalla = 1;

  /* ---------- Precarga: el navegador elige el tamaño justo (srcset), igual que en la pantalla ---------- */
  const listas = new Map();
  const modo = () => (movil.matches ? 'movil' : 'pc');
  function precargar(i) {
    const d = datos[i];
    d.pantallas.forEach((_, k) => {
      const clave = `${d.base}-${modo()}-${k + 1}`;
      if (listas.has(clave)) return;
      const im = new Image();
      im.decoding = 'async';
      im.sizes = img.sizes;
      im.srcset = juego(d.base, k + 1, modo());
      im.src = ruta(d.base, k + 1);
      listas.set(clave, { im, listo: im.decode ? im.decode().catch(() => {}) : Promise.resolve() });
    });
  }
  const lista = (i) => {
    precargar(i);
    const e = listas.get(`${datos[i].base}-${modo()}-1`);
    return e.listo.then(() => e.im.currentSrc || e.im.src);
  };

  /* ---------- Pantalla ---------- */
  function poner(i, n) {
    const d = datos[i];
    fuente.srcset = juego(d.base, n, 'movil');
    img.srcset = juego(d.base, n, 'pc');
    img.src = ruta(d.base, n, 'pc');
    img.alt = `${d.nombre}, ${d.pantallas[n - 1].toLowerCase()}`;
    contador.textContent = `${dos(n)} / ${dos(d.pantallas.length)} · ${d.pantallas[n - 1]}`;
    nPantalla = n;
  }

  function parpadeo(fuerte) {
    if (!g) return;
    interf.getAnimations().forEach(a => a.cancel());
    interf.animate([{ opacity: fuerte ? 1 : .55 }, { opacity: 0 }], { duration: fuerte ? 550 : 300, easing: 'ease-out' });
  }

  let turno = 0;
  function interferencia(i) {
    const mio = ++turno;
    if (!g) { poner(i, 1); return; }
    lista(i).then((u) => {
      if (mio !== turno) return;                       // otro cambio ya tomó el turno
      pantalla.querySelectorAll('.pantalla__franja').forEach(f => f.remove());
      const N = 9, franjas = [];
      for (let k = 0; k < N; k++) {
        const f = document.createElement('div');
        f.className = 'pantalla__franja';
        f.style.backgroundImage = `url("${u}")`;
        f.style.clipPath = `inset(${(k / N) * 100}% 0 ${100 - ((k + 1) / N) * 100}% 0)`;
        pantalla.insertBefore(f, interf);
        franjas.push(f);
      }
      parpadeo(true);
      const orden = franjas.map((_, k) => k).sort(() => Math.random() - .5);
      const anims = franjas.map((f, k) => f.animate(
        [{ transform: `translateX(${((Math.random() - .5) * 90).toFixed(1)}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: 340, delay: orden[k] * 22, easing: SALIDA, fill: 'backwards' }));
      Promise.all(anims.map(a => a.finished)).then(() => {
        if (mio !== turno) return;
        poner(i, 1);
        img.decode?.().catch(() => {}).finally(() => franjas.forEach(f => f.remove()));
      }).catch(() => {});
    });
  }

  /* ---------- Aguja ---------- */
  function posAguja(i, inmediato) {
    const rt = tabs[i].getBoundingClientRect(), rp = perilla.getBoundingClientRect();
    const v = movil.matches ? { x: rt.left - rp.left, y: 0 } : { x: 0, y: rt.top - rp.top };
    const fin = `translate(${v.x}px, ${v.y}px)`;
    if (g && !inmediato) {
      const desde = getComputedStyle(aguja).transform;
      aguja.style.transform = fin;
      aguja.animate([{ transform: desde === 'none' ? 'none' : desde }, { transform: fin }], { duration: 550, easing: SALIDA });
    } else aguja.style.transform = fin;
  }
  /* ---------- Cambio de canal ---------- */
  function cambiar(i, { foco = false } = {}) {
    i = (i + tabs.length) % tabs.length;
    if (i === actual) return;
    actual = i;
    tabs.forEach((t, k) => {
      t.setAttribute('aria-selected', k === i ? 'true' : 'false');
      t.tabIndex = k === i ? 0 : -1;
    });
    if (foco) tabs[i].focus({ preventScroll: true });
    paneles.forEach((p, k) => (p.hidden = k !== i));
    if (g) [...paneles[i].children].forEach((h, k) => h.animate(
      [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
      { duration: 450, delay: k * 50, easing: SALIDA, fill: 'backwards' }));
    if (movil.matches) listaTabs.scrollTo({ left: tabs[i].offsetLeft - 4, behavior: quieto ? 'auto' : 'smooth' });
    interferencia(i);
    posAguja(i);
    precargar((i + 1) % tabs.length);
  }

  tabs.forEach((t, i) => t.addEventListener('click', () => cambiar(i)));
  listaTabs.addEventListener('keydown', (e) => {
    const mapa = { ArrowRight: actual + 1, ArrowLeft: actual - 1, Home: 0, End: tabs.length - 1 };
    if (!(e.key in mapa)) return;
    e.preventDefault();
    cambiar(mapa[e.key], { foco: true });
  });
  listaTabs.addEventListener('scroll', () => posAguja(actual, true), { passive: true });

  /* ---------- Recorrer las pantallas del proyecto ---------- */
  if (!tactil) {
    pantalla.addEventListener('pointermove', (e) => {
      const r = base.getBoundingClientRect();
      if (e.clientY > r.bottom) return;
      const total = datos[actual].pantallas.length;
      const n = Math.min(total, Math.max(1, Math.floor(((e.clientX - r.left) / r.width) * total) + 1));
      if (n !== nPantalla) { poner(actual, n); parpadeo(false); }
    });
    pantalla.addEventListener('pointerleave', () => { if (nPantalla !== 1) { poner(actual, 1); parpadeo(false); } });
  } else {
    let x0 = 0, y0 = 0;
    pantalla.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = e.clientY; });
    pantalla.addEventListener('pointerup', (e) => {
      const dx = e.clientX - x0, dy = e.clientY - y0;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) { cambiar(actual + (dx < 0 ? 1 : -1)); return; }
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
        const total = datos[actual].pantallas.length;
        poner(actual, (nPantalla % total) + 1);
        parpadeo(false);
      }
    });
  }

  /* ---------- El menú toma fondo después de la portada ---------- */
  const nav = document.querySelector('.nav'), portada = document.querySelector('.portada');
  const fondoNav = () => nav.classList.toggle('nav--fondo', scrollY > (portada ? portada.offsetHeight - innerHeight * .6 : 80));
  addEventListener('scroll', fondoNav, { passive: true });
  fondoNav();

  /* ---------- Arranque ---------- */
  posAguja(0, true);
  addEventListener('resize', () => posAguja(actual, true), { passive: true });
  movil.addEventListener?.('change', () => poner(actual, nPantalla));

  new IntersectionObserver((entradas, obs) => {
    if (!entradas[0].isIntersecting) return;
    obs.disconnect();
    precargar(0);
    precargar(1);
    (window.requestIdleCallback || setTimeout)(() => datos.forEach((_, i) => precargar(i)));
  }, { rootMargin: '600px 0px' }).observe(sec);

  // La entrada de los títulos (.revelar) la hace js/portada.js con IntersectionObserver.
})();
