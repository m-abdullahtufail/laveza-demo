'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';

const teeth = Array.from({ length: 22 });

export default function ZipperLoader() {
  const reduce = useReducedMotion();
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsOpen(false), reduce ? 80 : 1750);
    return () => window.clearTimeout(timer);
  }, [reduce]);

  return <AnimatePresence>{isOpen && <motion.div exit={{ opacity: 0 }} transition={{ duration: .18 }} aria-hidden className="fixed inset-0 z-[200] overflow-hidden bg-[#080808]">
    <motion.div initial={{ x: 0 }} animate={{ x: reduce ? '-100%' : '-105%' }} transition={{ delay: reduce ? 0 : .98, duration: reduce ? .01 : .62, ease: [0.76, 0, 0.24, 1] }} className="absolute inset-y-0 left-0 w-1/2 border-r border-white/10 bg-[linear-gradient(115deg,#030303_0%,#171717_78%,#0a0a0a_100%)] shadow-[inset_-20px_0_28px_rgba(0,0,0,.55)]" />
    <motion.div initial={{ x: 0 }} animate={{ x: reduce ? '100%' : '105%' }} transition={{ delay: reduce ? 0 : .98, duration: reduce ? .01 : .62, ease: [0.76, 0, 0.24, 1] }} className="absolute inset-y-0 right-0 w-1/2 border-l border-white/10 bg-[linear-gradient(245deg,#030303_0%,#171717_78%,#0a0a0a_100%)] shadow-[inset_20px_0_28px_rgba(0,0,0,.55)]" />
    <div className="absolute inset-y-[7vh] left-1/2 z-10 flex w-12 -translate-x-1/2 flex-col justify-between">
      {teeth.map((_, index) => <div key={index} className="flex h-4 items-center justify-center gap-px"><motion.span initial={{ x: 0 }} animate={{ x: reduce ? 0 : -9 }} transition={{ delay: reduce ? 0 : .2 + Math.abs(index - 10.5) * .045, duration: .12 }} className="h-3 w-5 rounded-l-sm border border-black bg-[linear-gradient(135deg,#dedede,#747474)] shadow-[0_1px_1px_rgba(255,255,255,.35)]" /><motion.span initial={{ x: 0 }} animate={{ x: reduce ? 0 : 9 }} transition={{ delay: reduce ? 0 : .2 + Math.abs(index - 10.5) * .045, duration: .12 }} className="h-3 w-5 rounded-r-sm border border-black bg-[linear-gradient(225deg,#dedede,#747474)] shadow-[0_1px_1px_rgba(255,255,255,.35)]" /></div>)}
    </div>
    <motion.div initial={{ y: 0, opacity: 0 }} animate={{ y: reduce ? 0 : '-43vh', opacity: 1 }} transition={{ delay: reduce ? 0 : .18, duration: reduce ? .01 : .74, ease: [0.4, 0, 0.2, 1] }} className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2">
      <div className="relative h-14 w-10 rounded-md border border-[#e4e4e4]/70 bg-[linear-gradient(90deg,#484848,#eeeeee_42%,#777_57%,#232323)] shadow-[0_5px_14px_rgba(0,0,0,.75)]"><span className="absolute left-1/2 top-2 h-4 w-5 -translate-x-1/2 rounded-sm border border-black/70 bg-[#1d1d1d]" /><span className="absolute left-1/2 top-8 h-7 w-3 -translate-x-1/2 rounded-b-full border-x border-b border-[#aaa] bg-[#555]" /></div>
    </motion.div>
    <motion.div initial={{ y: 0, opacity: 0 }} animate={{ y: reduce ? 0 : '43vh', opacity: 1 }} transition={{ delay: reduce ? 0 : .18, duration: reduce ? .01 : .74, ease: [0.4, 0, 0.2, 1] }} className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 rotate-180"><div className="relative h-14 w-10 rounded-md border border-[#e4e4e4]/70 bg-[linear-gradient(90deg,#484848,#eeeeee_42%,#777_57%,#232323)] shadow-[0_5px_14px_rgba(0,0,0,.75)]"><span className="absolute left-1/2 top-2 h-4 w-5 -translate-x-1/2 rounded-sm border border-black/70 bg-[#1d1d1d]" /><span className="absolute left-1/2 top-8 h-7 w-3 -translate-x-1/2 rounded-b-full border-x border-b border-[#aaa] bg-[#555]" /></div></motion.div>
  </motion.div>}</AnimatePresence>;
}
