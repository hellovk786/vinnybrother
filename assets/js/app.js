/**
 * Vinny Brother — Interactive UI, ROI Estimator & Audit Form Controller
 *
 * GOOGLE SHEET CONNECTION (1-MINUTE SETUP):
 * 1. Open your Google Sheet -> Extensions -> Apps Script
 * 2. Paste the code from `google-apps-script/Code.gs` and Deploy as a Web App ("Anyone" access)
 * 3. Paste your Web App URL (.../exec) into GOOGLE_SHEET_WEBHOOK_URL below.
 *
 * OPTIONAL EMAIL ENDPOINT:
 * You can also paste a Formspree / Web3Forms URL into FORM_ENDPOINT below.
 */
const GOOGLE_SHEET_WEBHOOK_URL = '';
const FORM_ENDPOINT = '';
const VB_WHATSAPP_NUMBER = '919534060356';
const VB_EMAIL = 'hello@vinnybrother.com';

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initHeroCarousel();

  let widgetsReady = false;
  const initInteractiveWidgets = () => {
    if (widgetsReady) return;
    widgetsReady = true;
    initAuditForms();
    initPricingToggle();
    initFaqAccordions();
    initCaseFilters();
    initRoiEstimator();
    initDealSection();
  };

  window.addEventListener('scroll', initInteractiveWidgets, { once: true, passive: true });
  window.addEventListener('pointerdown', initInteractiveWidgets, { once: true, passive: true });
  window.addEventListener('focusin', initInteractiveWidgets, { once: true, passive: true });
  window.setTimeout(initInteractiveWidgets, 3600);
});

function initHeroCarousel() {
  const carousel = document.querySelector('[data-carousel]');
  if (!carousel) return;

  const slides = Array.from(carousel.querySelectorAll('.vb-slide'));
  const dots = Array.from(carousel.querySelectorAll('.vb-dot-btn'));
  const prevBtn = carousel.querySelector('[data-carousel-prev]');
  const nextBtn = carousel.querySelector('[data-carousel-next]');
  const progressBar = carousel.querySelector('.vb-carousel-progress');
  if (!slides.length) return;

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration = 4500;
  let current = 0;
  let elapsed = 0;
  let paused = false;
  let timer = null;

  const hydrateSlides = () => {
    slides.forEach((slide) => {
      const img = slide.querySelector('img[data-src]');
      if (img) {
        img.setAttribute('src', img.getAttribute('data-src'));
        img.removeAttribute('data-src');
      }
    });
  };

  const showSlide = (idx) => {
    hydrateSlides();
    current = (idx + slides.length) % slides.length;
    elapsed = 0;
    slides.forEach((slide, i) => {
      const active = i === current;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', String(!active));
    });
    dots.forEach((dot, i) => {
      const active = i === current;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', String(active));
    });
    if (progressBar) {
      progressBar.classList.remove('is-running');
      if (!reducedMotion) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => progressBar.classList.add('is-running'));
        });
      }
    }
  };

  if (prevBtn) {
    prevBtn.addEventListener('click', () => showSlide(current - 1));
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => showSlide(current + 1));
  }
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => showSlide(i));
  });

  // Touch swipe on mobile
  let touchStartX = 0;
  carousel.addEventListener(
    'touchstart',
    (e) => {
      touchStartX = e.changedTouches[0].clientX;
    },
    { passive: true }
  );
  carousel.addEventListener(
    'touchend',
    (e) => {
      const deltaX = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(deltaX) > 40) {
        showSlide(deltaX < 0 ? current + 1 : current - 1);
      }
    },
    { passive: true }
  );

  carousel.addEventListener('mouseenter', () => {
    paused = true;
  });
  carousel.addEventListener('mouseleave', () => {
    paused = false;
  });
  carousel.addEventListener('focusin', () => {
    paused = true;
  });
  carousel.addEventListener('focusout', () => {
    paused = false;
  });

  if (!reducedMotion && slides.length > 1) {
    // Hydrate secondary slide images cleanly and start auto-play timer once ready
    window.setTimeout(() => {
      hydrateSlides();
      if (progressBar) {
        progressBar.classList.add('is-running');
      }
      timer = window.setInterval(() => {
        if (!paused) {
          showSlide(current + 1);
        }
      }, duration);
    }, 600);
  }
}

