/* PULSOLAB · versión definitiva
   - Scroll suave con Lenis, sincronizado con GSAP ScrollTrigger.
   - Intro: la P se dibuja trazo por trazo como una señal que se sintoniza, se abre por su diagonal y deja ver el titular.
   - Proyectos: las capturas reales pasan rápido con la sección fija y se sintoniza el primer canal a pantalla completa;
     luego cada canal se apila encima del anterior.
   - Textos que se revelan, frases que se encienden, el pedido que se escribe, cursor propio en escritorio.
   Con movimiento reducido (o sin GSAP) no corre nada de esto y la página se ve completa y quieta. */
(() => {
  'use strict';
  const raiz = document.documentElement;
  const quieto = raiz.classList.contains('quieto');
  const hayGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
  const anima = hayGsap && !quieto;
  const movil = matchMedia('(max-width: 899px)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  if (anima) {
    gsap.registerPlugin(ScrollTrigger);
    raiz.classList.add('anima');
  }

  /* ---------- Scroll suave ---------- */
  let lenis = null;
  if (anima && typeof Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  let posValientte = null; // Dónde el primer canal queda a pantalla completa (lo fija el barrido).
  function irA(destino) {
    let y = destino;
    if (typeof destino !== 'number') {
      if (destino.id === 'canal-valientte' && posValientte != null) y = posValientte;
      else y = destino.getBoundingClientRect().top + scrollY;
    }
    if (lenis) lenis.scrollTo(y, { duration: 1.4 });
    else scrollTo({ top: y, behavior: quieto ? 'auto' : 'smooth' });
  }

  /* ---------- Menú y enlaces internos ---------- */
  const nav = $('.nav');
  const botonMenu = $('.nav__menu');
  const menu = $('#menu');
  function abrirMenu() {
    menu.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('abierto')));
    botonMenu.setAttribute('aria-expanded', 'true');
    botonMenu.querySelector('.visualmente-oculto').textContent = 'Cerrar menú';
    lenis?.stop();
  }
  function cerrarMenu() {
    if (!menu || menu.hidden) return;
    menu.classList.remove('abierto');
    botonMenu.setAttribute('aria-expanded', 'false');
    botonMenu.querySelector('.visualmente-oculto').textContent = 'Abrir menú';
    lenis?.start();
    setTimeout(() => { if (!menu.classList.contains('abierto')) menu.hidden = true; }, 600);
  }
  botonMenu?.addEventListener('click', () => (menu.hidden ? abrirMenu() : cerrarMenu()));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrarMenu(); });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    const el = document.querySelector(a.getAttribute('href'));
    if (!el) return;
    e.preventDefault();
    cerrarMenu();
    irA(el);
    if (a.getAttribute('href') === '#contenido') el.focus?.({ preventScroll: true });
  });

  /* ---------- Menú superior: se esconde al bajar y vuelve al subir ---------- */
  let ultimoY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    nav.classList.toggle('nav--fondo', y > 40);
    if (menu.hidden) nav.classList.toggle('nav--oculta', y > 200 && y > ultimoY);
    ultimoY = y;
  }, { passive: true });

  /* ---------- Intro ---------- */
  function intro() {
    const capa = $('.intro');
    return new Promise((listo) => {
      if (!anima || !capa || location.hash || scrollY > 10) { capa?.remove(); listo(); return; }
      capa.style.animation = 'none';
      const lineas = $$('.portada__titulo .linea > span');
      const resto = ['.portada__pie', '.portada__firma', '.nav'];
      const svg = $('.intro__p', capa);
      const trazos = $$('.intro__trazo', capa);
      const pulso = $('.intro__pulso', capa);
      const desplazar = $('feDisplacementMap', capa);
      const ruido = $('feTurbulence', capa);
      const [hojaA, hojaB] = $$('.intro__hoja', capa);
      const D = Math.hypot(innerWidth, innerHeight) * 0.75;
      const senal = { v: 48 };

      gsap.set(lineas, { yPercent: 108 });
      gsap.set(resto, { autoAlpha: 0, y: 18 });
      lenis?.stop();

      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete() { capa.remove(); lenis?.start(); gsap.set(resto, { clearProps: 'transform,opacity,visibility' }); listo(); },
      });
      // 1. Los tres trazos se dibujan mientras la señal se estabiliza.
      tl.to(trazos, { strokeDashoffset: 0, duration: 0.62, stagger: 0.17, ease: 'power2.inOut' }, 0)
        .to(senal, {
          v: 0, duration: 1.1, ease: 'power2.out',
          onUpdate() {
            desplazar.setAttribute('scale', senal.v.toFixed(1));
            if (senal.v > 1) ruido.setAttribute('seed', String((Math.random() * 60) | 0));
          },
        }, 0)
        .fromTo(svg, { scaleX: 1.06 }, { scaleX: 1, duration: 1.1, ease: 'elastic.out(1, .5)' }, 0)
        // 2. El pulso rojo recorre la P: sintonizada.
        .fromTo(pulso, { opacity: 1, strokeDashoffset: 0.16 }, { strokeDashoffset: -1.15, duration: 0.5, ease: 'power2.in' }, 0.95)
        .set(pulso, { opacity: 0 })
        // 3. Se abre por su diagonal y deja ver el titular.
        .addLabel('abre', 1.35)
        .to(svg, { scale: 2.4, autoAlpha: 0, duration: 0.5, ease: 'power2.in' }, 'abre')
        .to(hojaA, { x: -0.8 * D, y: -0.6 * D, duration: 0.95, ease: 'power4.inOut' }, 'abre')
        .to(hojaB, { x: 0.8 * D, y: 0.6 * D, duration: 0.95, ease: 'power4.inOut' }, 'abre')
        .to(lineas, { yPercent: 0, duration: 1, stagger: 0.07, ease: 'power4.out' }, 'abre+=.3')
        .to(resto, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.07 }, 'abre+=.75');
      // En celular dura menos de 2 segundos.
      if (movil) tl.timeScale(1.6);
    });
  }

  /* ---------- Proyectos: barrido + canales apilados ---------- */
  function proyectos() {
    const barrido = $('.barrido');
    const fotos = $$('.barrido__foto');
    const frec = $('.barrido__frec');
    const primero = $('.proyecto--primero');
    const lista = $$('.proyectos__lista .proyecto');
    const selector = $('.selector');
    const enlaces = $$('a', selector);
    const marcar = (i) => enlaces.forEach((a, j) => a.setAttribute('aria-current', String(i === j)));

    // Posiciones fijas (no al azar) para que siempre se vea igual: x vw, y vh, giro.
    const pos = movil
      ? [[-10, -7, -4], [9, 5, 3], [-6, 8, -2], [8, -8, 3], [-9, 2, 2], [6, 9, -3], [-3, -5, 2], [10, 3, -2], [0, 0, 0]]
      : [[-17, -10, -3], [15, 8, 2.5], [-9, 12, -1.5], [19, -7, 3], [-15, 5, 1.5], [7, -12, -2], [-4, 9, 2], [14, 2, -1], [0, 0, 0]];
    const largo = movil ? 1.8 : 2.6; // Pantallas de scroll para el barrido.
    const PRINCIPAL = 4.5; // Duración interna del barrido en la línea de tiempo.
    const COLA = PRINCIPAL / largo; // La última pantalla: el canal siguiente sube encima.

    const inicioFoto = (i) => 0.25 + i * 0.32;
    const ABRE = inicioFoto(fotos.length - 1) + 0.3;
    const FIN = ABRE + 0.85;

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: barrido,
        start: 'top top',
        end: () => '+=' + (innerHeight * largo + barrido.offsetHeight),
        pin: true,
        scrub: movil ? 0.35 : 0.6,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onRefresh(st) { posValientte = st.start + innerHeight * largo * ((FIN + PRINCIPAL) / 2 / PRINCIPAL); },
      },
    });

    // El título se aleja mientras pasan las capturas.
    tl.to('.barrido__cabeza', { scale: 0.9, autoAlpha: 0.18, duration: 1.2, ease: 'power1.in' }, 0.2);

    // Las capturas caen una encima de otra, muy rápido.
    // Posición de cada captura en píxeles (se recalcula si cambia el tamaño de la pantalla).
    const ubicar = () => fotos.forEach((f, i) => {
      const [x, y, r] = pos[i] || [0, 0, 0];
      gsap.set(f, { xPercent: -50, yPercent: -50, x: innerWidth * x / 100, y: innerHeight * y / 100, rotation: r });
    });
    ubicar();
    ScrollTrigger.addEventListener('refreshInit', ubicar);
    fotos.forEach((f, i) => {
      tl.fromTo(f,
        { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.12 },
        { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 0.3, ease: 'power3.out', immediateRender: false },
        inicioFoto(i));
    });

    // La frecuencia gigante va bajando con cada captura hasta 100.6.
    let fActual = '';
    tl.eventCallback('onUpdate', () => {
      const t = tl.time();
      let idx = -1;
      fotos.forEach((f, i) => { if (t >= inicioFoto(i)) idx = i; });
      const ver = idx >= 0 && t < FIN;
      frec.style.visibility = ver ? 'visible' : 'hidden';
      fotos.forEach((f, i) => { f.style.visibility = i <= idx && t < FIN ? 'visible' : 'hidden'; });
      if (idx >= 0 && fotos[idx].dataset.f !== fActual) { fActual = fotos[idx].dataset.f; frec.textContent = fActual; }
    });

    // El primer canal crece desde la última captura hasta llenar la pantalla.
    const recorte = () => {
      const w = fotos[0].offsetWidth, h = fotos[0].offsetHeight;
      const W = barrido.clientWidth, H = barrido.clientHeight;
      return `inset(${(H - h) / 2}px ${(W - w) / 2}px ${(H - h) / 2}px ${(W - w) / 2}px)`;
    };
    const fotoPrimero = $('.proyecto__foto img', primero);
    const fichaPrimero = $('.proyecto__ficha', primero);
    const frecPrimero = $('.proyecto__frec', primero);
    tl.to('.barrido__cabeza', { autoAlpha: 0, duration: 0.3 }, ABRE)
      .set(primero, { visibility: 'visible' }, ABRE)
      .fromTo(primero, { clipPath: recorte }, { clipPath: 'inset(0px 0px 0px 0px)', duration: 0.8, ease: 'power3.inOut', immediateRender: false }, ABRE)
      .fromTo(fotoPrimero, { scale: 1.3 }, { scale: 1, duration: 0.8, ease: 'power3.inOut', immediateRender: false }, ABRE)
      .set(frecPrimero, { autoAlpha: 0 }, 0)
      .set(frecPrimero, { autoAlpha: 1 }, FIN)
      .fromTo(fichaPrimero, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power3.out', immediateRender: false }, FIN - 0.2)
      .to({}, { duration: PRINCIPAL - FIN }, FIN);
    gsap.set(fichaPrimero, { autoAlpha: 0 });

    // Cola: el siguiente canal sube encima y este se hunde un poco.
    tl.to(primero, { scale: 0.92, autoAlpha: 0.35, duration: COLA, ease: 'power1.in' }, PRINCIPAL);

    // Canales apilados: cada uno queda fijo y el siguiente lo tapa.
    lista.forEach((p, i) => {
      if (i < lista.length - 1) {
        ScrollTrigger.create({ trigger: p, start: 'top top', end: () => '+=' + p.offsetHeight, pin: true, pinSpacing: false });
        gsap.to(p, {
          scale: 0.92, autoAlpha: 0.35, ease: 'power1.in',
          scrollTrigger: { trigger: p, start: 'top top', end: () => '+=' + p.offsetHeight, scrub: true },
        });
      }
      // La foto entra con un leve acercamiento y la frecuencia sube.
      gsap.fromTo($('.proyecto__foto img', p), { scale: 1.18 }, {
        scale: 1, ease: 'none',
        scrollTrigger: { trigger: p, start: 'top bottom', end: 'top top', scrub: true },
      });
      gsap.fromTo($('.proyecto__frec', p), { yPercent: 40, autoAlpha: 0 }, {
        yPercent: 0, autoAlpha: 1, ease: 'power3.out',
        scrollTrigger: { trigger: p, start: 'top 70%', end: 'top 10%', scrub: true },
      });
      gsap.fromTo($('.proyecto__ficha', p), { y: 60, autoAlpha: 0 }, {
        y: 0, autoAlpha: 1, ease: 'power3.out',
        scrollTrigger: { trigger: p, start: 'top 45%', end: 'top 5%', scrub: true },
      });
      ScrollTrigger.create({ trigger: p, start: 'top 50%', onEnter: () => marcar(i + 1), onLeaveBack: () => marcar(i) });
    });

    // El selector aparece con el primer canal y se va al terminar la lista.
    ScrollTrigger.create({
      start: () => posValientte - innerHeight * 0.15,
      endTrigger: '.proyectos__lista',
      end: 'bottom 60%',
      toggleClass: { targets: selector, className: 'ver' },
    });
  }

  /* ---------- Textos que se revelan y frases que se encienden ---------- */
  function revelados() {
    ScrollTrigger.batch('.revelar, .aparece, .retrato, .semana__bajada, .escribeme__bajada', {
      start: 'top 85%',
      once: true,
      onEnter: (els) => els.forEach((el, i) => setTimeout(() => el.classList.add('visto'), i * 90)),
    });
    ScrollTrigger.create({ trigger: '.tachado', start: 'top 80%', once: true, onEnter: () => $('.tachado').classList.add('on') });
    ScrollTrigger.create({ trigger: '.pie', start: 'top 70%', once: true, onEnter: () => $('.pie').classList.add('visto') });

    // Cada palabra se enciende con el scroll.
    $$('.enciende').forEach((p) => {
      p.innerHTML = p.textContent.trim().split(/\s+/).map((w) => `<span class="pal">${w}</span>`).join(' ');
      gsap.fromTo($$('.pal', p), { opacity: 0.42 }, {
        opacity: 1, stagger: 0.1, ease: 'none',
        scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 48%', scrub: true },
      });
    });

    // Pasos: la línea se llena y el paso se enciende al pasar.
    $$('.paso').forEach((paso) => {
      ScrollTrigger.create({
        trigger: paso, start: 'top 68%',
        onEnter: () => paso.classList.add('activo'),
        onLeaveBack: () => paso.classList.remove('activo'),
      });
    });
  }

  /* ---------- El pedido se escribe solo ---------- */
  function pedido() {
    const chat = $('.chat');
    const globo = $('.chat__globo', chat);
    const estado = $('.chat__cabeza i', chat);
    const texto = globo.dataset.texto;
    globo.textContent = '';
    ScrollTrigger.create({
      trigger: chat, start: 'top 75%', once: true,
      onEnter() {
        const t = { p: 0 };
        gsap.to(t, {
          p: 1, duration: movil ? 2 : 2.6, ease: 'none', delay: 0.3,
          onUpdate() { globo.textContent = texto.slice(0, Math.round(texto.length * t.p)); },
          onComplete() {
            chat.classList.add('listo');
            estado.textContent = 'en línea';
            setTimeout(() => chat.classList.add('enviado'), 700);
          },
        });
      },
    });
  }

  /* ---------- Cursor propio ---------- */
  function cursor() {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const el = $('.cursor');
    const texto = $('.cursor__texto', el);
    raiz.classList.add('cursor-propio');
    const x = gsap.quickTo(el, 'x', { duration: 0.18, ease: 'power3' });
    const y = gsap.quickTo(el, 'y', { duration: 0.18, ease: 'power3' });
    addEventListener('pointermove', (e) => { x(e.clientX); y(e.clientY); el.classList.remove('fuera'); }, { passive: true });
    document.addEventListener('pointerleave', () => el.classList.add('fuera'));
    document.addEventListener('pointerover', (e) => {
      const blanco = e.target.closest('a, button, label, [data-cursor]');
      el.classList.toggle('activo', !!blanco);
      texto.textContent = blanco?.dataset.cursor || '';
    });
  }

  /* ---------- Arranque ---------- */
  if (!anima) { $('.intro')?.remove(); return; }
  proyectos();
  revelados();
  pedido();
  cursor();
  intro().then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
})();
