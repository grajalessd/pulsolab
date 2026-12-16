/* PULSOLAB v2 · Proyectos: el nombre del canal activo a todo el ancho (cambia letra por letra)
   y la cascada de letras al pasar el cursor por la lista de canales. */
(() => {
  const cartel = document.querySelector('.cartel');
  const tabs = [...document.querySelectorAll('.perilla__canales [role="tab"]')];
  if (!cartel || !tabs.length) return;
  const quieto = document.documentElement.classList.contains('quieto');
  const nombreDe = (tab) => tab.querySelector('.perilla__n').dataset.nombre || tab.querySelector('.perilla__n').textContent.trim();

  /* ---------- Cascada en la lista (la copia accesible queda oculta a la vista) ---------- */
  tabs.forEach(tab => {
    const n = tab.querySelector('.perilla__n');
    const texto = n.textContent.trim();
    n.dataset.nombre = texto;
    const letras = [...texto].map((c, i) => {
      const ch = c === ' ' ? '&nbsp;' : c;
      return `<span class="l" style="--i:${i}"><i>${ch}</i><i>${ch}</i></span>`;
    }).join('');
    n.innerHTML = `<span class="visualmente-oculto">${texto}</span><span class="cascada" aria-hidden="true">${letras}</span>`;
  });

  /* ---------- Cartel ---------- */
  const BASE = 160; // tamaño de referencia en px; se escala para llenar el ancho
  const capa = (texto, clase) => {
    const c = document.createElement('span');
    c.className = `cartel__capa ${clase}`;
    c.innerHTML = [...texto].map((ch, i) => `<span class="l" style="--i:${i}">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');
    return c;
  };
  function ajustar() {
    const actual = cartel.querySelector('.cartel__capa:not(.cartel__capa--sale)');
    if (!actual) return;
    cartel.style.fontSize = `${BASE}px`;
    const ancho = cartel.clientWidth, texto = actual.getBoundingClientRect().width;
    const tam = Math.min(BASE * ancho / texto, innerWidth * .28);
    cartel.style.fontSize = `${tam.toFixed(1)}px`;
  }
  let nombre = '';
  function mostrar(nuevo) {
    if (nuevo === nombre) return;
    nombre = nuevo;
    cartel.querySelectorAll('.cartel__capa').forEach(v => {
      if (quieto || !v.isConnected) { v.remove(); return; }
      v.classList.add('cartel__capa--sale');
      v.classList.remove('cartel__capa--entra');
      setTimeout(() => v.remove(), 700);
    });
    cartel.appendChild(capa(nuevo, quieto ? '' : 'cartel__capa--entra'));
    ajustar();
  }

  const seleccionado = () => tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0];
  new MutationObserver(() => mostrar(nombreDe(seleccionado())))
    .observe(document.querySelector('.perilla__canales'), { attributes: true, subtree: true, attributeFilter: ['aria-selected'] });
  addEventListener('resize', ajustar, { passive: true });
  document.fonts?.ready.then(ajustar);

  // El cartel ocupa su lugar desde el inicio (sin saltos de diseño); las letras esperan a que se vea.
  if (quieto) { mostrar(nombreDe(seleccionado())); return; }
  nombre = nombreDe(seleccionado());
  const primera = capa(nombre, 'cartel__capa--espera');
  cartel.appendChild(primera);
  ajustar();
  new IntersectionObserver((e, obs) => {
    if (!e[0].isIntersecting) return;
    obs.disconnect();
    primera.classList.replace('cartel__capa--espera', 'cartel__capa--entra');
  }, { threshold: .4 }).observe(cartel);
})();
