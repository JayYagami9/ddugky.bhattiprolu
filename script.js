// DDU-GKY Andhra Pradesh: site interactions
(() => {
  const nav = document.getElementById('nav');
  const toggle = document.querySelector('.nav__toggle');
  const links = document.getElementById('nav-links');
  const toTop = document.querySelector('.to-top');

  // Mobile menu
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  links.addEventListener('click', (e) => {
    if (e.target.closest('a')) {
      links.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });

  // Nav shadow + back-to-top
  const onScroll = () => {
    nav.classList.toggle('is-scrolled', window.scrollY > 120);
    toTop.classList.toggle('is-visible', window.scrollY > 700);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Scroll reveal
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        revealIO.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 70}ms`;
    revealIO.observe(el);
  });

  // Count-up stats
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.querySelectorAll('[data-count]').forEach((el) => {
        const target = Number(el.dataset.count);
        if (reduce || target === 0) { el.textContent = target; return; }
        const start = performance.now();
        const dur = 1400;
        const tick = (now) => {
          const p = Math.min((now - start) / dur, 1);
          el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      countIO.unobserve(entry.target);
    });
  }, { threshold: 0.4 });
  const stats = document.querySelector('.stats');
  if (stats) countIO.observe(stats);

  // Active nav link
  const sections = [...document.querySelectorAll('main section[id]')];
  const navLinks = [...links.querySelectorAll('a:not(.btn)')];
  const secIO = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === `#${entry.target.id}`));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => secIO.observe(s));

  // Course filters
  const filters = document.querySelectorAll('.filter');
  const courses = document.querySelectorAll('.course');
  filters.forEach((btn) => {
    btn.addEventListener('click', () => {
      filters.forEach((b) => { b.classList.remove('is-active'); b.setAttribute('aria-selected', 'false'); });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      const f = btn.dataset.filter;
      courses.forEach((c) => c.classList.toggle('is-hidden', f !== 'all' && c.dataset.cat !== f));
    });
  });

  // Eligibility quick-check
  const boxes = document.querySelectorAll('.elig-box');
  const result = document.querySelector('.elig__result');
  // Telugu first, English below
  const bilingual = (te, en) => `<span class="te">${te}</span><span class="en" lang="en">${en}</span>`;
  const updateResult = () => {
    const n = [...boxes].filter((b) => b.checked).length;
    const total = boxes.length;
    if (n === total) {
      result.innerHTML = bilingual(
        '🎉 మీరు అర్హులుగా కనిపిస్తున్నారు. ఇప్పుడే నమోదు చేసుకోండి లేదా మీ సమీప శిక్షణ కేంద్రాన్ని సంప్రదించండి.',
        '🎉 You look eligible. Register now or contact your nearest training centre.'
      );
      result.classList.add('is-ok');
    } else {
      result.innerHTML = n === 0
        ? bilingual('ఫలితం చూడటానికి నాలుగింటినీ టిక్ చేయండి.', 'Tick all four to see your result.')
        : bilingual(
            `${total}లో ${n} టిక్ చేశారు. ఏదైనా సందేహం ఉంటే సహాయం కోసం సీడాప్‌ను సంప్రదించండి.`,
            `${n} of ${total} ticked. Not sure about one? Contact SEEDAP for help.`
          );
      result.classList.remove('is-ok');
    }
  };
  boxes.forEach((b) => b.addEventListener('change', updateResult));
  updateResult();

  // Footer year
  document.querySelectorAll('.year').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
