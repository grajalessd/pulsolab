/* PULSOLAB 2027 · Dos demostraciones que se tocan:
   1. "Sintoniza el tuyo": el visitante arma un adelanto de su propia página (plantillas, sin IA, sin enviar nada).
   2. "Sube la potencia": tres planes con una sola demostración que cambia según el nivel.
   Sin JavaScript, las dos secciones se ven completas y quietas. */
(() => {
  const quieto = document.documentElement.classList.contains('quieto');
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const suave = 'cubic-bezier(.22,1,.36,1)';
  const animar = (el, frames, ms = 420) => (!quieto && el.animate ? el.animate(frames, { duration: ms, easing: suave }) : null);
  // Cambio de canal: un parpadeo corto, como una señal que se ajusta.
  const sintonizar = (el) => animar(el, [
    { opacity: .35, filter: 'blur(3px)', transform: 'translateY(6px)' },
    { opacity: 1, filter: 'blur(0)', transform: 'none' },
  ], 520);

  /* ---------- 1 · Sintoniza el tuyo ---------- */
  const seccion = $('.tuyo');
  if (seccion) {
    const PLANTILLAS = {
      comida: { titulo: 'Pide en tres toques.', bajada: 'Mira la carta, arma tu pedido y te llega a WhatsApp.', productos: ['Hamburguesa de la casa', 'Combo para dos', 'Postre del día'], accion: 'Pedir', verbo: 'pedir' },
      ropa: { titulo: 'Tu talla, sin preguntar.', bajada: 'Precios y tallas a la vista. Separa tu prenda por WhatsApp.', productos: ['Camisa de lino', 'Jean recto', 'Chaqueta de temporada'], accion: 'Separar', verbo: 'separar' },
      joyas: { titulo: 'Brilla desde el primer vistazo.', bajada: 'Cada pieza con su precio. Tu pedido llega listo a WhatsApp.', productos: ['Anillo en plata 925', 'Aretes de topo', 'Cadena delicada'], accion: 'Pedir', verbo: 'pedir' },
      belleza: { titulo: 'Tu cita, en un toque.', bajada: 'Elige el servicio y tu reserva llega escrita a WhatsApp.', productos: ['Manicure en gel', 'Diseño de cejas', 'Limpieza facial'], accion: 'Reservar', verbo: 'reservar' },
      servicios: { titulo: 'Cotiza sin esperar.', bajada: 'Elige lo que necesitas y la cotización sale por WhatsApp.', productos: ['Plan básico', 'Plan completo', 'Visita de diagnóstico'], accion: 'Cotizar', verbo: 'cotizar' },
      tienda: { titulo: 'Todo a la vista, con precio.', bajada: 'Arma tu lista y tu pedido llega escrito a WhatsApp.', productos: ['El más pedido', 'Novedad de la semana', 'Producto estrella'], accion: 'Pedir', verbo: 'pedir' },
    };
    const NOMBRES_TIPO = { comida: 'comida', ropa: 'ropa', joyas: 'joyas', belleza: 'belleza', servicios: 'servicios', tienda: 'productos' };

    const entrada = $('#s-nombre', seccion);
    const pantalla = $('.pantalla', seccion);
    const logo = $('.pantalla__logo', pantalla);
    const nombre = $('.pantalla__nombre', pantalla);
    const bolsa = $('.pantalla__bolsa b', pantalla);
    const titulo = $('.pantalla__titulo', pantalla);
    const bajada = $('.pantalla__bajada', pantalla);
    const items = $$('.pantalla__productos li', pantalla);
    const pedir = $('.pantalla__pedir', pantalla);
    const chat = $('.pantalla__chat', pantalla);
    const para = $('.pantalla__para b', pantalla);
    const globo = $('.pantalla__globo', pantalla);
    const volver = $('.pantalla__volver', pantalla);
    const canal = $('.tuyo__canal b', seccion);
    const whatsapp = $('#s-whatsapp', seccion);
    const base = whatsapp.href.split('?')[0];

    let elegidos = new Set();
    let escribiendo = null;

    const valor = (n) => ($(`input[name="${n}"]:checked`, seccion) || {}).value;
    const negocio = () => entrada.value.trim().replace(/\s+/g, ' ') || 'Casa Aurora';
    const iniciales = (t) => t.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
    // Cada nombre tiene su frecuencia: siempre la misma para el mismo negocio.
    const frecuencia = (t) => {
      let h = 7;
      for (const c of t.toLowerCase()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
      return (88.1 + (h % 100) * 0.2).toFixed(1);
    };

    function pintarPedido() {
      const p = PLANTILLAS[valor('s-tipo')];
      bolsa.textContent = elegidos.size;
      pedir.disabled = elegidos.size === 0;
      pedir.textContent = elegidos.size ? `${p.accion} por WhatsApp (${elegidos.size})` : `${p.accion} por WhatsApp`;
    }

    function pintar(cambioDeCanal) {
      const tipo = valor('s-tipo');
      const p = PLANTILLAS[tipo];
      const n = negocio();
      pantalla.dataset.tono = valor('s-tono');
      logo.textContent = iniciales(n);
      nombre.textContent = n;
      para.textContent = n;
      titulo.textContent = p.titulo;
      bajada.textContent = p.bajada;
      items.forEach((li, i) => {
        $('b', li).textContent = p.productos[i];
        $('.pantalla__img', li).textContent = p.productos[i][0];
        const boton = $('.pantalla__anadir', li);
        const dentro = elegidos.has(i);
        boton.textContent = dentro ? 'Añadido' : '+ Añadir';
        boton.classList.toggle('dentro', dentro);
        boton.setAttribute('aria-pressed', dentro);
      });
      canal.textContent = frecuencia(n);
      const texto = `Hola Jerónimo, armé el adelanto de ${n} (${NOMBRES_TIPO[tipo]}) en la web de PULSOLAB y quiero la de verdad.`;
      whatsapp.href = `${base}?text=${encodeURIComponent(texto)}`;
      pintarPedido();
      if (cambioDeCanal) sintonizar(pantalla);
    }

    function cerrarChat() {
      clearInterval(escribiendo);
      chat.hidden = true;
      pantalla.classList.remove('con-chat');
    }

    // Cambiar de tipo vacía la lista: los productos ya no son los mismos.
    seccion.addEventListener('change', (e) => {
      if (e.target.name === 's-tipo') elegidos = new Set();
      cerrarChat();
      pintar(true);
    });
    let espera;
    entrada.addEventListener('input', () => {
      cerrarChat();
      clearTimeout(espera);
      pintar(false);
      espera = setTimeout(() => sintonizar(canal), 160);
    });
    $('.mando', seccion).addEventListener('submit', (e) => { e.preventDefault(); entrada.blur(); });

    items.forEach((li, i) => {
      $('.pantalla__anadir', li).addEventListener('click', (e) => {
        elegidos.has(i) ? elegidos.delete(i) : elegidos.add(i);
        pintar(false);
        animar(e.currentTarget, [{ transform: 'scale(.9)' }, { transform: 'scale(1)' }], 300);
        animar($('.pantalla__bolsa', pantalla), [{ transform: 'scale(1.15)' }, { transform: 'scale(1)' }], 380);
      });
    });

    pedir.addEventListener('click', () => {
      const p = PLANTILLAS[valor('s-tipo')];
      const n = negocio();
      const lista = [...elegidos].sort().map((i) => `• ${p.productos[i]}`).join('\n');
      const texto = `Hola ${n}, quiero ${p.verbo}:\n${lista}\n¿Me confirmas?`;
      chat.hidden = false;
      pantalla.classList.add('con-chat');
      animar(chat, [{ transform: 'translateY(100%)' }, { transform: 'none' }], 520);
      clearInterval(escribiendo);
      if (quieto) { globo.textContent = texto; return; }
      let i = 0;
      globo.textContent = '';
      escribiendo = setInterval(() => {
        i += 2;
        globo.textContent = texto.slice(0, i);
        if (i >= texto.length) { clearInterval(escribiendo); chat.classList.add('enviado'); }
      }, 28);
      chat.classList.remove('enviado');
      volver.focus({ preventScroll: true });
    });
    volver.addEventListener('click', () => { cerrarChat(); pedir.focus({ preventScroll: true }); });

    pintar(false);
  }

  /* ---------- 2 · Sube la potencia ---------- */
  const potencia = $('.potencia');
  if (potencia) {
    const pestanas = $$('.pestana', potencia);
    const niveles = $$('.nivel', potencia);
    const vistas = $$('.demo__vista', potencia);
    const rotulo = $('.demo__nombre', potencia);
    const ROTULOS = ['así pide tu cliente', 'cambia el precio tú mismo', 'paga tu cliente'];

    function elegir(n, conFoco) {
      pestanas.forEach((t, i) => {
        const si = i === n;
        t.setAttribute('aria-selected', si);
        t.tabIndex = si ? 0 : -1;
        niveles[i].hidden = !si;
        vistas[i].hidden = !si;
      });
      rotulo.textContent = ROTULOS[n];
      potencia.dataset.nivel = n + 1;
      if (conFoco) pestanas[n].focus();
      sintonizar(niveles[n]);
      sintonizar(vistas[n]);
    }
    pestanas.forEach((t, i) => {
      t.addEventListener('click', () => elegir(i, false));
      t.addEventListener('keydown', (e) => {
        const paso = { ArrowRight: 1, ArrowLeft: -1, Home: -i, End: pestanas.length - 1 - i }[e.key];
        if (paso === undefined) return;
        e.preventDefault();
        elegir((i + paso + pestanas.length) % pestanas.length, true);
      });
    });
    elegir(0, false);

    const pesos = (v) => '$' + Number(v).toLocaleString('es-CO');

    // Nivel 1: añadir y pedir.
    const v1 = vistas[0];
    $('.demo__pedir', v1).addEventListener('click', (e) => {
      e.currentTarget.textContent = 'Añadido';
      e.currentTarget.classList.add('hecho');
      $('.demo__resultado', v1).textContent = 'Pedido escrito y listo en WhatsApp: «Hola Valientte, quiero el Anillo Doble halo de esmeralda · $250.000».';
      animar($('.demo__resultado', v1), [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }]);
    });

    // Nivel 2: el precio y el agotado cambian la vitrina al instante.
    const v2 = vistas[1];
    const campo = $('#demo-precio', v2);
    const interruptor = $('.demo__interruptor', v2);
    const vivo = $('.demo__producto--vivo', v2);
    const precioVivo = $('.demo__precio', vivo);
    function pintarVivo() {
      const limpio = campo.value.replace(/\D/g, '').slice(0, 8);
      campo.value = limpio ? Number(limpio).toLocaleString('es-CO') : '';
      const agotado = interruptor.getAttribute('aria-checked') === 'true';
      vivo.classList.toggle('agotado', agotado);
      precioVivo.textContent = agotado ? 'Agotado' : (limpio ? pesos(limpio) : 'Escribe un precio');
      animar(precioVivo, [{ opacity: .3 }, { opacity: 1 }], 300);
    }
    campo.addEventListener('input', pintarVivo);
    interruptor.addEventListener('click', () => {
      interruptor.setAttribute('aria-checked', interruptor.getAttribute('aria-checked') !== 'true');
      pintarVivo();
    });

    // Nivel 3: pagar (de mentiras) y ver el pedido guardado.
    const v3 = vistas[2];
    const pagar = $('.demo__pagar', v3);
    pagar.addEventListener('click', () => {
      const metodo = $('input[name="demo-pago"]:checked', v3).value;
      const resultado = $('.demo__resultado', v3);
      pagar.disabled = true;
      pagar.textContent = 'Procesando…';
      setTimeout(() => {
        pagar.textContent = 'Pago aprobado';
        pagar.classList.add('hecho');
        resultado.textContent = `Pagado con ${metodo}. Tu pedido quedó en «Mis pedidos» y a la tienda le llegó el aviso.`;
        animar(resultado, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }]);
        setTimeout(() => { pagar.disabled = false; pagar.textContent = 'Pagar $250.000'; pagar.classList.remove('hecho'); }, 4000);
      }, quieto ? 0 : 900);
    });
  }
})();
