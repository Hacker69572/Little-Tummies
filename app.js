(() => {
  'use strict';

  const topChrome = document.getElementById('top-chrome');
  const stickyBar = document.getElementById('sticky-bar');
  const pricingSection = document.getElementById('get-guide');
  const parallaxEls = Array.from(document.querySelectorAll('[data-parallax-speed]'));
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Dynamic Indian Standard Time (IST) Date for Urgency Pills
  const istDateEls = document.querySelectorAll('.ist-offer-date');
  if (istDateEls.length) {
    let label = 'Today';
    try {
      label = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: 'numeric',
        month: 'short',
      }).format(new Date());
    } catch (_) {
      label = 'Today';
    }
    istDateEls.forEach((el) => {
      el.textContent = label;
    });
  }

  // 2. Marquee if Header Brand Name Overflows on Small Screens
  const brandText = document.getElementById('brand-marquee-text');
  function checkBrandMarquee() {
    if (!brandText || reducedMotion) return;
    const wrap = brandText.parentElement;
    if (!wrap) return;
    brandText.classList.remove('is-scrolling');
    if (brandText.dataset.original) {
      brandText.textContent = brandText.dataset.original;
    } else {
      brandText.dataset.original = brandText.textContent;
    }
    if (brandText.scrollWidth > wrap.clientWidth + 2) {
      brandText.textContent = `${brandText.dataset.original}   \u2022   ${brandText.dataset.original}   \u2022   `;
      brandText.classList.add('is-scrolling');
    }
  }
  window.addEventListener('resize', checkBrandMarquee, { passive: true });
  checkBrandMarquee();

  // 3. Sticky Bar Visibility (Hide on Pricing Section #get-guide)
  if (stickyBar && pricingSection && 'IntersectionObserver' in window) {
    const pricingObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          stickyBar.classList.toggle('is-hidden', entry.isIntersecting);
        });
      },
      { threshold: 0.15 }
    );
    pricingObserver.observe(pricingSection);
  }

  // 4. Floating Header & Smooth 2.5D Scroll-Linked Parallax
  function updateHeader() {
    if (!topChrome) return;
    topChrome.classList.toggle('is-visible', window.scrollY > 150);
  }

  let ticking = false;
  function updateParallax() {
    ticking = false;
    updateHeader();
    if (reducedMotion) return;

    const isMobile = window.innerWidth <= 768;
    const damp = isMobile ? 0.45 : 1;
    const vh = window.innerHeight || 900;

    parallaxEls.forEach((el) => {
      const speed = parseFloat(el.dataset.parallaxSpeed || '0.16') * damp;
      const parent = el.closest('.parallax-section') || el;
      const rect = parent.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > vh + 120) return;

      const centerOffset = rect.top + rect.height / 2 - vh / 2;
      const shift = Math.max(-72, Math.min(72, centerOffset * speed));
      el.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0)`;
    });
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateParallax);
      }
    },
    { passive: true }
  );

  // 5. Smooth Scroll Reveal
  if ('IntersectionObserver' in window && !reducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
  }

  // 6. Veg / Non-Veg Toggle
  const dietContent = {
    veg: {
      summary:
        'We provide <strong>80 different vegetarian dishes</strong> specially crafted for healthy weight gain using everyday Indian kitchen ingredients:',
      items: [
        'Breakfast Options',
        'Wholesome Lunch',
        'Comforting Dinner',
        'Fruits & Veg Blends',
        'Healthy Snacks',
        'Protein-Rich Veg',
        'Porridges & Khichdi',
        'Healthy Desserts',
      ],
    },
    nv: {
      summary:
        'We provide <strong>20 different non-vegetarian dishes</strong> kept in a dedicated chapter with safe, soft textures for babies and toddlers:',
      items: [
        'Egg-Based Recipes',
        'Chicken-Based Recipes',
        'Deboned Fish Recipes',
        'Soft Scrambles & Omelettes',
        'Tender Stews & Broths',
        'Protein-Rich Khichdi',
      ],
    },
  };

  const dietTabs = Array.from(document.querySelectorAll('.diet-tab'));
  const dietSummary = document.getElementById('diet-summary');
  const dietList = document.getElementById('diet-list');

  dietTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.diet === 'nv' ? 'nv' : 'veg';
      dietTabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');

      const data = dietContent[key];
      if (dietSummary) dietSummary.innerHTML = data.summary;
      if (dietList) {
        dietList.innerHTML = data.items
          .map((item) => `<div class="cat-box">${item}</div>`)
          .join('');
      }
    });
  });

  updateParallax();
})();