// Lightweight IntersectionObserver reveal without synchronous getBoundingClientRect() layout thrash on load
function initScrollReveal() {
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets = document.querySelectorAll(
    '.section-header, .swiss-card, .matrix-table-wrap, .estimator-box, .faq-item, .audit-form, .work-summary-bar'
  );
  if (!targets.length || reduced || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: '0px 0px 100px 0px' }
  );

  targets.forEach((el) => observer.observe(el));
}

function initFooterYear() {
  const year = String(new Date().getFullYear());
  document.querySelectorAll('[data-year]').forEach((el) => {
    if (el.textContent !== year) {
      el.textContent = year;
    }
  });
}

function initNavigation() {
  // Desktop Services Dropdown
  const dropdown = document.querySelector('.nav-dropdown');
  const dropdownBtn = dropdown ? dropdown.querySelector('.nav-dropdown-btn') : null;

  const closeDropdown = () => {
    if (!dropdown || !dropdownBtn) return;
    dropdown.classList.remove('is-open');
    dropdownBtn.setAttribute('aria-expanded', 'false');
  };

  if (dropdown && dropdownBtn) {
    dropdownBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = dropdown.classList.toggle('is-open');
      dropdownBtn.setAttribute('aria-expanded', String(open));
    });

    document.addEventListener('click', (e) => {
      if (!dropdown.contains(e.target)) {
        closeDropdown();
      }
    });
  }

  // Mobile Menu Drawer
  const mobileBtn = document.querySelector('.mobile-menu-btn');
  const drawer = document.getElementById('mobile-drawer');

  const closeDrawer = () => {
    if (!mobileBtn || !drawer) return;
    drawer.classList.remove('is-open');
    mobileBtn.setAttribute('aria-expanded', 'false');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  if (mobileBtn && drawer) {
    mobileBtn.addEventListener('click', () => {
      const open = drawer.classList.toggle('is-open');
      mobileBtn.setAttribute('aria-expanded', String(open));
      drawer.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        closeDrawer();
      });
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 960 && drawer.classList.contains('is-open')) {
        closeDrawer();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDropdown();
      closeDrawer();
    }
  });
}

function initFaqAccordions() {
  document.querySelectorAll('.faq-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      const panel = trigger.nextElementSibling;
      const icon = trigger.querySelector('.faq-icon');

      trigger.setAttribute('aria-expanded', String(!expanded));
      if (panel) panel.hidden = expanded;
      if (icon) icon.textContent = expanded ? '+' : '−';
    });
  });
}

function initDealSection() {
  const countdownEl = document.querySelector('[data-deal-countdown]');
  if (countdownEl) {
    const daysEl = countdownEl.querySelector('[data-cd-days]');
    const hoursEl = countdownEl.querySelector('[data-cd-hours]');
    const minsEl = countdownEl.querySelector('[data-cd-mins]');
    const secsEl = countdownEl.querySelector('[data-cd-secs]');
    const deadlineMs = new Date('2026-12-31T23:59:59+05:30').getTime();

    const updateTimer = () => {
      const diff = Math.max(0, deadlineMs - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      if (daysEl) daysEl.textContent = String(days).padStart(2, '0');
      if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
      if (minsEl) minsEl.textContent = String(mins).padStart(2, '0');
      if (secsEl) secsEl.textContent = String(secs).padStart(2, '0');
    };

    let timerId = null;
    const startDealTick = () => {
      updateTimer();
      if (!timerId) {
        timerId = window.setInterval(updateTimer, 1000);
      }
    };
    if ('IntersectionObserver' in window) {
      // Tick the 1s countdown only while the deal card is near/in viewport to save battery & CPU
      const io = new IntersectionObserver(
        (entries) => {
          const visible = entries.some((entry) => entry.isIntersecting);
          if (visible && !timerId) {
            startDealTick();
          } else if (!visible && timerId) {
            window.clearInterval(timerId);
            timerId = null;
          }
        },
        { rootMargin: '120px 0px' }
      );
      io.observe(countdownEl);
    } else {
      startDealTick();
    }
  }

  // Updates optional context note and focuses Name field when user selects a Year-End Deal card
  document.querySelectorAll('[data-deal-book]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const targetSection = document.getElementById('free-audit');
      const dealNote = btn.getAttribute('data-deal-book');
      if (!targetSection || !dealNote) return;

      e.preventDefault();
      targetSection.querySelectorAll('[data-audit-context]').forEach((el) => {
        el.textContent = dealNote;
        el.hidden = false;
      });
      targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const homeNameEl = document.getElementById('home-name');
      if (homeNameEl) {
        setTimeout(() => homeNameEl.focus({ preventScroll: true }), 400);
      }
    });
  });
}

