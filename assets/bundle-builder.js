class BundleBuilder extends HTMLElement {
  connectedCallback() {
    this.size = parseInt(this.dataset.size, 10);
    this.allowRepeats = this.dataset.repeats === 'true';
    this.items = [];

    this.querySelectorAll('[data-add]').forEach((btn) =>
      btn.addEventListener('click', () => this.add(btn.dataset))
    );
    this.querySelector('[data-slots]').addEventListener('click', (e) => {
      const remove = e.target.closest('[data-remove]');
      if (remove) this.remove(parseInt(remove.dataset.remove, 10));
    });
    this.querySelector('[data-submit]').addEventListener('click', () => this.submit());
  }

  add({ variant, price, title, image }) {
    if (this.items.length >= this.size) return;
    if (!this.allowRepeats && this.items.some((i) => i.variant === variant)) return;
    this.items.push({ variant, price: Number(price), title, image });
    this.render();
  }

  remove(index) {
    this.items.splice(index, 1);
    this.render();
  }

  render() {
    const slots = this.querySelector('[data-slots]');
    slots.innerHTML = '';

    for (let i = 0; i < this.size; i++) {
      const li = document.createElement('li');
      const item = this.items[i];
      li.className = 'bundle__slot' + (item ? '' : ' is-empty');

      if (item) {
        if (item.image) {
          const img = document.createElement('img');
          img.src = item.image;
          img.alt = '';
          img.width = 48;
          img.height = 48;
          li.append(img);
        }
        const name = document.createElement('span');
        name.textContent = item.title;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.remove = i;
        btn.setAttribute('aria-label', `Remove ${item.title}`);
        btn.textContent = '×';
        li.append(name, btn);
      } else {
        li.textContent = 'Empty';
      }
      slots.append(li);
    }

    const total = this.items.reduce((sum, i) => sum + i.price, 0);
    this.querySelector('[data-count]').textContent = this.items.length;
    this.querySelector('[data-total]').textContent = this.money(total);
    this.querySelector('[data-submit]').disabled = this.items.length !== this.size;

    this.querySelectorAll('[data-add]').forEach((btn) => {
      const full = this.items.length >= this.size;
      const taken = !this.allowRepeats && this.items.some((i) => i.variant === btn.dataset.variant);
      btn.disabled = full || taken;
    });
  }

  money(cents) {
    const currency = window.Shopify?.currency?.active || 'USD';
    return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(cents / 100);
  }

  async submit() {
    const button = this.querySelector('[data-submit]');
    const error = this.querySelector('[data-error]');
    button.disabled = true;
    error.hidden = true;

    // Same id for every line so the order shows which items belong together.
    const bundleId = Date.now().toString(36).toUpperCase();

    // Merge repeats into one line with a higher quantity.
    const lines = new Map();
    this.items.forEach((i) => lines.set(i.variant, (lines.get(i.variant) || 0) + 1));

    const items = [...lines].map(([id, quantity]) => ({
      id: Number(id),
      quantity,
      properties: { _bundle: bundleId },
    }));

    try {
      const root = window.Shopify?.routes?.root || '/';
      const res = await fetch(`${root}cart/add.js`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ items }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.description || data.message);

      const code = this.dataset.discount;
      window.location.href = code
        ? `${root}discount/${encodeURIComponent(code)}?redirect=${root}cart`
        : `${root}cart`;
    } catch (err) {
      error.textContent = err.message || 'Could not add the box. Please try again.';
      error.hidden = false;
      button.disabled = false;
    }
  }
}

if (!customElements.get('bundle-builder')) customElements.define('bundle-builder', BundleBuilder);
