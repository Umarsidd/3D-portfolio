import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion as Motion, AnimatePresence } from 'framer-motion';

gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [currentFrameIdx, setCurrentFrameIdx] = useState(0);

  const frameCount = 240;
  const currentFrame = (index) =>
    `/images/ezgif-frame-${(index + 1).toString().padStart(3, '0')}.png`;

  const imagesRef = useRef([]);
  const seqRef = useRef({ frame: 0 });
  const renderRef = useRef(() => {});

  // ---- PRELOAD ----
  useEffect(() => {
    let loadedCount = 0;
    let cancelled = false;
    let firstDrawableFound = false;
    const images = [];
    imagesRef.current = images;
    for (let i = 0; i < frameCount; i++) {
      const img = new Image();
      img.decoding = 'async';
      img.src = currentFrame(i);
      img.onload = () => {
        if (cancelled) return;
        loadedCount++;
        setLoadingProgress(Math.floor((loadedCount / frameCount) * 100));
        if (!firstDrawableFound) {
          firstDrawableFound = true;
          setLoaded(true);
        }
        renderRef.current();
      };
      img.onerror = () => {
        if (cancelled) return;
        loadedCount++;
        setLoadingProgress(Math.floor((loadedCount / frameCount) * 100));
        if (loadedCount === frameCount && !firstDrawableFound) setLoaded(true);
      };
      images.push(img);
    }

    return () => {
      cancelled = true;
      images.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
    };
  }, []);

  // ---- GSAP ANIMATION ----
  useEffect(() => {
    if (!loaded) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const setCanvasSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    setCanvasSize();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const render = () => {
      if (!canvasRef.current) return;

      let frameIdx = Math.round(seqRef.current.frame);
      frameIdx = Math.max(0, Math.min(frameIdx, frameCount - 1));

      let img = imagesRef.current[frameIdx];
      if (!img?.complete || img.naturalWidth === 0) {
        for (let distance = 1; distance < frameCount; distance += 1) {
          const before = imagesRef.current[frameIdx - distance];
          const after = imagesRef.current[frameIdx + distance];
          if (before?.complete && before.naturalWidth > 0) {
            img = before;
            break;
          }
          if (after?.complete && after.naturalWidth > 0) {
            img = after;
            break;
          }
        }
      }

      if (img && img.complete && img.naturalHeight !== 0) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        // --- CONTAIN-style scaling: fit whole image, never crop ---
        const scaleW = canvas.width / img.naturalWidth;
        const scaleH = canvas.height / img.naturalHeight;
        // Use the LARGER scale so image fills the screen (cover),
        // but shift y upward so hair is never clipped.
        const scale = Math.max(scaleW, scaleH);
        const drawW = img.naturalWidth * scale;
        const drawH = img.naturalHeight * scale;
        const x = (canvas.width - drawW) / 2;
        // Raw center Y; when image is taller than canvas (hair gets cut at top),
        // shift upward: show top 15% gap instead of full 50% gap.
        const rawY = (canvas.height - drawH) / 2;
        const y = drawH > canvas.height ? rawY * 0.15 : rawY;
        ctx.drawImage(img, x, y, drawW, drawH);
      }
      setCurrentFrameIdx(frameIdx);
    };
    renderRef.current = render;

    const onResize = () => { setCanvasSize(); render(); };
    window.addEventListener('resize', onResize);
    render();

    // Use GSAP context for clean scoped cleanup
    const gsapCtx = gsap.context(() => {
      // Boot sequence
      const bootTl = gsap.timeline({ delay: 0.3 });
      bootTl.fromTo('.hero-noise', { opacity: 0 }, { opacity: 0.1, duration: 1, ease: 'none' }, 0);
      bootTl.fromTo('.hero-glow', { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 1.5, ease: 'power1.inOut' }, 0.2);
      const navEl = document.querySelector('nav');
      if (navEl) {
        bootTl.fromTo(navEl, { y: -60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power2.out' }, 0.4);
      }
      bootTl.fromTo(canvas, { opacity: 0, scale: 0.97 }, { opacity: 1, scale: 1, duration: 1.2, ease: 'power2.out' }, 0.7);
      bootTl.to(seqRef.current, { frame: 8, snap: 'frame', duration: 1.2, ease: 'power1.inOut', onUpdate: render }, 0.7);
      bootTl.fromTo('.hero-hud', { opacity: 0 }, { opacity: 1, duration: 0.15, stagger: 0.12 }, 1.1);
      bootTl.fromTo('.hero-social', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.25, stagger: 0.1 }, 2.0);

      // Scroll-driven frame animation
      const tlScroll = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: () => `+=${Math.max(window.innerHeight * 3.5, 2400)}`,
          scrub: 0.65,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          id: 'hero-scroll',
        },
      });

      tlScroll.to(seqRef.current, {
        frame: frameCount - 1,
        snap: 'frame',
        ease: 'none',
        duration: 1,
        onUpdate: render,
      });

      // Fade out near end of scroll
      tlScroll.fromTo(
        '.hero-ui-layer',
        { opacity: 1, filter: 'blur(0px)' },
        { opacity: 0, filter: 'blur(6px)', duration: 0.06, ease: 'none' },
        0.94
      );
    }, containerRef);

    const refreshId = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(refreshId);
      window.removeEventListener('resize', onResize);
      renderRef.current = () => {};
      gsapCtx.revert(); // Only reverts THIS context's animations
    };
  }, [loaded]);

  return (
    <div
      ref={containerRef}
      id="home"
      data-gsap-pin
      className="relative w-full h-[100svh] bg-[#020202] overflow-hidden flex items-center justify-center font-sans tracking-wide"
    >
      {/* Loading Screen */}
      <AnimatePresence>
        {!loaded && (
          <Motion.div
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 flex flex-col items-center justify-center z-[100] bg-[#020202]"
          >
            <div className="text-blue-500 font-mono text-[10px] uppercase tracking-[0.4em] mb-6 animate-pulse">
              &gt; INITIALIZING PORTFOLIO SYSTEM
            </div>
            <div className="w-72 h-[1px] bg-white/10 overflow-hidden mb-3">
              <div
                className="h-full bg-gradient-to-r from-blue-600 to-blue-400 transition-all duration-200"
                style={{ width: `${loadingProgress}%` }}
              />
            </div>
            <div className="text-gray-600 font-mono text-[10px] tracking-[0.3em]">
              {loadingProgress}% — LOADING FRAMES
            </div>
          </Motion.div>
        )}
      </AnimatePresence>

      {/* Background Grid */}
      <div
        className="hero-ui-layer absolute inset-0 z-0 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '50px 50px',
        }}
      />

      {/* Noise Grain */}
      <div
        className="hero-ui-layer hero-noise absolute inset-0 z-0 pointer-events-none mix-blend-overlay opacity-0"
        style={{
          backgroundImage:
            'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/%3E%3C/svg%3E")',
        }}
      />

      {/* Blue Glow */}
      <div className="hero-ui-layer hero-glow absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[50vw] h-[50vw] bg-blue-600/8 blur-[120px] rounded-full pointer-events-none opacity-0 mix-blend-screen z-[1]" />

      {/* HUD - Top Left */}
      <div className="hero-ui-layer absolute top-28 left-8 md:top-32 md:left-14 z-[60] font-mono text-[9px] text-blue-400/80 tracking-[0.25em] flex flex-col space-y-2 pointer-events-none">
        <span className="hero-hud opacity-0 flex items-center gap-2">
          <span className="w-1 h-1 bg-green-400 rounded-full animate-pulse" />
          SYSTEM ONLINE
        </span>
        <span className="hero-hud opacity-0">&gt; PORTFOLIO v3.0 // UMAR SIDDIQUI</span>
        <span className="hero-hud opacity-0">&gt; NEURAL LINK ESTABLISHED</span>
      </div>

      {/* HUD - Bottom Right */}
      <div className="hero-ui-layer absolute bottom-12 right-8 md:right-14 z-[60] font-mono text-[9px] text-gray-600/70 tracking-[0.2em] text-right flex flex-col space-y-1.5 pointer-events-none">
        <span className="hero-hud opacity-0">SYS_ID: UMAR_PORTFOLIO_V3</span>
        <span className="hero-hud opacity-0">26.8467°N 80.9462°E // LUCKNOW, IN</span>
      </div>

      {/* Social Icons - Bottom Left */}
      <div className="hero-ui-layer absolute bottom-12 left-8 md:left-14 z-[60] flex flex-col space-y-5">
        {/* GitHub */}
        <a
          href="https://github.com/Umarsidd"
          target="_blank"
          rel="noreferrer"
          className="hero-social opacity-0 text-gray-600 hover:text-white transition-all duration-300 hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.6)]"
        >
          <svg className="w-[17px] h-[17px]" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
          </svg>
        </a>
        {/* LinkedIn */}
        <a
          href="https://linkedin.com/in/mohd-umar-siddiqui"
          target="_blank"
          rel="noreferrer"
          className="hero-social opacity-0 text-gray-600 hover:text-blue-400 transition-all duration-300 hover:drop-shadow-[0_0_10px_rgba(59,130,246,0.6)]"
        >
          <svg className="w-[17px] h-[17px]" fill="currentColor" viewBox="0 0 24 24">
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
          </svg>
        </a>
        {/* WhatsApp */}
        <a
          href="https://wa.me/919506425353"
          target="_blank"
          rel="noreferrer"
          className="hero-social opacity-0 text-gray-600 hover:text-green-400 transition-all duration-300 hover:drop-shadow-[0_0_10px_rgba(34,197,94,0.6)]"
        >
          <svg className="w-[17px] h-[17px]" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
          </svg>
        </a>
      </div>

      {/* Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute top-0 left-0 w-full h-full z-10 opacity-0"
        style={{ objectFit: 'cover' }}
      />

      {/* Text Overlay */}
      <AnimatePresence>
        {loaded && (
          <div className="hero-ui-layer absolute inset-0 z-[50] pointer-events-none flex flex-col md:flex-row justify-between items-center px-8 md:px-[12%] lg:px-[16%] pt-28 pb-12 md:pt-0">
            {/* LEFT — Name & Role */}
            <div className="w-full md:w-[38%] flex flex-col items-start text-left">
              {currentFrameIdx >= 70 && (
                <Motion.div
                  key="name"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5 }}
                  className="mb-3"
                >
                  <h1
                    className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-black text-white tracking-[0.08em] uppercase leading-none"
                    style={{ textShadow: '0 0 40px rgba(59,130,246,0.2)' }}
                  >
                    MOHD UMAR
                  </h1>
                  <p className="text-blue-400 font-mono text-[10px] md:text-xs tracking-[0.4em] uppercase mt-1.5 opacity-80">
                    SIDDIQUI
                  </p>
                </Motion.div>
              )}

              {currentFrameIdx >= 120 && (
                <Motion.div
                  key="role"
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5 }}
                  className="relative"
                >
                  <h2 className="text-xs md:text-sm font-mono text-gray-300/90 tracking-[0.2em] uppercase pb-2">
                    Full Stack Developer · Software Engineer
                  </h2>
                  <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-blue-500/60 to-transparent" />
                </Motion.div>
              )}
            </div>

            {/* RIGHT — Description & CTA */}
            <div className="w-full md:w-[38%] flex flex-col items-start text-left mt-12 md:mt-0">
              {currentFrameIdx >= 160 && (
                <Motion.div
                  key="desc"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5 }}
                  className="mb-7"
                >
                  <p className="text-gray-400/90 text-xs md:text-sm font-light leading-relaxed">
                    Full Stack Developer with{' '}
                    <span className="text-white font-medium">3+ years</span> at{' '}
                    <span className="text-blue-400">TCS</span>. Expert in MERN
                    stack, cloud & agile. Increased user engagement by{' '}
                    <span className="text-blue-400 font-medium">30%</span>.
                  </p>
                </Motion.div>
              )}

              {currentFrameIdx >= 200 && (
                <Motion.div
                  key="cta"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="pointer-events-auto flex gap-3 flex-wrap"
                >
                  <a
                    href="#about"
                    className="inline-flex items-center px-5 py-2.5 border border-white/20 bg-white/5 hover:bg-white hover:text-black transition-all duration-300 rounded-sm group"
                  >
                    <span className="text-gray-300 font-mono tracking-widest uppercase text-[10px] group-hover:text-black transition-colors">
                      Explore Work
                    </span>
                  </a>
                  <a
                    href="https://wa.me/919506425353"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 border border-green-600/50 bg-green-900/20 hover:bg-green-500 hover:border-green-400 transition-all duration-300 rounded-sm group"
                  >
                    <svg
                      className="w-3 h-3 text-green-400 group-hover:text-white"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                    </svg>
                    <span className="text-green-400 font-mono tracking-widest uppercase text-[10px] group-hover:text-white transition-colors">
                      WhatsApp
                    </span>
                  </a>
                </Motion.div>
              )}
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
