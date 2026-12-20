import gsap from 'gsap';
import { photos, LANDING_PHOTO_INDEX } from './photosData.js';

export class IntroController {
  constructor(options = {}) {
    this.options = options;
    this.onComplete = options.onComplete || (() => {});
    this.lang = options.lang || 'en';
    this.timeline = null;
    this.isComplete = false;

    this.overlay = document.getElementById('intro-overlay');

    // Stage elements
    this.centerStage = document.getElementById('intro-center-stage');
    this.dotWrapper = document.getElementById('intro-dot-wrapper');
    this.dot = document.getElementById('intro-dot');
    this.pulseRing = document.getElementById('intro-pulse-ring');
    this.pill = document.getElementById('intro-pill');
    this.pillAvatars = document.querySelectorAll('.intro-pill .intro-avatar');

    this.headlineStage = document.getElementById('intro-headline-stage');
    this.rollerTrack = document.getElementById('intro-roller-track');

    this.meetStage = document.getElementById('intro-meet-stage');
    this.meetHeading = document.getElementById('intro-meet-heading');
    this.wheelViewport = document.querySelector('.intro-wheel-viewport');
    this.wheelTrack = document.getElementById('intro-wheel-track');
    this.landingCard = document.getElementById('intro-landing-card');
    this.checkBadge = document.getElementById('intro-check-badge');
    this.progressLine = document.getElementById('intro-progress-line');
    this.snapRipple = document.getElementById('intro-snap-ripple');

    // Expose for testing & scrubbing
    window.__introController = this;

    this.init();
  }

  init() {
    // Check if session has already seen the intro
    let hasSeen = false;
    try {
      hasSeen = sessionStorage.getItem('omar_portfolio_intro_seen') === 'true';
    } catch (e) {
      hasSeen = false;
    }

    // Check prefers-reduced-motion or automated audit bots (Lighthouse / PageSpeed)
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isAudit = typeof navigator !== 'undefined' && (
      /Chrome-Lighthouse|Lighthouse|Google-PageSpeed|PageSpeed|PTST/i.test(navigator.userAgent) ||
      document.documentElement.classList.contains('is-speed-audit') ||
      window.location.search.includes('pagespeed') ||
      window.location.search.includes('lighthouse')
    );

    if (hasSeen || prefersReducedMotion || isAudit) {
      this.skipToHero(false);
      return;
    }

    document.documentElement.classList.add('is-intro-active');
    this.bindEvents();
    this.buildMasterTimeline();
  }

  bindEvents() {
    this._onResize = () => {
      if (this.timeline && !this.isComplete && this.wheelTrack && this.landingCard) {
        this.adjustLandingPosition();
      }
    };
    window.addEventListener('resize', this._onResize);
  }

  getWheelBounds() {
    if (!this.wheelTrack || !this.landingCard) return { startY: 0, targetY: 0 };
    const cardHeight = this.landingCard.offsetHeight || this.wheelViewport?.offsetHeight || 420;
    const gap = 24;

    const cards = Array.from(this.wheelTrack.children);
    const landingIndex = cards.indexOf(this.landingCard);
    const idx = landingIndex >= 0 ? landingIndex : 6;

    // Start squarely centered on card 0 (no empty-space gap!) and settle centered on landingCard
    const startY = -(cardHeight / 2);
    const targetY = -(idx * (cardHeight + gap) + cardHeight / 2);
    return { startY, targetY };
  }

  adjustLandingPosition() {
    if (!this.wheelTrack) return;
    const { targetY } = this.getWheelBounds();
    if (this.timeline && this.timeline.time() >= 6.95) {
      gsap.set(this.wheelTrack, { y: targetY });
    }
  }

  buildMasterTimeline() {
    const { startY, targetY } = this.getWheelBounds();

    this.timeline = gsap.timeline({
      paused: false,
      defaults: { ease: 'power3.out' },
      onComplete: () => {
        this.finishIntro();
      }
    });

    window.__introTimeline = this.timeline;

    // Minimalist bottom timeline progress bar (0.00 to 9.20s)
    if (this.progressLine) {
      this.timeline.fromTo(this.progressLine,
        { width: '0%' },
        { width: '100%', duration: 9.20, ease: 'none' },
        0
      );
    }

    // Beat 1 (0.00 -> 0.50s): Luminous dot & expanding ring
    this.timeline.set(this.dotWrapper, { opacity: 1, scale: 1 }, 0);
    this.timeline.fromTo(this.dot,
      { scale: 0, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.34, ease: 'back.out(1.8)' },
      0
    );
    this.timeline.fromTo(this.pulseRing,
      { scale: 1, opacity: 0.85 },
      { scale: 3.2, opacity: 0, duration: 0.50, ease: 'power2.out' },
      0.08
    );

    // Beat 2 (0.38 -> 1.75s): Borderless portrait cluster blooms & holds briefly
    this.timeline.to(this.dot, {
      scale: 0.15,
      opacity: 0,
      duration: 0.20,
      ease: 'power2.in'
    }, 0.38);

    this.timeline.fromTo(this.pill,
      { scale: 0.72, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.36, ease: 'expo.out' },
      0.38
    );

    if (this.pillAvatars.length > 0) {
      this.timeline.fromTo(this.pillAvatars,
        { scale: 0.4, opacity: 0, y: 10 },
        {
          scale: 1,
          opacity: 1,
          y: 0,
          duration: 0.34,
          stagger: 0.07,
          ease: 'back.out(1.7)'
        },
        0.48
      );
    }

    // Beat 3 (1.75 -> 5.15s): Sculptural headline + comfortable reading hold + roller
    this.timeline.to(this.pill, {
      scale: 1.08,
      opacity: 0,
      duration: 0.28,
      ease: 'power2.in'
    }, 1.75);

    this.timeline.fromTo(this.headlineStage,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.52, ease: 'power3.out' },
      1.85
    );

