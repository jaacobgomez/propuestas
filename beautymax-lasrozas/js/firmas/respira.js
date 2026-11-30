// Firma «respira»: guía de 30 segundos (4 inspirar, 4 mantener, 4 soltar; dos
// ciclos y medio) y el día de hoy marcado en las pastillas de la semana.
(() => {
  const reducido = window.radar?.reducido ?? matchMedia('(prefers-reduced-motion: reduce)').matches;

  const hoy = window.radar?.ahoraMadrid().dia;
  document.querySelectorAll('[data-semana] [data-dia]').forEach((pastilla) => {
    if (pastilla.dataset.dia === hoy) pastilla.setAttribute('data-hoy', '');
  });

  const pulmon = document.querySelector('[data-pulmon]');
  const boton = document.querySelector('[data-respirar]');
  if (!pulmon || !boton) return;
  const bola = pulmon.querySelector('[data-bola]');
  const fase = pulmon.querySelector('[data-fase]');
  const cuenta = pulmon.querySelector('[data-cuenta]');
  const resto = document.querySelector('[data-resto]');
  const despues = document.querySelector('[data-despues]');

  // [texto, segundos, tamaño del círculo al terminar la fase]
  const REPOSO = 0.64;
  const CICLO = [['Inspira', 4, 1], ['Mantén', 4, 1], ['Suelta', 4, REPOSO]];
  const FASES = [...CICLO, ...CICLO, ['Inspira', 3, 1], ['Suelta', 3, REPOSO]];
  const TOTAL = FASES.reduce((suma, f) => suma + f[1], 0);
  let reloj = null;

  const mover = (escala, segundos) => {
    if (reducido || !bola) return;
    bola.style.transitionDuration = `${segundos}s`;
    bola.style.transform = `scale(${escala})`;
  };

  const terminar = (completo) => {
    clearInterval(reloj);
    reloj = null;
    pulmon.toggleAttribute('data-fin', completo);
    fase.textContent = completo ? 'Listo. Cuando quieras, te reservamos un rato.' : 'Parado';
    cuenta.textContent = String(TOTAL);
    resto.textContent = `${TOTAL} segundos en total`;
    boton.textContent = completo ? 'Otra vez' : 'Empezar';
    if (despues) despues.hidden = !completo;
    mover(REPOSO, completo ? 4 : 1.2);
  };

  const empezar = () => {
    const inicio = performance.now();
    let actual = -1;
    pulmon.removeAttribute('data-fin');
    boton.textContent = 'Parar';
    if (despues) despues.hidden = true;
    const marcar = () => {
      const t = Math.floor((performance.now() - inicio) / 1000);
      if (t >= TOTAL) { terminar(true); return; }
      let i = 0;
      let desde = 0;
      while (t >= desde + FASES[i][1]) { desde += FASES[i][1]; i += 1; }
      const [texto, segundos, escala] = FASES[i];
      // Solo se escribe al cambiar de fase: así el lector de pantalla no repite.
      if (i !== actual) {
        actual = i;
        fase.textContent = texto;
        mover(escala, segundos);
      }
      cuenta.textContent = String(desde + segundos - t);
      resto.textContent = `Quedan ${TOTAL - t} segundos`;
    };
    reloj = setInterval(marcar, 100);
    marcar();
  };

  boton.hidden = false;
  boton.addEventListener('click', () => (reloj ? terminar(false) : empezar()));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && reloj) terminar(false); });
})();
