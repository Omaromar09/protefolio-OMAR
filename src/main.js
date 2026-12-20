import './styles/editorial.css';
import './styles/intro.css';

import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { translations } from './i18n.js';
import { photos, LANDING_PHOTO_INDEX } from './photosData.js';
import { projects } from './projectsData.js';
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
    if (prefersReduced) return;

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

    const nextLabel = theme === 'dark' ? 'LIGHT' : 'DARK';
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.content = theme === 'dark' ? '#09090B' : '#EFECE6';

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
      const cta = project.ctaLabel?.[lang] || (isEn ? 'View Project' : 'شوف المشروع');
      const isReversed = idx % 2 === 1;

      return `
        <div class="proj-deck-item" style="--deck-i: ${idx};">
          <article class="proj-card" style="--proj-glow: ${project.glowColor || 'rgba(234, 170, 0, 0.16)'};">
            <div class="proj-card-spotlight" aria-hidden="true"></div>
            <div class="proj-spread ${isReversed ? 'is-reversed' : ''}">
              <a href="${project.link}" target="_blank" rel="noopener noreferrer" class="proj-media" aria-label="${title}">
                <img src="${project.image}" data-fallback="${project.imageFallback || ''}" alt="${title}" loading="lazy" decoding="async" />
              </a>
              <div class="proj-info">
                <div class="proj-meta">
                  <span class="proj-num">${project.number} / ${String(projects.length).padStart(2, '0')}</span>
                  <span>—</span>
                  <span>${category}</span>
                </div>
                <h3 class="proj-title">${title}</h3>
                <p class="proj-desc">${desc}</p>
                ${tags.length ? `<div class="proj-tags">${tags.map((t) => `<span>${t}</span>`).join('')}</div>` : ''}
                <div class="proj-actions">
                  <a href="${project.link}" target="_blank" rel="noopener noreferrer" class="ed-btn-solid" data-magnetic>${cta} ↗</a>
                  <a href="${project.link}" target="_blank" rel="noopener noreferrer" class="ed-btn-outline">${project.previewUrlLabel}</a>
                </div>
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

  wrapDisplayHeadings() {
    ['services-title', 'contact-title'].forEach((id) => {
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

    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (progressBar) progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, y / max))})`;
      if (header) header.classList.toggle('is-scrolled', y > 40);
      const atFooter = y + window.innerHeight >= document.documentElement.scrollHeight - 140;
      if (dock) dock.classList.toggle('is-hidden', y < window.innerHeight * 0.65 || atFooter);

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
        // Animate non-#work sections without breaking sticky positioning inside #work
        gsap.utils.toArray('.ed-section:not(#work)').forEach((section) => {
          const container = section.querySelector('.ed-container');
          if (!container) return;

          gsap.fromTo(section,
            { clipPath: 'inset(5% 0% 0% 0%)' },
            {
              clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out',
              scrollTrigger: { trigger: section, start: 'top 98%', end: 'top 25%', scrub: 0.55 }
            }
          );

          gsap.fromTo(container,
            { y: 52, opacity: 0.2 },
            {
              y: 0, opacity: 1, ease: 'power2.out',
              scrollTrigger: { trigger: section, start: 'top 94%', end: 'top 28%', scrub: 0.55 }
            }
          );
        });

        // Masked Stagger Word Reveal for Display Headings
        ['#services-title', '#contact-title'].forEach((sel) => {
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
      });

      // Sticky Stacked Project Deck GSAP Scale-Down Depth (Desktop only)
      this.mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
        const deckItems = gsap.utils.toArray('.proj-deck-item');
        deckItems.forEach((item, idx) => {
          if (idx >= deckItems.length - 1) return;
          const card = item.querySelector('.proj-card');
          const nextItem = deckItems[idx + 1];
          if (!card || !nextItem) return;

          gsap.fromTo(card,
            { scale: 1, opacity: 1 },
            {
              scale: 0.935,
              opacity: 0.82,
              ease: 'none',
              scrollTrigger: {
                trigger: nextItem,
                start: 'top 90%',
                end: 'top 22%',
                scrub: 0.35
              }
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
    setText('header-status-text', isEn ? 'AVAILABLE FOR WORK' : 'متاح للتعاون');
    setText('lang-toggle-btn', t.nav.langToggle);
    setText('mobile-lang-btn', t.nav.langToggle);

    setText('drw-about', isEn ? 'My Story' : 'حكايتي');
    setText('drw-services', isEn ? 'My Craft' : 'صنعتي');
    setText('drw-work', isEn ? 'Selected Work' : 'المشاريع');
    setText('drw-contact', isEn ? 'Connect' : 'تواصل معايا');

    setText('hero-l1', isEn ? 'OMAR' : 'عمر');
    setText('hero-l2', isEn ? 'MOHAMED' : 'محمد');
    setText('hero-calm-lead', isEn
      ? 'Designing and building fast, clean, and intuitive web experiences with calm motion and refined detail.'
      : 'بصمم وببرمج مواقع ويب سريعة ونظيفة ومريحة في الاستخدام، بحركة ناعمة وتفاصيل واضحة.');
    setText('hero-cta-work-text', isEn ? 'Explore Projects ↗' : 'شوف المشاريع ↗');
    setText('hero-cta-contact-text', isEn ? 'Contact Me' : 'تواصل معايا');
    setText('hero-meta-work', isEn ? 'Selected Works' : 'أعمال مختارة');
    setText('hero-meta-studio-link', isEn
      ? 'See all full projects on 7P Studio ↗'
      : 'شوف كل المشاريع كاملة على 7P Studio ↗');
    setText('hero-meta-role1', isEn ? 'Web Developer' : 'مطور مواقع ويب');
    setText('hero-meta-role2', isEn ? 'engomar.tech' : 'Web Developer');

    setText('about-kicker', isEn ? 'MY STORY' : 'حكايتي');
    setText('about-statement', isEn
      ? 'I’m Omar Mohamed — a web designer and front-end developer based in Egypt who builds fast, clean, and intuitive digital experiences designed to feel effortless on every screen.'
      : 'أنا عمر محمد — مصمم ومطور واجهات ويب في مصر، ببني تجارب رقمية سريعة ونظيفة ومريحة في الاستخدام بحيث تحسها سهلة وسلسة على أي شاشة.');
    setText('story-l1', isEn ? 'WHAT I DO' : 'بعمل إيه');
    setText('story-p1', isEn
      ? 'I bridge UI/UX design in Figma with clean, modern front-end code — combining clear visual hierarchy, responsive layouts, organic 60fps motion, and lightweight 3D details.'
      : 'بربط بين تصميم واجهات المستخدم على Figma وبين كود Front-End نظيف وسريع — تسلسل بصري واضح، تصميم متجاوب، حركة ناعمة 60fps، ولمسات 3D خفيفة.');
    setText('story-l2', isEn ? 'WHAT I WORK ON' : 'بشتغل على إيه');
    setHtml('story-p2', isEn
      ? 'Alongside personal web experiments, I ship live commercial websites, e-commerce stores, and interactive 3D storefronts with Eng. Mostafa Gad at <a href="https://7pstudio.tech" target="_blank" rel="noopener noreferrer" class="studio-inline-link">7P Studio</a>.'
      : 'بجانب تجاربي الشخصية، بشتغل على مواقع تجارية حقيقية ومتاجر إلكترونية وتجارب 3D تفاعلية مع بشمهندس مصطفى جاد في <a href="https://7pstudio.tech" target="_blank" rel="noopener noreferrer" class="studio-inline-link">7P Studio</a>.');
    setText('story-l3', isEn ? 'WHAT TO EXPECT' : 'تتوقع إيه من شغلي');
    setText('story-p3', isEn
      ? 'Thoughtful interfaces free of clutter, fast loading performance, smooth scroll-driven storytelling, and responsive execution built with real attention to detail.'
      : 'واجهات مدروسة بدون زحمة، أداء وسرعة عالية، حركة وتجربة تمرير سلسة، وتنفيذ متجاوب فيه اهتمام حقيقي بالتفاصيل.');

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

    setText('work-kicker', isEn ? 'SELECTED WORK' : 'أعمال مختارة');
    setHtml('work-title', isEn
      ? 'Built with <a href="https://7pstudio.tech" target="_blank" rel="noopener noreferrer" class="studio-inline-link"><em>7P Studio</em></a>.'
      : 'مشاريع خرجت من <a href="https://7pstudio.tech" target="_blank" rel="noopener noreferrer" class="studio-inline-link"><em>7P Studio</em></a>.');
    setHtml('work-studio-note', isEn
      ? 'All commercial work & studio portfolio live on <a href="https://7pstudio.tech" target="_blank" rel="noopener noreferrer" class="studio-inline-link" style="margin-inline-start:6px;">7P Studio ↗</a>'
      : 'باقي المشاريع وشغل الاستوديو الكامل موجود على <a href="https://7pstudio.tech" target="_blank" rel="noopener noreferrer" class="studio-inline-link" style="margin-inline-start:6px;">7P Studio ↗</a>');
    setText('work-studio-btn', isEn ? 'Visit 7pstudio.tech ↗' : 'زيارة 7pstudio.tech ↗');
    this.renderEditorialProjects();

    setText('contact-kicker', t.contact.tag);
    setHtml('contact-title', isEn ? "Let’s <em>talk.</em>" : 'خلّينا <em>نتكلم.</em>');
    this.wrapDisplayHeadings();
    setText('contact-subtitle', t.contact.subtitle);
    setText('contact-wa-label', t.contact.whatsappLabel);
    setText('contact-email-label', t.contact.emailLabel);
    setText('contact-insta-label', t.contact.instaLabel);
    setText('contact-wa-btn', `${t.contact.chatBtn} ↗`);
    setText('contact-mail-btn', `${t.contact.mailBtn} ↗`);
    setText('contact-insta-btn', `${t.contact.profileBtn} ↗`);
    setText('studio-card-title', t.contact.studioTitle);
    setHtml('studio-card-desc', isEn
      ? 'For client projects, company platforms, and online stores, reach out directly through our team at <a href="https://7pstudio.tech" target="_blank" rel="noopener noreferrer" class="studio-inline-link">7P Studio</a>.'
      : 'لتنفيذ المواقع والمتاجر الكبيرة، تقدر تطلب وتتابع مشروعك مباشرة مع فريقنا في <a href="https://7pstudio.tech" target="_blank" rel="noopener noreferrer" class="studio-inline-link">7P Studio</a>.');
    setText('studio-card-btn-text', t.contact.studioBtn);

    setText('dock-lbl-story', t.dock.story);
    setText('dock-lbl-craft', t.dock.craft);
    setText('dock-lbl-projects', t.dock.projects);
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

    document.querySelectorAll('.btn-copy').forEach((btn) => {
      if (!btn.classList.contains('copied')) btn.textContent = t.contact.copyBtn;
    });

    if (refresh) {
      this.initScrollSystems();
      ScrollTrigger.refresh();
    }
  }

  initCertificatesModal() {
    const modal = document.getElementById('cert-modal');
    if (!modal) return;
    const certData = {
      meta: {
        src: '/assets/certificates/cert-meta-frontend.webp',
        titleEn: 'Meta Front-End Developer — Professional Certificate',
        titleAr: 'مطور واجهات أمامية معتمد من Meta — شهادة مهنية احترافية (9 دورات)',
        issuerEn: 'Issued by Meta via Coursera • Verified Credential (Jan 4, 2026)',
        issuerAr: 'معتمدة وموثقة من شركة Meta العالمية عبر كورسيرا (4 يناير 2026)'
      },
      ai: {
        src: '/assets/certificates/cert-ai-for-everyone.webp',
        titleEn: 'AI For Everyone — DeepLearning.AI',
        titleAr: 'الذكاء الاصطناعي للجميع — DeepLearning.AI (أندرو نج)',
        issuerEn: 'Authorized by DeepLearning.AI & Andrew Ng via Coursera (Jan 28, 2026)',
        issuerAr: 'معتمدة من DeepLearning.AI بإشراف أندرو نج عبر كورسيرا (28 يناير 2026)'
      }
    };
    const open = (key) => {
      const d = certData[key];
      if (!d) return;
      const isEn = this.currentLang === 'en';
      document.getElementById('cert-modal-img').src = d.src;
      document.getElementById('cert-modal-heading').textContent = isEn ? d.titleEn : d.titleAr;
      document.getElementById('cert-modal-sub').textContent = isEn ? d.issuerEn : d.issuerAr;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    };
    const close = () => {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };
    document.querySelectorAll('[data-cert-view]').forEach((el) => {
      el.addEventListener('click', () => open(el.getAttribute('data-cert-view')));
    });
    document.getElementById('cert-modal-close')?.addEventListener('click', close);
    document.getElementById('cert-modal-backdrop')?.addEventListener('click', close);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) close();
    });
  }

  initCopyButtons() {
    document.querySelectorAll('[data-copy-target]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const el = document.getElementById(btn.getAttribute('data-copy-target'));
        if (!el) return;
        try {
          await navigator.clipboard.writeText(el.textContent.trim());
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

  initCairoClock() {
    const tick = () => {
      const el = document.getElementById('hero-live-time');
      if (!el) return;
      try {
        el.textContent = new Intl.DateTimeFormat('en-US', {
          timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', hour12: true
        }).format(new Date());
      } catch {}
    };
    tick();
    setInterval(tick, 15000);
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
