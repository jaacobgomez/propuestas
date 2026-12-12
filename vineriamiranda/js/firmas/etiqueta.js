// Firma «etiqueta»: «¿llevar o tomar?». Cambia la paleta (día = tienda, noche = barra) y la carta que se ve.
// Sin JavaScript se ven las dos cartas, en la paleta de noche. Los botones son <button> con aria-pressed.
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
    if (vivo) vivo.textContent = aviso ? (modo === 'llevar' ? 'Mostrando la carta para llevar, con la paleta de día.' : 'Mostrando la carta para tomar, con la paleta de noche.') : '';
  };
  for (const b of botones) b.addEventListener('click', () => poner(b.dataset.modoBtn, true));
  poner('tomar', false);

  // La píldora fija aparece cuando la portada sale de la pantalla.
  const pildora = document.querySelector('.eb-pildora');
  const portada = document.querySelector('[data-portada]');
  if (pildora && portada && 'IntersectionObserver' in window)
    new IntersectionObserver(([e]) => pildora.classList.toggle('eb-pildora--visible', !e.isIntersecting)).observe(portada);
})();
