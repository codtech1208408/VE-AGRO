/* ==========================================================================
   VE AGRO INDUSTRIES PRIVATE LIMITED — Interactive Scripts & Animations
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Sticky Header Shadow & Separate Page Navigation
  const header = document.getElementById('siteHeader');
  const scrollProgressBar = document.getElementById('scrollProgressBar');
  const navLinks = document.querySelectorAll('.desktop-nav .nav-link');
  const appPages = document.querySelectorAll('.app-page');
  const pageIds = new Set(Array.from(appPages).map((p) => p.dataset.page));

  function updateHeaderShadow() {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    if (scrollProgressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
      scrollProgressBar.style.width = `${pct}%`;
    }
  }

  window.addEventListener('scroll', updateHeaderShadow, { passive: true });
  updateHeaderShadow();

  function revealActivePageElements(pageEl) {
    if (!pageEl) return;
    const targets = pageEl.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
    targets.forEach((el, idx) => {
      el.classList.remove('is-visible');
      el.style.transitionDelay = `${Math.min(idx * 0.045, 0.35)}s`;
    });
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        targets.forEach((el) => el.classList.add('is-visible'));
      });
    });
  }

  function navigateToPage(rawHash, scrollTargetId = null) {
    const clean = (rawHash || '#home').replace(/^#/, '');
    let targetPage = clean || 'home';
    let innerAnchor = scrollTargetId;

    if (clean === 'bank-loan-support') {
      targetPage = 'services';
      innerAnchor = 'bank-loan-support';
    } else if (!pageIds.has(targetPage)) {
      targetPage = 'home';
    }

    let activePageEl = null;
    appPages.forEach((page) => {
      const isMatch = page.dataset.page === targetPage;
      page.classList.toggle('is-active-page', isMatch);
      if (isMatch) activePageEl = page;
    });

    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('data-section') === targetPage);
    });

    revealActivePageElements(activePageEl);

    if (innerAnchor) {
      setTimeout(() => {
        const el = document.getElementById(innerAnchor);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      e.preventDefault();
      if (window.location.hash !== href) {
        history.pushState(null, '', href);
      }
      navigateToPage(href);
    });
  });

  window.addEventListener('hashchange', () => {
    navigateToPage(window.location.hash);
  });

  navigateToPage(window.location.hash || '#home');

  // 2. Mobile Slide-Out Drawer
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileDrawerBackdrop = document.getElementById('mobileDrawerBackdrop');
  const drawerCloseBtn = document.getElementById('drawerCloseBtn');
  const drawerLinks = document.querySelectorAll('.drawer-link');

  function openDrawer() {
    mobileDrawer.classList.add('open');
    mobileDrawerBackdrop.classList.add('open');
    mobileMenuBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    mobileDrawer.classList.remove('open');
    mobileDrawerBackdrop.classList.remove('open');
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  mobileMenuBtn?.addEventListener('click', openDrawer);
  drawerCloseBtn?.addEventListener('click', closeDrawer);
  mobileDrawerBackdrop?.addEventListener('click', closeDrawer);
  drawerLinks.forEach((link) => link.addEventListener('click', closeDrawer));

  // 3. Hero Carousel
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.hero-dot');
  let activeSlide = 0;
  let slideTimer = null;

  function showSlide(index) {
    activeSlide = (index + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('active', i === activeSlide));
    dots.forEach((d, i) => d.classList.toggle('active', i === activeSlide));
  }

  function startCarousel() {
    stopCarousel();
    slideTimer = setInterval(() => showSlide(activeSlide + 1), 5500);
  }

  function stopCarousel() {
    if (slideTimer) clearInterval(slideTimer);
  }

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      showSlide(Number(dot.dataset.slide));
      startCarousel();
    });
  });

  startCarousel();

  // 4. Scroll Reveal & Stat Counter Animations
  const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  revealEls.forEach((el) => revealObserver.observe(el));

  const counters = document.querySelectorAll('.counter');
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.dataset.target) || 0;
        const duration = 900;
        const startTime = performance.now();

        function step(now) {
          const progress = Math.min((now - startTime) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.round(target * eased);
          if (progress < 1) {
            requestAnimationFrame(step);
          } else {
            el.textContent = target;
          }
        }

        requestAnimationFrame(step);
        counterObserver.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((c) => counterObserver.observe(c));

  // 5. Generic Filter Tabs (Products, Projects, Gallery)
  function setupFilter(tabsContainerId, gridId) {
    const tabsContainer = document.getElementById(tabsContainerId);
    const grid = document.getElementById(gridId);
    if (!tabsContainer || !grid) return;

    const tabs = tabsContainer.querySelectorAll('.filter-tab');
    const items = grid.children;

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const filter = tab.dataset.filter;
        tabs.forEach((t) => t.classList.toggle('active', t === tab));

        Array.from(items).forEach((item) => {
          const categories = (item.dataset.category || '').split(' ');
          const match = filter === 'all' || categories.includes(filter);
          item.classList.toggle('is-filtered-out', !match);
          if (match) {
            item.classList.add('is-visible');
          }
        });
      });
    });
  }

  setupFilter('productFilterTabs', 'productsGrid');
  setupFilter('projectFilterTabs', 'projectsGrid');
  setupFilter('galleryFilterTabs', 'galleryGrid');

  // 6. Info Modal Data & Handlers (Products, Projects, Blogs, Facility Overview)
  const infoModalBackdrop = document.getElementById('infoModalBackdrop');
  const infoModalBody = document.getElementById('infoModalBody');
  const infoModalClose = document.getElementById('infoModalClose');

  function openInfoModal(html) {
    infoModalBody.innerHTML = html;
    infoModalBackdrop.classList.add('open');
    infoModalBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    infoModalBody.querySelectorAll('[data-modal-quote]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const service = btn.getAttribute('data-modal-quote');
        closeInfoModal();
        scrollToEnquiry(service);
      });
    });
  }

  function closeInfoModal() {
    infoModalBackdrop.classList.remove('open');
    infoModalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  infoModalClose?.addEventListener('click', closeInfoModal);
  infoModalBackdrop?.addEventListener('click', (e) => {
    if (e.target === infoModalBackdrop) closeInfoModal();
  });

  const productData = {
    feeding: {
      title: 'Poultry Feeding Systems',
      category: 'Layer & Broiler Poultry Equipment',
      img: 'assets/images/equipment-studio.png',
      desc: 'Automatic feeding equipment engineered for uniform feed distribution, reduced feed wastage, and efficient poultry farm operations.',
      specs: [
        'Suitable for both Layer and Broiler commercial sheds',
        'Durable heavy-duty pans and galvanized feed delivery tubes',
        'Adjustable feed level control for different bird growth stages',
        'Low maintenance drive motors and hopper assemblies'
      ]
    },
    drinking: {
      title: 'Automatic Drinking Systems',
      category: 'Layer & Broiler Poultry Equipment',
      img: 'assets/images/poultry-interior.png',
      desc: 'Clean, closed-line automatic nipple watering and drinking equipment designed to keep litter dry and maintain bird hygiene.',
      specs: [
        '360-degree stainless steel nipple drinkers with drip cups',
        'Precision water pressure regulators and flushing kits',
        'Supports medication dosing and clean water delivery',
        'Available for Broiler floor systems and Layer cages'
      ]
    },
    ventilation: {
      title: 'Exhaust & Ventilation Fans',
      category: 'Air Circulation & Shed Ventilation',
      img: 'assets/images/equipment-studio.png',
      desc: 'High-efficiency air circulation and poultry shed exhaust ventilation solutions for optimal tunnel ventilation and bird comfort.',
      specs: [
        'Corrosion-resistant galvanized housing and shutters',
        'High airflow capacity with low power consumption',
        'Balanced blades for smooth, low-noise operation',
        'Ideal for Environmentally Controlled (EC) poultry sheds'
      ]
    },
    cooling: {
      title: 'Cooling Pad Systems',
      category: 'Temperature Management & Cooling',
      img: 'assets/images/hero-farm.png',
      desc: 'Evaporative cellulose cooling pad systems that lower shed temperatures during peak summer conditions.',
      specs: [
        'High-absorption fluted cellulose cooling pads',
        'Aluminum or PVC perimeter frames with water distribution header',
        'Uniform wetting for maximum evaporative cooling efficiency',
        'Integrates seamlessly with exhaust fans and climate controllers'
      ]
    },
    electrical: {
      title: 'Electrical Control Panels',
      category: 'Poultry Farm Automation & Safety',
      img: 'assets/images/equipment-studio.png',
      desc: 'Custom-built electrical control panels for safe, reliable power distribution across feeding, drinking, lighting, and ventilation equipment.',
      specs: [
        'Overload, phase-failure, and short-circuit protection',
        'Clear indicator lamps and manual/auto changeover switches',
        'Engineered for continuous 24/7 poultry farm operation',
        'Supported by our installation and electrical service team'
      ]
    },
    environmental: {
      title: 'Environmental Control Systems',
      category: 'Automated Climate Control',
      img: 'assets/images/poultry-interior.png',
      desc: 'Smart poultry farm automation controllers that monitor shed temperature and humidity to automatically stage fans and cooling pads.',
      specs: [
        'Digital temperature and humidity sensor integration',
        'Multi-stage fan and cooling pad automation',
        'Alarm alerts for temperature or power variations',
        'Improves bird survival rate and feed conversion efficiency'
      ]
    }
  };

  document.querySelectorAll('.view-product-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = productData[btn.dataset.product];
      if (!p) return;
      openInfoModal(`
        <img src="${p.img}" alt="${p.title}" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-bottom:16px;" />
        <span class="eyebrow-line">${p.category}</span>
        <h2 id="infoModalTitle" style="margin-bottom:10px;">${p.title}</h2>
        <p style="color:#526477;">${p.desc}</p>
        <h4 style="margin:14px 0 8px;">Key Features &amp; Applications</h4>
        <ul style="padding-left:18px;color:#132538;margin-bottom:20px;">
          ${p.specs.map((s) => `<li style="margin-bottom:6px;">${s}</li>`).join('')}
        </ul>
        <button class="btn btn-primary btn-block" data-modal-quote="Poultry Equipment Manufacturing">
          Request Quotation for ${p.title} <i class="fa-solid fa-arrow-right"></i>
        </button>
      `);
    });
  });

  const projectData = {
    proj1: {
      title: 'Turnkey Layer Farm – 1',
      location: 'Andhra Pradesh',
      type: 'Turnkey Layer Project',
      capacity: '1,00,000 Birds',
      img: 'assets/images/hero-farm.png',
      desc: 'Complete turnkey layer poultry farm project covering civil foundation works, structural steel shed construction, automatic feeding & drinking lines, and electrical control panels.'
    },
    proj2: {
      title: 'Broiler Farm – 2',
      location: 'Telangana',
      type: 'Turnkey Broiler Project',
      capacity: '50,000 Birds',
      img: 'assets/images/shed-construction.png',
      desc: 'End-to-end commercial broiler poultry shed construction with structural fabrication, roofing, automatic pan feeding, and nipple drinking systems.'
    },
    proj3: {
      title: 'EC Poultry Farm – 3',
      location: 'Karnataka',
      type: 'Environmentally Controlled (EC) Turnkey Farm',
      capacity: '1,20,000 Birds',
      img: 'assets/images/poultry-interior.png',
      desc: 'High-capacity Environmentally Controlled (EC) poultry farm equipped with exhaust ventilation fans, evaporative cooling pad systems, and automated environmental controllers.'
    }
  };

  document.querySelectorAll('.view-project-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pr = projectData[btn.dataset.project];
      if (!pr) return;
      openInfoModal(`
        <img src="${pr.img}" alt="${pr.title}" style="width:100%;height:220px;object-fit:cover;border-radius:10px;margin-bottom:16px;" />
        <span class="eyebrow-line">${pr.type}</span>
        <h2 id="infoModalTitle" style="margin-bottom:10px;">${pr.title}</h2>
        <p style="margin:0 0 6px;"><strong>Location:</strong> ${pr.location}</p>
        <p style="margin:0 0 12px;"><strong>Capacity:</strong> ${pr.capacity}</p>
        <p style="color:#526477;margin-bottom:20px;">${pr.desc}</p>
        <button class="btn btn-primary btn-block" data-modal-quote="Turnkey Poultry Projects">
          Enquire Similar Project <i class="fa-solid fa-arrow-right"></i>
        </button>
      `);
    });
  });

  const articleData = {
    'modern-farming': {
      title: 'Modern Poultry Farming Techniques',
      date: 'Dec 10, 2026',
      img: 'assets/images/poultry-interior.png',
      body: `
        <p>Modern commercial poultry farming relies on precision equipment, clean water delivery, balanced ventilation, and biosecure shed design to maximize bird health and feed conversion efficiency.</p>
        <p>By upgrading from manual feeding and watering to automatic pan feeding and nipple drinking systems, farms reduce feed wastage, keep shed litter dry, and lower labor requirements.</p>
        <p>At VE AGRO INDUSTRIES PRIVATE LIMITED, we design integrated poultry solutions tailored for both Layer and Broiler operations across Andhra Pradesh, Telangana, and Karnataka.</p>
      `
    },
    'ec-sheds': {
      title: 'Benefits of EC Poultry Sheds',
      date: 'Dec 08, 2026',
      img: 'assets/images/hero-farm.png',
      body: `
        <p>Environmentally Controlled (EC) poultry sheds use insulated roofing, tunnel exhaust ventilation fans, evaporative cooling pads, and automated environmental controllers to maintain ideal indoor temperatures year-round.</p>
        <p>Consistent climate control reduces heat stress during peak summer months, improves flock uniformity, and enables higher stocking density compared to conventional open sheds.</p>
      `
    },
    'bank-loan': {
      title: 'Bank Loan for Poultry Farm — Planning & Documentation Guide',
      date: 'Nov 28, 2026',
      img: 'assets/images/shed-construction.png',
      body: `
        <p>Setting up a commercial poultry farm requires clear project planning, accurate civil construction estimates, and proper equipment quotations.</p>
        <p>VE AGRO INDUSTRIES PRIVATE LIMITED assists entrepreneurs with poultry farm layout planning, civil work technical assistance, equipment selection, and project documentation support for bank loan applications.</p>
        <p><em>Note: Bank loan assistance is provided as guidance and documentation support, not guaranteed loan approval.</em></p>
      `
    }
  };

  document.querySelectorAll('.blog-read-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const art = articleData[btn.dataset.article];
      if (!art) return;
      openInfoModal(`
        <img src="${art.img}" alt="${art.title}" style="width:100%;height:210px;object-fit:cover;border-radius:10px;margin-bottom:16px;" />
        <small style="color:#0e6b2d;font-weight:700;">${art.date}</small>
        <h2 id="infoModalTitle" style="margin:6px 0 12px;">${art.title}</h2>
        <div style="color:#526477;line-height:1.7;">${art.body}</div>
      `);
    });
  });

  const openFacilityBtn = document.getElementById('openFacilityVideoBtn');
  openFacilityBtn?.addEventListener('click', () => {
    openInfoModal(`
      <img src="assets/images/poultry-interior.png" alt="VE AGRO Poultry Infrastructure" style="width:100%;height:240px;object-fit:cover;border-radius:10px;margin-bottom:16px;" />
      <span class="eyebrow-line">VE AGRO INDUSTRIES PVT LTD</span>
      <h2 id="infoModalTitle" style="margin-bottom:10px;">Complete Poultry Infrastructure &amp; Equipment</h2>
      <p style="color:#526477;">
        Formerly <strong>AARKAY ENTERPRISES</strong> and established as <strong>VE AGRO INDUSTRIES PRIVATE LIMITED</strong> in 2026,
        we bring 20+ years of founder experience and 15 completed turnkey projects across Andhra Pradesh, Telangana, and Karnataka.
      </p>
      <button class="btn btn-primary btn-block" data-modal-quote="Turnkey Poultry Projects">
        Get a Project Quote <i class="fa-solid fa-arrow-right"></i>
      </button>
    `);
  });

  // 7. Full-Screen Gallery Lightbox
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  let currentGalleryIndex = 0;

  function openLightbox(index) {
    currentGalleryIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[currentGalleryIndex];
    const img = item.querySelector('img');
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = item.dataset.caption || img.alt;
    lightboxBackdrop.classList.add('open');
    lightboxBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightboxBackdrop.classList.remove('open');
    lightboxBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  galleryItems.forEach((item, idx) => {
    item.addEventListener('click', () => openLightbox(idx));
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxPrev?.addEventListener('click', () => openLightbox(currentGalleryIndex - 1));
  lightboxNext?.addEventListener('click', () => openLightbox(currentGalleryIndex + 1));
  lightboxBackdrop?.addEventListener('click', (e) => {
    if (e.target === lightboxBackdrop) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDrawer();
      closeInfoModal();
      closeLightbox();
    }
    if (lightboxBackdrop.classList.contains('open')) {
      if (e.key === 'ArrowLeft') openLightbox(currentGalleryIndex - 1);
      if (e.key === 'ArrowRight') openLightbox(currentGalleryIndex + 1);
    }
  });

  // 8. Request a Quote Scroll + Form Submission
  const enquiryForm = document.getElementById('enquiryForm');
  const serviceSelect = document.getElementById('requiredService');
  const toastBanner = document.getElementById('toastBanner');

  function showToast(msg) {
    toastBanner.textContent = msg;
    toastBanner.classList.add('show');
    setTimeout(() => toastBanner.classList.remove('show'), 4000);
  }

  function scrollToEnquiry(preselectedService) {
    if (preselectedService && serviceSelect) {
      serviceSelect.value = preselectedService;
    }
    if (window.location.hash !== '#contact') {
      history.pushState(null, '', '#contact');
    }
    navigateToPage('#contact', 'enquiryFormCard');
    setTimeout(() => document.getElementById('fullName')?.focus(), 450);
  }

  document.querySelectorAll('[data-open-quote]').forEach((btn) => {
    btn.addEventListener('click', () => {
      scrollToEnquiry(btn.getAttribute('data-service'));
    });
  });

  enquiryForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!enquiryForm.checkValidity()) {
      enquiryForm.reportValidity();
      return;
    }

    const data = new FormData(enquiryForm);
    const fullName = data.get('fullName');
    const mobile = data.get('mobileNumber');
    const service = data.get('requiredService');
    const farmType = data.get('farmType');
    const location = data.get('projectLocation');
    const capacity = data.get('farmCapacity') || 'Not specified';
    const notes = data.get('additionalReq') || 'None';

    const waMessage = encodeURIComponent(
      `Hello VE AGRO INDUSTRIES PVT LTD,\n` +
      `New Quotation Enquiry:\n` +
      `Name: ${fullName}\n` +
      `Mobile: +91 ${mobile}\n` +
      `Service: ${service}\n` +
      `Farm Type: ${farmType}\n` +
      `Location: ${location}\n` +
      `Capacity: ${capacity}\n` +
      `Details: ${notes}`
    );

    openInfoModal(`
      <div style="text-align:center;padding:10px 0;">
        <div style="width:64px;height:64px;margin:0 auto 14px;border-radius:50%;background:#e8f5ec;color:#0e6b2d;display:flex;align-items:center;justify-content:center;font-size:2rem;">
          <i class="fa-solid fa-check"></i>
        </div>
        <h2 id="infoModalTitle" style="margin-bottom:8px;">Enquiry Submitted!</h2>
        <p style="color:#526477;margin-bottom:18px;">
          Thank you, <strong>${fullName}</strong>. Our team will contact you shortly on <strong>+91 ${mobile}</strong>.
        </p>
        <a
          href="https://wa.me/918074080746?text=${waMessage}"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-whatsapp btn-block"
        >
          <i class="fa-brands fa-whatsapp"></i> Send Details on WhatsApp Now
        </a>
      </div>
    `);

    showToast('Enquiry received! Thank you for contacting VE AGRO INDUSTRIES.');
    enquiryForm.reset();
  });
});
