// Firma «plano»: los números del coche marcan su línea en el parte de trabajo (y al revés).
(() => {
  const puntos = [...document.querySelectorAll('[data-punto]')];
  const trabajos = [...document.querySelectorAll('[data-trabajo]')];
  if (!puntos.length) return;
  const marcar = (n) => {
    for (const p of puntos) p.setAttribute('aria-pressed', String(p.dataset.punto === n));
    for (const t of trabajos) t.toggleAttribute('data-activo', t.dataset.trabajo === n);
  };
  for (const p of puntos) {
    p.addEventListener('click', () => {
      marcar(p.dataset.punto);
      const fila = trabajos.find((t) => t.dataset.trabajo === p.dataset.punto);
      // Solo se desplaza si la línea no se ve ya.
      const r = fila?.getBoundingClientRect();
      if (r && (r.top < 90 || r.bottom > innerHeight)) fila.scrollIntoView({ block: 'center', behavior: window.radar?.reducido ? 'auto' : 'smooth' });
    });
  }
  for (const t of trabajos) t.addEventListener('pointerenter', () => marcar(t.dataset.trabajo));
  marcar('0');
})();
