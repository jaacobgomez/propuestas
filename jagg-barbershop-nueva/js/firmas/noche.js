// Firma de la maqueta «noche»: contador en vivo hasta el cierre (o la apertura),
// linterna sobre la foto, botones del carril y parada de las cintas.
(() => {
  const radar = window.radar;
  if (!radar) return;
  const { reducido, ahoraMadrid, tramos, DIAS } = radar;

  // --- Contador ---
  const reloj = document.querySelector('[data-reloj]');
  if (reloj) {
    const texto = reloj.querySelector('[data-reloj-texto]');
    const detalle = reloj.querySelector('[data-reloj-detalle]');
    const arco = reloj.querySelector('[data-reloj-arco]');
    const hora = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
    const falta = (m) => {
      const h = Math.floor(m / 60);
      const r = m % 60;
      if (!h) return `${r} min`;
      return r ? `${h} h ${r} min` : `${h} h`;
    };
    const escribir = (el, t) => { if (el.textContent !== t) el.textContent = t; };

    const calcular = (horario) => {
      const { dia, min } = ahoraMadrid();
      const hoy = tramos(horario[dia]);
      const turno = hoy.find(([a, z]) => min >= a && min < z);
      if (turno) {
        const [a, z] = turno;
        return { abierto: true, titulo: `Cierra en ${falta(z - min)}`, sub: `Abierto ahora, hasta las ${hora(z)}`, queda: ((z - min) / (z - a)) * 100 };
      }
      const cerrado = { abierto: false, sub: 'Cerrado ahora', queda: 0 };
      const luego = hoy.find(([a]) => a > min);
      if (luego) return { ...cerrado, titulo: `Abre hoy a las ${hora(luego[0])}` };
      const i = DIAS.indexOf(dia);
      for (let k = 1; k <= 7; k++) {
        const d = DIAS[(i + k) % 7];
        const lista = tramos(horario[d]);
        if (lista.length) return { ...cerrado, titulo: `Abre ${k === 1 ? 'mañana' : `el ${d}`} a las ${hora(lista[0][0])}` };
      }
      return null;
    };

    try {
      const horario = JSON.parse(reloj.dataset.horario);
      const tic = () => {
        const estado = calcular(horario);
        if (!estado) return;
        escribir(texto, estado.titulo);
        escribir(detalle, estado.sub);
        reloj.dataset.abierto = estado.abierto ? 'si' : 'no';
        arco.setAttribute('stroke-dasharray', `${estado.queda.toFixed(1)} 100`);
      };
      tic();
      setInterval(tic, 30000);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) tic(); });
    } catch { /* si algo falla, se queda el horario escrito */ }
  }

  // --- Linterna ---
  const portada = document.querySelector('[data-linterna]');
  const luz = document.querySelector('[data-luz]');
  if (portada && luz && !reducido) {
    const conRaton = matchMedia('(hover: hover) and (pointer: fine)').matches;
    let actual = null;
    let destino = null;
    let cuadro = 0;
    let visible = true;
    let tocadoHasta = 0;

    const poner = (x, y) => {
      luz.style.setProperty('--lx', `${x.toFixed(1)}px`);
      luz.style.setProperty('--ly', `${y.toFixed(1)}px`);
    };
    // Punto de partida: donde la deja el CSS (en porcentaje de la capa).
    const reposo = () => {
      const r = luz.getBoundingClientRect();
      const apaisado = r.width > r.height;
      return { x: r.width * (apaisado ? 0.6 : 0.5), y: r.height * (apaisado ? 0.62 : 0.4) };
    };
    const apuntar = (e) => {
      const r = luz.getBoundingClientRect();
      destino = { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const paso = (t) => {
      cuadro = 0;
      if (!visible) return;
      if (!conRaton && t > tocadoHasta) {
        // En táctil el foco pasea solo, despacio.
        const r = luz.getBoundingClientRect();
        destino = {
          x: r.width * (0.5 + 0.3 * Math.sin(t / 2700)),
          y: r.height * (0.46 + 0.2 * Math.sin(t / 1900 + 1)),
        };
      }
      if (!destino) return;
      if (!actual) actual = reposo();
      actual.x += (destino.x - actual.x) * 0.08;
      actual.y += (destino.y - actual.y) * 0.08;
      poner(actual.x, actual.y);
      const lejos = Math.abs(destino.x - actual.x) + Math.abs(destino.y - actual.y) > 0.5;
      if (!conRaton || lejos) arrancar();
    };
    const arrancar = () => { if (!cuadro && visible) cuadro = requestAnimationFrame(paso); };

    if (conRaton) {
      portada.addEventListener('pointermove', (e) => { apuntar(e); arrancar(); }, { passive: true });
      portada.addEventListener('pointerleave', () => { destino = reposo(); arrancar(); });
    } else {
      portada.addEventListener('pointerdown', (e) => { apuntar(e); tocadoHasta = performance.now() + 2500; arrancar(); }, { passive: true });
      arrancar();
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entrada]) => {
        visible = entrada.isIntersecting;
        if (visible) arrancar();
      }).observe(portada);
    }
    // Al girar o redimensionar, las coordenadas en píxeles dejan de valer.
    // (solo si cambia el ancho: en móvil la barra del navegador cambia el alto al hacer scroll).
    let ancho = innerWidth;
    addEventListener('resize', () => {
      if (innerWidth === ancho) return;
      ancho = innerWidth;
      actual = null;
      destino = null;
      luz.style.removeProperty('--lx');
      luz.style.removeProperty('--ly');
      arrancar();
    });
  }

  // --- «¿Llegas antes del cierre?»: eliges hora y salen los días que te pilla abierto ---
  const llego = document.querySelector('[data-llego]');
  if (llego) {
    try {
      const horario = JSON.parse(llego.dataset.horario);
      const semana = [...DIAS.slice(1), DIAS[0]];
      const mando = llego.querySelector('[data-llego-mando]');
      const control = mando.querySelector('input');
      const marca = llego.querySelector('[data-llego-hora]');
      const texto = llego.querySelector('[data-llego-texto]');
      const marcas = [...document.querySelectorAll('[data-marca]')];
      const hhmm = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
      const queda = (m) => [Math.floor(m / 60) && `${Math.floor(m / 60)} h`, m % 60 && `${m % 60} min`].filter(Boolean).join(' ');
      const lista = (ds) => (ds.length < 2 ? ds.join('') : `${ds.slice(0, -1).join(', ')} y ${ds.at(-1)}`);
      // Días seguidos se dicen como «de lunes a viernes».
      const nombrar = (ds) => {
        const seguidos = ds.length > 2 && ds.every((d, i) => !i || semana.indexOf(d) === semana.indexOf(ds[i - 1]) + 1);
        return seguidos ? `de ${ds[0]} a ${ds.at(-1)}` : lista(ds.map((d) => `el ${d}`));
      };
      const escribirDias = () => {
        const min = Number(control.value);
        const abiertos = semana.map((d) => ({ d, turno: tramos(horario[d]).find(([a, z]) => min >= a && min < z) })).filter((x) => x.turno);
        marca.textContent = hhmm(min);
        control.setAttribute('aria-valuetext', hhmm(min));
        // Se agrupan por hora de cierre para decir cuánto margen queda cada día.
        const grupos = [...new Set(abiertos.map((x) => x.turno[1]))].map((cierre) => (
          `${nombrar(abiertos.filter((x) => x.turno[1] === cierre).map((x) => x.d))}, hasta las ${hhmm(cierre)} (${queda(cierre - min)} de margen)`
        ));
        texto.textContent = grupos.length ? `Te pilla abierto ${grupos.join('; y ')}.` : 'A esa hora no abre ningún día. Prueba antes o después.';
        const x = `${((min - 540) / 780) * 100}%`;
        marcas.forEach((m) => m.setAttribute('x', x));
      };
      control.addEventListener('input', escribirDias);
      mando.hidden = false;
      llego.setAttribute('data-listo', '');
      escribirDias();
    } catch { /* sin horario legible, queda la lista escrita */ }
  }

  // --- Carril de servicios ---
  const carril = document.querySelector('[data-carril]');
  const mandos = document.querySelector('[data-mandos]');
  if (carril && mandos) {
    const botones = [...mandos.querySelectorAll('[data-mover]')];
    const salto = () => {
      const placa = carril.querySelector('li');
      return placa ? placa.offsetWidth + (parseFloat(getComputedStyle(carril).columnGap) || 0) : carril.clientWidth * 0.8;
    };
    const revisar = () => {
      const tope = carril.scrollWidth - carril.clientWidth;
      mandos.hidden = tope <= 2;
      botones.forEach((b) => {
        const fin = Number(b.dataset.mover) < 0 ? carril.scrollLeft <= 2 : carril.scrollLeft >= tope - 2;
        b.setAttribute('aria-disabled', String(fin));
      });
    };
    botones.forEach((b) => b.addEventListener('click', () => {
      carril.scrollBy({ left: Number(b.dataset.mover) * salto(), behavior: reducido ? 'auto' : 'smooth' });
    }));
    carril.addEventListener('scroll', revisar, { passive: true });
    addEventListener('resize', revisar);
    revisar();
  }

  // --- Parar y seguir las cintas de reseñas ---
  const cintas = document.querySelector('[data-cintas]');
  const parar = document.querySelector('[data-parar]');
  if (cintas && parar) {
    parar.addEventListener('click', () => {
      const parada = cintas.toggleAttribute('data-parada');
      parar.setAttribute('aria-pressed', String(parada));
    });
  }
})();
