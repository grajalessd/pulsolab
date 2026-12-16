/* PULSOLAB v2 · Sección 4: "Una semana, como máximo". El scroll recorre las
   cuatro etapas (sin fechas: el ritmo real suele ser más rápido); la actual
   se enciende y su paso entra por la diagonal de la P. */
(() => {
  const recorrido = document.querySelector('.semana__recorrido');
  if (!recorrido || document.documentElement.classList.contains('quieto')) return;

  const tira = document.querySelector('.dias');
  const etapas = [...tira.querySelectorAll('.dia')];
  const pasos = [...document.querySelectorAll('.paso')];
  const vistas = [...document.querySelectorAll('.semana__vista .cuadro')];
  const n = etapas.length;
  let actual = -1, pendiente = false;

  const tramo = () => {
    const arriba = recorrido.getBoundingClientRect().top + scrollY;
    return { arriba, largo: Math.max(1, recorrido.offsetHeight - innerHeight) };
  };

  function pintar() {
    pendiente = false;
    const { arriba, largo } = tramo();
    const p = Math.min(1, Math.max(0, (scrollY - arriba) / largo));
    tira.style.setProperty('--p', p.toFixed(4));
    const i = Math.min(n - 1, Math.floor(p * n));
    if (i === actual) return;
    actual = i;
    etapas.forEach((e, j) => {
      e.classList.toggle('pasado', j < i);
      e.classList.toggle('hoy', j === i);
    });
    pasos.forEach((paso, j) => paso.classList.toggle('activo', j === i));
    vistas.forEach((v, j) => {
      v.classList.toggle('sale', v.classList.contains('activo') && j !== i);
      v.classList.toggle('activo', j === i);
    });
  }
  const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } };

  // Tocar una etapa lleva a ella.
  etapas.forEach((e, i) => e.addEventListener('click', () => {
    const { arriba, largo } = tramo();
    const y = arriba + ((i + .5) / n) * largo;
    window.irA ? window.irA(y) : scrollTo({ top: y, behavior: 'smooth' });
  }));

  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir, { passive: true });
  pintar();
})();
