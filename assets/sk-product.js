/* Skinterro product page: gallery, lightbox, variant (pack) selection, quantity,
   sticky add-to-bag bar, share. Add to bag itself is handled by the theme's <product-form>. */

let moneyFormat = 'Rs. {{amount}}';
const money = (cents) => {
  const n = Number(cents) / 100;
  const withDelims = (num, dec, thou, sep) => {
    const [i, f] = num.toFixed(dec).split('.');
    return i.replace(/\B(?=(\d{3})+(?!\d))/g, thou) + (f ? sep + f : '');
  };
  return moneyFormat.replace(/\{\{\s*(\w+)\s*\}\}/, (_, key) => {
    switch (key) {
      case 'amount_no_decimals': return withDelims(n, 0, ',', '.');
      case 'amount_with_comma_separator': return withDelims(n, 2, '.', ',');
      case 'amount_no_decimals_with_comma_separator': return withDelims(n, 0, '.', ',');
      default: return withDelims(n, 2, ',', '.');
    }
  });
};

function initGallery(root) {
  const track = root.querySelector('[data-sk-track]');
  if (!track) return;
  const slides = [...track.children];
  const dots = [...root.querySelectorAll('[data-sk-dot]')];
  const thumbs = [...root.querySelectorAll('[data-sk-thumb]')];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const setActive = (i) => {
    dots.forEach((d, n) => d.classList.toggle('is-active', n === i));
    thumbs.forEach((t, n) => {
      t.classList.toggle('is-active', n === i);
      if (n === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
    });
    // Pause videos that scroll out of view
    slides.forEach((s, n) => { if (n !== i) s.querySelector('video')?.pause(); });
  };
  const goTo = (i) => {
    const slide = slides[i];
    if (!slide) return;
    track.scrollTo({ left: slide.offsetLeft - track.offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
    setActive(i);
  };

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting && e.intersectionRatio > 0.6) setActive(slides.indexOf(e.target)); });
  }, { root: track, threshold: [0.6] });
  slides.forEach((s) => io.observe(s));

  thumbs.forEach((t) => t.addEventListener('click', () => goTo(Number(t.dataset.skThumb))));
  track.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const current = dots.findIndex((d) => d.classList.contains('is-active'));
    goTo(Math.max(0, Math.min(slides.length - 1, (current < 0 ? 0 : current) + (e.key === 'ArrowRight' ? 1 : -1))));
  });

  // Lightbox (images only)
  const lightbox = root.closest('[data-sk-product]')?.querySelector('[data-sk-lightbox]');
  const lbTrack = lightbox?.querySelector('[data-sk-lightbox-track]');
  root.addEventListener('click', (e) => {
    const zoom = e.target.closest('[data-sk-zoom]');
    if (!zoom || !lightbox) return;
    lightbox.showModal();
    const target = lbTrack.querySelector(`[data-index="${zoom.dataset.skZoom}"]`);
    lbTrack.scrollTo({ left: target ? target.offsetLeft : 0, behavior: 'auto' });
    lbTrack.focus();
    lightbox.addEventListener('close', () => zoom.focus(), { once: true });
  });
  lightbox?.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });

  return { goToMedia: (mediaId) => { const i = slides.findIndex((s) => s.dataset.mediaId === String(mediaId)); if (i >= 0) goTo(i); } };
}

