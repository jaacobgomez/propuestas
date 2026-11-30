// Firma «trazo»: la ceja del proceso se completa pelo a pelo según bajas por los
// tres pasos. Además: fondo de la cabecera al bajar y flechas de la tira de reseñas.
(() => {
  const reducido = window.radar?.reducido ?? matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cabecera = document.querySelector('[data-cabecera]');

  // --- La ceja (sin JS o con movimiento reducido se queda completa) ---
  const figura = document.querySelector('[data-ceja]');
  const pasos = [...document.querySelectorAll('[data-paso]')];
  let pintarCeja = () => {};
  if (figura && pasos.length === 3 && !reducido) {
    const guias = [...figura.querySelectorAll('[data-guia]')];
    const marcas = figura.querySelector('[data-marcas]');
    const trazos = [...figura.querySelectorAll('[data-pelo]:not([data-retoque])')];
    const retoques = [...figura.querySelectorAll('[data-retoque]')];
    const rotulos = [...figura.querySelectorAll('[data-rotulo]')];
    const poner = (lista, q) => {
      const n = Math.round(q * lista.length);
      lista.forEach((pelo, i) => pelo.toggleAttribute('data-puesto', i < n));
    };
    figura.classList.add('tz-viva');
    pintarCeja = () => {
      const linea = innerHeight * 0.75; // altura a la que un paso empieza a contar
      const [diseno, trazado, repaso] = pasos.map((paso) => {
        const r = paso.getBoundingClientRect();
        return Math.min(1, Math.max(0, (linea - r.top) / Math.max(1, r.height * 0.7)));
      });
      for (const g of guias) g.style.strokeDashoffset = (1.05 * (1 - diseno)).toFixed(3);
      if (marcas) marcas.style.opacity = diseno.toFixed(2);
      poner(trazos, trazado);
      poner(retoques, repaso);
      const actual = repaso > 0 ? 2 : trazado > 0 ? 1 : 0;
      rotulos.forEach((rotulo, i) => rotulo.toggleAttribute('data-activo', i === actual));
    };
  }

  let pendiente = false;
  const pintar = () => {
    pendiente = false;
    cabecera?.toggleAttribute('data-bajado', scrollY > 24);
    pintarCeja();
  };
  const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  pintar();

  // --- Flechas de la tira (la tira ya se desliza con dedo, rueda y teclado) ---
  const tira = document.querySelector('[data-tira]');
  const controles = document.querySelector('[data-controles]');
  if (!tira || !controles) return;
  const [antes, despues] = controles.querySelectorAll('button');
  const mover = (sentido) => {
    const ancho = tira.firstElementChild?.getBoundingClientRect().width || tira.clientWidth * 0.8;
    tira.scrollBy({ left: sentido * ancho, behavior: reducido ? 'auto' : 'smooth' });
  };
  const extremos = () => {
    controles.hidden = tira.scrollWidth <= tira.clientWidth + 4;
    antes.setAttribute('aria-disabled', String(tira.scrollLeft <= 4));
    despues.setAttribute('aria-disabled', String(tira.scrollLeft + tira.clientWidth >= tira.scrollWidth - 4));
  };
  antes.addEventListener('click', () => mover(-1));
  despues.addEventListener('click', () => mover(1));
  tira.addEventListener('scroll', extremos, { passive: true });
  addEventListener('resize', extremos);
  extremos();
})();
