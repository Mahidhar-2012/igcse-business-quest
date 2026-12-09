import confetti from 'canvas-confetti';

const reduced = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Small burst, used for a 5-answer streak. */
export const streakBurst = () => {
  if (reduced()) return;
  confetti({ particleCount: 60, spread: 70, origin: { y: 0.7 }, ticks: 120 });
};

/** Big celebration, used when a submodule / boss fight is completed. */
export const celebrate = () => {
  if (reduced()) return;
  const end = Date.now() + 900;
  (function frame() {
    confetti({ particleCount: 5, angle: 60, spread: 60, origin: { x: 0 } });
    confetti({ particleCount: 5, angle: 120, spread: 60, origin: { x: 1 } });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
  confetti({ particleCount: 140, spread: 100, origin: { y: 0.6 } });
};

/** A "+10 XP" badge that floats up from the bottom of the screen, with a small sparkle burst. */
export const xpPop = (text, good = true) => {
  if (typeof document === 'undefined') return;
  const el = document.createElement('div');
  el.className = `xp-pop ${good ? 'xp-good' : 'xp-bad'}`;
  el.textContent = text;
  el.setAttribute('aria-hidden', 'true');
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1300);
  if (good && !reduced()) confetti({ particleCount: 18, spread: 50, startVelocity: 22, scalar: 0.7, ticks: 70, origin: { y: 0.82 }, colors: ['#f59e0b', '#f97316', '#10b981', '#8b5cf6'] });
};

/** A short shake of the whole lesson card for a wrong answer. */
export const nudge = (selector = 'main') => {
  if (reduced() || typeof document === 'undefined') return;
  const el = document.querySelector(selector);
  el?.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' }], { duration: 340, easing: 'ease-in-out' });
};
