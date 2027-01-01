(() => {
  'use strict';
  const slides = Array.from(document.querySelectorAll('.slideshow .artwork'));
  const controls = document.querySelector('.slide-controls');
  const dots = Array.from(controls.querySelectorAll('.slide-dot'));
  const toggle = controls.querySelector('.slide-toggle');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let paused = reducedMotion.matches;
  let timer = null;
  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle('is-active', i === current));
    dots.forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === current)));
  }
  function schedule() {
    clearTimeout(timer);
    if (!paused && !document.hidden) {
      timer = setTimeout(() => { show(current + 1); schedule(); }, 5000);
    }
  }
  function syncToggle() {
    toggle.textContent = paused ? '▶' : '❚❚';
    toggle.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
  }
  dots.forEach((dot, i) => dot.addEventListener('click', () => { show(i); schedule(); }));
  toggle.addEventListener('click', () => { paused = !paused; syncToggle(); schedule(); });
  document.addEventListener('visibilitychange', schedule);
  if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', e => { if (e.matches) { paused = true; syncToggle(); schedule(); } });
  controls.hidden = false;
  show(0); syncToggle(); schedule();
})();
