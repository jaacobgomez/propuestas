// «Aparta tu pan»: junta los panes marcados en una frase para decirla por teléfono. No envía nada.
(() => {
  const caja = document.querySelector('[data-encargo]');
  const salida = caja?.querySelector('[data-pedido]');
  if (!salida) return;
  const vacio = salida.textContent;
  caja.addEventListener('change', () => {
    const panes = [...caja.querySelectorAll('input:checked')].map((i) => i.value.toLowerCase());
    salida.textContent = panes.length
      ? `Al llamar, di: «Hola, ¿me guardáis ${panes.length > 1 ? `${panes.slice(0, -1).join(', ')} y ${panes.at(-1)}` : panes[0]}?»`
      : vacio;
  });
})();

// Firma «horno»: la ventanilla del horno sube de 20 a 220 °C según bajas y el pan se dora.
// Al llegar al final, «¡Listo!». Con movimiento reducido se pinta igual, sin transiciones.
(() => {
  const grados = document.querySelector('[data-grados]');
  const horno = document.querySelector('.ho-horno');
  if (!grados || !horno) return;
  let pendiente = false;
  const pintar = () => {
    pendiente = false;
    const total = document.documentElement.scrollHeight - innerHeight;
    const p = total > 0 ? Math.min(1, Math.max(0, scrollY / total)) : 0;
    horno.style.setProperty('--coccion', p.toFixed(3));
    grados.textContent = p > 0.98 ? '¡Listo! 220' : String(Math.round(20 + p * 200));
  };
  addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } }, { passive: true });
  addEventListener('resize', pintar);
  pintar();
})();
