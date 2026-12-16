/* PULSOLAB v2 · Sección 5: el retrato llega como señal y se aclara al entrar en pantalla. */
(() => {
  const retrato = document.querySelector('.retrato');
  if (!retrato || document.documentElement.classList.contains('quieto')) return;
  const img = retrato.querySelector('img');
  new IntersectionObserver((entradas, obs) => {
    if (!entradas[0].isIntersecting) return;
    obs.disconnect();
    const sintonizar = () => retrato.classList.add('sintonizada');
    // Espera a que la foto cargue para que la entrada no se vea vacía.
    img.complete ? sintonizar() : img.addEventListener('load', sintonizar, { once: true });
    img.addEventListener('error', sintonizar, { once: true });
  }, { threshold: .35 }).observe(retrato);
})();
