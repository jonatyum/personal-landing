const allowsMotion = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

if (allowsMotion && document.querySelector('[data-section]')) {
  import('./motion').then(({ startMotion }) => startMotion());
}
