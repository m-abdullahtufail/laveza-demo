'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface GarmentItem {
  slug: string;
  name: string;
  price: string;
  image: string;
  imgW: number;
  imgH: number;
  cropX: number;
  cropY: number;
  cropW: number;
  cropH: number;
  maxRailW: number;
  maxRailH: number;
  isSuit?: boolean;
  addHook?: boolean;
}

const GARMENTS: GarmentItem[] = [
  {
    slug: 'ducati-red',
    name: 'Ducati Red Racing Jacket',
    price: 'Limited Run · Price on Request',
    image: '/images/jacket-ducati-red.png',
    imgW: 2081,
    imgH: 2082,
    cropX: 144,
    cropY: 0,
    cropW: 1768,
    cropH: 1960,
    maxRailW: 256,
    maxRailH: 290,
  },
  {
    slug: 'harley-black',
    name: 'Black Leather Racing Jacket',
    price: 'Limited Run · Price on Request',
    image: '/images/jacket-harley-black.png',
    imgW: 2084,
    imgH: 2605,
    cropX: 0,
    cropY: 48,
    cropW: 2000,
    cropH: 2544,
    maxRailW: 236,
    maxRailH: 294,
  },
  {
    slug: 'ducati-blue-red',
    name: 'Ducati Blue & Red Racing Jacket',
    price: 'Limited Run · Price on Request',
    image: '/images/jacket-ducati-blue-red.png',
    imgW: 2084,
    imgH: 2778,
    cropX: 152,
    cropY: 224,
    cropW: 1848,
    cropH: 2096,
    maxRailW: 256,
    maxRailH: 292,
  },
  {
    slug: 'laveza-classic',
    name: 'Laveza Classic Leather Jacket',
    price: 'Limited Run · Price on Request',
    image: '/images/laveza-leather-jacket-render.png',
    imgW: 1122,
    imgH: 1402,
    cropX: 8,
    cropY: 24,
    cropW: 1104,
    cropH: 1288,
    maxRailW: 232,
    maxRailH: 272,
    addHook: true,
  },
  {
    slug: 'honda-red-blue',
    name: 'Honda Red & Blue Racing Suit',
    price: 'Limited Run · Price on Request',
    image: '/images/jacket-honda-red-blue.png',
    imgW: 2128,
    imgH: 4608,
    cropX: 168,
    cropY: 256,
    cropW: 1784,
    cropH: 3936,
    maxRailW: 210,
    maxRailH: 392,
    isSuit: true,
  },
  {
    slug: 'ducati-aruba',
    name: 'Aruba Ducati Racing Suit',
    price: 'Limited Run · Price on Request',
    image: '/images/jacket-ducati-aruba.png',
    imgW: 2084,
    imgH: 4624,
    cropX: 256,
    cropY: 368,
    cropW: 1688,
    cropH: 3648,
    maxRailW: 210,
    maxRailH: 392,
    isSuit: true,
  },
  {
    slug: 'suzuki-blue',
    name: 'Suzuki Blue Racing Suit',
    price: 'Limited Run · Price on Request',
    image: '/images/jacket-suzuki-blue.png',
    imgW: 2084,
    imgH: 4624,
    cropX: 192,
    cropY: 312,
    cropW: 1840,
    cropH: 4024,
    maxRailW: 210,
    maxRailH: 392,
    isSuit: true,
  },
];

const N = GARMENTS.length;
const SLOT = 180;
const OPEN = 86;
const CX = 750;
const RAIL_BOX_W = 280;
const RAIL_BOX_H = 410;
const BIG_BOX_W = 460;
const BIG_BOX_H = 500;
const EASE = 'cubic-bezier(.2,.8,.2,1)';

const MARQUEE_TOKENS = ['LAVEZA SPORTS', '•', 'LIMITED RUN', '•', 'NO RESTOCKS', '•'];
const MARQUEE_ITEMS = Array.from({ length: 16 }, () => MARQUEE_TOKENS).flat();

