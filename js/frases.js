/* PULSOLAB v2 · Frases protagonistas: cada palabra se enciende con el scroll (como la señal que entra).
   Los insertos (abanico de páginas, trazos de la P), el tachado y el resaltado se activan
   cuando su palabra se enciende. .frase--tiempo se enciende sola al verse (está en una escena fija). */
(() => {
  const frases = [...document.querySelectorAll('.frase')];
  if (!frases.length) return;
  const quieto = document.documentElement.classList.contains('quieto');

  // Parte el texto en palabras sin tocar los insertos; devuelve las unidades en orden.
  function partir(nodo, unidades) {
    [...nodo.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const trozos = n.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        trozos.forEach(t => {
          if (!t) return;
          if (/^\s+$/.test(t)) { frag.append(t); return; }
          const s = document.createElement('span');
          s.className = 'pal'; s.textContent = t;
          frag.append(s); unidades.push(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) {
        if (n.classList.contains('inserto')) { unidades.push(n); return; }
        partir(n, unidades);
        // Tachado y resaltado se encienden con su última palabra.
        if (n.matches('.tachado, .resalta')) unidades.push(n);
      }
    });
    return unidades;
  }

  const datos = frases.map(f => ({ f, u: partir(f, []), n: -1 }));
  const encender = (d, k) => {
    if (k === d.n) return;
    d.n = k;
    d.u.forEach((u, i) => u.classList.toggle('on', i < k));
  };

  if (quieto) { datos.forEach(d => encender(d, d.u.length)); return; }

  // Por scroll: empieza cuando la frase asoma al 90 % de la pantalla y termina al 40 %.
  const porScroll = datos.filter(d => !d.f.classList.contains('frase--tiempo'));
  let pendiente = false;
  const medir = () => {
    pendiente = false;
    const vh = innerHeight;
    porScroll.forEach(d => {
      const top = d.f.getBoundingClientRect().top;
      const p = Math.min(1, Math.max(0, (vh * .9 - top) / (vh * .5)));
      encender(d, Math.round(p * d.u.length));
    });
  };
  addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(medir); } }, { passive: true });
  addEventListener('resize', medir, { passive: true });
  medir();

  // Por tiempo: palabra a palabra al entrar en pantalla.
  const obs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    obs.unobserve(e.target);
    const d = datos.find(x => x.f === e.target);
    let k = 0;
    const paso = () => { encender(d, ++k); if (k < d.u.length) setTimeout(paso, 70); };
    paso();
  }), { threshold: .8 });
  datos.filter(d => d.f.classList.contains('frase--tiempo')).forEach(d => obs.observe(d.f));
})();
