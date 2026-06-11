/**
 * Kontur — global theme JavaScript.
 * Vanilla JS, custom elements, no dependencies.
 * Everything is progressive enhancement: the page works without JS.
 */
(() => {
  'use strict';

  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ----------------------------------------------------------------
   * Scroll reveal
   * ---------------------------------------------------------------- */
  let revealObserver = null;

  function initReveal(root) {
    if (!document.body.hasAttribute('data-reveal')) return;
    if (REDUCED_MOTION.matches) {
      (root || document).querySelectorAll('.reveal').forEach((el) => el.classList.add('is-revealed'));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
      );
    }
    (root || document).querySelectorAll('.reveal:not(.is-revealed)').forEach((el) => {
      revealObserver.observe(el);
    });
  }

  document.addEventListener('DOMContentLoaded', () => initReveal());
  document.addEventListener('shopify:section:load', (e) => initReveal(e.target));

  /* ----------------------------------------------------------------
   * <count-up> — animated counters for the stats block
   * ---------------------------------------------------------------- */
  class CountUp extends HTMLElement {
    connectedCallback() {
      this.target = parseFloat(this.dataset.value || '0');
      this.decimals = (this.dataset.value || '0').includes('.')
        ? this.dataset.value.split('.')[1].length
        : 0;
      if (REDUCED_MOTION.matches || Number.isNaN(this.target)) {
        this.render(this.target);
        return;
      }
      this.render(0);
      this.observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            this.animate();
            this.observer.disconnect();
            this.observer = null;
          }
        },
        { threshold: 0.4 }
      );
      this.observer.observe(this);
    }

    disconnectedCallback() {
      if (this.observer) this.observer.disconnect();
      if (this.raf) cancelAnimationFrame(this.raf);
    }

    animate() {
      const duration = 1400;
      const start = performance.now();
      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        this.render(this.target * eased);
        if (progress < 1) this.raf = requestAnimationFrame(step);
      };
      this.raf = requestAnimationFrame(step);
    }

    render(value) {
      this.textContent = value.toLocaleString(document.documentElement.lang || 'en', {
        minimumFractionDigits: this.decimals,
        maximumFractionDigits: this.decimals,
      });
    }
  }
  if (!customElements.get('count-up')) customElements.define('count-up', CountUp);

  /* ----------------------------------------------------------------
   * <sticky-header> — hides on scroll down, returns on scroll up
   * ---------------------------------------------------------------- */
  class StickyHeader extends HTMLElement {
    connectedCallback() {
      if (this.dataset.behavior !== 'scroll-up') return;
      this.lastY = window.scrollY;
      this.onScroll = this.onScroll.bind(this);
      window.addEventListener('scroll', this.onScroll, { passive: true });
    }

    disconnectedCallback() {
      window.removeEventListener('scroll', this.onScroll);
    }

    onScroll() {
      const y = window.scrollY;
      const goingDown = y > this.lastY && y > 120;
      const menuOpen = this.querySelector('details[open]');
      this.classList.toggle('is-hidden', goingDown && !menuOpen);
      this.lastY = y;
    }
  }
  if (!customElements.get('sticky-header')) customElements.define('sticky-header', StickyHeader);

  /* ----------------------------------------------------------------
   * <hover-reveal> — floating image preview following the cursor
   * over portfolio / services list rows. Desktop pointers only.
   * ---------------------------------------------------------------- */
  class HoverReveal extends HTMLElement {
    connectedCallback() {
      if (REDUCED_MOTION.matches) return;
      if (!window.matchMedia('(pointer: fine)').matches) return;
      this.preview = this.querySelector('[data-hover-preview]');
      if (!this.preview) return;
      this.onMove = this.onMove.bind(this);
      this.onOver = this.onOver.bind(this);
      this.onOut = this.onOut.bind(this);
      this.addEventListener('pointermove', this.onMove);
      this.addEventListener('pointerover', this.onOver);
      this.addEventListener('pointerout', this.onOut);
    }

    disconnectedCallback() {
      this.removeEventListener('pointermove', this.onMove);
      this.removeEventListener('pointerover', this.onOver);
      this.removeEventListener('pointerout', this.onOut);
    }

    onMove(e) {
      const rect = this.getBoundingClientRect();
      this.preview.style.setProperty('--x', `${e.clientX - rect.left}px`);
      this.preview.style.setProperty('--y', `${e.clientY - rect.top}px`);
    }

    onOver(e) {
      const row = e.target.closest('[data-hover-image]');
      if (!row || !this.contains(row)) return;
      const src = row.getAttribute('data-hover-image');
      const img = this.preview.querySelector('img');
      if (img && src && img.getAttribute('src') !== src) {
        img.setAttribute('src', src);
        if (row.hasAttribute('data-hover-srcset')) {
          img.setAttribute('srcset', row.getAttribute('data-hover-srcset'));
        } else {
          img.removeAttribute('srcset');
        }
      }
      this.preview.classList.toggle('is-visible', Boolean(src));
    }

    onOut(e) {
      if (!e.relatedTarget || !this.contains(e.relatedTarget) || !e.relatedTarget.closest('[data-hover-image]')) {
        this.preview.classList.remove('is-visible');
      }
    }
  }
  if (!customElements.get('hover-reveal')) customElements.define('hover-reveal', HoverReveal);

  /* ----------------------------------------------------------------
   * <logo-marquee> — duplicates the logo group once for a seamless
   * CSS loop. Clones are aria-hidden and stripped of editor attributes.
   * ---------------------------------------------------------------- */
  class LogoMarquee extends HTMLElement {
    connectedCallback() {
      if (REDUCED_MOTION.matches) return;
      if (this.dataset.layout !== 'marquee') return;
      this.track = this.querySelector('[data-marquee-track]');
      const group = this.querySelector('[data-marquee-group]');
      if (!this.track || !group) return;
      if (!this.track.querySelector('[data-marquee-clone]')) {
        const clone = group.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        clone.setAttribute('data-marquee-clone', '');
        clone.removeAttribute('role');
        clone.querySelectorAll('[data-shopify-editor-block]').forEach((el) => {
          el.removeAttribute('data-shopify-editor-block');
        });
        this.track.appendChild(clone);
      }
      this.track.classList.add('is-animated');
    }
  }
  if (!customElements.get('logo-marquee')) customElements.define('logo-marquee', LogoMarquee);

  /* ----------------------------------------------------------------
   * <local-time> — live studio clock for the footer
   * ---------------------------------------------------------------- */
  class LocalTime extends HTMLElement {
    connectedCallback() {
      this.update();
      this.interval = setInterval(() => this.update(), 30000);
    }

    disconnectedCallback() {
      clearInterval(this.interval);
    }

    update() {
      try {
        this.textContent = new Intl.DateTimeFormat(document.documentElement.lang || 'en', {
          hour: '2-digit',
          minute: '2-digit',
          timeZone: this.dataset.tz || undefined,
        }).format(new Date());
      } catch (err) {
        this.textContent = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(new Date());
      }
    }
  }
  if (!customElements.get('local-time')) customElements.define('local-time', LocalTime);

  /* ----------------------------------------------------------------
   * <quantity-input> — +/- stepper, auto-submits the cart form
   * ---------------------------------------------------------------- */
  class QuantityInput extends HTMLElement {
    connectedCallback() {
      this.input = this.querySelector('input[type="number"]');
      this.onClick = this.onClick.bind(this);
      this.addEventListener('click', this.onClick);
    }

    disconnectedCallback() {
      this.removeEventListener('click', this.onClick);
    }

    onClick(e) {
      const button = e.target.closest('button[data-step]');
      if (!button || !this.input) return;
      e.preventDefault();
      const step = parseInt(button.dataset.step, 10);
      const min = parseInt(this.input.min || '0', 10);
      const next = Math.max(min, (parseInt(this.input.value, 10) || 0) + step);
      this.input.value = next;
      this.input.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }
  if (!customElements.get('quantity-input')) customElements.define('quantity-input', QuantityInput);

  // Auto-submit cart updates when a quantity changes.
  document.addEventListener('change', (e) => {
    if (!e.target.matches('[data-cart-quantity] input[type="number"]')) return;
    const form = e.target.closest('form');
    if (form) form.requestSubmit ? form.requestSubmit() : form.submit();
  });

  // Collection sorting: submit on change.
  document.addEventListener('change', (e) => {
    if (!e.target.matches('[data-sort-select]')) return;
    const form = e.target.closest('form');
    if (form) form.submit();
  });

  /* ----------------------------------------------------------------
   * <variant-picker> — updates variant id, price, availability, URL
   * ---------------------------------------------------------------- */
  class VariantPicker extends HTMLElement {
    connectedCallback() {
      const dataEl = this.querySelector('script[type="application/json"]');
      if (!dataEl) return;
      try {
        this.variants = JSON.parse(dataEl.textContent);
      } catch (err) {
        return;
      }
      this.section = this.closest('.shopify-section') || document;
      this.onChange = this.onChange.bind(this);
      this.addEventListener('change', this.onChange);
    }

    disconnectedCallback() {
      this.removeEventListener('change', this.onChange);
    }

    selectedOptions() {
      return Array.from(this.querySelectorAll('select[data-option-index], fieldset input:checked')).map(
        (el) => el.value
      );
    }

    onChange() {
      const options = this.selectedOptions();
      const variant = this.variants.find((v) => v.options.every((value, i) => value === options[i]));
      const idInput = this.section.querySelector('form[data-product-form] input[name="id"]');
      const priceEl = this.section.querySelector('[data-product-price]');
      const compareEl = this.section.querySelector('[data-product-compare-price]');
      const button = this.section.querySelector('form[data-product-form] button[name="add"]');
      const buttonText = button ? button.querySelector('[data-add-label]') || button : null;

      if (!variant) {
        if (button) {
          button.setAttribute('disabled', 'disabled');
          if (buttonText) buttonText.textContent = button.dataset.unavailableText || '';
        }
        return;
      }

      if (idInput) idInput.value = variant.id;
      if (priceEl && variant.price_formatted) priceEl.textContent = variant.price_formatted;
      if (compareEl) {
        compareEl.textContent = variant.compare_at_price_formatted || '';
        compareEl.hidden = !variant.compare_at_price_formatted;
      }
      if (button) {
        if (variant.available) {
          button.removeAttribute('disabled');
          if (buttonText) buttonText.textContent = button.dataset.addText || '';
        } else {
          button.setAttribute('disabled', 'disabled');
          if (buttonText) buttonText.textContent = button.dataset.soldOutText || '';
        }
      }
      if (variant.featured_media_id) {
        const media = this.section.querySelector(`[data-media-id="${variant.featured_media_id}"]`);
        if (media && media.scrollIntoView) {
          media.scrollIntoView({ behavior: REDUCED_MOTION.matches ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
        }
      }
      if (window.history.replaceState && this.dataset.url) {
        window.history.replaceState({}, '', `${this.dataset.url}?variant=${variant.id}`);
      }
    }
  }
  if (!customElements.get('variant-picker')) customElements.define('variant-picker', VariantPicker);

  /* ----------------------------------------------------------------
   * Mobile menu: close the <details> drawer when a link is clicked,
   * close on Escape.
   * ---------------------------------------------------------------- */
  document.addEventListener('click', (e) => {
    const link = e.target.closest('details[data-menu-drawer] a[href]');
    if (link) link.closest('details[data-menu-drawer]').removeAttribute('open');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = document.querySelector('details[data-menu-drawer][open]');
    if (open) {
      open.removeAttribute('open');
      const summary = open.querySelector('summary');
      if (summary) summary.focus();
    }
  });

  /* ----------------------------------------------------------------
   * Theme editor: keep block previews usable
   * ---------------------------------------------------------------- */
  document.addEventListener('shopify:block:select', (e) => {
    const details = e.target.closest('details');
    if (details) details.setAttribute('open', '');
  });
})();