function initProduct(root) {
  if (root.dataset.skReady) return;
  root.dataset.skReady = '1';
  const gallery = initGallery(root.querySelector('[data-sk-gallery]'));
  const variants = JSON.parse(root.querySelector('[data-sk-variants]')?.textContent || '[]');
  const idInput = root.querySelector('[data-sk-variant-id]');
  const addBtn = root.querySelector('[data-sk-add]');
  const addLabel = root.querySelector('[data-sk-add-label]');
  const stickyBtn = root.querySelector('[data-sk-sticky-add]');
  const stickyPrice = root.querySelector('[data-sk-sticky-price]');
  if (root.dataset.moneyFormat) moneyFormat = root.dataset.moneyFormat;
  const strings = { add: addLabel?.textContent.trim(), soldOut: root.dataset.soldOut || 'Sold out' };

  // ----- Variant selection -----
  root.addEventListener('change', (e) => {
    if (!e.target.matches('[data-sk-option]')) return;
    const chosen = [...root.querySelectorAll('[data-sk-option]:checked')].map((i) => i.value);
    const variant = variants.find((v) => chosen.every((val, n) => v.options[n] === val));
    if (!variant) return;
    idInput.value = variant.id;
    const now = root.querySelector('[data-sk-price-now]');
    const was = root.querySelector('[data-sk-price-was]');
    const save = root.querySelector('[data-sk-price-save]');
    const onSale = variant.compare_at_price && variant.compare_at_price > variant.price;
    if (now) now.textContent = money(variant.price);
    if (was) { was.hidden = !onSale; if (onSale) was.lastChild.textContent = money(variant.compare_at_price); }
    if (save) {
      save.hidden = !onSale;
      if (onSale) save.textContent = save.textContent.replace(/\d+%/, `${Math.round(((variant.compare_at_price - variant.price) * 100) / variant.compare_at_price)}%`);
    }
    if (stickyPrice) stickyPrice.textContent = money(variant.price);
    [addBtn, stickyBtn].forEach((b) => { if (b) b.disabled = !variant.available; });
    if (addLabel) addLabel.textContent = variant.available ? strings.add : strings.soldOut;
    if (stickyBtn) stickyBtn.textContent = addLabel.textContent;
    const url = new URL(window.location.href);
    url.searchParams.set('variant', variant.id);
    window.history.replaceState({}, '', url);
    if (variant.featured_media && gallery) gallery.goToMedia(variant.featured_media.id);
  });

  // ----- Quantity -----
  root.querySelectorAll('[data-sk-qty]').forEach((q) => {
    const input = q.querySelector('input');
    q.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const step = btn.name === 'plus' ? 1 : -1;
      const next = Math.min(Number(input.max) || 99, Math.max(Number(input.min) || 1, (Number(input.value) || 1) + step));
      input.value = next;
    });
  });

  // ----- Sticky bar: visible on phones once the main button has scrolled away -----
  const sticky = root.querySelector('[data-sk-sticky]');
  if (sticky && addBtn) {
    const mq = window.matchMedia('(max-width: 989px)');
    let ticking = false;
    const update = () => {
      ticking = false;
      const show = mq.matches && addBtn.getBoundingClientRect().bottom < 0;
      if (sticky.hidden === !show) return;
      sticky.hidden = !show;
      document.documentElement.classList.toggle('sk-has-sticky', show);
    };
    const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', queue, { passive: true });
    mq.addEventListener('change', queue);
    queue();
  }

  // ----- Share -----
  const share = root.querySelector('[data-sk-share]');
  share?.addEventListener('click', async () => {
    const { url, title } = share.dataset;
    const status = root.querySelector('[data-sk-share-status]');
    try {
      if (navigator.share) await navigator.share({ title, url });
      else { await navigator.clipboard.writeText(url); if (status) status.textContent = share.dataset.copied || 'Link copied'; }
    } catch { /* user cancelled */ }
  });
}

function initRecs(el) {
  if (el.dataset.skReady || el.hasAttribute('data-loaded')) return;
  el.dataset.skReady = '1';
  const load = async () => {
    const pick = async (url) => {
      const html = await fetch(url).then((r) => (r.ok ? r.text() : ''));
      return new DOMParser().parseFromString(html, 'text/html').querySelector('[data-sk-recs]');
    };
    try {
      let fresh = await pick(el.dataset.url);
      if (!fresh?.querySelector('li') && el.dataset.url !== el.dataset.fallback) fresh = await pick(el.dataset.fallback);
      if (fresh?.querySelector('li')) el.innerHTML = fresh.innerHTML;
      else el.closest('.shopify-section')?.setAttribute('hidden', '');
    } catch { /* leave empty */ }
  };
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); load(); } }, { rootMargin: '600px 0px' });
  io.observe(el);
}

const boot = (scope = document) => {
  scope.querySelectorAll('[data-sk-product]').forEach(initProduct);
  scope.querySelectorAll('[data-sk-recs]').forEach(initRecs);
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => boot()); else boot();
document.addEventListener('shopify:section:load', (e) => boot(e.target));
