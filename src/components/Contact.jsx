import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import emailjs from '@emailjs/browser';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FiSend, FiMail, FiUser, FiMessageSquare, FiShield } from 'react-icons/fi';

gsap.registerPlugin(ScrollTrigger);

const FRAME_COUNT = 160;
const isDrawable = (image) => image?.complete && image.naturalWidth > 0;

const Contact = () => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const formRef = useRef(null);
  const imagesRef = useRef([]);
  const sequenceRef = useRef({ frame: 0 });
  const renderRef = useRef(() => {});
  const [ready, setReady] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let completed = 0;
    let firstDrawableFound = false;
    const images = [];
    imagesRef.current = images;

    for (let index = 0; index < FRAME_COUNT; index += 1) {
      const image = new Image();
      image.decoding = 'async';
      image.src = `/image3/ezgif-frame-${String(index + 1).padStart(3, '0')}.jpg`;

      image.onload = () => {
        if (cancelled) return;
        completed += 1;
        if (!firstDrawableFound) {
          firstDrawableFound = true;
          setReady(true);
        }
        setLoadingProgress(Math.round((completed / FRAME_COUNT) * 100));
        renderRef.current();
      };

      image.onerror = () => {
        if (cancelled) return;
        completed += 1;
        setLoadingProgress(Math.round((completed / FRAME_COUNT) * 100));
        if (completed === FRAME_COUNT && !firstDrawableFound) setReady(true);
      };

      images.push(image);
    }

    return () => {
      cancelled = true;
      images.forEach((image) => {
        image.onload = null;
        image.onerror = null;
      });
    };
  }, []);

  useEffect(() => {
    if (!ready) return undefined;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return undefined;

    const render = () => {
      const requested = Math.max(0, Math.min(Math.round(sequenceRef.current.frame), FRAME_COUNT - 1));
      let image = imagesRef.current[requested];

      if (!isDrawable(image)) {
        for (let distance = 1; distance < FRAME_COUNT; distance += 1) {
          const before = imagesRef.current[requested - distance];
          const after = imagesRef.current[requested + distance];
          if (isDrawable(before)) {
            image = before;
            break;
          }
          if (isDrawable(after)) {
            image = after;
            break;
          }
        }
      }

      if (!isDrawable(image)) return;
      const width = canvas.clientWidth || window.innerWidth;
      const height = canvas.clientHeight || window.innerHeight;
      const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      const drawWidth = image.naturalWidth * scale;
      const drawHeight = image.naturalHeight * scale;

      context.clearRect(0, 0, width, height);
      context.drawImage(image, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
    };

    const resizeCanvas = () => {
      const width = canvas.clientWidth || window.innerWidth;
      const height = canvas.clientHeight || window.innerHeight;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';
      render();
    };

    renderRef.current = render;
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    const animationContext = gsap.context(() => {
      const media = gsap.matchMedia();

      media.add('(min-width: 768px)', () => {
        gsap.to(sequenceRef.current, {
          frame: FRAME_COUNT - 1,
          snap: 'frame',
          ease: 'none',
          onUpdate: render,
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top top',
            end: () => `+=${Math.max(window.innerHeight * 2.6, 2000)}`,
            scrub: 0.55,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            id: 'contact-scroll',
          },
        });
      });

      media.add('(max-width: 767px)', () => {
        gsap.to(sequenceRef.current, {
          frame: FRAME_COUNT - 1,
          snap: 'frame',
          ease: 'none',
          onUpdate: render,
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.5,
            invalidateOnRefresh: true,
            id: 'contact-scroll-mobile',
          },
        });
      });

      return () => media.revert();
    }, containerRef);

    const refreshId = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(refreshId);
      window.removeEventListener('resize', resizeCanvas);
      renderRef.current = () => {};
      animationContext.revert();
    };
  }, [ready]);

  const sendEmail = async (event) => {
    event.preventDefault();
    if (isSending) return;
    setIsSending(true);

    try {
      await emailjs.sendForm(
        'service_ezep6zg',
        'template_6fbergt',
        formRef.current,
        '0GSfZwE2fSCw9lqcZ',
      );
      toast.success('Message sent successfully!');
      formRef.current?.reset();
    } catch {
      toast.error('Message could not be sent. Please use WhatsApp instead.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section
      ref={containerRef}
      id="contactme"
      data-gsap-pin
      className="relative flex min-h-[100svh] w-full items-center justify-center overflow-hidden bg-[#020202] px-5 py-24 md:h-[100svh] md:py-0"
    >
      <AnimatePresence>
        {!ready && (
          <Motion.div
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-[#020202]"
          >
            <div className="mb-4 font-mono text-[10px] uppercase tracking-[0.45em] text-cyan-400">
              Loading contact scene... {loadingProgress}%
            </div>
            <div className="h-px w-64 overflow-hidden bg-cyan-950/40">
              <div className="h-full bg-cyan-500 transition-[width] duration-200" style={{ width: `${loadingProgress}%` }} />
            </div>
          </Motion.div>
        )}
      </AnimatePresence>

      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 z-[5] bg-black/30 md:bg-black/15" />
      <div className="pointer-events-none absolute inset-0 z-[6] bg-[radial-gradient(ellipse_at_center,transparent_18%,rgba(0,0,0,0.78)_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[7] h-28 bg-gradient-to-b from-black/70 to-transparent" />

      <div className="pointer-events-none absolute inset-5 z-[15] border border-cyan-500/10 md:inset-8">
        <div className="absolute -left-px -top-px h-12 w-12 border-l-2 border-t-2 border-cyan-500/35" />
        <div className="absolute -right-px -top-px h-12 w-12 border-r-2 border-t-2 border-cyan-500/35" />
        <div className="absolute -bottom-px -left-px h-12 w-12 border-b-2 border-l-2 border-cyan-500/35" />
        <div className="absolute -bottom-px -right-px h-12 w-12 border-b-2 border-r-2 border-cyan-500/35" />
      </div>

      <Motion.div
        initial={{ opacity: 0, scale: 0.98, y: 18 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-50 w-full max-w-3xl"
      >
        <div className="mb-5 text-center md:mb-7">
          <p className="mb-2 font-mono text-[9px] uppercase tracking-[0.45em] text-cyan-400/70">Contact module</p>
          <h2 className="text-4xl font-black uppercase leading-none tracking-tighter text-white sm:text-5xl md:text-7xl">
            Get in<span className="text-cyan-400">.</span>touch
          </h2>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 font-mono text-[9px] uppercase tracking-[0.22em] text-cyan-100/60 sm:tracking-[0.35em]">
            <FiShield size={10} />
            <a className="hover:text-cyan-300" href="mailto:mohdumar4253@gmail.com">mohdumar4253@gmail.com</a>
            <span aria-hidden="true">·</span>
            <a className="hover:text-cyan-300" href="tel:+919506425353">+91 9506425353</a>
          </div>
        </div>

        <div className="rounded-xl border border-white/15 bg-black/75 p-5 shadow-[0_20px_70px_rgba(0,0,0,0.7)] backdrop-blur-md md:p-8">
          <form ref={formRef} onSubmit={sendEmail} className="space-y-4 md:space-y-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="space-y-2">
                <span className="flex items-center gap-2 font-mono text-[9px] font-bold uppercase tracking-[0.25em] text-cyan-400/70">
                  <FiUser size={10} /> Your name
                </span>
                <input name="name" type="text" autoComplete="name" placeholder="Full Name" required className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-gray-600 focus:border-cyan-500/70" />
              </label>
              <label className="space-y-2">
                <span className="flex items-center gap-2 font-mono text-[9px] font-bold uppercase tracking-[0.25em] text-cyan-400/70">
                  <FiMail size={10} /> Email address
                </span>
                <input name="email" type="email" autoComplete="email" placeholder="your@email.com" required className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-gray-600 focus:border-cyan-500/70" />
              </label>
            </div>

            <label className="block space-y-2">
              <span className="flex items-center gap-2 font-mono text-[9px] font-bold uppercase tracking-[0.25em] text-cyan-400/70">
                <FiMessageSquare size={10} /> Message
              </span>
              <textarea name="message" placeholder="Tell me about your project..." required className="min-h-24 w-full resize-y rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-gray-600 focus:border-cyan-500/70 md:min-h-28" />
            </label>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row">
              <Motion.button
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                type="submit"
                disabled={isSending}
                className="flex flex-1 items-center justify-center gap-3 rounded-lg bg-cyan-500 py-3.5 text-xs font-black uppercase tracking-[0.28em] text-black transition-colors hover:bg-cyan-300 disabled:cursor-wait disabled:opacity-60"
              >
                <FiSend size={14} /> {isSending ? 'Sending...' : 'Send message'}
              </Motion.button>
              <a href="https://wa.me/919506425353" target="_blank" rel="noreferrer" className="flex flex-1 items-center justify-center rounded-lg border border-green-500/50 bg-green-900/20 py-3.5 text-xs font-bold uppercase tracking-[0.22em] text-green-400 transition-colors hover:bg-green-500 hover:text-black">
                WhatsApp
              </a>
            </div>
          </form>
        </div>
      </Motion.div>

      <ToastContainer position="bottom-right" theme="dark" />
    </section>
  );
};

export default Contact;
