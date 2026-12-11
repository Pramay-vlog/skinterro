/* Delivery date estimate by pincode. Business-day count skips Sundays.
   Does not claim serviceability: that is confirmed at checkout. */
const KEY = 'sk-pincode';
const fmt = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

const addDays = (from, days) => {
  const d = new Date(from);
  let left = days;
  while (left > 0) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0) left -= 1;
  }
  return d;
};

class SkDelivery extends HTMLElement {
  connectedCallback() {
    if (this.dataset.ready) return;
    this.dataset.ready = '1';
    this.form = this.querySelector('form');
    this.input = this.querySelector('input[name="pincode"]');
    this.out = this.querySelector('.sk-delivery__out');
    this.form.addEventListener('submit', (e) => { e.preventDefault(); this.check(true); });
    this.input.addEventListener('input', () => {
      this.input.value = this.input.value.replace(/\D/g, '').slice(0, 6);
      this.input.removeAttribute('aria-invalid');
    });
    let saved = '';
    try { saved = localStorage.getItem(KEY) || ''; } catch { /* storage blocked */ }
    if (/^[1-9]\d{5}$/.test(saved)) { this.input.value = saved; this.check(false); }
  }

  check(save) {
    const pin = this.input.value.trim();
    if (!/^[1-9]\d{5}$/.test(pin)) {
      this.input.setAttribute('aria-invalid', 'true');
      this.out.textContent = this.dataset.invalid;
      this.out.classList.add('is-error');
      return;
    }
    const now = new Date();
    const from = addDays(now, Number(this.dataset.min) || 2);
    const to = addDays(now, Number(this.dataset.max) || 7);
    this.input.removeAttribute('aria-invalid');
    this.out.classList.remove('is-error');
    this.out.textContent = this.dataset.label
      .replace('[pincode]', pin)
      .replace('[from]', fmt.format(from))
      .replace('[to]', fmt.format(to));
    if (save) {
      try { localStorage.setItem(KEY, pin); } catch { /* storage blocked */ }
      document.querySelectorAll('sk-delivery').forEach((el) => {
        if (el !== this && el.input && !el.input.value) { el.input.value = pin; el.check(false); }
      });
    }
  }
}
if (!customElements.get('sk-delivery')) customElements.define('sk-delivery', SkDelivery);
