// Firma «collage»: «¿Qué te trae hoy?». Al elegir un servicio, la conversación
// «escribe» un momento y contesta con la respuesta que ya está en el HTML.
(() => {
  const chat = document.querySelector('[data-co-chat]');
  if (!chat) return;
  const reducido = window.radar?.reducido ?? matchMedia('(prefers-reduced-motion: reduce)').matches;
  const botones = [...chat.querySelectorAll('[data-co-opcion]')];
  const respuestas = [...chat.querySelectorAll('[data-co-respuesta]')];
  const hilo = chat.querySelector('[data-co-hilo]');
  if (!hilo || !botones.length) return;

  const globo = (clase) => {
    const caja = document.createElement('div');
    caja.className = clase;
    return caja;
  };

  let espera = 0;
  botones.forEach((boton) => boton.addEventListener('click', () => {
    const origen = respuestas.find((r) => r.dataset.coRespuesta === boton.dataset.coOpcion);
    if (!origen) return;
    clearTimeout(espera);
    botones.forEach((b) => b.setAttribute('aria-pressed', String(b === boton)));

    const pregunta = globo('co-msg co-msg--tu');
    pregunta.textContent = boton.textContent.trim();

    const contestacion = globo('co-msg co-msg--salon');
    contestacion.append(...[...origen.childNodes].map((n) => n.cloneNode(true)));

    if (reducido) {
      hilo.replaceChildren(pregunta, contestacion);
      return;
    }
    // Los tres puntos son decorativos: el lector de pantalla solo oye la respuesta.
    const puntos = globo('co-puntos');
    puntos.setAttribute('aria-hidden', 'true');
    puntos.append(...[0, 1, 2].map(() => document.createElement('span')));
    hilo.replaceChildren(pregunta, puntos);
    espera = setTimeout(() => puntos.replaceWith(contestacion), 750);
  }));

  // Solo con la firma en marcha se cambia la lista fija por la conversación.
  chat.setAttribute('data-co-activa', '');
})();