declare global {
  interface Window {
    __closet?: {
      openG: (k: number) => void;
      step: (d: number) => void;
      closeG: () => void;
      setHov: (k: number) => void;
    };
  }
}

function getSlotX(k: number, hov: number) {
  let x = CX + (k - (N - 1) / 2) * SLOT;
  if (hov >= 0 && k !== hov) {
    x += Math.sign(k - hov) * OPEN;
  }
  return x;
}

function formatCounter(k: number) {
  const idx = String(k + 1).padStart(2, '0');
  const total = String(N).padStart(2, '0');
  return `${idx} / ${total}`;
}

function computeGarmentBgStyle(item: GarmentItem, isBig: boolean) {
  const boxW = isBig ? BIG_BOX_W : RAIL_BOX_W;
  const maxW = isBig ? (item.isSuit ? 288 : 400) : item.maxRailW;
  const maxH = isBig ? (item.isSuit ? 476 : 425) : item.maxRailH;
  const topPad = item.addHook ? (isBig ? 28 : 22) : isBig ? 10 : 6;

  const s = Math.min(maxW / item.cropW, maxH / item.cropH);
  const bgW = item.imgW * s;
  const bgH = item.imgH * s;
  const renderedW = item.cropW * s;
  const bgX = (boxW - renderedW) / 2 - item.cropX * s;
  const bgY = topPad - item.cropY * s;

  return {
    backgroundImage: `url(${item.image})`,
    backgroundSize: `${bgW.toFixed(2)}px ${bgH.toFixed(2)}px`,
    backgroundPosition: `${bgX.toFixed(2)}px ${bgY.toFixed(2)}px`,
  };
}