function initPricingToggle() {
  const buttons = document.querySelectorAll('.billing-btn');
  const prices = document.querySelectorAll('.tier-price');
  const halfTags = document.querySelectorAll('[data-half-monthly]');
  if (!buttons.length || !prices.length) return;

  buttons.forEach((btn) => {
    const isCurrentActive = btn.classList.contains('is-active');
    if (btn.getAttribute('aria-pressed') !== String(isCurrentActive)) {
      btn.setAttribute('aria-pressed', String(isCurrentActive));
    }

    btn.addEventListener('click', () => {
      const mode = btn.dataset.billing;
      buttons.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle('is-active', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });

      prices.forEach((priceEl) => {
        const value = mode === 'quarterly' ? priceEl.dataset.quarterly : priceEl.dataset.monthly;
        const suffix = mode === 'quarterly' ? '/ mo (3-month plan)' : '/ mo';
        priceEl.innerHTML = `${value} <span>${suffix}</span>`;
      });

      halfTags.forEach((tagEl) => {
        const halfText = mode === 'quarterly' ? tagEl.dataset.halfQuarterly : tagEl.dataset.halfMonthly;
        if (halfText) {
          tagEl.textContent = halfText;
        }
      });
    });
  });
}

function initRoiEstimator() {
  const trafficInput = document.getElementById('calc-traffic');
  const cvrInput = document.getElementById('calc-cvr');
  const dealInput = document.getElementById('calc-deal');
  if (!trafficInput || !cvrInput || !dealInput) return;

  const valTraffic = document.getElementById('val-traffic');
  const valCvr = document.getElementById('val-cvr');
  const valDeal = document.getElementById('val-deal');

  const outCurrentLeads = document.getElementById('out-current-leads');
  const outProjLeads = document.getElementById('out-proj-leads');
  const outExtraDeals = document.getElementById('out-extra-deals');
  const outAnnualUpside = document.getElementById('out-annual-upside');

  const update = () => {
    const traffic = Number(trafficInput.value);
    const cvr = Number(cvrInput.value);
    const deal = Number(dealInput.value);

    if (valTraffic) valTraffic.textContent = traffic.toLocaleString('en-IN');
    if (valCvr) valCvr.textContent = `${cvr.toFixed(1)}%`;
    if (valDeal) valDeal.textContent = `₹${deal.toLocaleString('en-IN')}`;

    const currentLeads = Math.round(traffic * (cvr / 100));
    const projectedTraffic = traffic * 1.65; // +65% more search & ad visitors
    const projectedCvr = cvr * 1.4; // +40% better conversion rate
    const projectedLeads = Math.round(projectedTraffic * (projectedCvr / 100));

    const incrementalLeads = Math.max(0, projectedLeads - currentLeads);
    const incrementalDealsPerMo = Math.max(1, Math.round(incrementalLeads * 0.2)); // 20% close rate
    const annualUpside = incrementalDealsPerMo * deal * 12;

    if (outCurrentLeads) outCurrentLeads.textContent = currentLeads.toLocaleString('en-IN');
    if (outProjLeads) outProjLeads.textContent = projectedLeads.toLocaleString('en-IN');
    if (outExtraDeals) outExtraDeals.textContent = `+${incrementalDealsPerMo.toLocaleString('en-IN')}`;
    if (outAnnualUpside) outAnnualUpside.textContent = `₹${annualUpside.toLocaleString('en-IN')}`;
  };

  [trafficInput, cvrInput, dealInput].forEach((input) => {
    input.addEventListener('input', update);
  });
}

function initCaseFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.case-card');
  if (!filterBtns.length || !cards.length) return;

  const categoryAliases = {
    'online-presence': ['online-presence', 'digital-presence', 'web', 'seo'],
    'digital-presence': ['digital-presence', 'online-presence', 'web', 'seo'],
    'customers-sales': ['customers-sales', 'customers-ads', 'marketing', 'seo'],
    'brand-identity': ['brand-identity', 'brand'],
    'easy-operations': ['easy-operations', 'consulting'],
  };

  filterBtns.forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.classList.contains('is-active')));

    btn.addEventListener('click', () => {
      const target = btn.dataset.filter || 'all';
      filterBtns.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle('is-active', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });

      let visibleCount = 0;
      const acceptedTokens = categoryAliases[target] || [target];

      cards.forEach((card) => {
        const categories = (card.dataset.category || '').trim().split(/\s+/).filter(Boolean);
        const match = target === 'all' || categories.some((c) => acceptedTokens.includes(c));
        card.classList.toggle('is-hidden', !match);
        card.classList.remove('is-solo');
        if (match) {
          card.classList.add('is-visible');
          visibleCount += 1;
        }
      });

      if (visibleCount === 1) {
        const soloCard = Array.from(cards).find((c) => !c.classList.contains('is-hidden'));
        if (soloCard) soloCard.classList.add('is-solo');
      }
    });
  });
}

function normalizePillarKey(raw) {
  const cleaned = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/&amp;/g, '&')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ');

  const map = {
    'online presence': 'digital presence',
    'digital presence': 'digital presence',
    'digital foundation & local presence': 'digital presence',
    'website development': 'digital presence',
    'web development': 'digital presence',
    'website': 'digital presence',
    'google business profile': 'digital presence',
    'brand identity': 'brand, posters & reels',
    'brand, posters & reels': 'brand, posters & reels',
    'creative branding': 'brand, posters & reels',
    'branding': 'brand, posters & reels',
    'customers & sales': 'customers & local ads',
    'customers & local ads': 'customers & local ads',
    'customers and sales': 'customers & local ads',
    'customers sales': 'customers & local ads',
    'digital marketing & seo': 'customers & local ads',
    'digital marketing': 'customers & local ads',
    'marketing seo': 'customers & local ads',
    'easy business operations': 'whatsapp, ai & consulting',
    'easy operations': 'whatsapp, ai & consulting',
    'whatsapp, ai & consulting': 'whatsapp, ai & consulting',
    'business consulting': 'whatsapp, ai & consulting',
    'consulting': 'whatsapp, ai & consulting',
  };

  return map[cleaned] || cleaned;
}

