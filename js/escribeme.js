/* PULSOLAB v2 · Sección 6: el formulario escribe el mensaje de WhatsApp en vivo.
   Sin JS, el formulario igual abre WhatsApp con el saludo base. */
(() => {
  const form = document.querySelector('.armador');
  if (!form) return;
  const casillas = [...form.querySelectorAll('.opcion input')];
  const negocio = form.querySelector('.campo__entrada');
  const vista = form.querySelector('.mensaje__texto');
  const oculto = form.querySelector('input[name="text"]');
  const quieto = document.documentElement.classList.contains('quieto');

  const lista = (xs) => xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}`;

  function armar() {
    const nombre = negocio.value.trim().replace(/\s+/g, ' ');
    const elegidas = casillas.filter(c => c.checked && !c.hasAttribute('data-asesoria')).map(c => c.value);
    const asesoria = casillas.some(c => c.checked && c.hasAttribute('data-asesoria'));
    const tengo = nombre ? `Tengo ${nombre}` : 'Tengo un negocio';
    const hola = 'Hola Jerónimo, vi la web de PULSOLAB';

    if (!elegidas.length && !asesoria) return nombre ? `${hola}. ${tengo} y quiero que hablemos.` : `${hola} y quiero contarte de mi negocio.`;
    if (!elegidas.length) return `${hola}. ${tengo} y aún no sé qué necesito. Quiero que me asesores.`;
    const base = `${hola}. ${tengo} y me interesa: ${lista(elegidas)}.`;
    return asesoria ? `${base} Aún no lo tengo claro, quiero que me asesores.` : base;
  }

  function actualizar() {
    const texto = armar();
    oculto.value = texto;
    if (vista.textContent === texto) return;
    vista.textContent = texto;
    if (!quieto) vista.animate([{ opacity: .45 }, { opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' });
  }

  form.addEventListener('input', actualizar);
  form.addEventListener('change', actualizar);
  form.addEventListener('submit', actualizar);
  actualizar();
})();
