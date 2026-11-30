// Firma «Tu tique»: se marcan servicios en la pizarra y un tique de papel los
// va listando y sumando. Sin JavaScript la pizarra se lee igual y no hay tique.
(() => {
  const pizarra = document.querySelector('[data-pizarra]');
  const tique = document.querySelector('[data-tique]');
  if (!pizarra || !tique) return;

  const reducido = window.radar ? window.radar.reducido : matchMedia('(prefers-reduced-motion: reduce)').matches;
  const casillas = [...pizarra.querySelectorAll('input[type="checkbox"]')];
  const lista = tique.querySelector('[data-lineas]');
  const vacio = tique.querySelector('[data-vacio]');
  const total = tique.querySelector('[data-total]');
  const voz = tique.querySelector('[data-voz]');
  const borrar = tique.querySelector('[data-borrar]');
  const lineas = new Map();
  const euros = (n) => `${n.toLocaleString('es-ES', { maximumFractionDigits: 2 })} €`;

  let mostrado = 0;
  let cuadro = 0;
  const contar = (hasta) => {
    cancelAnimationFrame(cuadro);
    if (reducido) {
      mostrado = hasta;
      total.textContent = euros(hasta);
      return;
    }
    const desde = mostrado;
    const inicio = performance.now();
    const paso = (ahora) => {
      const k = Math.min(1, Math.max(0, (ahora - inicio) / 450));
      mostrado = k < 1 ? Math.round(desde + (hasta - desde) * k) : hasta;
      total.textContent = euros(mostrado);
      if (k < 1) cuadro = requestAnimationFrame(paso);
    };
    cuadro = requestAnimationFrame(paso);
  };

  const anadir = (casilla) => {
    if (lineas.has(casilla)) return;
    const li = document.createElement('li');
    li.className = 'es-tique__linea es-tique__linea--nueva';
    const nombre = document.createElement('span');
    nombre.textContent = casilla.dataset.nombre;
    const precio = document.createElement('span');
    precio.textContent = casilla.dataset.texto;
    li.append(nombre, precio);
    lista.append(li);
    lineas.set(casilla, li);
  };

  const quitar = (casilla) => {
    const li = lineas.get(casilla);
    if (li) li.remove();
    lineas.delete(casilla);
  };

  const actualizar = (avisar) => {
    const marcadas = casillas.filter((x) => x.checked);
    const suma = marcadas.reduce((s, x) => s + (Number(x.dataset.precio) || 0), 0);
    vacio.hidden = marcadas.length > 0;
    borrar.hidden = marcadas.length === 0;
    contar(suma);
    if (!avisar) return;
    voz.textContent = marcadas.length
      ? `${marcadas.length} ${marcadas.length === 1 ? 'servicio' : 'servicios'} en el tique. Total ${euros(suma)}, precios por confirmar.`
      : 'Tique vacío.';
    // Reinicia el pequeño avance del papel.
    tique.classList.remove('es-tique--imprime');
    void tique.offsetWidth;
    tique.classList.add('es-tique--imprime');
  };

  casillas.forEach((casilla) => casilla.addEventListener('change', () => {
    if (casilla.checked) anadir(casilla);
    else quitar(casilla);
    actualizar(true);
  }));

  borrar.addEventListener('click', () => {
    casillas.forEach((x) => { x.checked = false; quitar(x); });
    actualizar(true);
    // El botón se esconde: el foco vuelve a la primera casilla.
    if (casillas[0]) casillas[0].focus({ preventScroll: true });
  });

  // Por si el navegador recupera casillas marcadas al volver atrás.
  casillas.filter((x) => x.checked).forEach(anadir);
  actualizar(false);
})();
