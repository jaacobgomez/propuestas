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

  // «Antes de llamar»: junta la zona elegida arriba con desde cuándo y qué la empeora.
  const caja = document.querySelector('[data-llamada]');
  if (caja) {
    const mando = caja.querySelector('.zo-llamada__mando');
    const frase = caja.querySelector('[data-frase-llamada]');
    const zonas = {
      golpe: 'me he hecho daño de golpe',
      cuello: 'me duele el cuello',
      espalda: 'me duele la espalda',
      hombro: 'me duele un hombro',
      rodilla: 'me duele una rodilla',
    };
    const escribir = () => {
      const zona = document.querySelector('[data-zona]:checked')?.value ?? 'espalda';
      const desde = caja.querySelector('input[type="radio"]:checked')?.value;
      const peor = [...caja.querySelectorAll('input[type="checkbox"]:checked')].map((x) => x.value);
      const lista = peor.length < 2 ? peor.join('') : `${peor.slice(0, -1).join(', ')} y ${peor.at(-1)}`;
      // «me he hecho daño de golpe desde hace meses» no se entiende: el golpe lleva frase partida.
      const inicio = zona === 'golpe' ? `${zonas[zona]}; me duele ${desde}` : `${zonas[zona]} ${desde}`;
      frase.textContent = `«Hola, ${inicio}.${peor.length ? ` Me molesta más ${lista}.` : ''} ¿Cuándo me podéis ver?»`;
    };
    caja.addEventListener('change', escribir);
    document.querySelectorAll('[data-zona]').forEach((r) => r.addEventListener('change', escribir));
    escribir();
    mando.hidden = false;
    caja.querySelector('.zo-llamada__fijo').hidden = true;
  }

  const marca = document.querySelector('[data-ahora]');
  if (!marca || !radar) return;
  const nota = document.querySelector('[data-nota-ahora]');
  const pintar = () => {
    const { dia, min } = radar.ahoraMadrid();
    const horas = min / 60;
    // Fuera de la escala (de 7 a 23 h) o en día cerrado, la marca y su explicación se quedan escondidas.
    const abierto = marca.closest('svg').dataset.dias.split(',').includes(dia);
    const fuera = !abierto || horas < 7 || horas > 23;
    marca.setAttribute('x', fuera ? '-20' : String(Math.min(1586, Math.round((horas - 7) * 100))));
    if (nota) nota.hidden = fuera;
  };
  pintar();
  setInterval(pintar, 60000);
})();
