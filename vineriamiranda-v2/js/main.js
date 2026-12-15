// Interacción de la plantilla: abierto/cerrado, día de hoy, aparición al hacer
// scroll, parallax suave y botón de llamar flotante. Sin dependencias.
(() => {
  const raiz = document.documentElement;
  raiz.classList.add('js');
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Hora de Madrid, la vea quien la vea ---
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const ahoraMadrid = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).map((x) => [x.type, x.value]));
    return { dia: p.weekday.toLowerCase(), min: Number(p.hour) * 60 + Number(p.minute) };
  };
  const aMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const tramos = (lista = []) => lista.map((t) => t.split(/[–-]/).map((x) => aMin(x.trim())));

  const { dia, min } = ahoraMadrid();
  document.querySelectorAll('[data-tabla-horario] tr').forEach((tr) => { if (tr.dataset.dia === dia) tr.setAttribute('data-hoy', ''); });

  // Utilidades para los scripts «firma» de cada maqueta (se cargan después de este).
  window.radar = { reducido, ahoraMadrid, tramos, DIAS };

  document.querySelectorAll('[data-estado]').forEach((estado) => {
    try {
      const horario = JSON.parse(estado.dataset.horario);
      const hoy = tramos(horario[dia]);
      const abierto = hoy.find(([a, c]) => min >= a && min < c);
      if (abierto) {
        const c = abierto[1];
        estado.textContent = `Abierto ahora · hasta las ${String(Math.floor(c / 60))}:${String(c % 60).padStart(2, '0')}`;
        estado.dataset.abierto = 'si';
      } else {
        // Próxima apertura: hoy más tarde o el siguiente día con horario.
        let texto = 'Cerrado ahora';
        const luego = hoy.find(([a]) => a > min);
        if (luego) texto += ` · abre a las ${horario[dia].find((t) => aMin(t.split(/[–-]/)[0].trim()) === luego[0]).split(/[–-]/)[0].trim()}`;
        else {
          const i = DIAS.indexOf(dia);
          for (let k = 1; k <= 7; k++) {
            const d = DIAS[(i + k) % 7];
            if (horario[d]?.length) { texto += ` · abre ${k === 1 ? 'mañana' : `el ${d}`} a las ${horario[d][0].split(/[–-]/)[0].trim()}`; break; }
          }
        }
        estado.textContent = texto;
        estado.dataset.abierto = 'no';
      }
    } catch { /* si algo falla, se queda el texto por defecto */ }
  });

  // --- Aparición al hacer scroll ---
  const revelar = document.querySelectorAll('.revelar');
  if (reducido || !('IntersectionObserver' in window)) revelar.forEach((e) => e.setAttribute('data-visto', ''));
  else {
    const io = new IntersectionObserver((entradas) => entradas.forEach((e) => {
      if (e.isIntersecting) { e.target.setAttribute('data-visto', ''); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    revelar.forEach((e) => io.observe(e));
  }

  // --- Carril de fotos: los botones avanzan casi una pantalla ---
  document.querySelectorAll('[data-carril]').forEach((carril) => {
    const pista = carril.querySelector('[data-pista]');
    carril.querySelectorAll('[data-mover]').forEach((boton) => boton.addEventListener('click', () => {
      pista.scrollBy({ left: pista.clientWidth * 0.7 * Number(boton.dataset.mover), behavior: reducido ? 'auto' : 'smooth' });
    }));
  });

  // --- Parallax (solo pantallas grandes y sin movimiento reducido) ---
  const capas = [...document.querySelectorAll('[data-parallax]')];
  const flotante = document.querySelector('[data-flotante]');
  const portada = document.querySelector('[data-portada], .portada');
  let pendiente = false;
  const pintar = () => {
    pendiente = false;
    const y = scrollY;
    if (!reducido && innerWidth > 900) {
      for (const c of capas) {
        const r = c.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > innerHeight + 200) continue;
        c.style.transform = `translate3d(0, ${(r.top * -Number(c.dataset.parallax)).toFixed(1)}px, 0)`;
      }
    }
    const total = document.body.scrollHeight - innerHeight;
    raiz.style.setProperty('--progreso', total > 0 ? (y / total).toFixed(3) : 0);
    if (flotante && portada) flotante.toggleAttribute('data-oculto', y < portada.offsetHeight * 0.6);
  };
  addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } }, { passive: true });
  addEventListener('resize', pintar);
  pintar();
})();
