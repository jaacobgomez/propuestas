// Firma «huella»: al mover el ratón (o tocar) por la portada, quedan huellas alternas que se
// borran solas. Decorativo (aria-hidden); sin JS o con movimiento reducido no hace nada.
(() => {
  const rastro = document.querySelector('[data-rastro]');
  const portada = rastro?.parentElement;
  if (!rastro || !portada || window.radar?.reducido) return;
  const MAX = 14, PASO = 56; // huellas a la vez y distancia entre pisadas (px)
  const pool = [];
  let i = 0, ultima = null, izquierda = true;

  const pisar = (x, y, angulo) => {
    let h = pool[i % MAX];
    if (!h) { h = document.createElement('span'); h.className = 'hu-huella'; pool.push(h); rastro.append(h); }
    i++;
    // Reinicia la animación de esta huella
    h.classList.remove('hu-huella'); void h.offsetWidth; h.classList.add('hu-huella');
    const lado = (izquierda = !izquierda) ? -1 : 1;
    const dx = Math.cos(angulo + Math.PI / 2) * 12 * lado, dy = Math.sin(angulo + Math.PI / 2) * 12 * lado;
    h.style.left = `${x + dx}px`;
    h.style.top = `${y + dy}px`;
    h.style.rotate = `${angulo + Math.PI / 2}rad`;
  };

  const mover = (e) => {
    const r = portada.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (!ultima) { ultima = { x, y }; return; }
    const d = Math.hypot(x - ultima.x, y - ultima.y);
    if (d < PASO) return;
    pisar(x, y, Math.atan2(y - ultima.y, x - ultima.x));
    ultima = { x, y };
  };
  portada.addEventListener('pointermove', mover, { passive: true });
  portada.addEventListener('pointerleave', () => { ultima = null; });
  // Paseo automático una vez al ver la portada: así la firma también existe en móvil y con teclado.
  const paseo = () => {
    const r = portada.getBoundingClientRect();
    const x0 = r.width * 0.08, y0 = r.height * 0.92, x1 = r.width * 0.62, y1 = r.height * 0.55;
    const ang = Math.atan2(y1 - y0, x1 - x0);
    for (let k = 0; k < 8; k++) setTimeout(() => pisar(x0 + (x1 - x0) * k / 7, y0 + (y1 - y0) * k / 7, ang), 500 + k * 180);
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); paseo(); } }, { threshold: 0.4 });
    io.observe(portada);
  }
  // En táctil, un toque deja una pisada mirando hacia arriba.
  portada.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    const r = portada.getBoundingClientRect();
    pisar(e.clientX - r.left, e.clientY - r.top, -Math.PI / 2);
  }, { passive: true });
})();
