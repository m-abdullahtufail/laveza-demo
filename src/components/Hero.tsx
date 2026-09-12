'use client';

import type { PointerEvent } from 'react';
import { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';

const specs = [['01', 'Material', 'Cordura®'], ['02', 'Armor', 'CE level 2'], ['03', 'Venting', 'Air flow'], ['04', 'Weather', 'Waterproof']];

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const cursorX = useSpring(pointerX, { stiffness: 110, damping: 18, mass: .35 });
  const cursorY = useSpring(pointerY, { stiffness: 110, damping: 18, mass: .35 });

  const visualX = useTransform(scrollYProgress, [0, .6, .88, 1], reduce ? ['0vw', '0vw', '0vw', '0vw'] : ['0vw', '0vw', '29vw', '29vw']);
  const visualY = useTransform(scrollYProgress, [0, .6, .88, 1], reduce ? [0, 0, 0, 0] : [0, 0, 18, 18]);
  const visualScale = useTransform(scrollYProgress, [0, .6, .88, 1], reduce ? [1, 1, 1, 1] : [1.08, 1, .94, .94]);
  const brandOpacity = useTransform(scrollYProgress, [0, .6, .92, 1], [.14, .11, .055, .035]);
  const brandY = useTransform(scrollYProgress, [0, .65, 1], reduce ? [0, 0, 0] : [-20, -5, 34]);
  const brandX = useTransform(scrollYProgress, [0, 1], reduce ? ['0vw', '0vw'] : ['0vw', '-6vw']);
  const brandScale = useTransform(scrollYProgress, [0, .65, 1], reduce ? [1, 1, 1] : [1, .96, 1.07]);
  const detailOpacity = useTransform(scrollYProgress, [0, .76, .94], [0, 0, 1]);
  const imageX = useTransform(cursorX, [-1, 1], reduce ? [0, 0] : [14, -14]);
  const imageY = useTransform(cursorY, [-1, 1], reduce ? [0, 0] : [9, -9]);
  const jacketRotateY = useTransform(cursorX, [-1, 1], reduce ? [0, 0] : [-3, 3]);
  const jacketRotateX = useTransform(cursorY, [-1, 1], reduce ? [0, 0] : [2, -2]);

  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (reduce || !visualRef.current) return;
    const rect = visualRef.current.getBoundingClientRect();
    pointerX.set((event.clientX - rect.left) / rect.width * 2 - 1);
    pointerY.set((event.clientY - rect.top) / rect.height * 2 - 1);
  };
  const reset = () => { pointerX.set(0); pointerY.set(0); };

  return <section ref={sectionRef} id="hero" className="relative h-[300vh] bg-[#0d0d0d]">
    <div className="sticky top-0 h-screen overflow-hidden pt-[72px]">
      <motion.div aria-hidden style={{ opacity: brandOpacity, x: brandX, y: brandY, scale: brandScale }} className="pointer-events-none absolute left-[-.05em] top-[20vh] z-0 select-none text-[clamp(112px,19.4vw,360px)] font-bold leading-[.72] tracking-[-.115em] text-white">LAVEZA</motion.div>
      <motion.div aria-hidden style={{ opacity: brandOpacity, x: brandX, y: brandY, scale: brandScale }} className="pointer-events-none absolute bottom-[18vh] right-[-.05em] z-0 select-none text-[clamp(112px,19.4vw,360px)] font-bold leading-[.72] tracking-[-.115em] text-white">SPORTS</motion.div>

      <motion.div style={{ opacity: detailOpacity }} className="shell pointer-events-none relative z-10 flex h-full flex-col justify-between pb-28 pt-12">
        <div className="max-w-[670px] pt-7">
          <p className="eyebrow mb-8 text-red">Premium motorcycle gear / 2026</p>
          <h1 className="display text-[clamp(62px,8.6vw,145px)]">CRAFTED<br />FOR <em className="text-red">THE RIDE.</em></h1>
        </div>
        <div className="flex items-end justify-between gap-8">
          <div>
            <p className="max-w-xs text-base leading-relaxed text-white/65">Technical performance without unnecessary noise. Designed to move with every ride.</p>
            <div className="mt-8 flex items-center gap-7"><a className="pointer-events-auto eyebrow border-b border-red pb-2" href="#shop">Shop jackets →</a><a className="pointer-events-auto eyebrow text-white/60" href="#inside">Explore</a></div>
          </div>
          <p className="eyebrow hidden text-white/45 md:block">Scroll to enter</p>
        </div>
      </motion.div>

      <motion.div ref={visualRef} onPointerMove={move} onPointerLeave={reset} style={{ x: visualX, y: visualY, scale: visualScale }} className="absolute left-[calc(50%-min(21.5vw,350px))] top-[calc(50%-min(21.5vw,350px)+20px)] flex aspect-square w-[min(43vw,700px)] touch-pan-y items-center justify-center">
        <motion.figure style={{ x: imageX, y: imageY, rotateX: jacketRotateX, rotateY: jacketRotateY }} className="product-render relative z-[1] m-0 w-[52%] [transform-style:preserve-3d]">
          <img src="/images/laveza-rider-character.png" alt="Cartoon-styled female rider wearing a Laveza leather motorcycle jacket" />
        </motion.figure>
      </motion.div>

      <motion.div style={{ opacity: detailOpacity }} className="shell pointer-events-none absolute inset-x-0 bottom-0 z-10 mb-0 grid border-t hairline sm:grid-cols-4">{specs.map(([n, l, v]) => <div key={n} className="border-b hairline py-4 sm:border-b-0 sm:border-r sm:px-5 last:border-r-0"><span className="mr-3 text-xs text-red">{n}</span><span className="eyebrow text-white/45">{l}</span><b className="ml-3 text-xs font-medium tracking-wider">{v}</b></div>)}</motion.div>
    </div>
  </section>;
}
