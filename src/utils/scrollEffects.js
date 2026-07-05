// Optional, opt-in effects. Keeping selectors explicit prevents conflicts with
// the GSAP and Framer Motion transforms used by the canvas sequences.
export const initScrollEffects = () => {
  const revealElements = document.querySelectorAll('[data-reveal]');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  revealElements.forEach((element) => {
    element.classList.add('reveal');
    revealObserver.observe(element);
  });

  let ticking = false;
  const updateParallax = () => {
    document.querySelectorAll('[data-parallax-speed]').forEach((element) => {
      const speed = Number(element.dataset.parallaxSpeed) || 0;
      element.style.transform = `translate3d(0, ${-window.scrollY * speed}px, 0)`;
    });
    ticking = false;
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateParallax);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });

  return () => {
    revealObserver.disconnect();
    window.removeEventListener('scroll', onScroll);
  };
};
