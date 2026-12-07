// Mantiene la variable --p (porcentaje recorrido) de cada slider, para pintar las rayitas del tramo ya recorrido.
function actualizar(el: HTMLInputElement) {
  const min = el.min === '' ? 0 : Number(el.min);
  const max = el.max === '' ? 100 : Number(el.max);
  const p = max > min ? ((Number(el.value) - min) / (max - min)) * 100 : 0;
  const txt = `${Math.min(100, Math.max(0, p)).toFixed(2)}%`;
  if (el.style.getPropertyValue('--p') !== txt) el.style.setProperty('--p', txt);
}

export function iniciarSlidersSegmentados() {
  const recorrer = () => document.querySelectorAll<HTMLInputElement>('input[type="range"]').forEach(actualizar);
  document.addEventListener('input', (e) => {
    if (e.target instanceof HTMLInputElement && e.target.type === 'range') actualizar(e.target);
  }, true);
  // los sliders controlados por React cambian de valor sin evento (deshacer, plantillas, etc.): se revisan seguido
  window.setInterval(recorrer, 120);
  recorrer();
}