// Handles 3-field conversion form (Name, WhatsApp Number, Business Type) with Google Sheet + WhatsApp handoff
function initAuditForms() {
  const params = new URLSearchParams(window.location.search);
  const preTier = params.get('tier');
  const prePillar = params.get('pillar');

  // If linked with ?tier= or ?pillar=, match Business Type or show selected offer note
  if (preTier || prePillar) {
    const contextNote = [preTier, prePillar].filter(Boolean).join(' — ');
    document.querySelectorAll('[data-audit-context]').forEach((el) => {
      el.textContent = `Selected Package / Service: ${contextNote}`;
      el.hidden = false;
    });
  }

  document.querySelectorAll('[data-audit-form]').forEach((form) => {
    const errorBox = form.querySelector('.form-error');
    const wrapper = form.parentElement;
    const successBox = wrapper ? wrapper.querySelector('.form-success') : null;
    const submitBtn = form.querySelector('button[type="submit"]');

    // Clear invalid state when the user edits any input
    form.querySelectorAll('input, select, textarea').forEach((field) => {
      field.addEventListener('input', () => {
        field.removeAttribute('aria-invalid');
      });
      field.addEventListener('change', () => {
        field.removeAttribute('aria-invalid');
      });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (errorBox) {
        errorBox.classList.remove('is-visible');
        errorBox.textContent = '';
      }

      form.querySelectorAll('[aria-invalid="true"]').forEach((el) => {
        el.removeAttribute('aria-invalid');
      });

      const nameEl = form.querySelector('[name="name"]');
      const phoneEl = form.querySelector('[name="phone"]');
      const businessTypeEl = form.querySelector('[name="businessType"]');

      const data = new FormData(form);
      const name = String(data.get('name') || '').trim();
      const phone = String(data.get('phone') || '').trim();
      const businessType = String(data.get('businessType') || '').trim();

      const invalidFields = [];
      let errorMsg = '';

      if (!name && nameEl) invalidFields.push(nameEl);

      const phoneDigits = phone.replace(/\D/g, '').length;
      const phoneValid = Boolean(phone) && phoneDigits >= 10 && phoneDigits <= 15 && !/[a-zA-Z]/.test(phone);
      if (!phoneValid && phoneEl) invalidFields.push(phoneEl);

      if (!businessType && businessTypeEl) invalidFields.push(businessTypeEl);

      if (!name && !phone && !businessType) {
        errorMsg = 'Please enter your Name, WhatsApp Number, and Business Type.';
      } else if (!name) {
        errorMsg = 'Please enter your Name.';
      } else if (!phoneValid) {
        errorMsg = 'Please enter a valid 10-digit WhatsApp Number (for example, +91 95340 60356).';
      } else if (!businessType) {
        errorMsg = 'Please select or enter your Business Type.';
      }

      if (invalidFields.length || errorMsg) {
        invalidFields.forEach((el) => el.setAttribute('aria-invalid', 'true'));
        showFormError(errorBox, errorMsg || 'Please check the highlighted fields and try again.');
        if (invalidFields[0]) {
          invalidFields[0].focus();
        }
        return;
      }

      const originalLabel = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending on WhatsApp...';
      }

      const refCode = `VB-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

      try {
        let savedToSheet = false;

        if (GOOGLE_SHEET_WEBHOOK_URL) {
          const sheetParams = new URLSearchParams({
            refId: refCode,
            name,
            phone,
            businessType,
            sourcePage: window.location.pathname || '/index.html',
          });

          if (GOOGLE_SHEET_WEBHOOK_URL.includes('script.google.com')) {
            await fetch(GOOGLE_SHEET_WEBHOOK_URL, {
              method: 'POST',
              mode: 'no-cors',
              body: sheetParams,
            });
            savedToSheet = true;
          } else {
            const sheetRes = await fetch(GOOGLE_SHEET_WEBHOOK_URL, {
              method: 'POST',
              body: sheetParams,
            });
            if (!sheetRes.ok) {
              throw new Error('Google Sheet webhook returned non-OK status.');
            }
            savedToSheet = true;
          }
        }

        if (FORM_ENDPOINT) {
          const response = await fetch(FORM_ENDPOINT, {
            method: 'POST',
            headers: { Accept: 'application/json' },
            body: data,
          });
          if (!response.ok) {
            throw new Error('Submission service returned an error.');
          }
        }

        if (successBox) {
          const summaryEl = successBox.querySelector('[data-success-summary]');
          const refEl = successBox.querySelector('[data-success-ref]');
          const waHandoffEl = successBox.querySelector('[data-whatsapp-handoff]');
          const emailHandoffEl = successBox.querySelector('[data-email-handoff]');

          if (summaryEl) {
            summaryEl.textContent = savedToSheet
              ? `Dhanyawad ${name}! Your ${businessType} enquiry (${refCode}) is saved. Hum 24 ghante mein WhatsApp par reply karenge.`
              : `Dhanyawad ${name}! Your ${businessType} enquiry (${refCode}) is ready. Tap WhatsApp below — Hum 24 ghante mein WhatsApp par reply karenge.`;
          }
          if (refEl) {
            refEl.textContent = refCode;
          }

          const messageLines = [
            `Hi Vinny Brother, I want a Free Growth Audit.`,
            `Ref ID: ${refCode}`,
            `Name: ${name}`,
            `WhatsApp Number: ${phone}`,
            `Business Type: ${businessType}`,
          ];

          const encodedBody = encodeURIComponent(messageLines.join('\n'));

          if (waHandoffEl) {
            waHandoffEl.setAttribute('href', `https://wa.me/${VB_WHATSAPP_NUMBER}?text=${encodedBody}`);
          }
          if (emailHandoffEl) {
            const subject = encodeURIComponent(`Growth Audit Enquiry [${refCode}] — ${name} (${businessType})`);
            emailHandoffEl.setAttribute('href', `mailto:${VB_EMAIL}?subject=${subject}&body=${encodedBody}`);
          }

          form.hidden = true;
          successBox.classList.add('is-visible');
        }
      } catch (err) {
        showFormError(
          errorBox,
          `We could not send automatically. Please tap WhatsApp (+91 95340 60356) or email ${VB_EMAIL}.`
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalLabel;
        }
      }
    });

    if (successBox) {
      const resetBtn = successBox.querySelector('[data-reset-form]');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          form.reset();
          form.querySelectorAll('[aria-invalid="true"]').forEach((el) => {
            el.removeAttribute('aria-invalid');
          });
          if (errorBox) {
            errorBox.classList.remove('is-visible');
            errorBox.textContent = '';
          }
          form.hidden = false;
          successBox.classList.remove('is-visible');
        });
      }
    }
  });
}

function showFormError(el, message) {
  if (!el) return;
  el.textContent = message;
  el.classList.add('is-visible');
}
