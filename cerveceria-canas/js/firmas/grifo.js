// «Tira una caña»: cada toque llena el vaso y enseña el siguiente plato de la casa. No envía nada.
(() => {
  const zona = document.querySelector('[data-grifo]');
  const boton = zona?.querySelector('[data-tirar]');
  const cuenta = zona?.querySelector('[data-cuenta]');
  const platos = [...(zona?.querySelectorAll('.ca-plato') ?? [])];
  if (!boton || !cuenta || !platos.length) return;
  let n = 0;
  boton.addEventListener('click', () => {
    const i = n % platos.length;
    n += 1;
    // Quitar y volver a poner el estado reinicia la animación del chorro y del vaso.
    zona.removeAttribute('data-lleno');
    void zona.offsetWidth;
    zona.setAttribute('data-lleno', '');
    platos.forEach((p, k) => p.toggleAttribute('data-activo', k === i));
    cuenta.textContent = `Caña ${n}. Para acompañar, puedes pedir: ${platos[i].querySelector('p').textContent.toLowerCase()}.`;
    boton.textContent = 'Otra caña';
  });
})();
