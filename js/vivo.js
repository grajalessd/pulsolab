/* PULSOLAB v3 · La línea de ciudades del pie se descifra al entrar en pantalla. */
(() => {
  const quieto = document.documentElement.classList.contains('quieto');
  if (quieto) return;
  const glifos = 'PULSOLAB/\\|0123456789';
  const bajadas = document.querySelectorAll('.pie__ciudades');
  const descifrar = (el) => {
    const txt = el.dataset.texto = el.textContent;
    const t0 = performance.now(), dur = 900;
    const paso = () => {
      const p = Math.min(1, (performance.now() - t0) / dur);
      const listo = Math.floor(p * txt.length);
      let s = '';
      for (let i = 0; i < txt.length; i++) s += i < listo || txt[i] === ' ' ? txt[i] : glifos[(Math.random() * glifos.length) | 0];
      el.textContent = s;
      if (p < 1) requestAnimationFrame(paso); else el.textContent = txt;
    };
    paso();
  };
  const obs = new IntersectionObserver((entradas) => entradas.forEach(e => {
    if (!e.isIntersecting) return;
    obs.unobserve(e.target);
    descifrar(e.target);
  }), { threshold: .6 });
  bajadas.forEach(b => obs.observe(b));
})();
