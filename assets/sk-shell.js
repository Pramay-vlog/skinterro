/* Skinterro global shell behaviour (ES module, no dependencies):
   announcement rotator, header scroll state + Shop panel, menu/search dialogs,
   predictive search, cart count label, cart discount panel. */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const onReady = (fn) => (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn, { once: true }) : fn());

/* ---------- Announcement rotator ---------- */
function initRotator(track) {
  if (track.dataset.skReady) return;
  track.dataset.skReady = '1';
  const items = [...track.children];
  const toggle = track.parentElement.querySelector('[data-sk-rotator-toggle]');
  const interval = Number(track.dataset.interval) || 6000;
  let index = 0;
  let timer = null;
  let userPaused = false;
  let hoverPaused = false;

  const show = (next) => {
    items[index].classList.remove('is-active');
    items[index].setAttribute('aria-hidden', 'true');
    items[index].querySelectorAll('a').forEach((a) => a.setAttribute('tabindex', '-1'));
    index = (next + items.length) % items.length;
    items[index].classList.add('is-active');
    items[index].removeAttribute('aria-hidden');
    items[index].querySelectorAll('a').forEach((a) => a.removeAttribute('tabindex'));
  };
  const stop = () => { window.clearInterval(timer); timer = null; };
  const start = () => {
    stop();
    if (userPaused || hoverPaused || reduceMotion.matches || document.hidden) return;
    timer = window.setInterval(() => show(index + 1), interval);
  };
  const setToggle = () => {
    if (!toggle) return;
    toggle.setAttribute('aria-label', userPaused ? toggle.dataset.labelPlay : toggle.dataset.labelPause);
    toggle.querySelector('.sk-announce__icon-pause').hidden = userPaused;
    toggle.querySelector('.sk-announce__icon-play').hidden = !userPaused;
  };

  track.addEventListener('mouseenter', () => { hoverPaused = true; stop(); });
  track.addEventListener('mouseleave', () => { hoverPaused = false; start(); });
  track.addEventListener('focusin', () => { hoverPaused = true; stop(); });
  track.addEventListener('focusout', () => { hoverPaused = false; start(); });
  document.addEventListener('visibilitychange', start);
  toggle?.addEventListener('click', () => {
    userPaused = !userPaused;
    setToggle();
    if (userPaused) stop(); else { show(index + 1); start(); }
  });
  if (reduceMotion.matches) { userPaused = true; setToggle(); }
  start();
}

/* ---------- Header: scrolled state + Shop panel (disclosure) ---------- */
function initHeader(header) {
  if (header.dataset.skReady) return;
  header.dataset.skReady = '1';

  const sentinel = document.createElement('div');
  sentinel.setAttribute('aria-hidden', 'true');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:1px;pointer-events:none';
  document.body.prepend(sentinel);
  new IntersectionObserver(([entry]) => header.classList.toggle('is-scrolled', !entry.isIntersecting), { rootMargin: '48px 0px 0px 0px' }).observe(sentinel);

  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
  header.querySelectorAll('[data-sk-mega]').forEach((item) => {
    const button = item.querySelector('[aria-controls]');
    const panel = item.querySelector('.sk-mega');
    if (!button || !panel) return;
    let hoverTimer;
    let openedByHover = false;
    const set = (open) => {
      button.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
      if (!open) openedByHover = false;
    };
    const isOpen = () => button.getAttribute('aria-expanded') === 'true';
    // A click right after hover-open should keep the panel open, not toggle it shut.
    button.addEventListener('click', () => {
      window.clearTimeout(hoverTimer);
      if (openedByHover) { openedByHover = false; set(true); return; }
      set(!isOpen());
    });
    item.addEventListener('mouseenter', () => {
      if (!canHover.matches) return;
      window.clearTimeout(hoverTimer);
      hoverTimer = window.setTimeout(() => { if (!isOpen()) { set(true); openedByHover = true; } }, 120);
    });
    item.addEventListener('mouseleave', () => {
      if (!canHover.matches) return;
      window.clearTimeout(hoverTimer);
      hoverTimer = window.setTimeout(() => set(false), 200);
    });
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen()) { set(false); button.focus(); }
    });
    item.addEventListener('focusout', (e) => {
      if (!item.contains(e.relatedTarget)) set(false);
    });
    document.addEventListener('click', (e) => { if (isOpen() && !item.contains(e.target)) set(false); });
  });
}

/* ---------- Dialogs (menu drawer, search) ---------- */
const openers = new WeakMap();
function openDialog(dialog, trigger) {
  if (!dialog || dialog.open) return;
  openers.set(dialog, trigger || document.activeElement);
  dialog.showModal();
  if (dialog.id === 'SkSearch') {
    const input = dialog.querySelector('input[type="search"]');
    input?.focus();
    input?.select();
  }
}
function closeDialog(dialog) {
  if (!dialog?.open) return;
  dialog.close();
}
function initDialogs() {
  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-sk-dialog-open]');
    if (opener) {
      e.preventDefault();
      openDialog(document.getElementById(opener.dataset.skDialogOpen), opener);
      return;
    }
    const closer = e.target.closest('[data-sk-dialog-close]');
    if (closer) { closeDialog(closer.closest('dialog')); return; }
    // Backdrop click: the event target is the <dialog> itself
    if (e.target instanceof HTMLDialogElement && e.target.classList.contains('sk-dialog')) closeDialog(e.target);
  });
  document.addEventListener('close', (e) => {
    if (!(e.target instanceof HTMLDialogElement) || !e.target.classList.contains('sk-dialog')) return;
    const trigger = openers.get(e.target);
    if (trigger && document.contains(trigger)) trigger.focus();
  }, true);
  // Close the menu drawer when the viewport reaches the desktop layout
  window.matchMedia('(min-width: 1100px)').addEventListener('change', (mq) => {
    if (mq.matches) closeDialog(document.getElementById('SkMenuDrawer'));
  });
}

