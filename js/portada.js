/* PULSOLAB v3 · Portada
   - Navegación: scroll nativo (sin secuestrarlo), menú móvil y enlaces internos.
   - Entrada: los tres trazos de la P llegan temblando como una señal, se estabilizan y la P sube al menú.
   - El pedido en vivo: el celular recorre Bio de Instagram → página → pedido → WhatsApp,
     y el pulso rojo baja desde la P por los pasos. Los pasos se pueden tocar. */
(() => {
  'use strict';
  const raiz = document.documentElement;
  const quieto = raiz.classList.contains('quieto');

  /* ---------- Navegación ---------- */
  const irA = (destino) => {
    const top = typeof destino === 'number'
      ? destino
      : (typeof destino === 'string' ? document.querySelector(destino) : destino)?.getBoundingClientRect().top + scrollY;
    if (top == null || Number.isNaN(top)) return;
    scrollTo({ top, behavior: quieto ? 'auto' : 'smooth' });
  };
  window.irA = irA; // Lo usan otras secciones (p. ej., las etapas de "Una semana").

  const botonMenu = document.querySelector('.nav__menu');
  const menu = document.getElementById('menu');
  function abrirMenu() {
    menu.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('abierto')));
    botonMenu.setAttribute('aria-expanded', 'true');
    botonMenu.querySelector('.visualmente-oculto').textContent = 'Cerrar menú';
  }
  function cerrarMenu() {
    if (!menu || menu.hidden) return;
    menu.classList.remove('abierto');
    botonMenu.setAttribute('aria-expanded', 'false');
    botonMenu.querySelector('.visualmente-oculto').textContent = 'Abrir menú';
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
    if (a.getAttribute('href') === '#contenido') el.focus?.();
  });

  /* ---------- Entrada: la señal se estabiliza y forma la P ---------- */
  function entrada() {
    return new Promise((listo) => {
      const marca = document.querySelector('.marca__p');
      if (quieto || !marca || sessionStorage.getItem('pulsolab-entrada')) { listo(); return; }
      sessionStorage.setItem('pulsolab-entrada', '1');
      const capa = document.createElement('div');
      capa.className = 'entrada';
      capa.setAttribute('aria-hidden', 'true');
      capa.innerHTML = `<svg class="entrada__p" viewBox="14 10 176 144">
          <filter id="ruido" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.02 0.18" numOctaves="2" seed="4"/>
            <feDisplacementMap in="SourceGraphic" scale="0"/>
          </filter>
          <g filter="url(#ruido)"><use href="#p"/></g>
        </svg>`;
      document.body.appendChild(capa);
      raiz.classList.add('entrando');
      const svg = capa.querySelector('svg');
      const desplazar = capa.querySelector('feDisplacementMap');
      const ruido = capa.querySelector('feTurbulence');
      const T = 1200, t0 = performance.now();
      const suave = (x) => 1 - Math.pow(1 - x, 3);
      (function cuadro(ahora) {
        const p = Math.min(1, (ahora - t0) / T);
        desplazar.setAttribute('scale', (46 * (1 - suave(p))).toFixed(2));
        ruido.setAttribute('seed', String(4 + Math.floor(p * 18)));
        svg.style.opacity = Math.min(1, p * 3);
        if (p < 1) { requestAnimationFrame(cuadro); return; }
        // La P sube a su lugar en el menú (FLIP).
        const a = svg.getBoundingClientRect(), b = marca.getBoundingClientRect();
        const s = b.width / a.width;
        svg.style.transition = 'transform .6s cubic-bezier(.65,0,.35,1)';
        svg.style.transformOrigin = '0 0';
        svg.style.transform = `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${s})`;
        capa.classList.add('sale');
        setTimeout(() => { raiz.classList.remove('entrando'); listo(); }, 420);
        setTimeout(() => capa.remove(), 800);
      })(t0);
    });
  }

  /* ---------- El pedido en vivo ---------- */
  const recorrido = document.querySelector('.recorrido');
  const globo = recorrido?.querySelector('.wa__globo');
  const texto = globo?.dataset.texto || '';
  const botones = [...(recorrido?.querySelectorAll('[data-ir]') || [])];
  const vistas = [...(recorrido?.querySelectorAll('.vista') || [])];
  // Duración de cada paso (ms): bio, página, pedido (se escribe), llega.
  const DUR = [1900, 2100, 2600, 1500];
  const TOTAL = DUR.reduce((a, b) => a + b, 0);
  let inicio = 0, pausaHasta = 0, visible = true, corriendo = false;

  function pintar(t) {
    // t: milisegundos dentro del ciclo.
    let paso = 0, dentro = t;
    while (paso < 3 && dentro >= DUR[paso]) { dentro -= DUR[paso]; paso++; }
    const local = dentro / DUR[paso];
    if (recorrido.dataset.paso !== String(paso)) {
      recorrido.dataset.paso = paso;
      // Pantalla activa encima; la anterior queda debajo mientras la nueva entra.
      const i = Math.min(paso, 2);
      vistas.forEach((v, j) => {
        const era = v.classList.contains('activa');
        v.classList.toggle('previa', era && j !== i);
        if (j !== i) v.classList.remove('activa', 'entra');
        else if (!era) { v.classList.add('activa'); v.classList.remove('entra'); void v.offsetWidth; v.classList.add('entra'); }
      });
    }
    recorrido.style.setProperty('--avance', ((paso + local) / 4).toFixed(4));
    recorrido.classList.toggle('tocando', (paso === 0 || paso === 1) && local > .55);
    recorrido.classList.toggle('anadido', paso === 1 && local > .7);
    const escrito = paso < 2 ? 0 : paso === 2 ? Math.min(1, local / .8) : 1;
    globo.textContent = texto.slice(0, Math.round(texto.length * escrito));
    recorrido.classList.toggle('listo', escrito >= 1);
    recorrido.classList.toggle('enviado', paso === 3 && local > .25);
    botones.forEach((b, i) => b.setAttribute('aria-current', i === paso ? 'step' : 'false'));
  }
  function bucle(ahora) {
    if (!visible || document.hidden) { corriendo = false; return; }
    if (ahora >= pausaHasta) pintar((ahora - inicio) % TOTAL);
    requestAnimationFrame(bucle);
  }
  function arrancar() {
    if (corriendo || quieto) return;
    corriendo = true;
    requestAnimationFrame(bucle);
  }

  if (recorrido) {
    // Tocar un paso lo muestra y el ciclo sigue desde ahí.
    botones.forEach((b, i) => b.addEventListener('click', () => {
      const offset = DUR.slice(0, i).reduce((a, c) => a + c, 0) + (i === 2 ? DUR[2] * .85 : DUR[i] * .8);
      const ahora = performance.now();
      inicio = ahora - offset;
      pintar(offset);
      if (quieto) return;
      pausaHasta = ahora + 1800;
      inicio += 1800;
    }));
    if (quieto) {
      pintar(DUR[0] + DUR[1] + DUR[2] * .9); // Quieto: el pedido ya escrito en WhatsApp.
    } else {
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) arrancar(); }, { threshold: .15 }).observe(recorrido);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) arrancar(); });
    }
  }

  /* ---------- Títulos de sección: las líneas suben al entrar ---------- */
  if (!quieto) {
    const obsTitulos = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      obsTitulos.unobserve(e.target);
      e.target.classList.add('visto');
    }), { rootMargin: '0px 0px -15% 0px' });
    document.querySelectorAll('.revelar').forEach((el) => obsTitulos.observe(el));
  }

  /* ---------- Arranque ---------- */
  entrada().then(() => {
    raiz.classList.add('portada-lista');
    inicio = performance.now();
    if (recorrido && !quieto) { pintar(0); arrancar(); }
  });
})();
