'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const looks=[
 {src:'/images/jacket-ducati-red.png',name:'Ducati Red Racing Jacket',color:'#751e1b',slug:'ducati-red'},
 {src:'/images/jacket-harley-black.png',name:'Black Leather Racing Jacket',color:'#252525',slug:'harley-black'},
 {src:'/images/jacket-ducati-blue-red.png',name:'Ducati Blue & Red Racing Jacket',color:'#173e6c',slug:'ducati-blue-red'},
 {src:'/images/jacket-honda-red-blue.png',name:'Honda Red & Blue Racing Jacket',color:'#713637',slug:'honda-red-blue'},
];
export default function RiderLooks(){
 const [active,setActive]=useState(0),[busy,setBusy]=useState(false),[mobile,setMobile]=useState(false); const reduce=useReducedMotion();
 useEffect(()=>{const resize=()=>setMobile(window.innerWidth<640);resize();window.addEventListener('resize',resize);return()=>window.removeEventListener('resize',resize)},[]);
 const navigate=(dir:'next'|'prev')=>{if(busy)return;setBusy(true);setActive(i=>(i+(dir==='next'?1:3))%4);window.setTimeout(()=>setBusy(false),reduce?0:650)};
 const roles=[active,(active+3)%4,(active+1)%4,(active+2)%4];
 return <section className="rider-looks relative isolate min-h-[620px] overflow-hidden sm:min-h-[720px]" style={{backgroundColor:looks[active].color}} aria-label="Riding jacket looks">
  <div className="absolute inset-x-0 top-[18%] z-0 select-none text-center font-serif text-[clamp(72px,22vw,300px)] uppercase leading-none tracking-[-.06em] text-white/20" aria-hidden="true">RIDE READY</div>
  <div className="absolute left-6 top-6 z-30 eyebrow text-white">LAVEZA SPORTS / JACKET LOOKS</div>
  <div className="absolute inset-0 z-[1]" aria-label="Four jacket carousel. Use arrow keys to navigate." tabIndex={0} onKeyDown={e=>{if(e.key==='ArrowLeft'){e.preventDefault();navigate('prev')}if(e.key==='ArrowRight'){e.preventDefault();navigate('next')}}}>
   {looks.map((item,i)=>{let role='back';if(i===roles[0])role='center';else if(i===roles[1])role='left';else if(i===roles[2])role='right';const center=role==='center',side=role==='left'||role==='right';const left=center?'50%':role==='left'?(mobile?'19%':'30%'):role==='right'?(mobile?'81%':'70%'):'50%';const height=center?(mobile?'66%':'92%'):side?(mobile?'25%':'42%'):(mobile?'20%':'32%');return <motion.div key={item.src} animate={{left, height, bottom:center?0:(mobile?'25%':'7%'),x:'-50%',scale:center?(mobile?1.05:1.35):side?(mobile?.78:.92):.78,opacity:center?.3:side?.68:.32,filter:center?'blur(1px)':side?'blur(2px)':'blur(5px)'}} transition={{duration:reduce?0:.65,ease:[.4,0,.2,1]}} className="absolute aspect-[.6/1]" style={{zIndex:center?10:side?8:5,willChange:'transform,filter,opacity'}}><img src={item.src} alt={center?item.name:''} draggable={false} className="h-full w-full object-contain object-bottom"/></motion.div>})}
   <img src="/images/laveza-rider-character.png" alt="Laveza rider character wearing a motorcycle jacket" className="pointer-events-none absolute bottom-0 left-1/2 z-20 h-[76%] w-[min(58vw,440px)] -translate-x-1/2 object-contain object-bottom drop-shadow-[0_24px_32px_rgba(0,0,0,.35)] sm:h-[88%]"/>
  </div>
  <div className="absolute bottom-6 left-5 z-30 max-w-[320px] text-white sm:bottom-12 sm:left-12"><p className="eyebrow font-bold tracking-widest">{looks[active].name}</p><p className="mt-3 hidden max-w-sm text-sm leading-relaxed text-white/80 sm:block">Explore the jacket collection. Select a look to view its product details.</p><div className="mt-4 flex gap-3"><button className="focus h-12 w-12 rounded-full border-2 border-white text-xl transition hover:scale-105 hover:bg-white/10 sm:h-14 sm:w-14" aria-label="Previous jacket" onClick={()=>navigate('prev')}>←</button><button className="focus h-12 w-12 rounded-full border-2 border-white text-xl transition hover:scale-105 hover:bg-white/10 sm:h-14 sm:w-14" aria-label="Next jacket" onClick={()=>navigate('next')}>→</button></div></div>
  <a href={`/products/${looks[active].slug}`} className="focus absolute bottom-8 right-5 z-30 flex items-center gap-3 font-serif text-2xl uppercase text-white sm:bottom-14 sm:right-10 sm:text-5xl">Explore jacket <span aria-hidden="true">→</span></a>
  <div className="absolute right-5 top-6 z-30 eyebrow text-white sm:right-8">0{active+1} / 04</div>
  <div className="absolute bottom-0 left-0 z-30 h-1 bg-white/90 transition-all" style={{width:`${(active+1)*25}%`}}/>
 </section>
}
