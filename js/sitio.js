/* PULSOLAB · versión definitiva
   - Scroll suave con Lenis, sincronizado con GSAP ScrollTrigger.
   - Intro: la P se dibuja trazo por trazo como una señal que se sintoniza y se queda como logo de la portada;
     después aparece el titular.
   - Proyectos: las capturas reales pasan rápido con la sección fija (limpias, la frecuencia va en un dial pequeño)
     y se sintoniza el primer canal; luego cada canal se apila sobre el anterior con un instante de interferencia.
   - Instagram: foto de fondo, los tres beneficios con la escena fija y "Pruébalo tú" (un pedido de ejemplo).
   - Luz de "Al aire" en la cabecera, que se apaga al llegar al final de la transmisión.
   Con movimiento reducido (o sin GSAP) no corre nada de esto y la página se ve completa y quieta;
   "Pruébalo tú" funciona igual, sin escribir letra por letra. */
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

  /* ---------- Pruébalo tú: un pedido de ejemplo (funciona también sin movimiento) ---------- */
  function prueba() {
    const caja = $('.prueba');
    if (!caja) return;
    const producto = $('.prueba__producto', caja);
    const anadir = $('.prueba__anadir', caja);
    const [menos, mas] = $$('.prueba__cantidad button', caja);
    const salida = $('.prueba__cantidad output', caja);
    const chat = $('.prueba__chat', caja);
    const vacio = $('.prueba__vacio', caja);
    const mensaje = $('.chat__mensaje', chat);
    const globo = $('.prueba__globo', chat);
    const enviar = $('.prueba__enviar', chat);
    const estado = $('.prueba__estado', chat);
    const PRECIO = 250000;
    const pesos = (n) => '$' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    let elegido = false, cantidad = 1, escribiendo = null;

    function texto() {
      const linea = `• Anillo Doble halo de esmeralda${cantidad > 1 ? ` × ${cantidad}` : ''} · Plata 925 · ${pesos(PRECIO * cantidad)}`;
      return `Hola Valientte, quiero hacer este pedido:\n\n${linea}\n\n¿Me confirman disponibilidad, entrega y pago?`;
    }
    function terminar() {
      chat.classList.add('listo');
      enviar.disabled = false;
      estado.textContent = 'Escrito por la página';
    }
    function escribir() {
      const t = texto();
      chat.classList.remove('listo', 'enviado');
      enviar.disabled = true;
      estado.textContent = 'Escribiendo tu pedido…';
      if (escribiendo) cancelAnimationFrame(escribiendo);
      if (quieto) { globo.textContent = t; terminar(); return; }
      // Lo que ya coincide se queda; solo se reescribe desde donde cambió.
      const previo = globo.textContent;
      let desde = 0;
      while (desde < previo.length && previo[desde] === t[desde]) desde++;
      const inicio = performance.now(), vel = 22; // ms por letra
      const paso = (ahora) => {
        const n = Math.min(t.length, desde + Math.floor((ahora - inicio) / vel));
        globo.textContent = t.slice(0, n);
        if (n < t.length) escribiendo = requestAnimationFrame(paso);
        else { escribiendo = null; terminar(); }
      };
      escribiendo = requestAnimationFrame(paso);
    }
    function pintar() {
      producto.setAttribute('aria-pressed', String(elegido));
      anadir.textContent = elegido ? 'Añadido' : '+ Añadir';
      salida.textContent = String(cantidad);
      menos.disabled = !elegido || cantidad <= 1;
      mas.disabled = !elegido || cantidad >= 9;
      vacio.hidden = elegido;
      mensaje.hidden = !elegido;
      if (elegido) { escribir(); return; }
      if (escribiendo) cancelAnimationFrame(escribiendo);
      globo.textContent = '';
      enviar.disabled = true;
      chat.classList.remove('listo', 'enviado');
      estado.textContent = 'Escrito por la página';
    }
    producto.addEventListener('click', () => { elegido = !elegido; if (!elegido) cantidad = 1; pintar(); });
    [menos, mas].forEach((b) => b.addEventListener('click', () => {
      cantidad = Math.max(1, Math.min(9, cantidad + Number(b.dataset.paso)));
      pintar();
    }));
    enviar.addEventListener('click', () => {
      chat.classList.add('enviado');
      estado.textContent = 'Así le llega a Valientte. Aquí no se envía nada.';
    });
  }
  prueba();

  /* ---------- Intro: la P se sintoniza y se queda como logo ---------- */
  function intro() {
    const capa = $('.intro');
    return new Promise((listo) => {
      if (!anima || !capa || location.hash || scrollY > 10) { capa?.remove(); listo(); return; }
      capa.style.animation = 'none';
      const lineas = $$('.portada__titulo .linea > span');
      const resto = ['.portada__pie', '.portada__firma', '.nav'];
      const logo = $('.portada__logo');
      const svg = $('.intro__p', capa);
      const trazos = $$('.intro__trazo', capa);
      const pulso = $('.intro__pulso', capa);
      const desplazar = $('feDisplacementMap', capa);
      const ruido = $('feTurbulence', capa);
      const [hojaA, hojaB] = $$('.intro__hoja', capa);
      const D = Math.hypot(innerWidth, innerHeight) * 0.75;
      const senal = { v: 48 };
      // Dónde queda el logo en la portada (la P viaja hasta ahí).
      let d = { x: 0, y: 0, s: 1 };
      const medir = () => {
        const a = svg.getBoundingClientRect(), b = logo.getBoundingClientRect();
        d = { x: b.left + b.width / 2 - (a.left + a.width / 2), y: b.top + b.height / 2 - (a.top + a.height / 2), s: b.width / a.width };
      };

      gsap.set(lineas, { yPercent: 108 });
      gsap.set(resto, { autoAlpha: 0, y: 18 });
      gsap.set(logo, { autoAlpha: 0 });
      lenis?.stop();

      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete() { capa.remove(); lenis?.start(); gsap.set(resto, { clearProps: 'transform,opacity,visibility' }); listo(); },
      });
      // 1. Los tres trazos se dibujan mientras la señal se estabiliza.
      tl.to(trazos, { strokeDashoffset: 0, duration: 0.6, stagger: 0.16, ease: 'power2.inOut' }, 0)
        .to(senal, {
          v: 0, duration: 1.05, ease: 'power2.out',
          onUpdate() {
            desplazar.setAttribute('scale', senal.v.toFixed(1));
            if (senal.v > 1) ruido.setAttribute('seed', String((Math.random() * 60) | 0));
          },
        }, 0)
        .fromTo(svg, { scaleX: 1.06 }, { scaleX: 1, duration: 1.05, ease: 'elastic.out(1, .5)' }, 0)
        // 2. El pulso rojo recorre la P: sintonizada.
        .fromTo(pulso, { opacity: 1, strokeDashoffset: 0.16 }, { strokeDashoffset: -1.15, duration: 0.5, ease: 'power2.in' }, 0.9)
        .set(pulso, { opacity: 0 })
        // 3. La pantalla se abre por su diagonal y la P se queda en la portada como logo.
        .addLabel('abre', 1.3)
        .call(medir, null, 'abre')
        .to(svg, { x: () => d.x, y: () => d.y, scale: () => d.s, duration: 0.95, ease: 'power4.inOut' }, 'abre')
        .to(hojaA, { x: -0.8 * D, y: -0.6 * D, duration: 0.95, ease: 'power4.inOut' }, 'abre')
        .to(hojaB, { x: 0.8 * D, y: 0.6 * D, duration: 0.95, ease: 'power4.inOut' }, 'abre')
        .set(logo, { autoAlpha: 1 }, 'abre+=.95')
        .set(svg, { autoAlpha: 0 }, 'abre+=.95')
        // 4. Después del logo, el titular.
        .to(lineas, { yPercent: 0, duration: 0.95, stagger: 0.07, ease: 'power4.out' }, 'abre+=.55')
        .to(resto, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.07 }, 'abre+=.9');
      // En celular dura menos de 2 segundos.
      if (movil) tl.timeScale(1.65);
    });
  }

  /* ---------- Interferencia al cambiar de canal ---------- */
  function sintonizar(panel) {
    if (!panel) return;
    panel.classList.remove('sintoniza');
    void panel.offsetWidth;
    panel.classList.add('sintoniza');
    clearTimeout(panel._sint);
    panel._sint = setTimeout(() => panel.classList.remove('sintoniza'), 480);
  }

  /* ---------- Proyectos: barrido + canales apilados ---------- */
  function proyectos() {
    const barrido = $('.barrido');
    const fotos = $$('.barrido__foto');
    const dial = $('.barrido__dial');
    const dialF = $('b', dial), dialN = $('span', dial);
    const primero = $('.proyecto--primero');
    const lista = $$('.proyectos__lista .proyecto');
    const canales = [primero, ...lista];
    const selector = $('.selector');
    const enlaces = $$('a', selector);
    let actual = 0;
    const marcar = (i) => {
      enlaces.forEach((a, j) => a.setAttribute('aria-current', String(i === j)));
      if (i !== actual) { actual = i; sintonizar(canales[i]); }
    };
    canales.forEach((c) => $('.proyecto__foto', c).insertAdjacentHTML('beforeend', '<span class="estatica" aria-hidden="true"></span>'));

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

    // Posición de cada captura en píxeles (se recalcula si cambia el tamaño de la pantalla).
    const ubicar = () => fotos.forEach((f, i) => {
      const [x, y, r] = pos[i] || [0, 0, 0];
      gsap.set(f, { xPercent: -50, yPercent: -50, x: innerWidth * x / 100, y: innerHeight * y / 100, rotation: r });
    });
    ubicar();
    ScrollTrigger.addEventListener('refreshInit', ubicar);
    // Las capturas se forman de la nada, una encima de otra, muy rápido.
    fotos.forEach((f, i) => {
      tl.fromTo(f,
        { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.12 },
        { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 0.3, ease: 'power3.out', immediateRender: false },
        inicioFoto(i));
    });

    // El dial de la esquina marca la frecuencia y el nombre de cada captura (nunca encima de ellas).
    let fActual = '';
    tl.eventCallback('onUpdate', () => {
      const t = tl.time();
      let idx = -1;
      fotos.forEach((f, i) => { if (t >= inicioFoto(i)) idx = i; });
      dial.style.visibility = idx >= 0 && t < ABRE ? 'visible' : 'hidden';
      fotos.forEach((f, i) => { f.style.visibility = i <= idx && t < FIN ? 'visible' : 'hidden'; });
      if (idx >= 0 && fotos[idx].dataset.f !== fActual) {
        fActual = fotos[idx].dataset.f;
        dialF.textContent = fActual;
        dialN.textContent = fotos[idx].dataset.n;
      }
    });

    // El primer canal crece desde la última captura hasta llenar la pantalla;
    // luego la captura se corre a su lugar y aparece su ficha.
    const recorte = () => {
      const w = fotos[0].offsetWidth, h = fotos[0].offsetHeight;
      const W = barrido.clientWidth, H = barrido.clientHeight;
      return `inset(${(H - h) / 2}px ${(W - w) / 2}px ${(H - h) / 2}px ${(W - w) / 2}px)`;
    };
    const fotoPrimero = $('.proyecto__foto', primero);
    const imgPrimero = $('img', fotoPrimero);
    const fichaPrimero = $('.proyecto__ficha', primero);
    tl.to('.barrido__cabeza', { autoAlpha: 0, duration: 0.3 }, ABRE)
      .set(primero, { visibility: 'visible' }, ABRE)
      .fromTo(primero, { clipPath: recorte }, { clipPath: 'inset(0px 0px 0px 0px)', duration: 0.7, ease: 'power3.inOut', immediateRender: false }, ABRE)
      .fromTo(imgPrimero, { scale: 1.3 }, { scale: 1, duration: 0.8, ease: 'power3.inOut', immediateRender: false }, ABRE);
    if (movil) {
      // En celular la captura llena la pantalla y luego deja sitio a la ficha, que sube desde abajo.
      gsap.set(fotoPrimero, { marginBottom: () => -(fichaPrimero.offsetHeight + 52) });
      tl.fromTo(fotoPrimero, { marginBottom: () => -(fichaPrimero.offsetHeight + 52) }, { marginBottom: 0, duration: 0.5, ease: 'power3.inOut', immediateRender: false }, ABRE + 0.5);
    } else {
      // En escritorio la captura llena la pantalla y luego se corre a la derecha.
      gsap.set(fotoPrimero, { left: 0 });
      tl.fromTo(fotoPrimero, { left: 0 }, { left: () => Math.min(560, Math.max(360, primero.offsetWidth * 0.33)) + 'px', duration: 0.55, ease: 'power3.inOut', immediateRender: false }, ABRE + 0.55);
    }
    tl.fromTo(fichaPrimero, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power3.out', immediateRender: false }, FIN - 0.15)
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
      // La captura entra con un leve acercamiento; la ficha sube.
      gsap.fromTo($('.proyecto__foto img', p), { scale: 1.16 }, {
        scale: 1, ease: 'none',
        scrollTrigger: { trigger: p, start: 'top bottom', end: 'top top', scrub: true },
      });
      gsap.fromTo($('.proyecto__ficha', p), { y: 60, autoAlpha: 0 }, {
        y: 0, autoAlpha: 1, ease: 'power3.out',
        scrollTrigger: { trigger: p, start: 'top 55%', end: 'top 10%', scrub: true },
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

  /* ---------- Beneficios: la escena se queda fija y pasan los tres pasos ---------- */
  function beneficios() {
    const caja = $('.beneficios');
    const escena = $('.beneficios__escena', caja);
    const pasos = $$('.beneficio', caja);
    const cuadros = $$('.beneficios__visual .cuadro', caja);
    const chat = $('.cuadro--chat', caja);
    const globo = $('.chat__globo', chat);
    const texto = globo.dataset.texto;
    globo.textContent = '';
    escena.insertAdjacentHTML('beforeend', '<span class="beneficios__barra" aria-hidden="true"><i></i></span>');
    const barra = $('.beneficios__barra i', escena);

    gsap.set([...pasos.slice(1), ...cuadros.slice(1)], { autoAlpha: 0 });
    const escrito = { p: 0 };
    const tl = gsap.timeline({
      defaults: { ease: 'power3.inOut' },
      scrollTrigger: {
        trigger: escena, start: 'top top', end: () => '+=' + innerHeight * (movil ? 2.4 : 3),
        pin: true, scrub: movil ? 0.3 : 0.5, anticipatePin: 1,
      },
    });
    tl.to(barra, { scaleX: 1, ease: 'none', duration: 3 }, 0);
    // La foto de fondo cambia con el paso (fundido suave) y se acerca despacio.
    const fondos = $$('.fondo--pasos .fondo__foto', escena);
    tl.fromTo($$('.fondo--pasos img', escena), { scale: 1.12 }, { scale: 1, ease: 'none', duration: 3 }, 0)
      .to(fondos[0], { opacity: 0, duration: 0.45, ease: 'power1.inOut' }, 0.8)
      .to(fondos[1], { opacity: 1, duration: 0.45, ease: 'power1.inOut' }, 0.8)
      .to(fondos[1], { opacity: 0, duration: 0.45, ease: 'power1.inOut' }, 2.05)
      .to(fondos[2], { opacity: 1, duration: 0.45, ease: 'power1.inOut' }, 2.05);
    // Paso 1 → 2: la vitrina da paso al chat y el pedido llega escrito.
    tl.to(pasos[0], { autoAlpha: 0, yPercent: -18, duration: 0.35 }, 0.8)
      .fromTo(pasos[1], { autoAlpha: 0, yPercent: 18 }, { autoAlpha: 1, yPercent: 0, duration: 0.35, immediateRender: false }, 0.95)
      .to(cuadros[0], { autoAlpha: 0, scale: 0.92, rotation: -3, duration: 0.35 }, 0.8)
      .fromTo(cuadros[1], { autoAlpha: 0, y: 80, rotation: 3 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.4, immediateRender: false }, 0.9)
      .to(escrito, {
        p: 1, duration: 0.6, ease: 'none',
        onUpdate() {
          globo.textContent = texto.slice(0, Math.round(texto.length * escrito.p));
          chat.classList.toggle('listo', escrito.p >= 1);
          chat.classList.toggle('enviado', escrito.p >= 1);
        },
      }, 1.25)
      // Paso 2 → 3: el enlace serio.
      .to(pasos[1], { autoAlpha: 0, yPercent: -18, duration: 0.35 }, 2.05)
      .fromTo(pasos[2], { autoAlpha: 0, yPercent: 18 }, { autoAlpha: 1, yPercent: 0, duration: 0.35, immediateRender: false }, 2.2)
      .to(cuadros[1], { autoAlpha: 0, scale: 0.92, rotation: -3, duration: 0.35 }, 2.05)
      .fromTo(cuadros[2], { autoAlpha: 0, y: 80 }, { autoAlpha: 1, y: 0, duration: 0.4, immediateRender: false }, 2.15)
      .to({}, { duration: 0.45 }, 2.55);
  }

  /* ---------- Textos que se revelan, líneas entre secciones y paralaje ---------- */
  function revelados() {
    ScrollTrigger.batch('.revelar, .aparece, .retrato, .semana__bajada, .escribeme__bajada', {
      start: 'top 85%',
      once: true,
      onEnter: (els) => els.forEach((el, i) => setTimeout(() => el.classList.add('visto'), i * 90)),
    });
    ScrollTrigger.batch('.semana, .quien, .prueba', {
      start: 'top 90%', once: true,
      onEnter: (els) => els.forEach((el) => el.classList.add('linea-vista')),
    });
    ScrollTrigger.create({ trigger: '.tachado', start: 'top 85%', once: true, onEnter: () => $('.tachado').classList.add('on') });

    // Fin de la transmisión: la P se apaga y la luz de la cabecera queda fuera del aire.
    ScrollTrigger.create({ trigger: '.pie', start: 'top 70%', once: true, onEnter: () => $('.pie').classList.add('visto') });
    ScrollTrigger.create({
      trigger: '.pie__escena', start: 'top 60%',
      onEnter: () => raiz.classList.add('fuera-del-aire'),
      onLeaveBack: () => raiz.classList.remove('fuera-del-aire'),
    });

    // La foto de Instagram se abre al entrar y se mueve despacio.
    const fondo = $('.cierra__fondo');
    gsap.fromTo(fondo, { clipPath: 'inset(10% 7% 0% 7%)' }, {
      clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
      scrollTrigger: { trigger: '.cierra__portada', start: 'top bottom', end: 'top top', scrub: true },
    });
    gsap.fromTo($('img', fondo), { yPercent: -6, scale: 1.18 }, {
      yPercent: 6, scale: 1.05, ease: 'none',
      scrollTrigger: { trigger: '.cierra__portada', start: 'top bottom', end: 'bottom top', scrub: true },
    });
    // Fondos de Pruébalo tú, proceso y contacto: zoom lento mientras se recorre la sección.
    $$('.fondo--prueba, .fondo--proceso, .fondo--contacto').forEach((fondo) => {
      gsap.fromTo($('img', fondo), { scale: 1.14 }, {
        scale: 1, ease: 'none',
        scrollTrigger: { trigger: fondo.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
    // Retrato con un leve paralaje.
    gsap.fromTo('.retrato__marco img', { yPercent: -5 }, {
      yPercent: 5, ease: 'none',
      scrollTrigger: { trigger: '.retrato', start: 'top bottom', end: 'bottom top', scrub: true },
    });
    // La portada se aleja un poco al bajar.
    gsap.to('.portada__titulo', {
      yPercent: -10, autoAlpha: 0.35, ease: 'none',
      scrollTrigger: { trigger: '.portada', start: 'top top', end: 'bottom top', scrub: true },
    });

    // Pasos de la semana: la línea se llena y el paso se enciende al pasar.
    $$('.paso').forEach((paso) => {
      ScrollTrigger.create({
        trigger: paso, start: 'top 68%',
        onEnter: () => paso.classList.add('activo'),
        onLeaveBack: () => paso.classList.remove('activo'),
      });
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
  beneficios();
  revelados();
  cursor();
  intro().then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
})();
