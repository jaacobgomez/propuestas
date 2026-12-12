// Firma «toque»: pide tu cita en tres toques. Los botones son radios (valen sin JavaScript); esto solo
// prepara el resumen, apaga las franjas en las que ese día no abre y ofrece copiar el mensaje.
// No reserva nada: la cita se acuerda por teléfono. También marca «hoy» en la semana.
(() => {
  const nombreHoy = window.radar?.ahoraMadrid().dia;
  const hoy = nombreHoy && document.querySelector(`.tq-dia[data-dia="${nombreHoy}"]`);
  if (hoy && !hoy.classList.contains('tq-dia--cerrado')) hoy.classList.add('tq-dia--hoy');

  const raiz = document.querySelector('[data-cita]');
  const texto = document.querySelector('[data-resumen-texto]');
  const copiar = document.querySelector('[data-copiar]');
  if (!raiz || !texto) return;
  const base = texto.textContent;
  const elegido = (n) => raiz.querySelector(`input[name="${n}"]:checked`);
  let mensaje = '';

  const actualizar = () => {
    const dia = elegido('tq-dia');
    // La franja que ese día no existe se apaga (y se desmarca si estaba elegida).
    for (const f of raiz.querySelectorAll('input[name="tq-franja"]')) {
      const hay = !dia || dia.dataset[f.value === 'mañana' ? 'manana' : 'tarde'] === '1';
      f.disabled = !hay;
      if (!hay && f.checked) f.checked = false;
    }
    const s = elegido('tq-servicio'), f = elegido('tq-franja');
    const faltan = [!s && 'qué te hacemos', !dia && 'el día', !f && 'la franja'].filter(Boolean);
    if (faltan.length === 3) { texto.textContent = base; mensaje = ''; }
    else if (faltan.length) { texto.textContent = `Te falta elegir ${faltan.join(' y ')}.`; mensaje = ''; }
    else {
      mensaje = `Hola, quería pedir cita para ${s.value.toLowerCase()} el ${dia.value} por la ${f.value}.`;
      texto.textContent = `${mensaje} Llámanos y lo apuntamos.`;
    }
    if (copiar) copiar.hidden = !(mensaje && navigator.clipboard);
  };
  raiz.addEventListener('change', actualizar);
  actualizar();

  if (copiar) copiar.addEventListener('click', async () => {
    if (!mensaje || !navigator.clipboard) return;
    try { await navigator.clipboard.writeText(mensaje); copiar.textContent = 'Copiado'; }
    catch { copiar.textContent = 'No se ha podido copiar'; }
    setTimeout(() => { copiar.textContent = 'Copiar el mensaje'; }, 2200);
  });
})();
