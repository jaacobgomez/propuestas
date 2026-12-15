// Firma «visita»: una llamada para toda la casa (quién viene, para qué, cuándo) y la reseña
// que responde a lo que te preocupa. No guarda ni envía nada.
(() => {
  const caja = document.querySelector('[data-casa]');
  if (caja) {
    const frase = caja.querySelector('[data-frase]');
    const estado = caja.querySelector('[data-estado-copia]');
    const unir = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l.at(-1)}`);
    const escribir = () => {
      const vienen = [...caja.querySelectorAll('[data-persona]')]
        .filter((p) => p.querySelector('[data-viene]').checked)
        .map((p) => ({ para: p.dataset.para, quien: p.dataset.quien, motivo: p.querySelector('[data-motivo]').value, respeto: p.querySelector('[data-respeto]').checked }));
      estado.textContent = '';
      if (!vienen.length) { frase.textContent = 'Marca al menos a una persona.'; return; }
      const varios = vienen.length > 1;
      const citas = vienen.map((v) => `${v.para}, ${v.motivo}`);
      const pedir = varios
        ? `quería pedir ${['dos', 'tres', 'cuatro'][vienen.length - 2]} citas: ${citas.slice(0, -1).join('; ')}; y ${citas.at(-1)}`
        : `quería pedir cita ${vienen[0].para}: ${vienen[0].motivo}`;
      const miedo = vienen.filter((v) => v.respeto).map((v) => v.quien);
      let aviso = '';
      if (miedo.length === 1) aviso = miedo[0] === 'a mí' ? ' Aviso de que el dentista me da respeto.' : ` Aviso de que ${miedo[0]} le da respeto el dentista.`;
      else if (miedo.length) aviso = miedo.includes('a mí') ? ` Aviso de que el dentista nos da respeto ${unir(miedo)}.` : ` Aviso de que ${unir(miedo)} les da respeto el dentista.`;
      const hora = caja.querySelector('input[type="radio"]:checked')?.value;
      const cuando = hora ? ` ${varios ? 'Nos' : 'Me'} viene mejor ${hora}.` : '';
      frase.textContent = `«Hola, ${pedir}.${aviso}${cuando} ${varios ? '¿Se podrían juntar el mismo día?' : '¿Qué día tenéis?'}»`;
    };
    caja.addEventListener('change', escribir);
    escribir();
    caja.querySelector('.vi-casa__mando').hidden = false;
    caja.querySelector('.vi-casa__fijo').hidden = true;

    const copiar = caja.querySelector('[data-copiar]');
    if (navigator.clipboard) {
      copiar.hidden = false;
      copiar.addEventListener('click', () => navigator.clipboard.writeText(frase.textContent.replace(/[«»]/g, ''))
        .then(() => { estado.textContent = 'Frase copiada.'; })
        .catch(() => { estado.textContent = 'No se ha podido copiar: léela tal cual.'; }));
    }
  }

  const dudas = document.querySelector('[data-dudas]');
  if (!dudas) return;
  const botones = [...dudas.querySelectorAll('[data-tema]')];
  for (const b of botones) {
    b.addEventListener('click', () => {
      for (const x of botones) x.setAttribute('aria-pressed', String(x === b));
      dudas.querySelectorAll('[data-voz]').forEach((v) => v.toggleAttribute('data-elegida', v.dataset.voz === b.dataset.tema));
    });
  }
  dudas.querySelector('.vi-dudas__botones').hidden = false;
})();
