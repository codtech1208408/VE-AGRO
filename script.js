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

  // 4. Scroll Reveal & Stat Counter Animations
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -16px 0px' }
  );

  function revealActivePageElements(pageEl) {
    if (!pageEl) return;
    const targets = pageEl.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
    targets.forEach((el) => {
      el.classList.remove('is-visible');
      revealObserver.unobserve(el);
    });
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        targets.forEach((el) => revealObserver.observe(el));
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

  document.getElementById('heroPrevBtn')?.addEventListener('click', () => {
    showSlide(activeSlide - 1);
    startCarousel();
  });

  document.getElementById('heroNextBtn')?.addEventListener('click', () => {
    showSlide(activeSlide + 1);
    startCarousel();
  });

  startCarousel();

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
      desc: 'Automatic feeding equipment engineered for uniform feed distribution, reduced feed wastage, and efficient commercial poultry farm operations.',
      specs: [
        'Suitable for both Layer and Broiler commercial sheds',
        'Durable heavy-duty pans and galvanized feed delivery tubes',
        'Adjustable feed level control for different bird growth stages',
        'Low-maintenance drive motors and hopper assemblies'
      ],
      table: [
        ['Equipment Category', 'Automatic Poultry Feeding System'],
        ['Farm Compatibility', 'Layer & Broiler Poultry Sheds'],
        ['Primary Components', 'Feed Hopper, Auger/Delivery Tube, Automatic Feed Pans, Drive Unit'],
        ['Operation Mode', 'Automated Line Distribution with Adjustable Feed Level'],
        ['Installation & Service', 'Turnkey installation and 24/7 after-sales support']
      ],
      operating: 'Designed for continuous daily feeding cycles in open and environmentally controlled (EC) sheds, keeping feed clean and minimizing spillage across the flock.',
      range: [
        { name: 'Automatic Pan Feeder Line', note: 'Uniform broiler & grower feeding', img: 'assets/images/poultry-interior.png' },
        { name: 'Hopper & Drive Assembly', note: 'Reliable automated feed delivery', img: 'assets/images/equipment-studio.png' }
      ],
      related: ['drinking', 'ventilation', 'electrical']
    },
    drinking: {
      title: 'Automatic Drinking Systems',
      category: 'Layer & Broiler Poultry Equipment',
      img: 'assets/images/product-drinking.jpg',
      desc: 'Clean, closed-line automatic nipple watering and drinking equipment designed to keep litter dry and maintain hygienic bird hydration.',
      specs: [
        '360-degree stainless steel nipple drinkers with drip cups',
        'Precision water pressure regulators and flushing kits',
        'Supports medication dosing and clean water delivery',
        'Available for Broiler floor systems and Layer sheds'
      ],
      table: [
        ['Equipment Category', 'Automatic Poultry Drinking System'],
        ['Farm Compatibility', 'Layer & Broiler Poultry Sheds'],
        ['Primary Components', 'Nipple Drinker Line, Drip Cups, Pressure Regulator, Winch Suspension'],
        ['Operation Mode', 'Closed-Line Gravity/Regulated Water Supply'],
        ['Installation & Service', 'Complete shed layout, installation & maintenance']
      ],
      operating: 'Height-adjustable winch suspension lets farm operators raise drinking lines as birds grow, keeping litter dry and reducing water contamination.',
      range: [
        { name: 'Nipple Drinker Line', note: '360-degree hygienic water access', img: 'assets/images/poultry-interior.png' },
        { name: 'Pressure Regulator & Line Kit', note: 'Consistent flow across shed length', img: 'assets/images/equipment-studio.png' }
      ],
      related: ['feeding', 'cooling', 'environmental']
    },
    ventilation: {
      title: 'Exhaust & Ventilation Fans',
      category: 'Air Circulation & Shed Ventilation',
      img: 'assets/images/product-ventilation.jpg',
      desc: 'High-efficiency air circulation and poultry shed exhaust ventilation solutions for optimal tunnel ventilation and bird comfort.',
      specs: [
        'Corrosion-resistant galvanized housing and shutters',
        'High airflow capacity with efficient motor performance',
        'Balanced blades for smooth, low-noise operation',
        'Ideal for Environmentally Controlled (EC) poultry sheds'
      ],
      table: [
        ['Equipment Category', 'Exhaust & Circulation Ventilation'],
        ['Farm Compatibility', 'EC Sheds, Layer & Broiler Farms'],
        ['Primary Components', 'Galvanized Box Frame, Impeller Blades, Shutters, Drive Motor'],
        ['Operation Mode', 'Continuous or Controller-Staged Exhaust'],
        ['Installation & Service', 'End-wall mounting, electrical wiring & service']
      ],
      operating: 'Mounted along shed end-walls to pull fresh air through cooling pads or side inlets, removing heat, moisture, and ammonia buildup.',
      range: [
        { name: 'Box Exhaust Fan', note: 'Tunnel ventilation for EC sheds', img: 'assets/images/equipment-studio.png' },
        { name: 'EC Shed Exhaust Bank', note: 'Multi-fan airflow configuration', img: 'assets/images/hero-farm.png' }
      ],
      related: ['cooling', 'environmental', 'electrical']
    },
    cooling: {
      title: 'Cooling Pad Systems',
      category: 'Temperature Management & Cooling',
      img: 'assets/images/product-cooling.jpg',
      desc: 'Evaporative cellulose cooling pad systems that lower shed temperatures and maintain bird comfort during peak summer conditions.',
      specs: [
        'High-absorption fluted cellulose cooling pads',
        'Perimeter frames with uniform water distribution header',
        'Effective evaporative cooling in hot regional climates',
        'Integrates seamlessly with exhaust fans and climate controllers'
      ],
      table: [
        ['Equipment Category', 'Evaporative Cooling Pad System'],
        ['Farm Compatibility', 'EC Poultry Sheds (Layer & Broiler)'],
        ['Primary Components', 'Cellulose Cooling Pads, Gutter/Frame, Circulation Pump'],
        ['Operation Mode', 'Pump-Driven Evaporative Cooling with Exhaust Airflow'],
        ['Installation & Service', 'Custom shed sizing, plumbing & commissioning']
      ],
      operating: 'Pairs with end-wall exhaust fans to draw warm outside air through wetted cellulose pads, reducing indoor shed temperature naturally.',
      range: [
        { name: 'Cellulose Cooling Pad Wall', note: 'High-efficiency evaporative cooling', img: 'assets/images/hero-farm.png' },
        { name: 'EC Climate Integration', note: 'Paired with exhaust & controllers', img: 'assets/images/poultry-interior.png' }
      ],
      related: ['ventilation', 'environmental', 'drinking']
    },
    electrical: {
      title: 'Electrical Control Panels',
      category: 'Poultry Farm Automation & Safety',
      img: 'assets/images/product-electrical.jpg',
      desc: 'Custom-built electrical control panels for safe, reliable power distribution across feeding, drinking, lighting, and ventilation equipment.',
      specs: [
        'Overload, phase-failure, and short-circuit protection',
        'Clear indicator lamps and manual/auto changeover switches',
        'Engineered for continuous 24/7 poultry farm operation',
        'Supported by our installation and electrical service team'
      ],
      table: [
        ['Equipment Category', 'Electrical Distribution & Control Panel'],
        ['Farm Compatibility', 'Layer, Broiler & EC Poultry Farms'],
        ['Primary Components', 'Main Isolator, Contactors, Relays, Indicators, Wiring'],
        ['Operation Mode', 'Manual / Automated Equipment Switching'],
        ['Installation & Service', 'On-site electrical setup & 24/7 technical support']
      ],
      operating: 'Centralizes power control and equipment protection inside the farm control room for safe daily operation by farm staff.',
      range: [
        { name: 'Main Farm Control Panel', note: 'Dedicated feeder, fan & pump circuits', img: 'assets/images/equipment-studio.png' },
        { name: 'Shed Electrical Integration', note: 'Complete wiring & safety protection', img: 'assets/images/shed-construction.png' }
      ],
      related: ['environmental', 'ventilation', 'feeding']
    },
    environmental: {
      title: 'Environmental Control Systems',
      category: 'Automated Climate Control',
      img: 'assets/images/product-environmental.jpg',
      desc: 'Smart poultry farm automation controllers that monitor shed temperature and humidity to automatically stage fans and cooling pads.',
      specs: [
        'Digital temperature and humidity sensor integration',
        'Multi-stage fan and cooling pad automation',
        'Alert support for temperature or power variations',
        'Supports flock uniformity and feed conversion efficiency'
      ],
      table: [
        ['Equipment Category', 'Automated Environmental Controller'],
        ['Farm Compatibility', 'Environmentally Controlled (EC) Sheds'],
        ['Primary Components', 'Digital Controller Unit, Temp/Humidity Sensors, Stage Outputs'],
        ['Operation Mode', 'Automated Sensor-Based Climate Staging'],
        ['Installation & Service', 'Calibration, commissioning & operator training']
      ],
      operating: 'Continuously reads shed sensors and automatically stages ventilation fans and cooling pumps to maintain target flock comfort.',
      range: [
        { name: 'Digital Climate Controller', note: 'Automated fan & cooling staging', img: 'assets/images/poultry-interior.png' },
        { name: 'EC Shed Automation Suite', note: 'Integrated sensors & electrical panel', img: 'assets/images/hero-farm.png' }
      ],
      related: ['ventilation', 'cooling', 'electrical']
    }
  };

  function renderProductModal(productKey) {
    const p = productData[productKey];
    if (!p) return;

    const waText = encodeURIComponent(
      `Hello VE AGRO INDUSTRIES PVT LTD, I would like a quotation for ${p.title}.`
    );

    openInfoModal(`
      <div class="pd-hero">
        <img src="${p.img}" alt="${p.title}" />
        <div>
          <span class="eyebrow-line">${p.category}</span>
          <h2 id="infoModalTitle" style="margin-bottom:8px;">${p.title}</h2>
          <p style="color:#526477;margin:0;">${p.desc}</p>
        </div>
      </div>

      <div class="pd-section">
        <h4>Key Features &amp; Advantages</h4>
        <ul class="pd-features-grid">
          ${p.specs.map((s) => `<li><i class="fa-solid fa-circle-check"></i><span>${s}</span></li>`).join('')}
        </ul>
      </div>

      <div class="pd-section">
        <h4>Product Range</h4>
        <div class="pd-range-grid">
          ${p.range
            .map(
              (r) => `
            <div class="pd-range-card">
              <img src="${r.img}" alt="${r.name}" />
              <div>
                <strong>${r.name}</strong>
                <span>${r.note}</span>
              </div>
            </div>`
            )
            .join('')}
        </div>
      </div>

      <div class="pd-section">
        <h4>Technical &amp; Application Overview</h4>
        <table class="pd-spec-table">
          <tbody>
            ${p.table.map((row) => `<tr><th>${row[0]}</th><td>${row[1]}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>

      <div class="pd-section">
        <h4>Applications &amp; Operating Information</h4>
        <p style="color:#526477;font-size:0.9rem;margin:0;">${p.operating}</p>
      </div>

      <div class="pd-section">
        <h4>Related Products</h4>
        <div class="pd-related-grid">
          ${p.related
            .map((relKey) => {
              const rp = productData[relKey];
              return `
                <button type="button" class="pd-related-btn" data-related-product="${relKey}">
                  <img src="${rp.img}" alt="${rp.title}" />
                  <span>${rp.title}</span>
                </button>`;
            })
            .join('')}
        </div>
      </div>

      <div class="pd-cta-row">
        <button class="btn btn-primary" data-modal-quote="Poultry Equipment Manufacturing">
          Request a Quote <i class="fa-solid fa-arrow-right"></i>
        </button>
        <a
          href="https://wa.me/918074080746?text=${waText}"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-whatsapp"
        >
          <i class="fa-brands fa-whatsapp"></i> WhatsApp Enquiry
        </a>
      </div>
    `);

    infoModalBody.querySelectorAll('[data-related-product]').forEach((relBtn) => {
      relBtn.addEventListener('click', () => {
        renderProductModal(relBtn.getAttribute('data-related-product'));
      });
    });
  }

  document.querySelectorAll('.view-product-btn').forEach((btn) => {
    btn.addEventListener('click', () => renderProductModal(btn.dataset.product));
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
    },
    proj4: {
      title: 'Jallapalli – 2 Broiler Houses Turnkey Project',
      location: 'Jallapalli, Siddipet Dist',
      type: 'Broiler Turnkey Project',
      capacity: '2 Broiler Houses',
      img: 'assets/images/projects/proj-jallapalli-turnkey.png',
      desc: 'Turnkey execution of 2 commercial broiler poultry houses at Jallapalli, Siddipet District, covering civil works, structural shed fabrication, and equipment setup.'
    },
    proj5: {
      title: 'Y. Sankar Rao Poultry Farm',
      location: 'Jallapalli',
      type: 'Customer Poultry Project',
      capacity: 'Customer: Y. Sankar Rao',
      img: 'assets/images/projects/proj-jallapalli-sankar.png',
      desc: 'Completed poultry farm infrastructure delivered for customer Y. Sankar Rao at Jallapalli.'
    },
    proj6: {
      title: 'Sushant Reddy – 2 Broiler Houses',
      location: 'Kamareddy',
      type: 'Broiler Turnkey Project',
      capacity: '2 Broiler Houses Completed',
      img: 'assets/images/projects/proj-kamareddy-sushant.png',
      desc: '2 commercial broiler houses completed for Sushant Reddy at Kamareddy.'
    },
    proj7: {
      title: 'Eatlaerravalli Construction Project',
      location: 'Eatlaerravalli, Shabad Mandal, Hyderabad (Near Saibaba Temple)',
      type: 'Poultry Farm Construction (Under Construction)',
      capacity: 'Under Construction',
      img: 'assets/images/projects/proj-eatlaerravalli-shabad.png',
      desc: 'Ongoing poultry shed construction near Saibaba Temple at Eatlaerravalli, Shabad Mandal, Hyderabad.'
    },
    proj8: {
      title: 'Satya Sai Dist Construction Work',
      location: 'Satya Sai Dist',
      type: 'Poultry Civil & Shed Construction',
      capacity: 'Construction Work',
      img: 'assets/images/projects/proj-satyasai-1.png',
      desc: 'Poultry farm civil and structural shed construction work in Satya Sai District.'
    },
    proj9: {
      title: 'Kodapaganipalli Project – 1',
      location: 'Kodapaganipalli, Satya Sai Dist',
      type: 'Poultry Construction & Turnkey Work',
      capacity: 'Satya Sai Dist',
      img: 'assets/images/projects/proj-kodapaganipalli-1.png',
      desc: 'Poultry farm construction and site infrastructure execution at Kodapaganipalli, Satya Sai District.'
    },
    proj15: {
      title: 'Kodapaganipalli Project – 2',
      location: 'Kodapaganipalli, Satya Sai Dist',
      type: 'Poultry Construction & Turnkey Work',
      capacity: 'Satya Sai Dist',
      img: 'assets/images/projects/proj-kodapaganipalli-2.png',
      desc: 'Civil and structural poultry shed infrastructure at Kodapaganipalli, Satya Sai District.'
    },
    proj10: {
      title: 'Jallapalli Poultry Farm',
      location: 'Jallapalli',
      type: 'Poultry Farm Project',
      capacity: 'Jallapalli',
      img: 'assets/images/projects/proj-jallapalli-2.png',
      desc: 'Poultry shed infrastructure and farm development at Jallapalli.'
    },
    proj11: {
      title: 'Sai Venkat Poultry – 1',
      location: 'Visakhapatnam',
      type: 'Poultry Farm Project',
      capacity: 'Visakhapatnam',
      img: 'assets/images/projects/proj-saivenkat-1.png',
      desc: 'Poultry farm shed construction delivered for Sai Venkat Poultry at Visakhapatnam.'
    },
    proj16: {
      title: 'Sai Venkat Poultry – 2',
      location: 'Visakhapatnam',
      type: 'Poultry Farm Project',
      capacity: 'Visakhapatnam',
      img: 'assets/images/projects/proj-saivenkat-2.png',
      desc: 'Poultry farm infrastructure delivered for Sai Venkat Poultry at Visakhapatnam.'
    },
    proj12: {
      title: 'Kanaka Durga Poultry',
      location: 'Kanimeraka, Vizianagaram',
      type: 'Poultry Farm Project',
      capacity: 'Vizianagaram',
      img: 'assets/images/projects/proj-kanakadurga.png',
      desc: 'Poultry farm project delivered for Kanaka Durga Poultry at Kanimeraka, Vizianagaram.'
    },
    proj13: {
      title: 'Eatlaerravalli Poultry Farm',
      location: 'Eatlaerravalli, Hyderabad',
      type: 'Poultry Farm Project',
      capacity: 'Hyderabad',
      img: 'assets/images/projects/proj-eatlaerravalli-hyd.png',
      desc: 'Poultry shed construction and equipment installation at Eatlaerravalli, Hyderabad.'
    },
    proj14: {
      title: 'Eatla Erravalli (Nagarguda)',
      location: 'Eatla Erravalli, Nagarguda, Hyderabad',
      type: 'Poultry Farm Project',
      capacity: 'Hyderabad',
      img: 'assets/images/projects/proj-eatlaerravalli-nagarguda.png',
      desc: 'Poultry farm infrastructure project at Eatla Erravalli, Nagarguda, Hyderabad.'
    }
  };

  document.querySelectorAll('.view-project-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pr = projectData[btn.dataset.project];
      if (!pr) return;
      const photoHtml = pr.images
        ? `<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:16px;">
            ${pr.images
              .map(
                (src) =>
                  `<img src="${src}" alt="${pr.title}" style="width:100%;height:240px;object-fit:contain;background:#f1f5f9;border-radius:10px;" />`
              )
              .join('')}
           </div>`
        : `<img src="${pr.img}" alt="${pr.title}" style="width:100%;max-height:320px;object-fit:contain;background:#f1f5f9;border-radius:10px;margin-bottom:16px;" />`;

      openInfoModal(`
        ${photoHtml}
        <span class="eyebrow-line">${pr.type}</span>
        <h2 id="infoModalTitle" style="margin-bottom:10px;">${pr.title}</h2>
        <p style="margin:0 0 6px;"><strong>Location:</strong> ${pr.location}</p>
        <p style="margin:0 0 12px;"><strong>Details:</strong> ${pr.capacity}</p>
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
