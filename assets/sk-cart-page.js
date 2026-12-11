/* Skinterro cart page: instant quantity and remove updates (no Update button).
   Uses /cart/change.js with the Section Rendering API, then tells the rest of the theme
   (header count, cart drawer) through the theme's pub/sub cartUpdate event. */

const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

class SkCartPage extends HTMLElement {
  connectedCallback() {
    if (this.dataset.ready) return;
    this.dataset.ready = '1';
    this.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-line]');
      if (!btn) return;
      const line = Number(btn.dataset.line);
      const input = this.querySelector(`#SkCartQty-${line}`);
      const step = Number(input?.step) || 1;
      let qty = Number(input?.value) || 0;
      if (btn.name === 'plus') qty += step;
      else if (btn.name === 'minus') qty = Math.max(0, qty - step);
      else if (btn.name === 'remove') qty = 0;
      if (input) input.value = qty;
      this.change(line, qty, btn.name);
    });
    const onInput = debounce((input) => this.change(Number(input.dataset.line), Math.max(0, Number(input.value) || 0), 'updates[]'), 400);
    this.addEventListener('change', (e) => { if (e.target.matches('input[data-line]')) onInput(e.target); });
    this.addEventListener('change', (e) => {
      if (e.target.id !== 'cartTerms') return;
      const checkout = this.querySelector('#cartCheckout');
      if (checkout) checkout.disabled = !e.target.checked;
    });
  }

  async change(line, quantity, focusName) {
    const section = this.dataset.section;
    const lineEl = this.querySelector(`[data-line="${line}"].sk-cartpage__line`);
    this.setAttribute('aria-busy', 'true');
    lineEl?.classList.add('is-updating');
    try {
      const res = await fetch(`${window.Shopify?.routes?.root || '/'}cart/change.js`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ line, quantity, sections: [section, 'cart-icon-bubble'], sections_url: window.location.pathname }),
      });
      const state = await res.json();
      if (!res.ok || state.status) {
        const err = this.querySelector(`#SkCartErr-${line} small`);
        if (err) err.textContent = state.description || state.message || window.cartStrings?.error || '';
        const input = this.querySelector(`#SkCartQty-${line}`);
        if (input) input.value = input.getAttribute('value');
        return;
      }
      const html = state.sections?.[section];
      if (html) {
        const fresh = new DOMParser().parseFromString(html, 'text/html').querySelector('sk-cart-page');
        if (fresh) this.innerHTML = fresh.innerHTML;
      }
      const bubble = document.getElementById('cart-icon-bubble');
      if (bubble && state.sections?.['cart-icon-bubble'] != null) {
        const count = new DOMParser().parseFromString(state.sections['cart-icon-bubble'], 'text/html').body.textContent.trim();
        bubble.textContent = count;
        bubble.dataset.count = count;
      }
      const status = this.querySelector('[data-sk-cart-status]');
      const total = this.querySelector('[data-sk-cart-total]');
      if (status) status.textContent = total ? `${this.querySelector('.sk-cart__row--total span')?.textContent || ''} ${total.textContent}` : '';
      // Restore focus to the same control, or to the next sensible place
      const again = this.querySelector(`[data-line="${line}"][name="${focusName}"]`) || this.querySelector(`#SkCartQty-${line}`);
      (again || this.querySelector('.sk-line__name') || this.querySelector('h1'))?.focus({ preventScroll: true });
      if (typeof publish === 'function' && typeof PUB_SUB_EVENTS !== 'undefined') {
        publish(PUB_SUB_EVENTS.cartUpdate, { source: 'sk-cart-page', cartData: state });
      }
    } catch {
      const err = this.querySelector(`#SkCartErr-${line} small`);
      if (err) err.textContent = window.cartStrings?.error || 'Unable to update your bag. Please refresh and try again.';
    } finally {
      this.removeAttribute('aria-busy');
      lineEl?.classList.remove('is-updating');
    }
  }
}
if (!customElements.get('sk-cart-page')) customElements.define('sk-cart-page', SkCartPage);
