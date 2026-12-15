// «Antes de venir»: enseña solo la bolsa del encargo elegido y cuenta los días hasta la fecha.
(() => {
  const visita = document.querySelector('[data-visita]');
  if (!visita) return;
  const radios = [...visita.querySelectorAll('input[type="radio"]')];
  const bolsas = [...visita.querySelectorAll('[data-para]')];
  const elegir = () => {
    const id = radios.find((r) => r.checked)?.value;
    bolsas.forEach((b) => { b.hidden = b.dataset.para !== id; });
  };
  radios.forEach((r) => r.addEventListener('change', elegir));
  elegir();

  const caja = visita.querySelector('[data-fecha]');
  const fecha = caja.querySelector('input');
  const texto = caja.querySelector('[data-fecha-texto]');
  const hoy = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' }).format(new Date());
  fecha.min = hoy;
  fecha.addEventListener('change', () => {
    if (!fecha.value) { texto.textContent = ''; return; }
    const dias = Math.round((Date.parse(fecha.value) - Date.parse(hoy)) / 86400000);
    texto.textContent = dias < 0
      ? 'Esa fecha ya ha pasado.'
      : `${dias === 0 ? 'Es para hoy' : dias === 1 ? 'Queda 1 día' : `Quedan ${dias} días`}: dilo nada más llamar. El plazo lo confirma el taller.`;
  });
  caja.hidden = false;
})();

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
