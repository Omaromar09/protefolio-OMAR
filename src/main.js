import './styles/editorial.css';
import './styles/intro.css';

import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { translations } from './i18n.js';
import { photos, LANDING_PHOTO_INDEX } from './photosData.js';
import { projects } from './projectsData.js';
import { certificates } from './certificatesData.js';
import { IntroController } from './intro.js';
import { initMagneticButtons } from './magnetic.js';

gsap.registerPlugin(ScrollTrigger);

class EditorialPortfolioApp {
  constructor() {
    this.currentLang = this.getSaved('omar_portfolio_lang_pref', 'ar', ['en', 'ar']);
    this.currentTheme = this.getSaved('omar_portfolio_theme_v2', 'dark', ['dark', 'light']);
    this.photoIndex = LANDING_PHOTO_INDEX;
    this.lenis = null;
    this.intro = null;
    this.mm = null;

    this.init();
  }

  getSaved(key, fallback, allowed) {
    try {
      const urlVal = key.includes('lang') ? new URLSearchParams(window.location.search).get('lang') : null;
      if (urlVal && allowed.includes(urlVal)) return urlVal;
      const val = localStorage.getItem(key);
      if (val && allowed.includes(val)) return val;
    } catch {}
    return fallback;
  }

  save(key, value) {
    try { localStorage.setItem(key, value); } catch {}
  }

  init() {
    this.applyTheme(this.currentTheme);
    this.initLenis();
    this.initHeroPortraitSwitcher();
    this.renderEditorialProjects();
    this.applyLanguage(this.currentLang, false);

    this.intro = new IntroController({
      lang: this.currentLang,
      onHandOff: (immediate = false) => this.runHeroEntrance(immediate),
      onComplete: () => { if (this.lenis) this.lenis.start(); }
    });
    if (this.lenis && !this.intro.isComplete) {
      this.lenis.stop();
    }

    initMagneticButtons();
    this.initCopyButtons();
    this.initWhatsAppComposer();
    this.initIdentityCinema();
    this.initCertLightbox();
    this.initScrollSystems();
    this.bindEvents();

    try {
      if (new URLSearchParams(window.location.search).get('skip') === '1' && this.intro) {
        this.intro.skipToHero(false);
      }
    } catch {}

    window.addEventListener('load', () => ScrollTrigger.refresh());
    document.addEventListener('visibilitychange', () => {
      if (this.lenis) {
        document.hidden ? this.lenis.stop() : (this.intro?.isComplete && this.lenis.start());
      }
    });
  }

