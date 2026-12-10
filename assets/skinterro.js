/* Skinterro interactions — small, dependency-free ES module.
   Loaded with type="module" (deferred by default). */

const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const SELECTOR = '[data-sk-reveal]';

/* ---------- Reveal on scroll ----------
   Safe by construction: CSS only hides elements carrying .sk-reveal-pending,
   a class this script adds when it starts observing them. Anything the script
   never registers (no JS, script error, DOM swapped by the Section Rendering
   API) stays visible. Items already on screen are never hidden, so content
   above the fold (LCP) is not delayed. Never put data-sk-reveal on a hero. */
const revealEnabled = () =>
  'IntersectionObserver' in window && !reduceMotion.matches && root.dataset.skReveal !== 'off';

let observer = null;
function getObserver() {
  if (observer) return observer;
  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      // Reveal when visible, or when the user has already scrolled past it.
      if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  return observer;
}

function register(el) {
  if (el.classList.contains('sk-reveal-pending') || el.classList.contains('is-revealed')) return;
  if (!revealEnabled() || el.getBoundingClientRect().top < window.innerHeight) {
    el.classList.add('is-revealed');
    return;
  }
  el.classList.add('sk-reveal-pending');
  getObserver().observe(el);
}

export function initReveal(scope = document) {
  if (scope.matches && scope.matches(SELECTOR)) register(scope);
  scope.querySelectorAll(SELECTOR).forEach(register);
}

/* ---------- Button states ---------- */
/* Usage: const done = setBusy(btn); ...; done('success'|'idle') */
export function setBusy(button) {
  if (!button) return () => {};
  button.setAttribute('aria-busy', 'true');
  button.disabled = true;
  return (state = 'idle') => {
    button.removeAttribute('aria-busy');
    button.disabled = false;
    if (state === 'success') {
      button.classList.add('is-success');
      window.setTimeout(() => button.classList.remove('is-success'), 1200);
    }
  };
}

/* ---------- Boot ---------- */
initReveal();

// Sections re-rendered by the theme editor, Section Rendering API or hot reload.
document.addEventListener('shopify:section:load', (event) => initReveal(event.target));
if ('MutationObserver' in window) {
  new MutationObserver((mutations) => {
    for (const m of mutations) {
      for (const node of m.addedNodes) {
        if (node.nodeType === 1 && (node.matches(SELECTOR) || node.querySelector(SELECTOR))) initReveal(node);
      }
    }
  }).observe(document.body, { childList: true, subtree: true });
}

window.Skinterro = Object.assign(window.Skinterro || {}, { initReveal, setBusy });
