// Firma «plano»: los números del coche marcan su línea en el parte de trabajo (y al revés),
// y el cuadro de mandos rellena el parte de entrada de tu Mini. No guarda ni envía nada.
(() => {
  const puntos = [...document.querySelectorAll('[data-punto]')];
  const trabajos = [...document.querySelectorAll('[data-trabajo]')];
  const marcar = (n) => {
    for (const p of puntos) p.setAttribute('aria-pressed', String(p.dataset.punto === n));
    for (const t of trabajos) t.toggleAttribute('data-activo', t.dataset.trabajo === n);
  };
  for (const p of puntos) {
    p.addEventListener('click', () => {
      marcar(p.dataset.punto);
      const fila = trabajos.find((t) => t.dataset.trabajo === p.dataset.punto);
      // Solo se desplaza si la línea no se ve ya.
      const r = fila?.getBoundingClientRect();
      if (r && (r.top < 90 || r.bottom > innerHeight)) fila.scrollIntoView({ block: 'center', behavior: window.radar?.reducido ? 'auto' : 'smooth' });
    });
  }
  for (const t of trabajos) t.addEventListener('pointerenter', () => marcar(t.dataset.trabajo));
  if (puntos.length) marcar('0');

  const caja = document.querySelector('[data-ficha]');
  if (!caja) return;
  const frase = caja.querySelector('[data-frase]');
  const estado = caja.querySelector('[data-estado-copia]');
  const fila = (n) => caja.querySelector(`[data-fila="${n}"]`);
  const elegido = (n) => caja.querySelector(`input[name="${n}"]:checked`)?.value ?? '';
  const unir = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l.at(-1)}`);
  const mayus = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const escribir = () => {
    const anos = elegido('pl-anos');
    const motor = elegido('pl-motor');
    const rueda = elegido('pl-llega') !== 'no';
    const marcados = [...caja.querySelectorAll('[data-tipo]:checked')];
    const de = (tipo) => marcados.filter((x) => x.dataset.tipo === tipo);
    const pasa = de('pasa').map((x) => x.value);
    const quiero = de('quiero').map((x) => x.value);
    const coche = anos || motor ? `un Mini${anos ? ` de los ${anos}` : ''}${motor ? ` con motor ${motor}` : ''}` : 'un Mini clásico';

    fila('coche').textContent = ['Mini', anos, motor && `motor ${motor}`].filter(Boolean).join(', ');
    fila('pasa').textContent = mayus(unir(de('pasa').map((x) => x.dataset.etiqueta))) || 'Nada marcado';
    fila('quiero').textContent = mayus(unir(de('quiero').map((x) => x.dataset.etiqueta))) || 'Nada marcado';
    fila('llega').textContent = rueda ? 'Rodando' : 'No se mueve';

    const partes = [`Hola, tengo ${coche}.`];
    if (pasa.length) partes.push(`${mayus(unir(pasa))}.`);
    if (quiero.length) partes.push(`${pasa.length ? 'Además quiero' : 'Quiero'} ${unir(quiero)}.`);
    partes.push(rueda ? '¿Cuándo puedo acercarlo?' : 'Ahora mismo no se mueve. ¿Cómo lo hacemos?');
    frase.textContent = `«${partes.join(' ')}»`;
    estado.textContent = '';
  };
  caja.addEventListener('change', escribir);
  escribir();
  caja.querySelector('.pl-cuadro__mando').hidden = false;
  caja.querySelector('.pl-cuadro__fijo').hidden = true;
  caja.querySelector('.pl-ticket dl').hidden = false;

  const copiar = caja.querySelector('[data-copiar]');
  if (navigator.clipboard) {
    copiar.hidden = false;
    copiar.addEventListener('click', () => navigator.clipboard.writeText(frase.textContent.replace(/[«»]/g, ''))
      .then(() => { estado.textContent = 'Parte copiado.'; })
      .catch(() => { estado.textContent = 'No se ha podido copiar: léelo tal cual.'; }));
  }
})();