  initLenis() {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktopPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    // Use native momentum scrolling on touch/mobile devices to eliminate lag & jitter
    if (prefersReduced || !isDesktopPointer) return;

    this.lenis = new Lenis({
      duration: 1.08,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.9
    });

    this.lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => this.lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  runHeroEntrance(immediate = false) {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (immediate || prefersReduced) {
      gsap.set('#site-nav, #hero .hero-name > span, .hero-photo-switcher, .hero-footer-strip, .hero-portrait-img', {
        opacity: 1, y: 0, clearProps: 'transform'
      });
      return;
    }

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.fromTo('#site-nav', { y: -24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65 }, 0)
      .fromTo('.hero-portrait-img', { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 1.0 }, 0.05)
      .fromTo('#hero .hero-name > span', { y: 64, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.12, duration: 0.85 }, 0.15)
      .fromTo('.hero-photo-switcher', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55 }, 0.45)
      .fromTo('.hero-footer-strip', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65 }, 0.52);
  }

  applyTheme(theme) {
    this.currentTheme = theme;
    this.save('omar_portfolio_theme_v2', theme);
    document.documentElement.setAttribute('data-theme', theme);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.content = theme === 'dark' ? '#09090B' : '#EFECE6';

    this.updateThemeLabels();
  }

  updateThemeLabels() {
    const isEn = this.currentLang === 'en';
    const nextLabel = this.currentTheme === 'dark'
      ? (isEn ? 'Light' : 'فاتح')
      : (isEn ? 'Dark' : 'داكن');
    const btnLabel = document.getElementById('theme-toggle-label');
    const mobileBtn = document.getElementById('mobile-theme-btn');
    if (btnLabel) btnLabel.textContent = nextLabel;
    if (mobileBtn) mobileBtn.textContent = nextLabel;
  }

  initHeroPortraitSwitcher() {
    const prevBtn = document.getElementById('wheel-btn-prev');
    const nextBtn = document.getElementById('wheel-btn-next');
    const dotsWrap = document.getElementById('hero-sw-dots');

    if (dotsWrap) {
      dotsWrap.innerHTML = photos.map((_, i) => `
        <button type="button" class="hero-sw-dot ${i === this.photoIndex ? 'is-active' : ''}" data-photo-idx="${i}" aria-label="Photo ${i + 1}"></button>
      `).join('');
      dotsWrap.querySelectorAll('.hero-sw-dot').forEach((d) => {
        d.addEventListener('click', () => {
          const idx = parseInt(d.getAttribute('data-photo-idx'), 10);
          if (!isNaN(idx)) this.setHeroPhoto(idx);
        });
      });
    }

    if (prevBtn) prevBtn.addEventListener('click', () => this.setHeroPhoto((this.photoIndex - 1 + photos.length) % photos.length));
    if (nextBtn) nextBtn.addEventListener('click', () => this.setHeroPhoto((this.photoIndex + 1) % photos.length));
    this.setHeroPhoto(this.photoIndex, false);
  }

  setHeroPhoto(idx, animate = true) {
    this.photoIndex = idx;
    const p = photos[idx];
    const img = document.getElementById('hero-card-img');
    const counter = document.getElementById('wheel-counter-text');
    if (counter) counter.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(photos.length).padStart(2, '0')}`;

    document.querySelectorAll('.hero-sw-dot').forEach((d, i) => d.classList.toggle('is-active', i === idx));

    if (img && p) {
      const swap = () => {
        img.src = p.src;
        img.style.objectFit = 'cover';
        img.style.objectPosition = p.focalPoint;
        img.alt = this.currentLang === 'en' ? p.altEn : p.altAr;
      };
      if (animate) {
        gsap.to(img, {
          opacity: 0.25, duration: 0.2,
          onComplete: () => { swap(); gsap.to(img, { opacity: 1, duration: 0.45, ease: 'power2.out' }); }
        });
      } else swap();
    }
  }

  renderEditorialProjects() {
    const root = document.getElementById('projects-editorial-root');
    if (!root) return;
    const lang = this.currentLang;
    const isEn = lang === 'en';

    root.innerHTML = projects.map((project, idx) => {
      const title = project.title[lang] || project.title.en;
      const category = project.category[lang] || project.category.en;
      const desc = project.description[lang] || project.description.en;
      const tags = project.highlights?.[lang] || project.highlights?.en || [];
      const cta = project.ctaLabel?.[lang] || null;
      const hasLink = Boolean(project.link);
      const badge = project.badge ? `<span class="proj-demo-badge" dir="ltr">${project.badge}</span>` : '';
      const mediaBadge = project.badge ? `<span class="proj-media-badge" dir="ltr">${project.badge}</span>` : '';
      const isReversed = idx % 2 === 1;

      const mediaInner = project.image
        ? `${mediaBadge}<img src="${project.image}" data-fallback="${project.imageFallback || ''}" alt="${title}" loading="lazy" decoding="async" />`
        : `${mediaBadge}
           <div class="proj-media-placeholder">
             <span class="proj-ph-title" dir="ltr">${project.placeholderTitle || title}</span>
             <span class="proj-ph-sub">${project.placeholderSub?.[lang] || project.placeholderSub?.en || ''}</span>
             ${project.placeholderHost ? `<span class="proj-ph-host" dir="ltr">${project.placeholderHost} ↗</span>` : ''}
           </div>`;

      const mediaBlock = hasLink
        ? `<a href="${project.link}" target="_blank" rel="noopener noreferrer" class="proj-media" aria-label="${title}">
             ${mediaInner}
           </a>`
        : `<div class="proj-media">
             ${mediaInner}
           </div>`;

      const sizeBadge = project.fileSize
        ? `<span class="proj-file-size" dir="ltr">${project.fileSize}</span>`
        : '';

      const actionsBlock = hasLink && cta
        ? `<div class="proj-actions">
             <a href="${project.link}" target="_blank" rel="noopener noreferrer" class="ed-btn-solid" data-magnetic>${cta} ↗</a>
             ${sizeBadge}
           </div>`
        : '';

      return `
        <div class="proj-deck-item" style="--deck-i: ${idx};">
          <article class="proj-card" style="--proj-glow: ${project.glowColor || 'rgba(234, 170, 0, 0.16)'};">
            <div class="proj-card-spotlight" aria-hidden="true"></div>
            <div class="proj-spread ${isReversed ? 'is-reversed' : ''}">
              ${mediaBlock}
              <div class="proj-info">
                <div class="proj-meta">
                  <span class="proj-num">${project.number} / ${String(projects.length).padStart(2, '0')}</span>
                  <span>—</span>
                  <span>${category}</span>
                  ${badge}
                </div>
                <h3 class="proj-title">${title}</h3>
                <p class="proj-desc">${desc}</p>
                ${tags.length ? `<div class="proj-tags">${tags.map((t) => `<span>${t}</span>`).join('')}</div>` : ''}
                ${actionsBlock}
              </div>
            </div>
          </article>
        </div>
      `;
    }).join('');

    if (window.matchMedia('(hover: hover)').matches) {
      root.querySelectorAll('.proj-card').forEach((card) => {
        card.addEventListener('pointermove', (e) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
          card.style.setProperty('--my', `${((e.clientY - rect.top) / rect.height) * 100}%`);
        });
      });
    }
  }

  renderCertificates() {
    const root = document.getElementById('certs-folio-root');
    if (!root) return;
    const lang = this.currentLang;
    const isEn = lang === 'en';

    root.innerHTML = certificates.map((cert, idx) => {
      const title = cert.title[lang] || cert.title.en;
      const type = cert.type[lang] || cert.type.en;
      const date = cert.date[lang] || cert.date.en;
      const courseLabel = cert.courseCountLabel[lang] || cert.courseCountLabel.en;
      const caption = cert.caption[lang] || cert.caption.en;
      const signatory = cert.signatory ? (cert.signatory[lang] || cert.signatory.en) : null;
      const isFlipped = idx % 2 === 1;
      const zoomText = isEn ? 'Inspect certificate ↗' : 'تكبير الشهادة ↗';
      const drawerToggleLabel = isEn
        ? `View syllabus (${cert.courseCount} courses)`
        : `استعراض المواد (${courseLabel})`;

      const coursesHtml = cert.courses.map((course, ci) => `
        <li class="cert-course-item">
          <span class="cert-course-num" dir="ltr">${String(ci + 1).padStart(2, '0')}</span>
          <span class="cert-course-name" dir="ltr">${course}</span>
        </li>
      `).join('');

      return `
        <article class="cert-folio ${isFlipped ? 'is-flipped' : ''}" data-cert-id="${cert.id}" style="--cert-i: ${idx}; --cert-accent: ${cert.accent}; --cert-rgb: ${cert.accentRgb};">
          <div class="cert-plate-col">
            <button type="button" class="cert-plate-frame" data-cert-open="${cert.id}" aria-label="${title} — ${zoomText}">
              <span class="cert-corner tl" aria-hidden="true"></span>
              <span class="cert-corner tr" aria-hidden="true"></span>
              <span class="cert-corner bl" aria-hidden="true"></span>
              <span class="cert-corner br" aria-hidden="true"></span>
              <div class="cert-plate-mat">
                <img src="${cert.image}" alt="${title}" loading="lazy" decoding="async" />
              </div>
              <div class="cert-foil-sheen" aria-hidden="true"></div>
              <span class="cert-zoom-pill">${zoomText}</span>
            </button>
          </div>

          <div class="cert-info-col">
            <div class="cert-meta-strip">
              <span class="cert-index" dir="ltr">${cert.number} / ${String(certificates.length).padStart(2, '0')}</span>
              <span class="cert-sep" aria-hidden="true">•</span>
              <span class="cert-issuer-tag" dir="ltr">${cert.issuer} × ${cert.platform}</span>
              <span class="cert-course-pill">${courseLabel}</span>
            </div>

            <h3 class="cert-title">${title}</h3>

            <div class="cert-details-row">
              <span class="cert-detail-chip">${type}</span>
              <span class="cert-detail-date">${date}</span>
            </div>

            <p class="cert-caption">${caption}</p>

            ${signatory ? `<p class="cert-signatory">${signatory}</p>` : ''}

            <div class="cert-curriculum-wrap">
              <button type="button" class="cert-curriculum-toggle" aria-expanded="false" aria-controls="cert-courses-${cert.id}">
                <span>${drawerToggleLabel}</span>
                <svg class="cert-chevron" viewBox="0 0 24 24" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </button>
              <div class="cert-curriculum-panel" id="cert-courses-${cert.id}" aria-hidden="true">
                <ol class="cert-course-list">
                  ${coursesHtml}
                </ol>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');

    // Wire curriculum accordion toggles
    root.querySelectorAll('.cert-curriculum-toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        const panel = btn.nextElementSibling;
        btn.setAttribute('aria-expanded', String(!expanded));
        btn.classList.toggle('is-open', !expanded);
        if (panel) {
          panel.classList.toggle('is-open', !expanded);
          panel.setAttribute('aria-hidden', String(expanded));
        }
        setTimeout(() => ScrollTrigger.refresh(), 360);
      });
    });

    // Wire Lightbox triggers
    root.querySelectorAll('[data-cert-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const certId = btn.getAttribute('data-cert-open');
        const cert = certificates.find((c) => c.id === certId);
        if (cert && this.openCertLightbox) this.openCertLightbox(cert);
      });
    });

    // Subtle 3D tilt + specular foil sheen (pointer-fine devices only)
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.querySelectorAll('.cert-plate-frame').forEach((frame) => {
        frame.addEventListener('pointermove', (e) => {
          const rect = frame.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width;
          const py = (e.clientY - rect.top) / rect.height;
          const ry = (px - 0.5) * 9;
          const rx = (0.5 - py) * 7;
          frame.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
          frame.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
          frame.style.setProperty('--fx', `${(px * 100).toFixed(1)}%`);
          frame.style.setProperty('--fy', `${(py * 100).toFixed(1)}%`);
        });
        frame.addEventListener('pointerleave', () => {
          frame.style.setProperty('--rx', '0deg');
          frame.style.setProperty('--ry', '0deg');
        });
      });
    }
  }

  initCertLightbox() {
    const lb = document.getElementById('cert-lightbox');
    const backdrop = document.getElementById('cert-lb-backdrop');
    const closeBtn = document.getElementById('cert-lb-close');
    const imgEl = document.getElementById('cert-lb-img');
    const kickerEl = document.getElementById('cert-lb-kicker');
    const titleEl = document.getElementById('cert-lb-title');
    const captionEl = document.getElementById('cert-lb-caption');
    if (!lb) return;

    let isOpen = false;
    const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.openCertLightbox = (cert) => {
      if (!cert) return;
      const lang = this.currentLang;
      if (imgEl) {
        imgEl.src = cert.image;
        imgEl.alt = cert.title[lang] || cert.title.en;
      }
      if (kickerEl) kickerEl.textContent = `${cert.issuer} × ${cert.platform} • ${cert.date[lang] || cert.date.en} • ${cert.courseCountLabel[lang] || cert.courseCountLabel.en}`;
      if (titleEl) titleEl.textContent = cert.title[lang] || cert.title.en;
      if (captionEl) captionEl.textContent = cert.caption[lang] || cert.caption.en;

      isOpen = true;
      lb.classList.add('is-open');
      lb.setAttribute('aria-hidden', 'false');
      document.documentElement.classList.add('is-cinema-open');
      if (this.lenis) this.lenis.stop();

      if (prefersReduced()) {
        gsap.set(lb, { opacity: 1 });
        return;
      }
      gsap.fromTo(lb, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power2.out' });
      gsap.fromTo('.cert-lb-frame', { scale: 0.94, y: 18 }, { scale: 1, y: 0, duration: 0.45, ease: 'power3.out' });
    };

    const closeLb = () => {
      if (!isOpen) return;
      isOpen = false;
      const done = () => {
        lb.classList.remove('is-open');
        lb.setAttribute('aria-hidden', 'true');
        document.documentElement.classList.remove('is-cinema-open');
        if (this.lenis && this.intro?.isComplete !== false) this.lenis.start();
      };
      if (prefersReduced()) {
        gsap.set(lb, { opacity: 0 });
        done();
        return;
      }
      gsap.to(lb, { opacity: 0, duration: 0.24, ease: 'power2.in', onComplete: done });
    };

    closeBtn?.addEventListener('click', closeLb);
    backdrop?.addEventListener('click', closeLb);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) closeLb();
    });
  }

  wrapDisplayHeadings() {
    ['services-title', 'certs-title', 'contact-title'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const nodes = Array.from(el.childNodes);
      const wrapWord = (word, isEm) => {
        if (!word) return '';
        return `<span class="word-mask"><span class="word-mask-inner">${isEm ? `<em>${word}</em>` : word}</span></span>`;
      };
      const rebuilt = nodes.map((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          return node.textContent.trim().split(/\s+/).filter(Boolean).map((w) => wrapWord(w, false)).join(' ');
        }
        if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'EM') {
          return node.textContent.trim().split(/\s+/).filter(Boolean).map((w) => wrapWord(w, true)).join(' ');
        }
        return node.outerHTML || '';
      }).filter(Boolean).join(' ');
      el.innerHTML = rebuilt;
    });
  }

  initScrollSystems() {
    if (this.mm) this.mm.revert();
    this.mm = gsap.matchMedia();

    const progressBar = document.getElementById('ed-progress');
    const header = document.getElementById('site-nav');
    const bgSlides = Array.from(document.querySelectorAll('.cinema-bg-slide'));
    const sections = Array.from(document.querySelectorAll('[data-bg-trigger]'));
    const dockItems = Array.from(document.querySelectorAll('.dock-item'));
    const dock = document.getElementById('floating-dock');

    let lastScrollY = window.scrollY || 0;
    let scrollingDownHidden = false;
    const footerEl = document.querySelector('.ed-footer');
    const contactEl = document.getElementById('contact');

    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop;
      const delta = y - lastScrollY;
      lastScrollY = y;

      if (delta > 7) scrollingDownHidden = true;
      else if (delta < -7) scrollingDownHidden = false;

      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (progressBar) progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, y / max))})`;
      if (header) header.classList.toggle('is-scrolled', y > 40);

      const inHero = y < window.innerHeight * 0.65;
      const contactVisible = contactEl
        ? contactEl.getBoundingClientRect().top < window.innerHeight
        : false;
      const nearFooter = footerEl
        ? footerEl.getBoundingClientRect().top < window.innerHeight
        : (y + window.innerHeight >= document.documentElement.scrollHeight - 180);
      if (dock) {
        dock.classList.toggle('is-hidden', inHero || contactVisible || nearFooter || scrollingDownHidden);
      }

      const probe = window.innerHeight * 0.45;
      let activeSec = 'hero';
      for (const sec of sections) {
        if (sec.getBoundingClientRect().top <= probe) {
          activeSec = sec.getAttribute('data-bg-trigger');
        }
      }
      bgSlides.forEach((slide) => {
        slide.classList.toggle('is-active', slide.getAttribute('data-bg-section') === activeSec);
      });
      dockItems.forEach((item) => {
        item.classList.toggle('is-active', item.getAttribute('data-nav') === activeSec);
      });
    };

    if (this._onScroll) window.removeEventListener('scroll', this._onScroll);
    this._onScroll = onScroll;
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const storyEl = document.getElementById('about-statement');
    if (storyEl) {
      const text = storyEl.textContent.trim().replace(/\s+/g, ' ');
      storyEl.innerHTML = text.split(' ').map((w) => `<span class="story-word">${w}</span>`).join(' ');
      const words = Array.from(storyEl.querySelectorAll('.story-word'));

      this.mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Lightweight GPU-composited container reveal for non-sticky sections
        gsap.utils.toArray('.ed-section:not(#work):not(#certificates)').forEach((section) => {
          const container = section.querySelector('.ed-container');
          if (!container) return;

          gsap.fromTo(container,
            { y: 36, opacity: 0.25 },
            {
              y: 0, opacity: 1, ease: 'power2.out',
              scrollTrigger: { trigger: section, start: 'top 92%', end: 'top 36%', scrub: 0.35 }
            }
          );
        });

        // Masked Stagger Word Reveal for Display Headings
        ['#services-title', '#certs-title', '#contact-title'].forEach((sel) => {
          const heading = document.querySelector(sel);
          const inners = heading?.querySelectorAll('.word-mask-inner');
          if (heading && inners?.length) {
            gsap.fromTo(inners,
              { yPercent: 118, opacity: 0 },
              {
                yPercent: 0, opacity: 1, duration: 0.72, stagger: 0.06, ease: 'power3.out',
                scrollTrigger: { trigger: heading, start: 'top 86%', once: true }
              }
            );
          }
        });

        ScrollTrigger.create({
          trigger: '#about',
          start: 'top 72%',
          end: 'center 42%',
          scrub: 0.4,
          onUpdate: (self) => {
            const p = self.progress;
            words.forEach((w, idx) => {
              const s = (idx / words.length) * 0.85;
              const local = Math.max(0, Math.min(1, (p - s) / 0.16));
              w.style.opacity = String(0.2 + local * 0.8);
            });
          }
        });

        gsap.utils.toArray('.pillar-row').forEach((row, i) => {
          gsap.from(row, {
            y: 34, opacity: 0, duration: 0.7, delay: i * 0.08, ease: 'power3.out',
            scrollTrigger: {
              trigger: row,
              start: 'top 84%',
              once: true,
              onEnter: () => row.classList.add('is-revealed')
            }
          });
        });

        // Sticky Stacked Deck Scroll-Depth for Projects (Desktop & Mobile!)
        const isMobile = window.matchMedia('(max-width: 900px)').matches;
        const deckScale = isMobile ? 0.955 : 0.935;
        const deckOpacity = isMobile ? 0.88 : 0.82;

        const deckItems = gsap.utils.toArray('.proj-deck-item');
        deckItems.forEach((item, idx) => {
          if (idx >= deckItems.length - 1) return;
          const card = item.querySelector('.proj-card');
          const nextItem = deckItems[idx + 1];
          if (!card || !nextItem) return;

          gsap.fromTo(card,
            { scale: 1, opacity: 1 },
            {
              scale: deckScale,
              opacity: deckOpacity,
              ease: 'none',
              scrollTrigger: {
                trigger: nextItem,
                start: 'top 90%',
                end: 'top 24%',
                scrub: 0.25
              }
            }
          );
        });

        // Sticky Stacked Deck Scroll-Depth for Accredited Certificates (Desktop & Mobile!)
        const certFolios = gsap.utils.toArray('.cert-folio');
        certFolios.forEach((folio, idx) => {
          if (idx >= certFolios.length - 1) return;
          const nextFolio = certFolios[idx + 1];
          if (!nextFolio) return;

          gsap.fromTo(folio,
            { scale: 1, opacity: 1 },
            {
              scale: isMobile ? 0.96 : 0.945,
              opacity: isMobile ? 0.88 : 0.84,
              ease: 'none',
              scrollTrigger: {
                trigger: nextFolio,
                start: 'top 90%',
                end: 'top 26%',
                scrub: 0.25
              }
            }
          );
        });
      });

      // Heavy clipPath scrub only on desktop
      this.mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray('.ed-section:not(#work):not(#certificates)').forEach((section) => {
          gsap.fromTo(section,
            { clipPath: 'inset(5% 0% 0% 0%)' },
            {
              clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out',
              scrollTrigger: { trigger: section, start: 'top 98%', end: 'top 25%', scrub: 0.55 }
            }
          );
        });
      });

      this.mm.add('(prefers-reduced-motion: reduce)', () => {
        words.forEach((w) => { w.style.opacity = '1'; });
        document.querySelectorAll('.pillar-row').forEach((r) => r.classList.add('is-revealed'));
      });
    }
  }

  applyLanguage(lang, refresh = true) {
    this.currentLang = lang;
    this.save('omar_portfolio_lang_pref', lang);
    const isEn = lang === 'en';
    const t = translations[lang];

    document.documentElement.lang = lang;
    document.documentElement.dir = isEn ? 'ltr' : 'rtl';
    document.title = t.meta.title;

    const setText = (id, text) => { const el = document.getElementById(id); if (el && text !== undefined) el.textContent = text; };
    const setHtml = (id, html) => { const el = document.getElementById(id); if (el && html !== undefined) el.innerHTML = html; };

    setText('intro-line1-prefix', t.intro.headlineLine1Prefix);
    setText('intro-line1-suffix', t.intro.headlineLine1Suffix);
    setText('intro-line2-suffix', t.intro.headlineLine2Suffix);
    const rollerItems = document.querySelectorAll('#intro-roller-track .intro-roller-item');
    t.intro.rotatingWords.forEach((w, i) => { if (rollerItems[i]) rollerItems[i].textContent = w; });
    setText('intro-meet-l1', t.intro.meetOmarLine1);
    setHtml('intro-meet-l2', `${t.intro.meetOmarLine2.replace(/\.$/, '')}<span class="highlight-dot">.</span>`);

    setText('nav-brand-text', t.nav.brand);
    setText('nav-role-text', isEn ? 'Web Developer' : 'مطور مواقع ويب');
    setText('header-status-text', isEn ? 'Available for Work' : 'متاح للتعاون');
    setText('lang-toggle-btn', t.nav.langToggle);
    setText('mobile-lang-btn', t.nav.langToggle);
    this.updateThemeLabels();
    const avatarEl = document.querySelector('.ed-avatar');
    if (avatarEl) avatarEl.alt = isEn ? 'Omar Mohamed' : 'عمر محمد';

    setText('drw-about', isEn ? 'My Story' : 'حكايتي');
    setText('drw-services', isEn ? 'My Craft' : 'صنعتي');
    setText('drw-work', isEn ? 'Projects' : 'مشاريعي');
    setText('drw-certs', isEn ? 'Certificates' : 'شهادات معتمدة');
    setText('drw-contact', isEn ? 'Contact' : 'تواصل معايا');

    setText('hero-l1', isEn ? 'OMAR' : 'عمر');
    setText('hero-l2', isEn ? 'MOHAMED' : 'محمد');
    setText('hero-calm-lead', isEn
      ? 'Designing and building clean, intuitive websites with fast performance, smooth motion, and refined detail.'
      : 'بصمم وببرمج مواقع ويب نظيفة ومريحة في الاستخدام، بأداء سريع وحركة ناعمة وتفاصيل واضحة.');
    setText('hero-cta-work-text', isEn ? 'Explore Projects ↗' : 'شوف المشاريع ↗');
    setText('hero-cta-contact-text', isEn ? 'Contact Me' : 'تواصل معايا');
    setText('hero-meta-work', isEn ? 'Work Studio' : 'استوديو العمل');
    setText('hero-meta-studio-link', isEn
      ? 'Explore studio work on 7P Studio ↗'
      : 'شوف أعمال الاستوديو على 7P Studio ↗');

    setText('about-kicker', isEn ? 'MY STORY' : 'حكايتي');
    setText('about-statement', isEn
      ? 'I’m Omar Mohamed — a web designer and front-end developer in Egypt building clean, intuitive digital experiences with fast performance and smooth motion across screens.'
      : 'أنا عمر محمد — مصمم ومطور واجهات ويب في مصر، ببني تجارب رقمية نظيفة ومريحة في الاستخدام بأداء سريع وحركة ناعمة على مختلف الشاشات.');
    setText('story-l1', isEn ? 'WHAT I DO' : 'بعمل إيه');
    setText('story-p1', isEn
      ? 'I connect interface design in Figma with clean, fast front-end code — clear visual hierarchy, responsive layouts, and smooth motion.'
      : 'بربط بين تصميم الواجهات وتجربة المستخدم وبين كود نظيف بأداء سريع — تسلسل بصري واضح، تصميم متجاوب، وحركة ناعمة.');
    setText('story-l2', isEn ? 'WHAT I WORK ON' : 'بشتغل على إيه');
    setHtml('story-p2', isEn
      ? 'Alongside personal apps and web experiments, I build business websites and online stores with Eng. Mostafa Gad at <a href="https://7pstudio.tech" target="_blank" rel="noopener noreferrer" class="studio-inline-link">7P Studio</a>.'
      : 'بجانب مشاريعي وتجاربي الشخصية، بشتغل على مواقع شركات ومتاجر إلكترونية مع بشمهندس مصطفى جاد في <a href="https://7pstudio.tech" target="_blank" rel="noopener noreferrer" class="studio-inline-link">7P Studio</a>.');
    setText('story-l3', isEn ? 'WHAT TO EXPECT' : 'تتوقع إيه من شغلي');
    setText('story-p3', isEn
      ? 'Thoughtful interfaces free of clutter, fast performance, smooth scrolling, and responsive layouts built with real attention to detail.'
      : 'واجهات مدروسة بدون زحمة، أداء سريع، حركة وتجربة تمرير ناعمة، وتنفيذ متجاوب فيه اهتمام بالتفاصيل.');

    setText('services-kicker', isEn ? 'MY CRAFT' : 'صنعتي');
    setHtml('services-title', isEn
      ? 'Three things I pour <em>all my energy into.</em>'
      : 'ثلاث حاجات بحط <em>فيهم كل تركيزي.</em>');
    [0, 1, 2].forEach((i) => {
      const item = t.services.items[i];
      if (!item) return;
      setText(`service-${i + 1}-title`, item.title);
      setText(`service-${i + 1}-desc`, item.desc);
      const tags = document.getElementById(`service-${i + 1}-tags`);
      if (tags && item.tags) tags.innerHTML = item.tags.map((tag) => `<span>${tag}</span>`).join('');
    });

    setText('work-kicker', isEn ? 'PROJECTS' : 'مشاريعي');
    setHtml('work-title', isEn
      ? 'Selected projects & <em>work.</em>'
      : 'مشاريع وأعمال <em>مختارة.</em>');
    this.renderEditorialProjects();

    setText('certs-kicker', isEn ? 'CREDENTIALS' : 'الاعتمادات');
    setHtml('certs-title', isEn
      ? 'Accredited <em>certificates.</em>'
      : 'شهادات <em>معتمدة.</em>');
    setText('certs-lead', isEn
      ? 'Verified professional programs and specializations from Meta and Google via Coursera — click any certificate to inspect it up close or browse the full syllabus.'
      : 'برامج مهنية وتخصصات موثّقة من Meta وGoogle عبر Coursera — اضغط على أي شهادة لتكبيرها واستعراض كامل المواد التي درستها.');
    this.renderCertificates();

    setText('contact-kicker', t.contact.tag);
    setHtml('contact-title', isEn ? "Let’s <em>talk.</em>" : 'خلّينا <em>نتكلم.</em>');
    this.wrapDisplayHeadings();
    setText('contact-subtitle', t.contact.subtitle);
    setText('contact-wa-label', t.contact.whatsappLabel);
    setText('contact-email-label', t.contact.emailLabel);
    setText('contact-insta-label', t.contact.instaLabel);
    setText('contact-linkedin-label', t.contact.linkedinLabel);
    setText('contact-wa-btn', `${t.contact.chatBtn} ↗`);
    setText('contact-mail-btn', `${t.contact.mailBtn} ↗`);
    setText('contact-insta-btn', `${t.contact.profileBtn} ↗`);
    setText('contact-linkedin-btn', `${t.contact.linkedinBtn} ↗`);

    setText('dock-lbl-story', t.dock.story);
    setText('dock-lbl-craft', t.dock.craft);
    setText('dock-lbl-projects', t.dock.projects);
    setText('dock-lbl-certs', t.dock.certificates);
    setText('dock-lbl-contact', t.dock.contact);
    setText('wa-form-kicker', isEn ? 'INSTANT WHATSAPP MESSAGE' : 'رسالة فورية للواتساب');
    setText('wa-form-note', isEn
      ? 'Opens directly in WhatsApp — no form data is stored here.'
      : 'تُفتح الرسالة مباشرة في واتساب — لا يتم تخزين أي بيانات هنا.');
    setText('wa-lbl-name', isEn ? 'Your Name' : 'الاسم');
    setText('wa-lbl-type', isEn ? 'Project Type' : 'نوع المشروع');
    setText('wa-lbl-msg', isEn ? 'Project Details' : 'تفاصيل الفكرة');
    setText('wa-submit-text', isEn ? 'Send via WhatsApp ↗' : 'ابعت الرسالة ع الواتساب ↗');
    const inName = document.getElementById('wa-input-name');
    const inType = document.getElementById('wa-input-type');
    const inMsg = document.getElementById('wa-input-msg');
    if (inName) inName.placeholder = isEn ? 'Enter your name' : 'اسمك الكريم';
    if (inType) inType.placeholder = isEn ? 'E-commerce store, landing page, app...' : 'متجر إلكتروني، موقع شركة، تطبيق...';
    if (inMsg) inMsg.placeholder = isEn ? 'Share a quick note about your idea...' : 'احكيلي باختصار عن فكرتك...';
    setText('footer-rights', t.footer.copy);
    setText('footer-back-to-top-text', t.footer.backToTop);
    setText('footer-wordmark-text', isEn ? 'OMAR MOHAMED' : 'عمر محمد');

    // Sync Cinematic Identity Spotlight copy
    setText('ic-status-text', isEn ? 'Available for Work' : 'متاح للتعاون');
    setText('ic-name-text', isEn ? 'OMAR MOHAMED' : 'عمر محمد');
    setText('ic-role-text', isEn ? 'Web Developer' : 'مطور مواقع ويب');
    setText('ic-bio-text', isEn
      ? 'Designing and building clean websites with fast performance, smooth motion, and thoughtful detail.'
      : 'بصمم وببرمج مواقع ويب نظيفة بأداء سريع وحركة ناعمة وتفاصيل واضحة.');
    setText('ic-links-label', isEn ? 'Accounts & Contact' : 'حساباتي وطرق التواصل');
    setText('ic-lbl-wa', isEn ? 'WhatsApp' : 'واتساب');
    setText('ic-lbl-ig', isEn ? 'Instagram' : 'إنستجرام');
    setText('ic-lbl-li', isEn ? 'LinkedIn' : 'لينكدإن');
    setText('ic-lbl-mail', isEn ? 'Email' : 'الإيميل');
    setHtml('ic-studio-link', isEn
      ? 'Work Studio: <span dir="ltr">7P Studio ↗</span>'
      : 'استوديو العمل: <span dir="ltr">7P Studio ↗</span>');
    const icClose = document.getElementById('identity-cinema-close');
    if (icClose) icClose.setAttribute('aria-label', isEn ? 'Close' : 'إغلاق');
    const certLbClose = document.getElementById('cert-lb-close');
    if (certLbClose) certLbClose.setAttribute('aria-label', isEn ? 'Close' : 'إغلاق');
    const icTrigger = document.getElementById('identity-trigger');
    if (icTrigger) icTrigger.setAttribute('aria-label', isEn ? 'Open Omar Mohamed card & contacts' : 'عرض بطاقة عمر محمد وتواصلاته');
    const icImg = document.getElementById('ic-portrait-img');
    if (icImg) icImg.alt = isEn ? 'Omar Mohamed' : 'عمر محمد';

    document.querySelectorAll('.btn-copy').forEach((btn) => {
      if (!btn.classList.contains('copied')) btn.textContent = t.contact.copyBtn;
    });

    if (refresh) {
      this.initScrollSystems();
      ScrollTrigger.refresh();
    }
  }

  initCopyButtons() {
    document.querySelectorAll('[data-copy-target], [data-copy-value]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const directVal = btn.getAttribute('data-copy-value');
        const targetId = btn.getAttribute('data-copy-target');
        const textToCopy = directVal || document.getElementById(targetId)?.textContent?.trim();
        if (!textToCopy) return;
        try {
          await navigator.clipboard.writeText(textToCopy);
          const isEn = this.currentLang === 'en';
          btn.classList.add('copied');
          btn.textContent = isEn ? 'Copied!' : 'تم النسخ!';
          setTimeout(() => { btn.classList.remove('copied'); btn.textContent = isEn ? 'Copy' : 'نسخ'; }, 1800);
        } catch {}
      });
    });
  }

  initWhatsAppComposer() {
    const form = document.getElementById('wa-composer-form');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const isEn = this.currentLang === 'en';
      const name = (document.getElementById('wa-input-name')?.value || '').trim();
      const type = (document.getElementById('wa-input-type')?.value || '').trim();
      const msg = (document.getElementById('wa-input-msg')?.value || '').trim();

      const lines = isEn
        ? [
            'Hi Omar! Reaching out from engomar.tech:',
            name ? `Name: ${name}` : null,
            type ? `Project Type: ${type}` : null,
            msg ? `Details: ${msg}` : null
          ].filter(Boolean)
        : [
            'أهلاً يا عمر! بتواصل معاك من موقعك:',
            name ? `الاسم: ${name}` : null,
            type ? `نوع المشروع: ${type}` : null,
            msg ? `التفاصيل: ${msg}` : null
          ].filter(Boolean);

      const url = `https://wa.me/201221576360?text=${encodeURIComponent(lines.join('\n'))}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  initIdentityCinema() {
    const trigger = document.getElementById('identity-trigger');
    const overlay = document.getElementById('identity-cinema');
    const closeBtn = document.getElementById('identity-cinema-close');
    const backdrop = document.getElementById('ic-backdrop');
    if (!trigger || !overlay) return;

    let cinemaTl = null;
    let isOpen = false;
    const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const openCinema = () => {
      if (isOpen) return;
      isOpen = true;
      overlay.classList.add('is-open');
      overlay.setAttribute('aria-hidden', 'false');
      document.documentElement.classList.add('is-cinema-open');
      if (this.lenis) this.lenis.stop();

      if (cinemaTl) cinemaTl.kill();

      const rings = overlay.querySelectorAll('.ic-ring');
      const portraitRing = overlay.querySelector('.ic-portrait-ring');
      const portraitImg = overlay.querySelector('.ic-portrait-img');
      const statusChip = overlay.querySelector('.ic-status-chip');
      const nameInner = overlay.querySelector('.ic-mask-inner');
      const role = overlay.querySelector('.ic-role');
      const bio = overlay.querySelector('.ic-bio');
      const divider = overlay.querySelector('.ic-divider');
      const linksLabel = overlay.querySelector('.ic-links-label');
      const pills = overlay.querySelectorAll('.ic-link-pill');
      const studio = overlay.querySelector('.ic-studio-link');

      if (prefersReduced()) {
        gsap.set(overlay, { opacity: 1 });
        gsap.set([rings, portraitRing, portraitImg, statusChip, nameInner, role, bio, divider, linksLabel, pills, studio], {
          clearProps: 'transform', opacity: 1, scale: 1, scaleX: 1, y: 0, yPercent: 0
        });
        return;
      }

      cinemaTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      cinemaTl
        .fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.42, ease: 'power2.out' }, 0)
        .fromTo(rings,
          { scale: 0.68, opacity: 0 },
          { scale: 1, opacity: 1, duration: 1.05, stagger: 0.1, ease: 'expo.out' },
          0.08
        )
        .fromTo(portraitRing,
          { scale: 0.72, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.78, ease: 'expo.out' },
          0.16
        )
        .fromTo(portraitImg,
          { scale: 1.2 },
          { scale: 1, duration: 1.05, ease: 'power3.out' },
          0.16
        )
        .fromTo(statusChip,
          { y: 14, opacity: 0, scale: 0.9 },
          { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.7)' },
          0.48
        )
        .fromTo(nameInner,
          { yPercent: 118, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.72, ease: 'power4.out' },
          0.42
        )
        .fromTo([role, bio],
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.58, stagger: 0.1, ease: 'power3.out' },
          0.66
        )
        .fromTo(divider,
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.7, ease: 'expo.out' },
          0.86
        )
        .fromTo(linksLabel,
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.42 },
          1.02
        )
        .fromTo(pills,
          { y: 20, opacity: 0, scale: 0.96 },
          { y: 0, opacity: 1, scale: 1, duration: 0.55, stagger: 0.08, ease: 'power3.out' },
          1.08
        )
        .fromTo(studio,
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45 },
          1.38
        );
    };

    const closeCinema = () => {
      if (!isOpen) return;
      isOpen = false;
      if (cinemaTl) cinemaTl.kill();
      const finalize = () => {
        overlay.classList.remove('is-open');
        overlay.setAttribute('aria-hidden', 'true');
        document.documentElement.classList.remove('is-cinema-open');
        if (this.lenis && this.intro?.isComplete !== false) this.lenis.start();
      };
      if (prefersReduced()) {
        gsap.set(overlay, { opacity: 0 });
        finalize();
        return;
      }
      gsap.to(overlay, {
        opacity: 0,
        duration: 0.32,
        ease: 'power2.inOut',
        onComplete: finalize
      });
    };

    trigger.addEventListener('click', openCinema);
    closeBtn?.addEventListener('click', closeCinema);
    backdrop?.addEventListener('click', closeCinema);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) closeCinema();
    });
  }

  bindEvents() {
    const toggleLang = () => this.applyLanguage(this.currentLang === 'en' ? 'ar' : 'en', true);
    const toggleTheme = () => this.applyTheme(this.currentTheme === 'dark' ? 'light' : 'dark');

    document.getElementById('lang-toggle-btn')?.addEventListener('click', toggleLang);
    document.getElementById('mobile-lang-btn')?.addEventListener('click', () => { toggleLang(); this.closeDrawer(); });
    document.getElementById('theme-toggle-btn')?.addEventListener('click', toggleTheme);
    document.getElementById('mobile-theme-btn')?.addEventListener('click', () => { toggleTheme(); this.closeDrawer(); });

    const drawer = document.getElementById('mobile-drawer');
    document.getElementById('mobile-toggle-btn')?.addEventListener('click', () => {
      drawer?.classList.add('is-open');
      drawer?.setAttribute('aria-hidden', 'false');
    });
    document.getElementById('mobile-close-btn')?.addEventListener('click', () => this.closeDrawer());
    drawer?.querySelectorAll('.ed-drawer-link').forEach((l) => l.addEventListener('click', () => this.closeDrawer()));

    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (!href || href.length < 2) return;
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          this.lenis ? this.lenis.scrollTo(target, { offset: 0, duration: 0.95 }) : target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    document.getElementById('footer-back-to-top')?.addEventListener('click', () => {
      this.lenis ? this.lenis.scrollTo(0, { duration: 1.0 }) : window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  closeDrawer() {
    const drawer = document.getElementById('mobile-drawer');
    drawer?.classList.remove('is-open');
    drawer?.setAttribute('aria-hidden', 'true');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.__omar_editorial = new EditorialPortfolioApp();
});
