(() => {
  if (customElements.get('category-spotlight')) return;

  class CategorySpotlight extends HTMLElement {
    connectedCallback() {
      if (this.dataset.ready === 'true') return;
      this.dataset.ready = 'true';

      this.menu = this.querySelector('.category-spotlight__menu');
      this.items = Array.from(this.querySelectorAll('.category-spotlight__item'));
      this.slides = Array.from(this.querySelectorAll('.category-spotlight__slide'));
      this.panelSlides = Array.from(this.querySelectorAll('.category-spotlight__panel-slide'));
      this.hoverMedia = window.matchMedia('(hover: hover) and (pointer: fine)');

      const current = this.items.find((item) => item.classList.contains('is-active'));
      this.activeIndex = current ? current.dataset.spotlightIndex : '0';

      this.onHoverChange = () => {
        this.canHover = this.dataset.hover !== 'false' && this.hoverMedia.matches;
      };
      this.onHoverChange();

      this.onPointerOver = (event) => {
        if (!this.canHover || event.pointerType === 'touch') return;
        const item = event.target.closest('.category-spotlight__item');
        if (!item || !this.menu.contains(item)) return;
        this.activate(item.dataset.spotlightIndex);
      };

      this.onPointerDown = (event) => {
        if (event.button !== 0) return;
        const item = event.target.closest('.category-spotlight__item');
        if (!item || !this.menu.contains(item)) return;
        this.pressed = {
          index: item.dataset.spotlightIndex,
          wasActive: item.classList.contains('is-active'),
        };
      };

      this.onPointerCancel = () => {
        this.pressed = null;
      };

      this.onMenuFocus = (event) => {
        if (this.pressed) return;
        const item = event.target.closest('.category-spotlight__item');
        if (!item || !this.menu.contains(item)) return;
        if (!item.matches(':focus-visible')) return;
        this.activate(item.dataset.spotlightIndex);
      };

      this.onMenuClick = (event) => {
        const item = event.target.closest('.category-spotlight__item');
        const pressed = this.pressed;
        this.pressed = null;
        if (!item || !this.menu.contains(item)) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;

        const hasLink = item.tagName === 'A' && item.hasAttribute('href');
        const fromPress = pressed && pressed.index === item.dataset.spotlightIndex;
        const wasActive = fromPress ? pressed.wasActive : item.classList.contains('is-active');

        if (!wasActive || !hasLink) {
          event.preventDefault();
          this.activate(item.dataset.spotlightIndex);
          if (!this.canHover) this.revealMedia();
        }
      };

      this.onKeyDown = (event) => {
        if (!this.items.length) return;
        const keys = ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Home', 'End'];
        if (!keys.includes(event.key)) return;

        const currentIndex = this.items.findIndex((item) => item.classList.contains('is-active'));
        let next = currentIndex < 0 ? 0 : currentIndex;

        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
          next = (next + 1) % this.items.length;
        } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
          next = (next - 1 + this.items.length) % this.items.length;
        } else if (event.key === 'Home') {
          next = 0;
        } else if (event.key === 'End') {
          next = this.items.length - 1;
        }

        event.preventDefault();
        this.activate(this.items[next].dataset.spotlightIndex);
        this.items[next].focus();
      };

      this.onBlockSelect = (event) => {
        const item = event.target.closest?.('.category-spotlight__item');
        if (!item) return;
        this.activate(item.dataset.spotlightIndex);
      };

      this.hoverMedia.addEventListener('change', this.onHoverChange);
      this.menu?.addEventListener('pointerover', this.onPointerOver);
      this.menu?.addEventListener('pointerdown', this.onPointerDown, true);
      this.menu?.addEventListener('pointercancel', this.onPointerCancel);
      this.menu?.addEventListener('focusin', this.onMenuFocus);
      this.menu?.addEventListener('click', this.onMenuClick);
      this.menu?.addEventListener('keydown', this.onKeyDown);
      this.addEventListener('shopify:block:select', this.onBlockSelect);
    }

    disconnectedCallback() {
      this.hoverMedia?.removeEventListener('change', this.onHoverChange);
      this.menu?.removeEventListener('pointerover', this.onPointerOver);
      this.menu?.removeEventListener('pointerdown', this.onPointerDown, true);
      this.menu?.removeEventListener('pointercancel', this.onPointerCancel);
      this.menu?.removeEventListener('focusin', this.onMenuFocus);
      this.menu?.removeEventListener('click', this.onMenuClick);
      this.menu?.removeEventListener('keydown', this.onKeyDown);
      this.removeEventListener('shopify:block:select', this.onBlockSelect);
      delete this.dataset.ready;
    }

    activate(index) {
      const value = String(index);
      if (this.activeIndex === value) return;
      this.activeIndex = value;

      this.syncTabs(value);
      this.syncSlides(this.slides, value);
      this.syncSlides(this.panelSlides, value);
    }

    syncTabs(value) {
      this.items.forEach((item) => {
        const active = item.dataset.spotlightIndex === value;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', active ? 'true' : 'false');
        item.tabIndex = active ? 0 : -1;
      });
    }

    revealMedia() {
      const media = this.querySelector('.category-spotlight__media');
      if (!media) return;

      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 0;
      const rect = media.getBoundingClientRect();
      if (rect.bottom > header && rect.top < window.innerHeight * 0.72) return;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      media.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }

    syncSlides(nodes, value) {
      nodes.forEach((node) => {
        const active = node.dataset.spotlightIndex === value;
        const wasActive = node.classList.contains('is-active');

        node.classList.toggle('is-active', active);

        if (!active && wasActive) node.classList.add('is-previous');
        else node.classList.remove('is-previous');

        if (node.classList.contains('category-spotlight__slide')) {
          if (active) node.removeAttribute('inert');
          else node.setAttribute('inert', '');
          node.toggleAttribute('aria-hidden', !active);
        }
      });
    }
  }

  customElements.define('category-spotlight', CategorySpotlight);
})();
