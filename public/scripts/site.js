(() => {
  // Mobile navigation drawer
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const iconOpen = document.getElementById('menu-icon-open');
  const iconClose = document.getElementById('menu-icon-close');

  const setMenuOpen = (open) => {
    if (!toggleBtn || !mobileMenu || !iconOpen || !iconClose) return;
    toggleBtn.setAttribute('aria-expanded', String(open));
    mobileMenu.classList.toggle('hidden', !open);
    iconOpen.classList.toggle('hidden', open);
    iconClose.classList.toggle('hidden', !open);
  };

  toggleBtn?.addEventListener('click', () => {
    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    setMenuOpen(!isExpanded);
  });

  document.querySelectorAll('.mobile-nav-link').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  // Completed projects horizontal carousel controls
  const track = document.getElementById('completed-carousel-track');
  const prevBtn = document.getElementById('completed-scroll-prev');
  const nextBtn = document.getElementById('completed-scroll-next');
  const controlsWrap = document.getElementById('completed-carousel-controls');
  const hintLabel = document.getElementById('completed-carousel-hint');

  const updateCarouselControls = () => {
    if (!track || !prevBtn || !nextBtn) return;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const hasOverflow = maxScroll > 8;

    controlsWrap?.classList.toggle('hidden', !hasOverflow);
    hintLabel?.classList.toggle('sm:inline-block', hasOverflow);
    hintLabel?.classList.toggle('hidden', !hasOverflow);

    prevBtn.disabled = track.scrollLeft <= 4;
    nextBtn.disabled = track.scrollLeft >= maxScroll - 4;
  };

  const scrollCarouselBy = (direction) => {
    if (!track) return;
    const firstVisibleCard = track.querySelector('[data-gallery-card]:not(.hidden)');
    const gap = 24;
    const step = firstVisibleCard
      ? firstVisibleCard.getBoundingClientRect().width + gap
      : track.clientWidth * 0.85;

    track.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  prevBtn?.addEventListener('click', () => scrollCarouselBy(-1));
  nextBtn?.addEventListener('click', () => scrollCarouselBy(1));
  track?.addEventListener('scroll', updateCarouselControls, { passive: true });
  window.addEventListener('resize', updateCarouselControls);

  // Showcase category filters
  const filterBtns = document.querySelectorAll('[data-gallery-filter]');
  const cards = document.querySelectorAll('[data-gallery-card]');
  const completedGroup = document.getElementById('completed-projects-group');
  const styleGroup = document.getElementById('style-showcase-group');

  const applyFilter = (selected) => {
    let visibleCompleted = 0;
    let visibleStyles = 0;

    cards.forEach((card) => {
      const matches = selected === 'all' || card.getAttribute('data-category') === selected;
      card.classList.toggle('hidden', !matches);
      if (matches) {
        if (card.getAttribute('data-gallery-group') === 'completed') visibleCompleted += 1;
        if (card.getAttribute('data-gallery-group') === 'styles') visibleStyles += 1;
      }
    });

    completedGroup?.classList.toggle('hidden', visibleCompleted === 0);
    styleGroup?.classList.toggle('hidden', visibleStyles === 0);

    if (track) {
      track.scrollTo({ left: 0, behavior: 'auto' });
      requestAnimationFrame(updateCarouselControls);
    }
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.getAttribute('data-gallery-filter') || 'all';

      filterBtns.forEach((other) => {
        const isActive = other === btn;
        other.setAttribute('aria-pressed', String(isActive));
        other.classList.toggle('border-forest', isActive);
        other.classList.toggle('bg-forest', isActive);
        other.classList.toggle('text-white', isActive);
        other.classList.toggle('border-ink/15', !isActive);
        other.classList.toggle('bg-white', !isActive);
        other.classList.toggle('text-ink-muted', !isActive);
      });

      applyFilter(selected);
    });
  });

  // Initialize carousel state on load
  updateCarouselControls();

  // Showcase lightbox modal
  const dialog = document.getElementById('ak-gallery-lightbox');
  const closeBtn = document.getElementById('lightbox-close');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxTrades = document.getElementById('lightbox-trades');
  const lightboxCaption = document.getElementById('lightbox-caption');

  document.querySelectorAll('[data-lightbox-trigger]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const img = trigger.querySelector('img');
      if (!dialog || !lightboxImg || !img || typeof dialog.showModal !== 'function') return;

      lightboxImg.src = img.currentSrc || img.src;
      lightboxImg.alt = img.alt;
      if (lightboxTitle) lightboxTitle.textContent = trigger.getAttribute('data-title') || '';
      if (lightboxTrades) lightboxTrades.textContent = trigger.getAttribute('data-trades') || '';
      if (lightboxCaption) lightboxCaption.textContent = trigger.getAttribute('data-caption') || '';

      dialog.showModal();
    });
  });

  closeBtn?.addEventListener('click', () => dialog?.close());

  dialog?.addEventListener('click', (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });
})();
