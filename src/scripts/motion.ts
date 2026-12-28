import { gsap } from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollToPlugin, ScrollTrigger, SplitText);

const ENTER = 'clamp(top 88%)';

const isBelowFold = (element: Element) => element.getBoundingClientRect().top > window.innerHeight;

function revealBlocks() {
  for (const block of gsap.utils.toArray<HTMLElement>('[data-reveal]')) {
    ScrollTrigger.create({
      trigger: block,
      start: ENTER,
      once: true,
      onEnter: () => block.setAttribute('data-revealed', ''),
    });
  }

  const items = gsap.utils
    .toArray<HTMLElement>('[data-reveal]:not(:has([data-reveal], [data-stagger])), [data-stagger] > *')
    .filter(isBelowFold);

  gsap.set(items, { opacity: 0, y: 28 });
  ScrollTrigger.batch(items, {
    start: ENTER,
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: 0.7,
        ease: 'power3.out',
        stagger: 0.07,
        overwrite: true,
        clearProps: 'opacity,transform',
      }),
  });
}

function revealHeadings() {
  for (const heading of gsap.utils.toArray<HTMLElement>('[data-split]').filter(isBelowFold)) {
    ScrollTrigger.create({
      trigger: heading,
      start: ENTER,
      once: true,
      onEnter: () => {
        const split = SplitText.create(heading, { type: 'words,chars' });
        gsap.from(split.chars, {
          opacity: 0,
          yPercent: 60,
          rotateX: -60,
          duration: 0.6,
          ease: 'back.out(1.6)',
          stagger: 0.025,
          onComplete: () => split.revert(),
        });
      },
    });
  }
}

function drawTimeline() {
  const timeline = document.querySelector('[data-timeline]');
  if (!timeline) return;
  gsap.fromTo(
    timeline,
    { '--timeline-progress': 0 },
    {
      '--timeline-progress': 1,
      ease: 'none',
      scrollTrigger: { trigger: timeline, start: 'top 75%', end: 'bottom 60%', scrub: 0.6 },
    },
  );
}

function segmentTimeline(visual: HTMLElement) {
  return gsap
    .timeline()
    .from(visual.querySelectorAll('[data-visual-item]'), {
      opacity: 0,
      scaleX: 0,
      transformOrigin: '0% 50%',
      duration: 0.45,
      stagger: 0.03,
      ease: 'power2.out',
    })
    .from(
      visual.querySelectorAll('[data-visual-group]'),
      {
        x: (index) => (index % 2 === 0 ? 12 : -12),
        y: (index) => (index < 2 ? 11 : -11),
        duration: 0.8,
        ease: 'power3.inOut',
      },
      '-=0.1',
    )
    .from(visual.querySelectorAll('[data-visual-frame]'), { opacity: 0, duration: 0.6 }, '<0.2');
}

function forecastTimeline(visual: HTMLElement) {
  return gsap.timeline().from(visual.querySelectorAll('[data-visual-item]'), {
    scaleY: 0,
    transformOrigin: '50% 100%',
    duration: 0.8,
    ease: 'back.out(1.4)',
    stagger: { each: 0.05, from: 'center' },
  });
}

function trainingTimeline(visual: HTMLElement) {
  return gsap.timeline().from(visual.querySelectorAll('[data-visual-item]'), {
    scale: 0,
    transformOrigin: '50% 50%',
    duration: 0.45,
    ease: 'back.out(2)',
    stagger: { each: 0.02, from: 'start', grid: [4, 12], axis: 'x' },
  });
}

function downloadTimeline(visual: HTMLElement) {
  return gsap
    .timeline()
    .from(visual.querySelectorAll('[data-visual-item]'), { opacity: 0, x: -14, duration: 0.4, stagger: 0.12 })
    .from(visual.querySelector('[data-visual-bar]'), {
      scaleX: 0,
      transformOrigin: '0% 50%',
      duration: 1.3,
      ease: 'power2.inOut',
    });
}

const visualTimelines: Record<string, (visual: HTMLElement) => gsap.core.Timeline> = {
  segments: segmentTimeline,
  forecast: forecastTimeline,
  training: trainingTimeline,
  download: downloadTimeline,
};

function animateVisuals() {
  for (const visual of gsap.utils.toArray<HTMLElement>('[data-visual]').filter(isBelowFold)) {
    const timeline = visualTimelines[visual.dataset.visual!]?.(visual);
    if (!timeline) continue;
    ScrollTrigger.create({ trigger: visual, start: 'clamp(top 80%)', once: true, animation: timeline });
  }
}

function fadeHeroGlow() {
  const glow = document.querySelector('[data-hero-glow]');
  if (!glow) return;
  gsap.to(glow, {
    y: -64,
    opacity: 0.15,
    ease: 'none',
    scrollTrigger: { trigger: '[data-hero]', start: 0, end: 'bottom top', scrub: true },
  });
}

function moveHero() {
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  const visual = document.querySelector<HTMLElement>('[data-hero-visual]');
  if (!hero || !visual) return;

  gsap.to(visual, {
    y: -48,
    ease: 'none',
    scrollTrigger: { trigger: hero, start: 0, end: 'bottom top', scrub: 0.6 },
  });

  gsap.set(visual, { transformPerspective: 1100 });
  const tiltX = gsap.quickTo(visual, 'rotationX', { duration: 0.6, ease: 'power3.out' });
  const tiltY = gsap.quickTo(visual, 'rotationY', { duration: 0.6, ease: 'power3.out' });

  const tilt = (event: PointerEvent) => {
    const bounds = hero.getBoundingClientRect();
    tiltX(((event.clientY - bounds.top) / bounds.height - 0.5) * -6);
    tiltY(((event.clientX - bounds.left) / bounds.width - 0.5) * 8);
  };
  const settle = () => {
    tiltX(0);
    tiltY(0);
  };

  hero.addEventListener('pointermove', tilt);
  hero.addEventListener('pointerleave', settle);
  return () => {
    hero.removeEventListener('pointermove', tilt);
    hero.removeEventListener('pointerleave', settle);
  };
}

function glideToSections() {
  const stop = () => gsap.killTweensOf(window);

  const glide = (event: MouseEvent) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href*="#"]:not([data-skip-link])');
    if (!link || link.origin !== location.origin || link.pathname !== location.pathname) return;
    const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!target) return;

    event.preventDefault();
    if (link.hash !== location.hash) history.pushState(null, '', link.hash);
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    link.closest('dialog')?.close();
    target.focus({ preventScroll: true });
    gsap.to(window, {
      duration: 0.9,
      ease: 'power3.inOut',
      overwrite: true,
      scrollTo: { y: target, offsetY: parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0 },
    });
  };

  document.addEventListener('click', glide);
  window.addEventListener('wheel', stop, { passive: true });
  window.addEventListener('touchstart', stop, { passive: true });
  return () => {
    document.removeEventListener('click', glide);
    window.removeEventListener('wheel', stop);
    window.removeEventListener('touchstart', stop);
  };
}

export function startMotion() {
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    fadeHeroGlow();
    revealBlocks();
    revealHeadings();
    drawTimeline();
    animateVisuals();
    return glideToSections();
  });
  media.add('(prefers-reduced-motion: no-preference) and (min-width: 1024px) and (pointer: fine)', moveHero);
  document.addEventListener('toggle', () => ScrollTrigger.refresh(), true);
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
