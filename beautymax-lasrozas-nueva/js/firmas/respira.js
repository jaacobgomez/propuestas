// Firma «respira»: «Tu rato». Eliges cuánto tiempo tienes, metes tratamientos en la
// esfera y sale el orden y la frase para pedirlo. Además, el día de hoy en la semana.
(() => {
  const hoy = window.radar?.ahoraMadrid().dia;
  document.querySelectorAll('[data-semana] [data-dia]').forEach((pastilla) => {
    if (pastilla.dataset.dia === hoy) pastilla.setAttribute('data-hoy', '');
  });

  const reducido = window.radar?.reducido ?? matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rato = document.querySelector('[data-rato]');
  if (!rato) return;

  const botones = [...rato.querySelectorAll('[data-trato]')];
  const tratos = botones.map((b) => ({
    id: b.dataset.trato, min: Number(b.dataset.min), orden: Number(b.dataset.orden),
    corto: b.dataset.corto, dicho: b.dataset.dicho, precio: b.dataset.precio, boton: b,
  }));
  const porId = Object.fromEntries(tratos.map((t) => [t.id, t]));
  const huecos = [...rato.querySelectorAll('[data-huecos] button')];
  const usado = rato.querySelector('[data-usado]');
  const libre = rato.querySelector('[data-libre]');
  const lista = rato.querySelector('[data-orden-lista]');
  const aviso = rato.querySelector('[data-aviso]');
  const frase = rato.querySelector('[data-frase]');
  const rellenar = rato.querySelector('[data-rellenar]');
  const resumen = document.querySelector('[data-resumen]');
  const VUELTA = 2 * Math.PI * 80;

  let hueco = Number(rato.dataset.hueco);
  let puestos = porId.madera ? ['madera'] : []; // en el orden en que se añaden

  const reloj = (m) => (m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} h ${m % 60}` : `${m / 60} h`);
  const suma = (ids) => ids.reduce((n, id) => n + porId[id].min, 0);
  const enlazar = (palabras) => (palabras.length < 2 ? palabras.join('') : `${palabras.slice(0, -1).join(', ')} y ${palabras.at(-1)}`);
  const nodo = (etiqueta, clase, texto) => {
    const n = document.createElement(etiqueta);
    if (clase) n.className = clase;
    if (texto) n.textContent = texto;
    return n;
  };

  const pintar = (mensaje = '') => {
    const total = suma(puestos);
    const sesion = puestos.map((id) => porId[id]).sort((a, b) => a.orden - b.orden);

    // Arcos: cada tratamiento ocupa su trozo de la esfera, en el orden de la sesión.
    let desde = 0;
    for (const t of tratos) {
      const arco = rato.querySelector(`[data-arco="${t.id}"]`);
      if (!puestos.includes(t.id)) arco.setAttribute('stroke-dasharray', `0 ${VUELTA}`);
    }
    for (const t of sesion) {
      const arco = rato.querySelector(`[data-arco="${t.id}"]`);
      const largo = (t.min / hueco) * VUELTA;
      arco.setAttribute('stroke-dasharray', `${Math.max(0, largo - 3)} ${VUELTA}`);
      arco.setAttribute('transform', `rotate(${-90 + (desde / hueco) * 360} 100 100)`);
      desde += t.min;
    }

    usado.textContent = total ? reloj(total) : reloj(hueco);
    libre.textContent = !total ? 'libres' : total === hueco ? 'rato completo' : `quedan ${reloj(hueco - total)}`;

    for (const t of tratos) {
      const dentro = puestos.includes(t.id);
      t.boton.setAttribute('aria-pressed', String(dentro));
      t.boton.toggleAttribute('data-nocabe', !dentro && t.min > hueco - total);
    }
    huecos.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.min) === hueco)));

    lista.replaceChildren(...sesion.map((t) => {
      const li = nodo('li', `rs-c-${t.id}`);
      li.append(nodo('strong', '', t.corto), nodo('span', '', `${t.min} min, ${t.precio}`));
      return li;
    }));

    aviso.textContent = mensaje;
    const pedido = total
      ? `Tengo ${reloj(hueco)} y quiero ${enlazar(sesion.map((t) => t.dicho))}.`
      : '';
    frase.textContent = total ? `Al llamar di: «${pedido}»` : 'Toca un tratamiento para meterlo en tu rato.';
    if (resumen) resumen.textContent = total ? `«${pedido}»` : 'Cuenta por teléfono cuánto rato tienes.';
  };

  const alternar = (id) => {
    const t = porId[id];
    if (puestos.includes(id)) { puestos = puestos.filter((x) => x !== id); pintar(); return; }
    const quedan = hueco - suma(puestos);
    if (t.min > quedan) {
      pintar(`${t.corto} no cabe: ${quedan ? `solo quedan ${reloj(quedan)}` : 'el rato está completo'}. Quita algo o elige un rato más largo.`);
      return;
    }
    puestos.push(id);
    pintar();
  };

  botones.forEach((b) => { b.disabled = false; b.addEventListener('click', () => alternar(b.dataset.trato)); });

  huecos.forEach((b) => b.addEventListener('click', () => {
    hueco = Number(b.dataset.min);
    const fuera = [];
    while (suma(puestos) > hueco) fuera.push(porId[puestos.pop()].corto);
    pintar(fuera.length ? `Fuera ${enlazar(fuera.reverse())}: no cabía en ${reloj(hueco)}.` : '');
  }));

  // Todas las combinaciones que caben, de la que más llena a la que menos.
  let turno = 0;
  rellenar.addEventListener('click', () => {
    let combos = [[]];
    for (const t of tratos) combos = combos.concat(combos.map((c) => [...c, t.id]));
    const caben = combos.filter((c) => c.length && suma(c) <= hueco);
    const tope = Math.max(...caben.map(suma));
    const buenas = caben.filter((c) => suma(c) >= tope - 15).sort((a, b) => suma(b) - suma(a) || b.length - a.length);
    const igual = (a) => a.length === puestos.length && a.every((id) => puestos.includes(id));
    let elegida = buenas[turno % buenas.length];
    if (igual(elegida) && buenas.length > 1) { turno += 1; elegida = buenas[turno % buenas.length]; }
    turno += 1;
    puestos = [...elegida];
    rellenar.textContent = 'Otra combinación';
    pintar();
  });

  // Desde la carta de precios: meter el tratamiento y volver a la esfera.
  document.querySelectorAll('[data-meter]').forEach((b) => {
    b.hidden = false;
    b.addEventListener('click', () => {
      const t = porId[b.dataset.meter];
      let mensaje = '';
      if (!puestos.includes(t.id)) {
        if (suma(puestos) + t.min > hueco) {
          // Se amplía el rato lo justo; si ni con el más largo cabe, sale lo último que se puso.
          const ratos = huecos.map((h) => Number(h.dataset.min));
          const fuera = [];
          while (suma(puestos) + t.min > Math.max(...ratos)) fuera.push(porId[puestos.pop()].corto);
          const justo = ratos.find((m) => m >= suma(puestos) + t.min);
          if (justo > hueco) { hueco = justo; mensaje = `Rato ampliado a ${reloj(hueco)} para que quepa.`; }
          if (fuera.length) mensaje = `${mensaje} Fuera ${enlazar(fuera.reverse())}: no cabía todo.`.trim();
        }
        puestos.push(t.id);
      }
      pintar(mensaje);
      t.boton.focus({ preventScroll: true });
      rato.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'start' });
    });
  });

  rato.querySelector('[data-huecos]').hidden = false;
  rellenar.hidden = false;
  rato.classList.add('rs-rato--vivo');
  pintar();
})();
