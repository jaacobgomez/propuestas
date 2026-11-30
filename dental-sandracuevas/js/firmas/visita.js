// Firma «visita»: la línea del recorrido se llena al bajar y cada paso se enciende.
(() => {
  const lista = document.querySelector('[data-recorrido]');
  if (!lista || window.radar?.reducido) {
    document.querySelectorAll('[data-paso]').forEach((p) => p.setAttribute('data-activo', ''));
    return;
  }
  const pasos = [...lista.querySelectorAll('[data-paso]')];
  let pendiente = false;
  const pintar = () => {
    pendiente = false;
    const r = lista.getBoundingClientRect();
    const guia = innerHeight * 0.62; // altura de lectura
    const avance = Math.min(1, Math.max(0, (guia - r.top) / Math.max(1, r.height)));
    // Al final de la página puede no llegarse a la guía: si la lista ya se ve entera, completa.
    const alFondo = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    lista.style.setProperty('--vi-avance', (alFondo ? 1 : avance).toFixed(3));
    for (const p of pasos) p.toggleAttribute('data-activo', alFondo || p.getBoundingClientRect().top < guia);
  };
  const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  pintar();
})();
