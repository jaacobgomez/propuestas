// Firma «trazo»: la ceja del proceso se completa pelo a pelo según bajas; «Tu
// fecha» cuenta hacia atrás desde tu día y el espejo enseña la cicatrización.
// Además: fondo de la cabecera al bajar y flechas de la tira de reseñas.
(() => {
  const reducido = window.radar?.reducido ?? matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cabecera = document.querySelector('[data-cabecera]');

  // --- La ceja (sin JS o con movimiento reducido se queda completa) ---
  const figura = document.querySelector('[data-ceja]');
  const pasos = [...document.querySelectorAll('[data-paso]')];
  let pintarCeja = () => {};
  if (figura && pasos.length === 3 && !reducido) {
    const guias = [...figura.querySelectorAll('[data-guia]')];
    const marcas = figura.querySelector('[data-marcas]');
    const trazos = [...figura.querySelectorAll('[data-pelo]:not([data-retoque])')];
    const retoques = [...figura.querySelectorAll('[data-retoque]')];
    const rotulos = [...figura.querySelectorAll('[data-rotulo]')];
    const poner = (lista, q) => {
      const n = Math.round(q * lista.length);
      lista.forEach((pelo, i) => pelo.toggleAttribute('data-puesto', i < n));
    };
    figura.classList.add('tz-viva');
    pintarCeja = () => {
      const linea = innerHeight * 0.75; // altura a la que un paso empieza a contar
      const [diseno, trazado, repaso] = pasos.map((paso) => {
        const r = paso.getBoundingClientRect();
        return Math.min(1, Math.max(0, (linea - r.top) / Math.max(1, r.height * 0.7)));
      });
      for (const g of guias) g.style.strokeDashoffset = (1.05 * (1 - diseno)).toFixed(3);
      if (marcas) marcas.style.opacity = diseno.toFixed(2);
      poner(trazos, trazado);
      poner(retoques, repaso);
      const actual = repaso > 0 ? 2 : trazado > 0 ? 1 : 0;
      rotulos.forEach((rotulo, i) => rotulo.toggleAttribute('data-activo', i === actual));
    };
  }

  let pendiente = false;
  const pintar = () => {
    pendiente = false;
    cabecera?.toggleAttribute('data-bajado', scrollY > 24);
    pintarCeja();
  };
  const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  pintar();

  // --- Tu fecha: cuenta atrás desde el día que importa ---
  // Las fechas van en UTC a medianoche para que el cambio de hora no descuadre.
  const DIA = 86400000;
  const mas = (f, n) => new Date(f.getTime() + n * DIA);
  const deIso = (iso) => {
    const [a, m, d] = iso.split('-').map(Number);
    const f = new Date(Date.UTC(2000, m - 1, d));
    f.setUTCFullYear(a);
    return f;
  };
  const hoyIso = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const hoy = deIso(hoyIso);
  const larga = (f) => new Intl.DateTimeFormat('es-ES', {
    timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long',
    ...(f.getUTCFullYear() === hoy.getUTCFullYear() ? {} : { year: 'numeric' }),
  }).format(f).replace(',', '');
  const Mayus = (t) => t.charAt(0).toUpperCase() + t.slice(1);

  const plan = document.querySelector('[data-plan]');
  let sesion = null; // día 0 del espejo, si hay fecha
  let retoquePlan = null;
  let avisarEspejo = () => {};

  if (plan) {
    const abre = (plan.dataset.abre || '').split(',').filter(Boolean).map(Number);
    // Festivos fijos de España y Madrid (mes-día). No cubre Semana Santa ni los locales.
    const FIESTAS = new Set(['01-01', '01-06', '05-01', '05-02', '08-15', '10-12', '11-01', '12-06', '12-08', '12-25']);
    const cerrado = (f) => (abre.length > 0 && !abre.includes(f.getUTCDay())) || FIESTAS.has(f.toISOString().slice(5, 10));
    const habilAntes = (f) => { let x = f; while (cerrado(x)) x = mas(x, -1); return x; };
    const habilDespues = (f) => { let x = f; while (cerrado(x)) x = mas(x, 1); return x; };

    const calcular = (dia) => {
      const faltan = Math.round((dia - hoy) / DIA);
      // Un año absurdo da fecha inválida: sin esto, los bucles de días hábiles no terminan.
      if (!Number.isFinite(faltan)) return { titular: 'Revisa la fecha', detalle: 'No la entiendo: elígela en el calendario.', hitos: [] };
      if (faltan < 0) return { titular: 'Esa fecha ya ha pasado', detalle: 'Elige un día que esté por venir.', hitos: [] };
      if (faltan > 1100) return { titular: 'Revisa el año', detalle: 'Esa fecha queda a más de tres años. ¿Seguro que es esa?', hitos: [] };
      const quedan = faltan === 0 ? 'Tu día es hoy' : faltan === 1 ? 'Queda 1 día' : `Quedan ${faltan} días`;
      const primera = habilDespues(mas(hoy, 1));
      const tuDia = [dia, 'Tu día', true];
      // Da tiempo a todo: sesión, retoque al mes y dos semanas de asentado.
      let s = habilAntes(mas(dia, -44));
      if (s >= primera) {
        const r = habilAntes(mas(s, 30));
        return {
          s, r,
          titular: `Primera sesión, como tarde el ${larga(s)}`,
          detalle: faltan > 180
            ? `${quedan}: no hace falta pedirla todavía, apunta esa fecha.`
            : `${quedan}. Da tiempo a la sesión, al retoque y a que el color se asiente, según hueco en la agenda.`,
          hitos: [[s, 'Diseño y microblading'], [r, 'Retoque'], [mas(r, 14), 'Color asentado'], tuDia],
        };
      }
      // Llega la primera sesión; el retoque queda para después.
      s = habilAntes(mas(dia, -28));
      if (s >= primera) {
        const trasMes = mas(s, 30);
        const trasDia = mas(dia, 1);
        const r = habilDespues(trasMes > trasDia ? trasMes : trasDia);
        return {
          s, r,
          titular: `Llegas con la primera sesión: que sea como tarde el ${larga(s)}`,
          detalle: `${quedan}. El retoque se deja para después de tu día.`,
          hitos: [[s, 'Diseño y microblading'], tuDia, [r, 'Retoque']],
        };
      }
      // Demasiado justo: se propone para después.
      s = habilDespues(mas(dia, 1) > primera ? mas(dia, 1) : primera);
      const r = habilAntes(mas(s, 30));
      return {
        s, r,
        titular: 'Para ese día va demasiado justo: mejor después',
        detalle: faltan === 0
          ? 'Para hoy ya no da tiempo: pide la primera sesión para después.'
          : `${quedan} y el color aún estaría cambiando. Si no puedes esperar, pregunta por teléfono antes de decidir.`,
        hitos: [tuDia, [s, 'Diseño y microblading, a partir de aquí'], [r, 'Retoque']],
      };
    };

    const entrada = plan.querySelector('[data-entrada]');
    const campo = plan.querySelector('[data-fecha]');
    const titular = plan.querySelector('[data-titular]');
    const detalle = plan.querySelector('[data-detalle]');
    const lista = plan.querySelector('[data-hitos]');
    const atajos = [...plan.querySelectorAll('[data-dentro]')];
    const inicial = { titular: titular.textContent, detalle: detalle.textContent, hitos: [...lista.children] };

    const mostrar = () => {
      if (!campo.value) {
        titular.textContent = inicial.titular;
        detalle.textContent = inicial.detalle;
        lista.replaceChildren(...inicial.hitos);
        sesion = retoquePlan = null;
        avisarEspejo();
        return;
      }
      const p = calcular(deIso(campo.value));
      titular.textContent = p.titular;
      detalle.textContent = p.detalle;
      lista.replaceChildren(...p.hitos.map(([f, que, mio], i) => {
        const li = document.createElement('li');
        if (mio) li.className = 'tz-hitos__mio';
        li.style.animationDelay = `${i * 90}ms`;
        const cuando = document.createElement('span');
        cuando.className = 'tz-hitos__cuando';
        cuando.textContent = Mayus(larga(f));
        const texto = document.createElement('span');
        texto.className = 'tz-hitos__que';
        texto.textContent = que;
        li.append(cuando, texto);
        return li;
      }));
      lista.classList.add('tz-hitos--calculado');
      sesion = p.s ?? null;
      retoquePlan = p.r ?? null;
      avisarEspejo();
    };

    entrada.hidden = false;
    campo.min = hoyIso;
    campo.addEventListener('input', () => { atajos.forEach((b) => b.setAttribute('aria-pressed', 'false')); mostrar(); });
    atajos.forEach((boton) => boton.addEventListener('click', () => {
      campo.value = mas(hoy, Number(boton.dataset.dentro)).toISOString().slice(0, 10);
      atajos.forEach((b) => b.setAttribute('aria-pressed', String(b === boton)));
      mostrar();
    }));
  }

  // --- El espejo: la cicatrización día a día ---
  const cura = document.querySelector('[data-cura]');
  if (cura) {
    const ceja = cura.querySelector('[data-estado]');
    const mando = cura.querySelector('[data-mando]');
    const barra = cura.querySelector('[data-dia]');
    const lectura = cura.querySelector('[data-lectura]');
    const fases = [...cura.querySelectorAll('[data-fase]')];
    const ver = () => {
      const dia = Number(barra.value);
      const i = fases.reduce((n, b, k) => (dia >= Number(b.dataset.fase) ? k : n), 0);
      ceja.dataset.estado = String(i);
      fases.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
      let texto = `Día ${dia}`;
      if (sesion) texto += `: ${larga(mas(sesion, dia))}`;
      if (i === 4 && retoquePlan) texto = `Día ${dia}. En tu plan, el retoque es el ${larga(retoquePlan)}`;
      lectura.textContent = texto;
      barra.setAttribute('aria-valuetext', `${texto}. ${fases[i].querySelector('.tz-fases__t').textContent}`);
    };
    avisarEspejo = ver;
    mando.hidden = false;
    barra.addEventListener('input', ver);
    fases.forEach((b) => {
      b.disabled = false;
      b.addEventListener('click', () => { barra.value = b.dataset.fase; ver(); });
    });
    ver();
  }

  // --- Flechas de la tira (la tira ya se desliza con dedo, rueda y teclado) ---
  const tira = document.querySelector('[data-tira]');
  const controles = document.querySelector('[data-controles]');
  if (!tira || !controles) return;
  const [antes, despues] = controles.querySelectorAll('button');
  const mover = (sentido) => {
    const ancho = tira.firstElementChild?.getBoundingClientRect().width || tira.clientWidth * 0.8;
    tira.scrollBy({ left: sentido * ancho, behavior: reducido ? 'auto' : 'smooth' });
  };
  const extremos = () => {
    controles.hidden = tira.scrollWidth <= tira.clientWidth + 4;
    antes.setAttribute('aria-disabled', String(tira.scrollLeft <= 4));
    despues.setAttribute('aria-disabled', String(tira.scrollLeft + tira.clientWidth >= tira.scrollWidth - 4));
  };
  antes.addEventListener('click', () => mover(-1));
  despues.addEventListener('click', () => mover(1));
  tira.addEventListener('scroll', extremos, { passive: true });
  addEventListener('resize', extremos);
  extremos();
})();