function HangerHookSvg({ size = 24 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className="pointer-events-none absolute left-1/2 top-[2px] -translate-x-1/2"
    >
      <path
        d="M12 21V15.5C12 14.3 15 13 15 10C15 8.1 13.7 6.7 12 6.7C10.3 6.7 9 8 9 9.8"
        stroke="#c7c9ce"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function TryTheLook() {
  const sectionRef = useRef<HTMLElement>(null);
  const bigRef = useRef<HTMLDivElement>(null);
  const big2Ref = useRef<HTMLDivElement>(null);
  const garmentRefs = useRef<(HTMLDivElement | null)[]>([]);
  const closeTimerRef = useRef<number | null>(null);
  const hoveredSectionRef = useRef(false);

  const [scaleState, setScaleState] = useState({ k: 0.96, left: 0, height: 730 });
  const [hov, setHov] = useState(-1);
  const [open, setOpen] = useState(-1);
  const [lastCaptionIdx, setLastCaptionIdx] = useState(0);
  const [bigIdx, setBigIdx] = useState(0);
  const [big2Idx, setBig2Idx] = useState(0);
  const [infoIdx, setInfoIdx] = useState(0);
  const [hiddenIdx, setHiddenIdx] = useState(-1);

  const hovRef = useRef(hov);
  const openRef = useRef(open);
  useEffect(() => {
    hovRef.current = hov;
  }, [hov]);
  useEffect(() => {
    openRef.current = open;
  }, [open]);

  // Scale 1500x760 artboard to full section width edge-to-edge
  useEffect(() => {
    const fit = () => {
      const el = sectionRef.current;
      const w = el ? el.clientWidth : window.innerWidth;
      const k = w / 1500;
      setScaleState({ k, left: 0, height: Math.max(220, Math.round(760 * k)) });
    };
    fit();
    window.addEventListener('resize', fit);
    const ro = typeof ResizeObserver !== 'undefined' && sectionRef.current ? new ResizeObserver(fit) : null;
    if (ro && sectionRef.current) ro.observe(sectionRef.current);
    return () => {
      window.removeEventListener('resize', fit);
      ro?.disconnect();
    };
  }, []);

  const updateHov = useCallback((nextHov: number) => {
    setHov(nextHov);
    hovRef.current = nextHov;
    if (nextHov >= 0) setLastCaptionIdx(nextHov);
  }, []);

  const openG = useCallback(
    (k: number) => {
      if (openRef.current >= 0) return;
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }

      const gx = getSlotX(k, k);
      openRef.current = k;
      setOpen(k);
      updateHov(k);
      setBigIdx(k);
      setInfoIdx(k);
      setHiddenIdx(k);

      const bigEl = bigRef.current;
      if (bigEl) {
        bigEl.getAnimations().forEach((a) => a.cancel());
        bigEl.style.opacity = '1';
        bigEl.animate(
          [
            { transform: `translate(${gx - CX}px, 12px) scale(.61)`, opacity: 1 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 750, easing: EASE, fill: 'forwards' }
        );
      }
    },
    [updateHov]
  );

  const step = useCallback(
    (d: number) => {
      const from = openRef.current;
      if (from < 0) return;
      const next = (from + d + N) % N;

      openRef.current = next;
      setOpen(next);
      updateHov(next);
      setInfoIdx(next);
      setHiddenIdx(next);
      setBig2Idx(from);
      setBigIdx(next);

      const big2El = big2Ref.current;
      if (big2El) {
        big2El.getAnimations().forEach((a) => a.cancel());
        big2El.animate(
          [
            { transform: 'none', opacity: 1, filter: 'blur(0)' },
            { transform: `translateX(${-d * 120}px) scale(.94)`, opacity: 0, filter: 'blur(6px)' },
          ],
          { duration: 600, easing: EASE }
        );
      }

      const bigEl = bigRef.current;
      if (bigEl) {
        bigEl.getAnimations().forEach((a) => a.cancel());
        bigEl.style.opacity = '1';
        bigEl.animate(
          [
            { transform: `translateX(${d * 120}px) scale(.94)`, opacity: 0, filter: 'blur(6px)' },
            { transform: 'none', opacity: 1, filter: 'blur(0)' },
          ],
          { duration: 600, easing: EASE, fill: 'forwards' }
        );
      }
    },
    [updateHov]
  );

  const closeG = useCallback(() => {
    const k = openRef.current;
    if (k < 0) return;

    const gx = getSlotX(k, hovRef.current >= 0 ? hovRef.current : k);
    const bigEl = bigRef.current;
    if (bigEl) {
      bigEl.getAnimations().forEach((a) => a.cancel());
      bigEl.animate(
        [
          { transform: 'none', opacity: 1 },
          { transform: `translate(${gx - CX}px, 12px) scale(.61)`, opacity: 1 },
        ],
        { duration: 650, easing: EASE, fill: 'forwards' }
      );
    }

    // Trigger wash-out reverse immediately
    openRef.current = -1;
    setOpen(-1);

    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setHiddenIdx(-1);
      if (bigEl) {
        bigEl.getAnimations().forEach((a) => a.cancel());
        bigEl.style.opacity = '0';
      }
      updateHov(-1);
      closeTimerRef.current = null;
    }, 650);
  }, [updateHov]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  // Keyboard navigation for both rail mode and detail mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (openRef.current >= 0) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          step(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          step(-1);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          closeG();
        }
        return;
      }

      const activeInside =
        hoveredSectionRef.current ||
        (sectionRef.current !== null && sectionRef.current.contains(document.activeElement));
      if (!activeInside) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const next = Math.min(N - 1, hovRef.current + 1);
        updateHov(next);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const next = hovRef.current < 0 ? N - 1 : Math.max(0, hovRef.current - 1);
        updateHov(next);
      } else if (e.key === 'Enter' && hovRef.current >= 0) {
        e.preventDefault();
        openG(hovRef.current);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeG, openG, step, updateHov]);

  // Expose debug hook
  useEffect(() => {
    window.__closet = {
      openG,
      step,
      closeG,
      setHov: (k: number) => updateHov(k),
    };
    return () => {
      delete window.__closet;
    };
  }, [closeG, openG, step, updateHov]);

  const captionItem = GARMENTS[lastCaptionIdx] ?? GARMENTS[0];
  const captionLeft = getSlotX(lastCaptionIdx, hov >= 0 ? hov : lastCaptionIdx);
  const bigItem = GARMENTS[bigIdx] ?? GARMENTS[0];
  const big2Item = GARMENTS[big2Idx] ?? GARMENTS[0];
  const infoItem = GARMENTS[infoIdx] ?? GARMENTS[0];

  return (
    <section
      ref={sectionRef}
      id="try-the-look"
      aria-label="Laveza Sports jacket rail"
      onPointerEnter={() => {
        hoveredSectionRef.current = true;
      }}
      onPointerLeave={() => {
        hoveredSectionRef.current = false;
      }}
      className={`offcut-rail${open >= 0 ? ' rail-open' : ''}`}
      style={{ height: `${scaleState.height}px` }}
    >
      <div
        className="offcut-art"
        style={{
          left: `${scaleState.left}px`,
          top: '0px',
          transform: `scale(${scaleState.k})`,
        }}
      >
        {/* Polished Chrome Rail */}
        <div className="offcut-tube offcut-dim" aria-hidden="true" />

        {/* 5. 3D Edge-on Garments Rack */}
        <div
          className="offcut-rack offcut-dim"
          onPointerLeave={() => {
            if (openRef.current < 0) updateHov(-1);
          }}
        >
          {GARMENTS.map((item, k) => {
            const x = getSlotX(k, hov);
            const faced = k === hov;
            return (
              <div
                key={item.slug}
                ref={(el) => {
                  garmentRefs.current[k] = el;
                }}
                role="button"
                tabIndex={0}
                aria-label={`${item.name}, inspect garment`}
                className={`offcut-g${faced ? ' face' : ''}`}
                style={{
                  left: `${x}px`,
                  visibility: hiddenIdx === k ? 'hidden' : 'visible',
                }}
                onPointerEnter={() => {
                  if (openRef.current < 0) updateHov(k);
                }}
                onFocus={() => {
                  if (openRef.current < 0) updateHov(k);
                }}
                onClick={() => openG(k)}
              >
                <i className="offcut-g-inner" style={computeGarmentBgStyle(item, false)}>
                  {item.addHook && <HangerHookSvg size={24} />}
                </i>
              </div>
            );
          })}
        </div>

        {/* Caption under faced garment */}
        <div
          className={`offcut-cap offcut-dimmer${hov >= 0 ? ' on' : ''}`}
          style={{ left: `${captionLeft}px` }}
        >
          <b>{captionItem.name}</b>
          <span>{captionItem.price}</span>
        </div>

        {/* Red Marquee Band */}
        <div className="offcut-band offcut-dimmer" aria-hidden="true">
          <div className="offcut-track">
            {MARQUEE_ITEMS.map((text, idx) => (
              <span key={idx}>{text}</span>
            ))}
          </div>
        </div>

        {/* 9. Detail View Layer */}
        <div className="offcut-det" aria-hidden={open < 0}>
          <div className="offcut-hit" onClick={closeG} />

          <div ref={big2Ref} className="offcut-big2" style={computeGarmentBgStyle(big2Item, true)}>
            {big2Item.addHook && <HangerHookSvg size={32} />}
          </div>

          <div ref={bigRef} className="offcut-big" style={computeGarmentBgStyle(bigItem, true)}>
            {bigItem.addHook && <HangerHookSvg size={32} />}
          </div>

          <button
            type="button"
            className="offcut-arr offcut-prev"
            aria-label="Previous"
            onClick={() => step(-1)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M15 5 L8 12 L15 19" />
            </svg>
          </button>

          <button
            type="button"
            className="offcut-arr offcut-next"
            aria-label="Next"
            onClick={() => step(1)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M9 5 L16 12 L9 19" />
            </svg>
          </button>

          <div className="offcut-info">
            <div className="offcut-num">{formatCounter(infoIdx)}</div>
            <div className="offcut-name">{infoItem.name}</div>
            <div className="offcut-price">{infoItem.price}</div>
            <a href={`/products/${infoItem.slug}`} className="offcut-pill offcut-ui">
              See availability
            </a>
          </div>

          <button type="button" className="offcut-close offcut-ui" onClick={closeG}>
            Close
          </button>
        </div>
      </div>
    </section>
  );
}
