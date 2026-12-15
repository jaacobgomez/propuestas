// Firma «la agenda»: marcas servicios, tocas un hueco y se arma la frase para la llamada. No reserva nada.
(() => {
  const agenda = document.querySelector('[data-agenda]');
  const frase = document.querySelector('[data-frase]');
  if (!frase) return;
  const pista = document.querySelector('[data-pista]');
  const copiar = document.querySelector('[data-copiar]');
  const servicios = [...document.querySelectorAll('[data-servicio]')];
  const { ahoraMadrid } = window.radar ?? {};
  let cuando = null; // { dia, numero, hora }

  // Columnas en orden desde hoy, con su fecha; lo que ya ha pasado hoy no se puede tocar.
  if (agenda && ahoraMadrid) {
    const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
    const { dia, min } = ahoraMadrid();
    const hoy = DIAS.indexOf(dia);
    const base = new Date(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(new Date()) + 'T12:00:00');
    const columnas = [...agenda.querySelectorAll('[data-dia]')].map((col) => {
      let faltan = (DIAS.indexOf(col.dataset.dia) - hoy + 7) % 7;
      const huecos = [...col.querySelectorAll('button[data-hora]')];
      // Si hoy ya no queda ningún hueco, esta columna es la de la semana que viene.
      if (faltan === 0 && huecos.every((h) => Number(h.dataset.hora) * 60 <= min)) faltan = 7;
      if (faltan === 0) for (const h of huecos) h.disabled = Number(h.dataset.hora) * 60 <= min;
      const fecha = new Date(base);
      fecha.setDate(base.getDate() + faltan);
      // Los festivos fijos de Navidad no se ofrecen (el horario real de esos días, por confirmar).
      const festivo = ['12-25', '1-1', '1-6'].includes(`${fecha.getMonth() + 1}-${fecha.getDate()}`);
      if (festivo) for (const h of huecos) h.disabled = true;
      const marca = festivo ? 'festivo' : faltan === 0 ? 'hoy' : String(fecha.getDate());
      col.dataset.numero = fecha.getDate();
      col.querySelector('[data-fecha]').textContent = marca;
      col.setAttribute('aria-label', `${col.dataset.dia} ${fecha.getDate()}${faltan === 0 ? ', hoy' : ''}${festivo ? ', festivo' : ''}`);
      col.toggleAttribute('data-hoy', faltan === 0);
      return { col, faltan };
    });
    columnas.sort((a, b) => a.faltan - b.faltan).forEach(({ col }) => agenda.append(col));
  }

  // Barra con la frase mientras se elige: solo cuando ya hay algo marcado y el resultado aún no se ve.
  const barra = document.querySelector('[data-barra]');
  const fraseBarra = document.querySelector('[data-frase-barra]');
  const zonas = { cita: document.querySelector('#cita'), llamada: document.querySelector('[data-llamada]') };
  const seVe = { cita: false, llamada: false };
  let haElegido = false;
  const verBarra = () => barra?.classList.toggle('sb-barra--visible', haElegido && seVe.cita && !seVe.llamada);
  if (barra && 'IntersectionObserver' in window)
    for (const [k, el] of Object.entries(zonas))
      if (el) new IntersectionObserver(([e]) => { seVe[k] = e.isIntersecting; verBarra(); }, { rootMargin: k === 'llamada' ? '0px 0px -30% 0px' : '0px 0px -40% 0px' }).observe(el);

  const lista = (xs) =>(xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}`);
  const pintar = () => {
    const elegidos = servicios.filter((s) => s.getAttribute('aria-pressed') === 'true').map((s) => s.dataset.servicio);
    let texto = 'Hola, quería pedir hora';
    if (cuando) texto += ` el ${cuando.dia} ${cuando.numero} a las ${cuando.hora}:00`;
    if (elegidos.length) texto += ` para ${lista(elegidos)}`;
    frase.textContent = `«${texto}.»`;
    if (fraseBarra) fraseBarra.textContent = frase.textContent;
    haElegido = Boolean(cuando) || elegidos.length > 0;
    verBarra();
    if (pista) pista.textContent = !elegidos.length ? (cuando ? 'Te falta marcar qué te haces.' : 'Marca un servicio y toca un hueco: la frase se completa sola.')
      : (cuando ? 'Lista. Llama y léela tal cual.' : 'Te falta tocar un hueco.');
  };

  for (const s of servicios) s.addEventListener('click', () => {
    s.setAttribute('aria-pressed', String(s.getAttribute('aria-pressed') !== 'true'));
    pintar();
  });

  if (agenda) {
    agenda.addEventListener('click', (e) => {
      const hueco = e.target.closest('button[data-hora]');
      if (!hueco || hueco.disabled) return;
      const ya = hueco.getAttribute('aria-pressed') === 'true';
      for (const h of agenda.querySelectorAll('button[data-hora]')) h.setAttribute('aria-pressed', 'false');
      const col = hueco.closest('[data-dia]');
      hueco.setAttribute('aria-pressed', String(!ya));
      cuando = ya ? null : { dia: col.dataset.dia, numero: col.dataset.numero ?? '', hora: hueco.dataset.hora };
      pintar();
    });
    // Para las comprobaciones automáticas: el último hueco que se puede tocar.
    [...agenda.querySelectorAll('button[data-hora]:not(:disabled)')].at(-1)?.setAttribute('data-toca', '');
  }

  copiar?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(frase.textContent.replace(/[«»]/g, ''));
      copiar.textContent = 'Frase copiada';
    } catch { copiar.textContent = 'No se ha podido copiar'; }
    setTimeout(() => { copiar.textContent = 'Copiar la frase'; }, 2500);
  });
})();
