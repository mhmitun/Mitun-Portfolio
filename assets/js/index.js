(function () {
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Footer year */
  $('#year').textContent = new Date().getFullYear();

  /* Navbar background + back-to-top + active link */
  const nav = $('#nav');
  const toTop = $('#toTop');
  const navLinks = $$('.site-nav .nav-link');
  const sections = navLinks.map((link) => $(link.getAttribute('href')));

  function onScroll() {
    const scrollY = window.scrollY;
    nav.classList.toggle('scrolled', scrollY > 60);
    toTop.classList.toggle('show', scrollY > 500);

    let current = 0;
    sections.forEach((section, index) => {
      if (section && section.getBoundingClientRect().top <= 120) {
        current = index;
      }
    });

    navLinks.forEach((link, index) => {
      link.classList.toggle('active', index === current);
    });
  }

  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toTop.addEventListener('click', () => {
    scrollTo({
      top: 0,
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  });

  /* Close mobile menu after clicking a link */
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const menu = $('#menu');
      if (menu.classList.contains('show')) {
        bootstrap.Collapse.getOrCreateInstance(menu).hide();
      }
    });
  });

  /* Typing effect in hero */
  const words = [
    'MH Mitun',
    'a Digital Marketer',
    'an SEO Expert',
    'a Meta Ads Specialist',
  ];
  const typedEl = $('#typed');

  if (reduceMotion) {
    typedEl.textContent = words[0];
    typedEl.style.animation = 'none';
  } else {
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    (function tick() {
      const currentWord = words[wordIndex];
      typedEl.textContent = currentWord.slice(0, charIndex);

      if (!isDeleting && charIndex === currentWord.length) {
        isDeleting = true;
        return setTimeout(tick, 1600);
      }

      if (isDeleting && charIndex === 0) {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % words.length;
      }

      charIndex += isDeleting ? -1 : 1;
      setTimeout(tick, isDeleting ? 40 : 90);
    })();
  }

  /* Skill bars + counters when visible */
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const target = entry.target;

        if (target.id === 'skills') {
          $$('.bar', target).forEach((bar) => {
            bar.style.width = `${bar.dataset.w}%`;
          });
        }

        if (target.id === 'counters') {
          $$('[data-count]', target).forEach((counter) => {
            const endValue = +counter.dataset.count;
            const duration = reduceMotion ? 0 : 1400;
            const startTime = performance.now();

            (function step(now) {
              const progress = duration ? Math.min((now - startTime) / duration, 1) : 1;
              counter.textContent = Math.round(endValue * (1 - Math.pow(1 - progress, 3)));
              if (progress < 1) {
                requestAnimationFrame(step);
              }
            })(startTime);
          });
        }

        observer.unobserve(target);
      });
    },
    { threshold: 0.25 }
  );

  observer.observe($('#skills'));
  observer.observe($('#counters'));

  /* Portfolio filter */
  const filterButtons = $$('.filters button');
  const portfolioItems = $$('#works > div');

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      filterButtons.forEach((btn) => btn.classList.remove('active'));
      button.classList.add('active');

      const filter = button.dataset.filter;
      let visibleIndex = 0;

      portfolioItems.forEach((item) => {
        const matches = filter === 'all' || item.dataset.cat === filter;
        item.classList.remove('is-animating');
        item.style.animationDelay = '';

        if (matches) {
          item.style.display = '';
          if (!reduceMotion) {
            void item.offsetWidth;
            item.style.animationDelay = `${visibleIndex * 60}ms`;
            item.classList.add('is-animating');
          }
          visibleIndex += 1;
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  /* Portfolio lightbox */
  if (typeof GLightbox === 'function') {
    GLightbox({
      selector: '.glightbox',
      touchNavigation: true,
      loop: true,
    });
  }

  /* Contact form (AJAX; falls back gracefully) */
  const form = $('#contactForm');
  const formMsg = $('#formMsg');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      formMsg.className = 'text-danger';
      formMsg.textContent = 'Please fill in your name, a valid email and a message.';
      return;
    }

    formMsg.className = 'text-muted';
    formMsg.textContent = 'Sending...';

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });

      if (!response.ok) throw new Error('Request failed');

      form.reset();
      formMsg.className = 'text-success';
      formMsg.textContent = 'Thanks! Your message has been sent.';
    } catch (_) {
      formMsg.className = 'text-danger';
      formMsg.innerHTML =
        'Could not send. Email me directly at <a href="mailto:contact.mhmitun@gmail.com">contact.mhmitun@gmail.com</a>.';
    }
  });
})();
