// Firma «zonas»: al elegir zona se enseña el resultado, y la regla marca la hora de ahora.
// El cambio de ficha y de diana es solo CSS (:has), así funciona también sin este script.
(() => {
  const radar = window.radar;
  const destino = document.getElementById('zona');
  document.querySelectorAll('[data-zona]').forEach((radio) => {
    // Solo con clic o toque: con las flechas del teclado no se mueve la página.
    radio.closest('label')?.addEventListener('pointerup', () => {
      const r = destino?.getBoundingClientRect();
      if (r && r.top > innerHeight * 0.6) setTimeout(() => destino.scrollIntoView({ behavior: radar?.reducido ? 'auto' : 'smooth' }), 180);
    });
  });

  const marca = document.querySelector('[data-ahora]');
  if (!marca || !radar) return;
  const nota = document.querySelector('[data-nota-ahora]');
  const pintar = () => {
    const horas = radar.ahoraMadrid().min / 60;
    // Fuera de la escala (de 7 a 23 h) la marca y su explicación se quedan escondidas.
    const fuera = horas < 7 || horas > 23;
    marca.setAttribute('x', fuera ? '-20' : String(Math.min(1586, Math.round((horas - 7) * 100))));
    if (nota) nota.hidden = fuera;
  };
  pintar();
  setInterval(pintar, 60000);
})();
