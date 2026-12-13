// Firma «sillón»: el contador corre del año de fundación al actual mientras bajas por la sección.
// Con movimiento reducido se enseña el año de fundación, quieto.
(() => {
  const zona = document.querySelector('[data-tiempo]');
  const anio = zona?.querySelector('[data-anio]');
  const barra = zona?.querySelector('[data-barra]');
  if (!anio || window.radar?.reducido) return;
  const desde = Number(zona.dataset.desde);
  const hasta = new Date().getFullYear();
  let pendiente = false;
  const pintar = () => {
    pendiente = false;
    const r = zona.getBoundingClientRect();
    // 0 cuando la sección asoma; 1 cuando ya se ve su último tramo.
    const p = Math.min(1, Math.max(0, (innerHeight * 0.75 - r.top) / Math.max(1, r.height - innerHeight * 0.25)));
    anio.textContent = String(Math.round(desde + (hasta - desde) * p));
    if (barra) barra.style.transform = `scaleX(${p.toFixed(3)})`;
  };
  addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } }, { passive: true });
  addEventListener('resize', pintar);
  pintar();
})();
