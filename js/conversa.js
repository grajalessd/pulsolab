/* PULSOLAB v2 · Sección 3: la demostración en vivo.
   El scroll recorre tres momentos con datos reales de Valientte:
   la vitrina (toque en "+"), el pedido que se escribe en WhatsApp y el enlace en todas partes. */
(() => {
  const demo = document.querySelector('.demo');
  if (!demo) return;
  const globo = demo.querySelector('.chat__globo');
  const mensaje = globo.dataset.texto;
  const quieto = document.documentElement.classList.contains('quieto');
  if (quieto) { globo.textContent = mensaje; return; } // Sin movimiento: todo se ve completo.

  const lista = demo.querySelector('.conversa');
  const momentos = [...lista.querySelectorAll('.conversa__momento')];
  const cuadros = [...demo.querySelectorAll('.cuadro')];
  const vitrina = demo.querySelector('.cuadro--vitrina');
  const chat = demo.querySelector('.cuadro--chat');
  const estadoChat = chat.querySelector('.chat__cabeza i');
  const img = vitrina.querySelector('img');
  let actual = -1, tocado = false, escritos = -1, pendiente = false;

  // Ubica el toque justo sobre el botón "+" de la captura (x 500, y 1397 de 780 × 1688), con la foto en "cover" anclada abajo.
  function ubicarToque() {
    const w = vitrina.clientWidth, h = vitrina.clientHeight;
    const s = Math.max(w / 780, h / 1688);
    // La ventana termina en y 1458 de la captura: antes de la ficha del producto y de los botones flotantes de la web de Valientte.
    const libre = h - 1688 * s;                                   // cuánto sobra (negativo)
    const desplaza = Math.min(0, Math.max(libre, h - 1458 * s));  // desplazamiento vertical de la foto
    img.style.objectPosition = `50% ${libre < 0 ? (desplaza / libre) * 100 : 100}%`;
    const x = (w - 780 * s) / 2 + 500 * s, y = desplaza + 1397 * s;
    vitrina.style.setProperty('--tx', `${x}px`);
    vitrina.style.setProperty('--ty', `${y}px`);
  }

  function activar(i) {
    if (i === actual) return;
    const antes = actual;
    actual = i;
    momentos.forEach((m, j) => m.classList.toggle('al-aire', j === i));
    cuadros.forEach((c, j) => {
      c.classList.toggle('activo', j === i);
      c.classList.toggle('sale', j === antes && j !== i);
    });
    const m = momentos[i];
    lista.style.setProperty('--aguja', `${m.offsetTop + Math.max(0, (m.offsetHeight - 56) / 2)}px`);
  }

  function pintar() {
    pendiente = false;
    const arriba = demo.getBoundingClientRect().top + scrollY;
    const largo = Math.max(1, demo.offsetHeight - innerHeight);
    const p = Math.min(1, Math.max(0, (scrollY - arriba) / largo));
    const t = p * 3;
    activar(Math.min(2, Math.floor(t)));

    // Momento 1: a mitad del tramo, el dedo toca "+".
    const toca = t > .45;
    if (toca !== tocado) { tocado = toca; vitrina.classList.toggle('tocado', toca); }

    // Momento 2: el mensaje se escribe al ritmo del scroll.
    const avance = Math.min(1, Math.max(0, (t - 1.05) / .75));
    const n = Math.round(avance * mensaje.length);
    if (n !== escritos) {
      escritos = n;
      globo.textContent = mensaje.slice(0, n);
      const listo = n >= mensaje.length;
      chat.classList.toggle('listo', listo);
      estadoChat.textContent = listo ? 'en línea' : 'escribiendo…';
    }
  }
  const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } };

  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', () => { ubicarToque(); pedir(); }, { passive: true });
  img.complete ? ubicarToque() : img.addEventListener('load', ubicarToque, { once: true });
  ubicarToque();
  pintar();
})();
