// Firma «collage»: la regla «¿Cuánto es solo las puntas?» y «¿Qué te trae hoy?».
// En la conversación, al elegir un servicio, se «escribe» un momento y contesta con
// la respuesta que ya está en el HTML.

// --- La regla: cuántos centímetros se van, cuánto tardan en volver ---
(() => {
  const antes = document.querySelector('[data-co-antes]');
  if (!antes) return;
  const uno = (s) => antes.querySelector(s);
  const rango = uno('[data-co-rango]');
  const botones = [...antes.querySelectorAll('[data-co-cm]')];
  const texturas = [...antes.querySelectorAll('input[name="co-textura"]')];
  const queda = uno('[data-co-queda]');
  const fuera = uno('[data-co-fuera]');
  const tijera = uno('[data-co-tijera]');
  const cae = uno('[data-co-cae]');
  if (!rango || !queda || !fuera || !tijera || !cae) return;
  const reducido = window.radar?.reducido ?? matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CM = 16; // unidades del dibujo por centímetro (igual que en collage.astro)

  const pintar = (anunciar) => {
    const cm = Number(rango.value);
    const x = 400 - cm * CM;
    queda.setAttribute('width', String(x + 10));
    fuera.setAttribute('x', String(x));
    fuera.setAttribute('width', String(cm * CM + 12));
    tijera.setAttribute('transform', `translate(${x} 0)`);
    botones.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.coCm) === cm)));
    const meses = cm === 1 ? 'alrededor de un mes' : `unos ${cm} meses`;
    uno('[data-co-valor]').textContent = String(cm);
    uno('[data-co-meses]').textContent = meses;
    if (anunciar) uno('[data-co-aviso]').textContent = `${cm} centímetros: ese largo tarda ${meses} en volver. Por confirmar.`;
  };

  const caer = () => {
    if (reducido) return;
    cae.removeAttribute('data-co-salta');
    cae.getBoundingClientRect(); // obliga a reiniciar la animación
    cae.setAttribute('data-co-salta', '');
  };

  rango.addEventListener('input', () => pintar(false));
  rango.addEventListener('change', () => { pintar(true); caer(); });
  botones.forEach((b) => b.addEventListener('click', () => {
    rango.value = b.dataset.coCm;
    pintar(true);
    caer();
  }));
  texturas.forEach((r) => r.addEventListener('change', () => {
    antes.querySelectorAll('[data-co-uso]').forEach((u) => u.setAttribute('href', `#co-mechon-${r.value}`));
    const texto = antes.querySelector(`[data-co-texto="${r.value}"]`);
    const consejo = uno('[data-co-consejo]');
    if (!texto || !consejo) return;
    const marca = consejo.querySelector('.pc');
    consejo.replaceChildren(`${texto.lastChild.textContent.trim()} `, marca);
  }));

  antes.setAttribute('data-co-activa', '');
  pintar(false);
})();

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

  // La conversación arranca ya contestada (sin animación), para que no haya un hueco vacío.
  const primera = respuestas.find((r) => r.dataset.coRespuesta === botones[0].dataset.coOpcion);
  if (primera) {
    const pregunta = globo('co-msg co-msg--tu');
    pregunta.textContent = botones[0].textContent.trim();
    const contestacion = globo('co-msg co-msg--salon');
    contestacion.append(...[...primera.childNodes].map((n) => n.cloneNode(true)));
    hilo.replaceChildren(pregunta, contestacion);
    botones[0].setAttribute('aria-pressed', 'true');
  }

  // Solo con la firma en marcha se cambia la lista fija por la conversación.
  chat.setAttribute('data-co-activa', '');
})();
