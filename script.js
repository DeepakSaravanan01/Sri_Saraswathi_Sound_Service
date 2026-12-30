(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const loader = $('.loader');
  window.addEventListener('load', () => setTimeout(() => loader?.classList.add('done'), 450), { once: true });
  setTimeout(() => loader?.classList.add('done'), 2400);

  const header = $('.site-header');
  const progress = $('.scroll-progress');
  const heroImage = $('.hero-image');
  const motionOK = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
    header.classList.toggle('scrolled', scrollY > 30);
    if (heroImage && scrollY < innerHeight && motionOK) {
      heroImage.style.setProperty('--hero-shift', `${Math.min(scrollY * 0.12, 90)}px`);
    }
    if (motionOK) {
      $$('.equipment-visual, .promise-image, .gallery-item').forEach(item => {
        const rect = item.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < innerHeight) {
          const offset = (rect.top + rect.height / 2 - innerHeight / 2) * -0.045;
          item.style.setProperty('--depth-shift', `${Math.max(-22, Math.min(22, offset))}px`);
        }
      });
    }
  };
  addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  const menu = $('.main-nav');
  const toggle = $('.menu-toggle');
  const closeMenu = () => {
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
  };
  toggle.addEventListener('click', () => {
    const opening = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(opening));
    toggle.setAttribute('aria-label', opening ? 'Close navigation' : 'Open navigation');
    menu.classList.toggle('open', opening);
  });
  $$('.main-nav a').forEach(link => link.addEventListener('click', closeMenu));
  addEventListener('resize', () => { if (innerWidth > 680) closeMenu(); });

  const navLinks = $$('.main-nav a[href^="#"]');
  const navTargets = navLinks.map(link => $(link.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => {
        const active = link.getAttribute('href') === `#${entry.target.id}`;
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }), { rootMargin: '-30% 0px -55% 0px' });
    navTargets.forEach(section => sectionObserver.observe(section));
  }

  const cards = $$('.service-card');
  cards.forEach(card => { $('.service-photo', card).style.backgroundImage = `url('${card.dataset.image}')`; });
  if (motionOK && matchMedia('(pointer: fine)').matches) {
    cards.forEach(card => {
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        card.style.setProperty('--tilt-x', `${(-y * 2.1).toFixed(2)}deg`);
        card.style.setProperty('--tilt-y', `${(x * 2.1).toFixed(2)}deg`);
        card.style.setProperty('--glow-x', `${((x + .5) * 100).toFixed(1)}%`);
        card.style.setProperty('--glow-y', `${((y + .5) * 100).toFixed(1)}%`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
      });
    });
  }
  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window && motionOK) {
    const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    }), { threshold: .12, rootMargin: '0px 0px -28px 0px' });
    revealItems.forEach(item => revealObserver.observe(item));
  } else revealItems.forEach(item => item.classList.add('visible'));

  const filterButtons = $$('.filter');
  const galleryItems = $$('.gallery-item');
  filterButtons.forEach(button => button.addEventListener('click', () => {
    filterButtons.forEach(item => item.classList.toggle('active', item === button));
    const filter = button.dataset.filter;
    galleryItems.forEach(item => { item.hidden = filter !== 'all' && item.dataset.category !== filter; });
  }));

  const lightbox = $('.lightbox');
  const lightboxImage = $('img', lightbox);
  let currentImage = 0;
  const visibleGalleryItems = () => galleryItems.filter(item => !item.hidden);
  const showLightboxImage = index => {
    const visible = visibleGalleryItems();
    currentImage = (index + visible.length) % visible.length;
    const item = visible[currentImage];
    lightboxImage.src = item.dataset.src;
    lightboxImage.alt = $('img', item).alt;
  };
  const closeLightbox = () => {
    lightbox.hidden = true;
    document.body.classList.remove('locked');
  };
  galleryItems.forEach(item => item.addEventListener('click', () => {
    showLightboxImage(visibleGalleryItems().indexOf(item));
    lightbox.hidden = false;
    document.body.classList.add('locked');
    $('.lightbox-close').focus();
  }));
  $('.lightbox-close').addEventListener('click', closeLightbox);
  $('.lightbox-next').addEventListener('click', () => showLightboxImage(currentImage + 1));
  $('.lightbox-prev').addEventListener('click', () => showLightboxImage(currentImage - 1));
  lightbox.addEventListener('click', event => { if (event.target === lightbox) closeLightbox(); });
  addEventListener('keydown', event => {
    if (lightbox.hidden) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowRight') showLightboxImage(currentImage + 1);
    if (event.key === 'ArrowLeft') showLightboxImage(currentImage - 1);
  });

  const form = $('#enquiry-form');
  const status = $('.form-status', form);
  $$('.service-cta, .service-foot a[data-service]').forEach(link => link.addEventListener('click', () => {
    const selected = link.dataset.service;
    const eventSelect = $('[name="event"]', form);
    const matchingOption = [...eventSelect.options].find(option => option.value === selected || option.textContent === selected);
    if (matchingOption) eventSelect.value = matchingOption.value;
    else {
      eventSelect.value = 'Other';
      const serviceCheck = [...form.querySelectorAll('[name="services"]')].find(input => input.value === selected);
      if (serviceCheck) serviceCheck.checked = true;
    }
  }));
  const emailValid = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  const phoneValid = value => value.replace(/\D/g, '').length >= 10;
  const setError = (field, message) => {
    const label = field.closest('label');
    const error = label && $('.field-error', label);
    field.classList.toggle('invalid', Boolean(message));
    field.setAttribute('aria-invalid', String(Boolean(message)));
    if (error) error.textContent = message;
  };
  form.addEventListener('submit', event => {
    event.preventDefault();
    status.textContent = '';
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const phone = String(data.get('phone') || '').trim();
    const email = String(data.get('email') || '').trim();
    const eventType = String(data.get('event') || '').trim();
    const phoneField = $('[name="phone"]', form);
    const emailField = $('[name="email"]', form);
    const nameField = $('[name="name"]', form);
    const eventField = $('[name="event"]', form);
    setError(nameField, name ? '' : 'Please enter your name.');
    setError(phoneField, phoneValid(phone) ? '' : 'Enter a valid phone number.');
    setError(emailField, email && !emailValid(email) ? 'Enter a valid email address.' : '');
    setError(eventField, eventType ? '' : 'Choose an occasion.');
    if (!name || !phoneValid(phone) || (email && !emailValid(email)) || !eventType) {
      status.textContent = 'Please check the highlighted fields and try again.';
      (form.querySelector('[aria-invalid="true"]') || nameField).focus();
      return;
    }
    const services = data.getAll('services');
    const lines = [
      'Hello Sri Saraswathi Sound Service, I would like to enquire about an event.',
      '', `Name: ${name}`, `Phone: ${phone}`, email ? `Email: ${email}` : '',
      `Event: ${eventType}`, data.get('date') ? `Event date: ${data.get('date')}` : '',
      data.get('location') ? `Event location: ${data.get('location')}` : '',
      services.length ? `Services: ${services.join(', ')}` : '',
      String(data.get('details') || '').trim() ? `Details: ${String(data.get('details')).trim()}` : ''
    ].filter(Boolean);
    status.textContent = 'Opening WhatsApp with your enquiry…';
    window.open(`https://wa.me/919486014882?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
  });
  form.querySelectorAll('input,select').forEach(field => field.addEventListener('input', () => setError(field, '')));
  $('#year').textContent = new Date().getFullYear();
})();
