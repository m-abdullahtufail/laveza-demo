'use client';
import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const products = [
  { slug:'ducati-red', name:'Ducati Red Racing Jacket', image:'/images/jacket-ducati-red.png', detail:'Red, white and black racing design' },
  { slug:'harley-black', name:'Black Leather Racing Jacket', image:'/images/jacket-harley-black.png', detail:'Black jacket with white stripe detailing' },
  { slug:'ducati-blue-red', name:'Ducati Blue & Red Racing Jacket', image:'/images/jacket-ducati-blue-red.png', detail:'Blue, red and black racing design' },
  { slug:'honda-red-blue', name:'Honda Red & Blue Racing Jacket', image:'/images/jacket-honda-red-blue.png', detail:'Red and blue racing design' },
  { slug:'ducati-aruba', name:'Aruba Ducati Racing Jacket', image:'/images/jacket-ducati-aruba.png', detail:'Red, black and white racing design' },
  { slug:'suzuki-blue', name:'Suzuki Blue Racing Jacket', image:'/images/jacket-suzuki-blue.png', detail:'Blue, white and black racing design' },
];
const characters = products.slice(0,4);
export default function Categories(){
  const [active,setActive]=useState(0); const reduce=useReducedMotion();
  const move=(n:number)=>setActive((active+n+4)%4);
  return <section id="categories" className="shell py-24 md:py-32" aria-labelledby="jackets-heading">
    <div className="mb-12 flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow text-red">The jacket collection</p><h2 id="jackets-heading" className="display mt-4 text-[clamp(48px,7vw,100px)]">BUILT FOR <em>THE RIDE.</em></h2><p className="mt-5 max-w-xl text-white/60">Explore six racing jacket designs from Laveza Sports.</p></div><span className="eyebrow text-white/50">JACKETS / 06</span></div>
    <div className="relative mb-16 overflow-hidden border-y hairline bg-[#111]" onKeyDown={e=>{if(e.key==='ArrowLeft'){e.preventDefault();move(-1)}if(e.key==='ArrowRight'){e.preventDefault();move(1)}}} tabIndex={0} aria-label="Featured jacket carousel">
      <div className="grid min-h-[310px] items-center gap-3 px-5 py-8 sm:min-h-[390px] sm:grid-cols-[60px_1fr_60px] sm:px-8">
        <button className="focus z-10 hidden min-h-11 border hairline sm:block" onClick={()=>move(-1)} aria-label="Previous jacket">←</button>
        <div className="relative h-[280px] sm:h-[350px]" aria-live="polite" aria-atomic="true"><AnimatePresence mode="wait"><motion.div key={active} initial={{opacity:0,x:reduce?0:20,scale:.98}} animate={{opacity:1,x:0,scale:1}} exit={{opacity:0,x:reduce?0:-20}} transition={{duration:reduce?0:.35,ease:[.22,1,.36,1]}} className="absolute inset-0 flex items-center justify-center"><img src={characters[active].image} alt={characters[active].detail} className="h-full w-full object-contain"/><span className="absolute bottom-2 left-2 eyebrow bg-black/70 px-3 py-2">FEATURED JACKET / {String(active+1).padStart(2,'0')}</span></motion.div></AnimatePresence></div>
        <button className="focus z-10 hidden min-h-11 border hairline sm:block" onClick={()=>move(1)} aria-label="Next jacket">→</button>
      </div><div className="flex items-center justify-center gap-5 pb-5 sm:absolute sm:bottom-5 sm:right-8 sm:pb-0"><button className="min-h-11 min-w-11 border hairline sm:hidden" onClick={()=>move(-1)} aria-label="Previous jacket">←</button><span className="eyebrow" aria-live="polite">{String(active+1).padStart(2,'0')} / 04</span><button className="min-h-11 min-w-11 border hairline sm:hidden" onClick={()=>move(1)} aria-label="Next jacket">→</button></div>
    </div>
    <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{products.map((p,i)=><a key={p.slug} href={`/products/${p.slug}`} className="group focus block"><div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden bg-[#151515] p-5"><img src={p.image} alt={p.detail} loading="lazy" className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"/><span className="absolute bottom-4 right-4 eyebrow">VIEW JACKET ↗</span></div><div className="flex items-start justify-between gap-3 border-b hairline py-4"><div><h3 className="text-sm">{p.name}</h3><p className="mt-2 text-xs text-white/45">Price and options to be added</p></div><span className="eyebrow text-red">0{i+1}</span></div></a>)}</div>
  </section>;
}
