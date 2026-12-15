// Firma «revista»: destello dorado en la mancheta, carta de rubios que cambia el
// matiz de la página y foto del sumario que acompaña al cursor.
(() => {
  const reducido = window.radar?.reducido ?? matchMedia('(prefers-reduced-motion: reduce)').matches;
  const limitar = (v, min, max) => Math.min(max, Math.max(min, v));

  // --- Mancheta: ajustada a todo el ancho ---
  const mancheta = document.querySelector('[data-rv-mancheta]');
  const oro = document.querySelector('[data-rv-oro]');
  if (mancheta && oro) {
    let ajuste = 1;
    const encajar = () => {
      const hueco = mancheta.clientWidth;
      const texto = oro.offsetWidth;
      if (!hueco || !texto) return;
      ajuste = limitar((ajuste * hueco * 0.995) / texto, 0.6, 1.5);
      mancheta.style.setProperty('--rv-ajuste', ajuste.toFixed(4));
    };
    encajar();
    document.fonts?.ready.then(encajar);
    addEventListener('resize', encajar);

    // --- Destello que sigue al cursor y al scroll ---
    if (!reducido) {
      let punto = 0.3; // dónde cae la luz: 0 = izquierda, 1 = derecha
      let pendiente = false;
      const pintar = () => {
        pendiente = false;
        // El fondo mide el 250 %: esta cuenta deja la franja clara justo en «punto».
        oro.style.setProperty('--rv-brillo', `${(((1.25 - punto) / 1.5) * 100).toFixed(1)}%`);
      };
      const mover = (nuevo) => {
        punto = limitar(nuevo, -0.2, 1.2);
        if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); }
      };
      addEventListener('pointermove', (e) => mover(e.clientX / innerWidth), { passive: true });
      addEventListener('scroll', () => mover(0.3 + scrollY / (innerHeight * 0.6)), { passive: true });
      pintar();
    }
  }

  // --- Carta de rubios y «antes de teñirte»: comparten el rubio elegido ---
  const carta = document.querySelector('[data-rv-carta]');
  const viva = carta?.querySelector('[data-rv-viva]');
  const antes = document.querySelector('[data-rv-antes]');
  if (carta && viva && antes) {
    const botones = [...carta.querySelectorAll('[data-rv-tono]')];
    const fichas = [...antes.querySelectorAll('[data-rv-ficha]')];
    const quiero = [...antes.querySelectorAll('input[name="rv-quiero"]')];
    const desde = [...antes.querySelectorAll('input[name="rv-desde"]')];
    const resumen = antes.querySelector('[data-rv-resumen]');
    const INICIO = 'Toca una mecha y la revista toma su tono.';
    const raiz = document.documentElement;

    const pintarFicha = (anunciar) => {
      const tono = quiero.find((r) => r.checked)?.value;
      const partida = desde.find((r) => r.checked)?.value;
      fichas.forEach((f) => {
        f.hidden = f.dataset.rvFicha !== tono;
        f.querySelectorAll('[data-rv-desde]').forEach((li) => { li.hidden = li.dataset.rvDesde !== partida; });
      });
      const ficha = fichas.find((f) => !f.hidden);
      if (anunciar && ficha && resumen) {
        const visitas = ficha.querySelector('.rv-ficha__visitas strong').textContent;
        const tiempo = ficha.querySelector('[data-rv-desde]:not([hidden]) [data-rv-tiempo]').textContent;
        resumen.textContent = `${ficha.dataset.rvNombre}: ${visitas} visitas al año. ${tiempo}. Por confirmar.`;
      }
    };

    const elegir = (boton) => {
      botones.forEach((b) => b.setAttribute('aria-pressed', String(b === boton)));
      if (!boton) {
        raiz.removeAttribute('data-tono');
        viva.textContent = INICIO;
        return;
      }
      const tono = boton.dataset.rvTono;
      raiz.setAttribute('data-tono', tono);
      quiero.forEach((r) => { r.checked = r.value === tono; });
      const frase = carta.querySelector(`[data-rv-frase="${tono}"]`);
      // La frase ya trae su «(por confirmar)»: se copia entera.
      if (frase) viva.replaceChildren(`${boton.dataset.rvNombre}. `, ...[...frase.childNodes].map((n) => n.cloneNode(true)));
    };

    botones.forEach((boton) => boton.addEventListener('click', () => {
      elegir(boton.getAttribute('aria-pressed') === 'true' ? null : boton);
      pintarFicha(false);
    }));
    quiero.forEach((r) => r.addEventListener('change', () => {
      elegir(botones.find((b) => b.dataset.rvTono === r.value));
      pintarFicha(true);
    }));
    desde.forEach((r) => r.addEventListener('change', () => pintarFicha(true)));

    viva.textContent = INICIO;
    carta.setAttribute('data-rv-activa', '');
    antes.setAttribute('data-rv-activa', '');
    pintarFicha(false);
  }

  // --- Sumario: la foto flotante se desplaza con el cursor ---
  if (!reducido) {
    document.querySelectorAll('[data-rv-fila]').forEach((fila) => {
      fila.addEventListener('pointermove', (e) => {
        const r = fila.getBoundingClientRect();
        const x = limitar(((e.clientX - r.left) / r.width) * 100, 30, 76);
        fila.style.setProperty('--rv-x', `${x.toFixed(1)}%`);
      }, { passive: true });
      fila.addEventListener('pointerleave', () => fila.style.removeProperty('--rv-x'));
    });
  }
})();
