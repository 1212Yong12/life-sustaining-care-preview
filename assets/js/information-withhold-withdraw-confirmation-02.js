/* Resize the original chart without changing its nodes, conditions or connectors. */
(() => {
  const viewport = document.querySelector('.withhold-flow-page--revised .system-flow__viewport');
  const chart = viewport?.querySelector('.system-flow__chart');
  if (!viewport || !chart) return;

  const updateFit = () => {
    const width = chart.offsetWidth;
    if (!width || !viewport.clientWidth) return;
    const scale = Math.min(1, viewport.clientWidth / width);
    viewport.style.setProperty('--flow-fit-scale', String(scale));
    viewport.style.setProperty('--flow-fit-height', `${chart.offsetHeight * scale}px`);
  };

  updateFit();
  viewport.classList.add('is-fit');
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(updateFit).observe(viewport);
  } else {
    window.addEventListener('resize', updateFit);
  }
})();
