// Firmas de la v2: «¿llevar o tomar?» (paleta y recorrido) y, dentro de cada puerta, la frase que se arma sola.
(() => {
  const raiz = document.documentElement;
  const botones = [...document.querySelectorAll('[data-modo-btn]')];
  const paneles = [...document.querySelectorAll('[data-panel]')];
  if (!botones.length || !paneles.length) return;
  const vivo = document.querySelector('[data-modo-vivo]');
  const poner = (modo, aviso) => {
    raiz.dataset.modo = modo;
    for (const b of botones) b.setAttribute('aria-pressed', String(b.dataset.modoBtn === modo));
    for (const p of paneles) p.hidden = p.dataset.panel !== modo;
    if (vivo) vivo.textContent = aviso ? (modo === 'llevar' ? 'Mostrando la botella para llevar, con la paleta de día.' : 'Mostrando la mesa para tomar, con la paleta de noche.') : '';
  };
  for (const b of botones) b.addEventListener('click', () => {
    poner(b.dataset.modoBtn, true);
    // Desde la píldora, lejos de la carta, se vuelve a ella para ver el cambio.
    if (b.classList.contains('eb-pildora__boton')) document.querySelector('#carta')?.scrollIntoView({ behavior: window.radar?.reducido ? 'auto' : 'smooth' });
  });
  poner('tomar', false);

  const pildora = document.querySelector('.eb-pildora');
  const portada = document.querySelector('[data-portada]');
  if (pildora && portada && 'IntersectionObserver' in window)
    new IntersectionObserver(([e]) => pildora.classList.toggle('eb-pildora--visible', !e.isIntersecting)).observe(portada);

  const lista = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}`);
  const pulsado = (b) => b.getAttribute('aria-pressed') === 'true';
  // Botones de «elige uno» (se puede desmarcar).
  const uno = (atributo, alCambiar) => {
    const grupo = [...document.querySelectorAll(`[${atributo}]`)].filter((b) => b.tagName === 'BUTTON');
    for (const b of grupo) b.addEventListener('click', () => {
      const ya = pulsado(b);
      for (const o of grupo) o.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-pressed', String(!ya));
      alCambiar();
    });
    return () => grupo.find(pulsado);
  };

  // --- Para llevar ---
  const fraseLlevar = document.querySelector('[data-frase-llevar]');
  const llevar = () => {
    const t = tipo()?.dataset.tipo, o = ocasion()?.dataset.ocasion;
    const que = t ?? 'una botella';
    fraseLlevar.textContent = `«Hola, buscaba ${que}${o ? ` ${o}` : ''}. ¿${t === 'aceite o conservas' ? 'Qué' : 'Cuál'} me recomendáis?»`;
  };
  const tipo = uno('data-tipo', llevar);
  const ocasion = uno('data-ocasion', llevar);

  // --- Para tomar ---
  const fraseTomar = document.querySelector('[data-frase-tomar]');
  const maridaTexto = document.querySelector('[data-marida-texto]');
  const copaCaja = document.querySelector('[data-copa-caja]');
  const posavasos = document.querySelector('[data-posavasos]');
  const platos = [...document.querySelectorAll('button[data-plato]')];
  let ultimo = null;
  const tomar = () => {
    const eleccion = copa();
    const bebida = eleccion?.dataset.copa ?? '';
    const elegidos = platos.filter(pulsado);
    const nombres = lista(elegidos.map((p) => p.dataset.plato));
    let texto;
    if (bebida && elegidos.length) texto = `Para la mesa: ${lista([bebida, ...elegidos.map((p) => p.dataset.plato)])}.`;
    else if (bebida) texto = `Para mí, ${bebida}. ¿Qué me ponéis para picar?`;
    else if (elegidos.length) texto = `Para la mesa: ${nombres}. ¿Qué copa nos recomendáis?`;
    else texto = eleccion ? '¿Qué copa me recomendáis?' : '¿Qué me ponéis para picar?';
    fraseTomar.textContent = `«${texto}»`;
    const ref = elegidos.includes(ultimo) ? ultimo : elegidos.at(-1);
    maridaTexto.textContent = ref ? `Con ${ref.dataset.plato} suele ir ${ref.dataset.marida} (orientación general, por confirmar).` : '';
    // La copa se llena del color de lo pedido y cada plato marcado aparece como un posavasos.
    const vino = bebida.split(' ').at(-1);
    if (copaCaja) {
      if (vino) copaCaja.dataset.vino = vino; else delete copaCaja.dataset.vino;
    }
    posavasos?.replaceChildren(...elegidos.map((p) => {
      const img = p.querySelector('img').cloneNode();
      img.removeAttribute('loading');
      return img;
    }));
  };
  const copa = uno('data-copa', tomar);
  for (const p of platos) p.addEventListener('click', () => {
    p.setAttribute('aria-pressed', String(!pulsado(p)));
    ultimo = pulsado(p) ? p : null;
    tomar();
  });

  for (const b of document.querySelectorAll('button[data-copiar]')) b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(document.querySelector(b.dataset.copiar).textContent.replace(/[«»]/g, ''));
      b.textContent = 'Frase copiada';
    } catch { b.textContent = 'No se ha podido copiar'; }
    setTimeout(() => { b.textContent = 'Copiar la frase'; }, 2500);
  });
})();