/* ---------- Predictive search ---------- */
function initSearch(form) {
  if (form.dataset.skReady) return;
  form.dataset.skReady = '1';
  const input = form.querySelector('input[type="search"]');
  const results = document.querySelector('[data-sk-search-results]');
  const status = document.getElementById('SkSearchStatus');
  if (!input || !results) return;
  let controller;
  let timer;
  const root = (window.Shopify && window.Shopify.routes && window.Shopify.routes.root) || '/';

  const clear = () => { results.innerHTML = ''; if (status) status.textContent = ''; };
  const run = async (term) => {
    controller?.abort();
    controller = new AbortController();
    const params = new URLSearchParams({
      q: term,
      section_id: 'sk-predictive-search',
      'resources[type]': 'product,collection,page,query',
      'resources[limit]': '5',
      'resources[options][unavailable_products]': 'last',
    });
    results.setAttribute('aria-busy', 'true');
    try {
      const res = await fetch(`${root}search/suggest?${params}`, { signal: controller.signal });
      if (!res.ok) throw new Error(res.status);
      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const content = doc.querySelector('[data-sk-predictive]');
      if (input.value.trim() !== term) return;
      results.innerHTML = content ? content.outerHTML : '';
      if (status && content) {
        const count = Number(content.dataset.count || 0);
        const label = document.querySelector('[data-sk-search-strings]')?.dataset;
        status.textContent = label ? (count ? label.found.replace('[count]', count) : label.none) : '';
      }
    } catch (err) {
      if (err.name !== 'AbortError') clear();
    } finally {
      results.removeAttribute('aria-busy');
    }
  };
  input.addEventListener('input', () => {
    window.clearTimeout(timer);
    const term = input.value.trim();
    if (term.length < 2) { controller?.abort(); clear(); return; }
    timer = window.setTimeout(() => run(term), 220);
  });
  form.addEventListener('submit', (e) => { if (!input.value.trim()) e.preventDefault(); });
}

/* ---------- Cart link label (count is written by Avone into #cart-icon-bubble) ---------- */
function initCartCount() {
  const link = document.querySelector('[data-sk-cart-link]');
  const bubble = document.getElementById('cart-icon-bubble');
  if (!link || !bubble) return;
  const sync = () => {
    const count = String(parseInt(bubble.textContent, 10) || 0);
    bubble.dataset.count = count;
    if (link.dataset.label) link.setAttribute('aria-label', link.dataset.label.replace('[count]', count));
  };
  new MutationObserver(sync).observe(bubble, { childList: true, characterData: true, subtree: true });
  sync();
}

/* ---------- Cart drawer: "Have a code?" panel ---------- */
function initCodePanel() {
  document.addEventListener('click', (e) => {
    const open = e.target.closest('[data-sk-code-open]');
    const close = e.target.closest('[data-sk-code-close]');
    const panel = document.getElementById('cartDiscount');
    if (!panel) return;
    if (open) {
      panel.hidden = false;
      open.setAttribute('aria-expanded', 'true');
      panel.querySelector('input[name="discount"]')?.focus();
    } else if (close) {
      panel.hidden = true;
      const toggle = document.querySelector('[data-sk-code-open]');
      toggle?.setAttribute('aria-expanded', 'false');
      toggle?.focus();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const panel = document.getElementById('cartDiscount');
    if (panel && !panel.hidden && panel.contains(document.activeElement)) {
      e.stopPropagation();
      panel.querySelector('[data-sk-code-close]')?.click();
    }
  }, true);
}

/* ---------- Scroller prev/next buttons (delegated) ---------- */
function initScrollerNav() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-sk-scroller-nav] [data-dir]');
    if (!btn) return;
    const list = document.getElementById(btn.closest('[data-sk-scroller-nav]').dataset.skScrollerNav);
    if (!list) return;
    const item = list.firstElementChild;
    const step = item ? item.getBoundingClientRect().width + parseFloat(getComputedStyle(list).columnGap || 0) : list.clientWidth;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    list.scrollBy({ left: step * Number(btn.dataset.dir), behavior: reduce ? 'auto' : 'smooth' });
  });
}

/* ---------- Boot ---------- */
function boot(scope = document) {
  scope.querySelectorAll('[data-sk-rotator]').forEach(initRotator);
  scope.querySelectorAll('[data-sk-header]').forEach(initHeader);
  scope.querySelectorAll('[data-sk-search]').forEach(initSearch);
}

onReady(() => {
  boot();
  initDialogs();
  initCartCount();
  initCodePanel();
  initScrollerNav();
});
document.addEventListener('shopify:section:load', (e) => { boot(e.target); initCartCount(); });
