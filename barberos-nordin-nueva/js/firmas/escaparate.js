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
    escribir();
    if (!avisar) return;
    voz.textContent = marcadas.length
      ? `${marcadas.length} ${marcadas.length === 1 ? 'servicio' : 'servicios'} en el tique. Total ${euros(suma)}, precios por confirmar.`
      : 'Tique vacío.';
    // Reinicia el pequeño avance del papel.
    tique.classList.remove('es-tique--imprime');
    void tique.offsetWidth;
    tique.classList.add('es-tique--imprime');
  };

  // «¿Cuándo te pasas?»: día (en la semana) y rato dan la frase para la llamada.
  const caja = document.querySelector('[data-llamada]');
  let escribir = () => {};
  const prepararLlamada = () => {
    const tabla = document.querySelector('[data-tabla-horario]');
    if (!caja || !tabla || !window.radar) return;
    const horario = JSON.parse(caja.dataset.horario);
    const { ahoraMadrid, tramos, DIAS } = window.radar;
    const ahora = ahoraMadrid();
    const franjas = [...caja.querySelectorAll('[data-franja]')];
    const conFoto = caja.querySelector('[data-con-foto]');
    const horas = caja.querySelector('[data-horas]');
    const frase = caja.querySelector('[data-frase-llamada]');
    const abre = (d) => Boolean(horario[d]?.length);
    // De salida: hoy si queda algún tramo; si no, el siguiente día que abra.
    const quedaHoy = tramos(horario[ahora.dia]).some(([, fin]) => fin > ahora.min);
    const desde = DIAS.indexOf(ahora.dia) + (quedaHoy ? 0 : 1);
    let dia = Array.from({ length: 7 }, (_, k) => DIAS[(desde + k) % 7]).find(abre);
    let franja = dia === ahora.dia && tramos(horario[dia])[0][1] <= ahora.min ? 1 : 0;
    const botones = [];
    tabla.querySelectorAll('tr[data-dia]').forEach((tr) => {
      const d = tr.dataset.dia;
      if (!abre(d)) return;
      const th = tr.querySelector('th');
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'es-dia__boton';
      boton.textContent = th.textContent;
      boton.addEventListener('click', () => { dia = d; escribir(); });
      th.textContent = '';
      th.append(boton);
      botones.push([d, boton, tr]);
    });
    escribir = () => {
      botones.forEach(([d, boton, tr]) => {
        boton.setAttribute('aria-pressed', String(d === dia));
        tr.toggleAttribute('data-elegido', d === dia);
      });
      const f = Math.min(franja, horario[dia].length - 1);
      franjas.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.franja) === f)));
      const pasada = dia === ahora.dia && tramos(horario[dia])[f][1] <= ahora.min;
      horas.textContent = pasada
        ? 'Hoy ese rato ya ha pasado: elige otro.'
        : `Ese día abren de ${horario[dia][f].replace('–', ' a ')}.`;
      // Por la hora a la que abre el tramo, no por su posición (un día solo de tarde sería «mañana»).
      const rato = tramos(horario[dia])[f][0] >= 840 ? 'por la tarde' : 'por la mañana';
      const pedidos = casillas.filter((x) => x.checked).map((x) => x.dataset.nombre.toLowerCase());
      frase.textContent = pasada
        ? 'Elige otro día o rato y aquí sale la frase.'
        : `«Hola, quería pedir hora el ${dia} ${rato}.`
          + (pedidos.length ? ` Sería para: ${pedidos.join(', ')}.` : '')
          + (conFoto.checked ? ' Llevo una foto de cómo lo quiero.' : '')
          + '»';
    };
    franjas.forEach((b) => b.addEventListener('click', () => { franja = Number(b.dataset.franja); escribir(); }));
    conFoto.addEventListener('change', () => escribir());
    caja.hidden = false;
  };
  prepararLlamada();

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
