/* Skinterro: filters, sort and "Load more" for collection and search pages.
   Progressive enhancement over a plain GET form; uses the Section Rendering API. */

const parse = (html) => new DOMParser().parseFromString(html, 'text/html');

function sectionUrl(url, sectionId) {
  const u = new URL(url, window.location.href);
  u.searchParams.set('section_id', sectionId);
  return u.toString();
}

function initFacets(form) {
  if (form.dataset.skReady) return;
  form.dataset.skReady = '1';
  const sectionId = form.dataset.section;
  const resultsId = form.dataset.results;
  let controller;
  let priceTimer;

  const urlFromForm = () => {
    const params = new URLSearchParams();
    const sortDefault = form.querySelector('[name="sort_by"]')?.dataset.default;
    for (const [k, v] of new FormData(form)) {
      if (String(v).trim() === '' || (k === 'sort_by' && v === sortDefault)) continue;
      params.append(k, v);
    }
    const qs = params.toString();
    return form.action.split('?')[0] + (qs ? `?${qs}` : '');
  };

  const swap = (doc, selector) => {
    const fresh = doc.querySelector(selector);
    const current = document.querySelector(selector);
    if (fresh && current) current.innerHTML = fresh.innerHTML;
    return { fresh, current };
  };

  const render = async (url, { push = true } = {}) => {
    const results = document.getElementById(resultsId);
    if (!results) return;
    controller?.abort();
    controller = new AbortController();
    results.setAttribute('aria-busy', 'true');
    results.classList.add('is-loading');
    try {
      const res = await fetch(sectionUrl(url, sectionId), { signal: controller.signal });
      if (!res.ok) throw new Error(String(res.status));
      const doc = parse(await res.text());
      const activeId = document.activeElement?.id;

      swap(doc, `#${resultsId}`);
      // Filter values and counts change with every selection
      swap(doc, `#SkFilters-${sectionId} [data-sk-facets-body]`);
      const count = doc.querySelector(`#SkCount-${sectionId}`)?.textContent;
      if (count) document.querySelectorAll(`#SkCount-${sectionId}`).forEach((n) => { n.textContent = count; });
      const show = doc.querySelector(`#SkFilters-${sectionId} [data-sk-show-count]`)?.textContent;
      if (show) document.querySelector(`#SkFilters-${sectionId} [data-sk-show-count]`)?.replaceChildren(show);
      const badgeNew = doc.querySelector(`#SkFacets-${sectionId} [data-sk-active-count]`);
      const badge = form.querySelector('[data-sk-active-count]');
      if (badge && badgeNew) { badge.textContent = badgeNew.textContent; badge.hidden = badgeNew.hidden; }
      const sortNew = doc.querySelector(`#SkSort-${sectionId}`);
      const sort = document.getElementById(`SkSort-${sectionId}`);
      if (sort && sortNew) sort.value = sortNew.value;

      if (activeId) document.getElementById(activeId)?.focus({ preventScroll: true });
      if (push) window.history.pushState({ skFacets: true }, '', url);
      const status = document.getElementById(`SkCount-${sectionId}`);
      if (status) announce(status.textContent);
    } catch (err) {
      if (err.name !== 'AbortError') window.location.assign(url);
    } finally {
      results.removeAttribute('aria-busy');
      results.classList.remove('is-loading');
    }
  };

  form.addEventListener('change', (e) => {
    if (e.target.matches('[data-sk-price]')) return;
    render(urlFromForm());
  });
  form.addEventListener('input', (e) => {
    if (!e.target.matches('[data-sk-price]')) return;
    window.clearTimeout(priceTimer);
    priceTimer = window.setTimeout(() => render(urlFromForm()), 600);
  });
  form.addEventListener('submit', (e) => { e.preventDefault(); render(urlFromForm()); });

  document.addEventListener('click', (e) => {
    const link = e.target.closest('[data-sk-facet-link]');
    if (link && (form.contains(link) || document.getElementById(resultsId)?.contains(link))) {
      e.preventDefault();
      render(link.href);
      return;
    }
    const more = e.target.closest('[data-sk-load-more]');
    if (more && document.getElementById(resultsId)?.contains(more)) {
      e.preventDefault();
      loadMore(more);
    }
  });

  const loadMore = async (link) => {
    const results = document.getElementById(resultsId);
    const grid = results.querySelector('[data-sk-grid]');
    link.setAttribute('aria-busy', 'true');
    link.classList.add('is-loading');
    try {
      const doc = parse(await fetch(sectionUrl(link.href, sectionId)).then((r) => r.text()));
      const items = [...doc.querySelectorAll(`#${resultsId} [data-sk-grid] > li`)];
      const firstNew = items[0];
      grid.append(...items);
      const moreNew = doc.querySelector(`#${resultsId} [data-sk-more]`);
      const moreOld = results.querySelector('[data-sk-more]');
      if (moreNew) moreOld.replaceWith(moreNew); else moreOld.remove();
      firstNew?.querySelector('a[href]:not([tabindex="-1"])')?.focus();
    } catch {
      window.location.assign(link.href);
    }
  };

  window.addEventListener('popstate', () => render(window.location.href, { push: false }));
}

let live;
function announce(text) {
  if (!live) {
    live = document.createElement('p');
    live.className = 'sk-visually-hidden';
    live.setAttribute('role', 'status');
    document.body.append(live);
  }
  live.textContent = '';
  window.setTimeout(() => { live.textContent = text; }, 50);
}

const boot = (scope = document) => scope.querySelectorAll('[data-sk-facets]').forEach(initFacets);
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => boot());
else boot();
document.addEventListener('shopify:section:load', (e) => boot(e.target));
