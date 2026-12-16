/* PULSOLAB v2 · Pie: la señal cierra. Al llegar, la P se dibuja y el eslogan sube. */
(() => {
  const pie = document.querySelector('.pie');
  if (!pie || document.documentElement.classList.contains('quieto')) return;
  new IntersectionObserver((entradas, obs) => {
    if (!entradas[0].isIntersecting) return;
    obs.disconnect();
    pie.classList.add('al-aire');
  }, { threshold: .3 }).observe(pie.querySelector('.pie__escena'));
})();