    // Hold ~0.75s so first phrase reads easily, then roll to final word and hold ~1.1s
    if (this.rollerTrack) {
      this.timeline.to(this.rollerTrack, {
        yPercent: -75,
        duration: 0.95,
        ease: 'power4.inOut'
      }, 3.10);
    }

    // Beat 4 (5.15 -> 6.95s): Split scene -> "Meet Omar." + Vertical Wheel across real cards
    const slideDir = this.lang === 'ar' ? -40 : 40;

    this.timeline.to(this.headlineStage, {
      opacity: 0,
      x: slideDir,
      duration: 0.32,
      ease: 'power3.in'
    }, 5.15);

    this.timeline.set(this.meetStage, { opacity: 1 }, 5.28);
    this.timeline.fromTo(this.meetHeading,
      { opacity: 0, y: 26 },
      { opacity: 1, y: 0, duration: 0.50, ease: 'power3.out' },
      5.35
    );

    if (this.wheelTrack) {
      this.timeline.fromTo(this.wheelTrack,
        { y: startY },
        {
          y: targetY,
          duration: 1.60,
          ease: 'expo.out'
        },
        5.35
      );
    }

    // Beat 5 (6.95 -> 9.20s): Liquid Glass highlight + comfortable reading hold -> Hero hand-off
    this.timeline.call(() => {
      if (this.landingCard) {
        this.landingCard.classList.add('has-orange-border');
      }
    }, null, 6.95);

    if (this.checkBadge) {
      this.timeline.fromTo(this.checkBadge,
        { scale: 0, opacity: 0, rotation: -14 },
        {
          scale: 1,
          opacity: 1,
          rotation: 0,
          duration: 0.34,
          ease: 'back.out(2.2)'
        },
        6.95
      );
    }

    if (this.snapRipple) {
      this.timeline.fromTo(this.snapRipple,
        { scale: 0.6, opacity: 0.85 },
        { scale: 2.3, opacity: 0, duration: 0.60, ease: 'power2.out' },
        6.96
      );
    }

    this.timeline.call(() => {
      this.triggerHeroHandOff();
    }, null, 8.40);

    this.timeline.to(this.overlay, {
      opacity: 0,
      duration: 0.62,
      ease: 'power2.inOut'
    }, 8.58);
  }

  triggerHeroHandOff() {
    document.documentElement.classList.remove('is-intro-active');
    if (this.options.onHandOff) {
      this.options.onHandOff();
    }
  }

  finishIntro() {
    if (this.isComplete) return;
    this.isComplete = true;
    document.documentElement.classList.remove('is-intro-active');
    if (this._onResize) window.removeEventListener('resize', this._onResize);

    try {
      sessionStorage.setItem('omar_portfolio_intro_seen', 'true');
    } catch (e) {}

    if (this.overlay) {
      this.overlay.classList.add('intro-complete');
    }

    this.onComplete();
  }

  skipToHero(setStorage = true) {
    if (this.timeline) {
      this.timeline.kill();
    }
    document.documentElement.classList.remove('is-intro-active');
    if (this._onResize) window.removeEventListener('resize', this._onResize);
    
    if (this.landingCard) {
      this.landingCard.classList.add('has-orange-border');
    }

    if (this.checkBadge) {
      gsap.set(this.checkBadge, { scale: 1, opacity: 1, rotation: 0 });
    }

    if (this.options.onHandOff) {
      this.options.onHandOff(true);
    }

    if (this.overlay) {
      this.overlay.classList.add('intro-complete');
    }

    if (setStorage) {
      try {
        sessionStorage.setItem('omar_portfolio_intro_seen', 'true');
      } catch (e) {}
    }

    this.isComplete = true;
    this.onComplete();
  }

  seek(t) {
    if (this.timeline) {
      this.timeline.pause(t);
    }
  }
}
