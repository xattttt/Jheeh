const starfield = document.querySelector('.starfield');
const cursorGlow = document.querySelector('.cursor-glow');

const stars = Array.from({ length: 80 }, (_, index) => {
  const star = document.createElement('span');
  const isAccent = index % 10 === 0;
  if (isAccent) star.textContent = '✦';
  const duration = 5 + Math.random() * 10;
  star.style.cssText = `
    --x: ${Math.random() * 100}%;
    --y: ${Math.random() * 100}%;
    --size: ${isAccent ? 9 : 1 + Math.random() * 3}px;
    --hue: ${315 + Math.random() * 40};
    --drift: ${Math.random() * 30 - 15}px;
    --duration: ${duration}s;
    --delay: ${-Math.random() * duration}s;
  `;
  return star;
});
starfield.replaceChildren(...stars);

document.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse') return;
  cursorGlow.style.left = `${event.clientX}px`;
  cursorGlow.style.top = `${event.clientY}px`;
  cursorGlow.classList.add('is-visible');
}, { passive: true });

document.documentElement.addEventListener('pointerleave', () => cursorGlow.classList.remove('is-visible'));
window.addEventListener('blur', () => cursorGlow.classList.remove('is-visible'));

document.querySelector('#track-notification').textContent =
  document.querySelector('#track-title').textContent;

document.querySelectorAll('[data-dismiss-after]').forEach(menu => {
  let dismissal;
  menu.addEventListener('toggle', () => {
    clearTimeout(dismissal);
    if (menu.open) {
      dismissal = setTimeout(() => { menu.open = false; }, Number(menu.dataset.dismissAfter));
    }
  });
});
