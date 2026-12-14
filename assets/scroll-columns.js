(() => {
  if (customElements.get('scroll-columns')) return;

  class ScrollColumns extends HTMLElement {
    connectedCallback() {
      this.reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.mobileQuery = window.matchMedia('(max-width: 989px)');
      this.onScroll = () => this.update();
      this.onResize = () => this.update();
      this.scrollRoot = null;
      this.listening = false;

      if (this.dataset.animate === 'false' || this.hasAttribute('data-preview') || this.reduceMotion) {
        this.style.setProperty('--progress', '1');
        return;
      }

      this.scrollRoot = this.getScrollParent();
      const scrollOptions = { passive: true, capture: true };
      document.addEventListener('scroll', this.onScroll, scrollOptions);
      window.addEventListener('scroll', this.onScroll, scrollOptions);
      window.addEventListener('resize', this.onResize, { passive: true });
      window.addEventListener('pageshow', this.onResize);
      window.addEventListener('load', this.onResize);
      this.mobileQuery.addEventListener('change', this.onResize);

      if (this.scrollRoot && this.scrollRoot !== document && this.scrollRoot !== document.documentElement && this.scrollRoot !== document.body) {
        this.scrollRoot.addEventListener('scroll', this.onScroll, { passive: true });
      }

      this.listening = true;
      this.update();
    }

    disconnectedCallback() {
      if (!this.listening) return;
      const scrollOptions = { capture: true };
      document.removeEventListener('scroll', this.onScroll, scrollOptions);
      window.removeEventListener('scroll', this.onScroll, scrollOptions);
      window.removeEventListener('resize', this.onResize);
      window.removeEventListener('pageshow', this.onResize);
      window.removeEventListener('load', this.onResize);
      this.mobileQuery?.removeEventListener('change', this.onResize);
      if (this.scrollRoot && this.scrollRoot.removeEventListener) {
        this.scrollRoot.removeEventListener('scroll', this.onScroll);
      }
      this.listening = false;
    }

    getScrollParent() {
      let node = this.parentElement;
      while (node && node !== document.body && node !== document.documentElement) {
        const style = window.getComputedStyle(node);
        const overflowY = style.overflowY;
        if (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') return node;
        node = node.parentElement;
      }
      return document.scrollingElement || document.documentElement;
    }

    measureRow() {
      const row = this.querySelector('.scroll-columns__row');
      if (!row) return;
      const height = row.offsetHeight;
      if (height > 0) this.style.setProperty('--row-height', `${height}px`);
    }

    update() {
      this.measureRow();

      if (this.mobileQuery.matches && this.dataset.mobileAnimate !== 'true') {
        this.style.setProperty('--progress', '1');
        return;
      }

      const rect = this.getBoundingClientRect();
      const usesViewport =
        !this.scrollRoot ||
        this.scrollRoot === document ||
        this.scrollRoot === document.body ||
        this.scrollRoot === document.documentElement ||
        this.scrollRoot === document.scrollingElement;

      const rootRect = usesViewport ? { top: 0 } : this.scrollRoot.getBoundingClientRect();
      const viewport = usesViewport ? window.innerHeight : this.scrollRoot.clientHeight;
      const range = Math.max(this.offsetHeight - viewport, 1);
      const progress = Math.min(Math.max(-(rect.top - rootRect.top) / range, 0), 1);
      this.style.setProperty('--progress', progress.toFixed(4));
    }
  }

  customElements.define('scroll-columns', ScrollColumns);
})();
