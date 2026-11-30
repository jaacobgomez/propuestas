// Firma «metro»: cuántos centímetros de una cinta de modista (150) llevas desenrollados.
(() => {
  const marcador = document.querySelector('[data-centimetros]');
  if (!marcador) return;
  let pendiente = false;
  const pintar = () => {
    pendiente = false;
    const total = document.documentElement.scrollHeight - innerHeight;
    const p = total > 0 ? Math.min(1, Math.max(0, scrollY / total)) : 0;
    marcador.textContent = String(Math.round(p * 150));
  };
  addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } }, { passive: true });
  addEventListener('resize', pintar);
  pintar();
})();
