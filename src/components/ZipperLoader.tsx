'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useId, useMemo, useRef, useState } from 'react';

const DEFAULT_W = 1440;
const DEFAULT_H = 900;
const TOTAL_DURATION_MS = 1850;
const PULL_START = 0.09;
const PULL_END = 0.72;
const SWEEP_START = 0.70;

function clamp(v: number, min = 0, max = 1) {
  return Math.max(min, Math.min(max, v));
}

function easeZipPull(t: number) {
  // Smooth human-like pull: crisp initial release, steady glide, subtle settle at bottom stop
  return t < 0.45
    ? 2.2 * t * t
    : 1 - Math.pow(-2 * t + 2, 2.4) / 2.2;
}

function easeSweepApart(t: number) {
  return t === 0 ? 0 : t === 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2;
}

interface CurveSample {
  y: number;
  dx: number;
  angleDeg: number;
}

function computeParting(y: number, sliderY: number, w: number, h: number, scale: number): CurveSample {
  if (y >= sliderY) {
    return { y, dx: 0, angleDeg: 0 };
  }
  const d = sliderY - y;
  const maxFlare = Math.min(w * 0.34, 380);
  const ratio = d / Math.max(h, 420);
  const expTerm = 1 - Math.exp(-d / (10.5 * scale));
  const dx = 10.5 * scale * expTerm + 0.32 * d + maxFlare * Math.pow(ratio, 1.55);

  const dExp = Math.exp(-d / (10.5 * scale));
  const dPoly = (1.55 * maxFlare * Math.pow(ratio, 0.55)) / Math.max(h, 420);
  const slope = dExp + 0.32 + dPoly;
  const angleDeg = (Math.atan(slope) * 180) / Math.PI;
  return { y, dx, angleDeg };
}

// Realistic stamped metal zipper tooth (Left tooth pointing +X; Right tooth mirrors via scale(-1,1))
const TOOTH_BODY_PATH =
  'M -7.5 -3.75 L -2.6 -3.75 C -1.4 -3.75 -0.8 -2.85 0.6 -2.85 L 4.2 -3.65 C 7.6 -3.95 9.8 -2.15 9.8 0 C 9.8 2.15 7.6 3.95 4.2 3.65 L 0.6 2.85 C -0.8 2.85 -1.4 3.75 -2.6 3.75 L -7.5 3.75 C -8.3 3.75 -8.7 2.8 -8.7 0 C -8.7 -2.8 -8.3 -3.75 -7.5 -3.75 Z';
const TOOTH_HIGHLIGHT_PATH =
  'M -7.1 -2.85 L -2.4 -2.85 C -1.2 -2.85 -0.6 -2.05 0.8 -2.05 L 4.3 -2.75 C 6.7 -2.95 8.4 -1.75 8.5 -0.45 C 6.9 -1.1 4.8 -1.25 1.2 -1.05 L -6.8 -1.15 Z';
const TOOTH_SHADOW_PATH =
  'M -7.1 2.95 L -2.5 2.95 C -1.2 2.95 -0.5 2.1 0.8 2.1 L 4.3 2.8 C 6.8 2.95 8.4 1.85 8.5 0.65 C 6.5 1.55 4.2 1.75 0.8 1.55 L -6.9 1.65 Z';

export default function ZipperLoader() {
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, '');
  const [isOpen, setIsOpen] = useState(true);
  const [viewport, setViewport] = useState({ w: DEFAULT_W, h: DEFAULT_H, synced: false });

  const leftFlapRef = useRef<SVGPathElement>(null);
  const rightFlapRef = useRef<SVGPathElement>(null);
  const leftGrainRef = useRef<SVGPathElement>(null);
  const rightGrainRef = useRef<SVGPathElement>(null);
  const leftFlapShadowRef = useRef<SVGPathElement>(null);
  const rightFlapShadowRef = useRef<SVGPathElement>(null);
  const leftEdgeRef = useRef<SVGPathElement>(null);
  const rightEdgeRef = useRef<SVGPathElement>(null);
  const leftStitch1Ref = useRef<SVGPathElement>(null);
  const rightStitch1Ref = useRef<SVGPathElement>(null);
  const leftStitch2Ref = useRef<SVGPathElement>(null);
  const rightStitch2Ref = useRef<SVGPathElement>(null);
  const leftTapeRef = useRef<SVGPathElement>(null);
  const rightTapeRef = useRef<SVGPathElement>(null);
  const leftCordRef = useRef<SVGPathElement>(null);
  const rightCordRef = useRef<SVGPathElement>(null);
  const leftTopStopRef = useRef<SVGGElement>(null);
  const rightTopStopRef = useRef<SVGGElement>(null);
  const leftBoxRef = useRef<SVGGElement>(null);
  const rightPinRef = useRef<SVGGElement>(null);
  const sliderRef = useRef<SVGGElement>(null);
  const pullTabRef = useRef<SVGGElement>(null);
  const leftTeethRefs = useRef<(SVGGElement | null)[]>([]);
  const rightTeethRefs = useRef<(SVGGElement | null)[]>([]);

  useEffect(() => {
    const updateSize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight, synced: true });
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const geometry = useMemo(() => {
    const { w, h } = viewport;
    const scale = Math.max(0.82, Math.min(1.18, Math.min(w, h) / 860));
    const pitch = 16 * scale;
    const yTop = 18 * scale;
    const yStart = 30 * scale;
    const yEnd = h - 58 * scale;
    const count = Math.max(18, Math.floor((yEnd - yTop) / pitch) + 1);
    const teethIndices = Array.from({ length: count }, (_, i) => i);
    return { w, h, cx: w / 2, scale, pitch, yTop, yStart, yEnd, teethIndices };
  }, [viewport]);

  useEffect(() => {
    if (reduce) {
      const timer = window.setTimeout(() => setIsOpen(false), 90);
      return () => window.clearTimeout(timer);
    }
    if (!viewport.synced) return;

    const { w, h, cx, scale, pitch, yTop, yStart, yEnd, teethIndices } = geometry;
    let rafId = 0;
    const startTime = performance.now();

    const applyFrame = (progress: number) => {
      const pullNorm = clamp((progress - PULL_START) / (PULL_END - PULL_START));
      const sweepNorm = clamp((progress - SWEEP_START) / (1 - SWEEP_START));
      const zipT = easeZipPull(pullNorm);
      const sweepT = easeSweepApart(sweepNorm);

      const sliderY = yStart + zipT * (yEnd - yStart);
      const sweepOffset = sweepT * (w * 0.62);

      // Build sampled curve from top edge to bottom edge
      const sampleYs: number[] = [];
      const steps = 38;
      for (let i = 0; i <= steps; i++) {
        sampleYs.push(-20 + ((h + 40) * i) / steps);
      }
      // Ensure exact sample right at sliderY for crisp V-apex
      sampleYs.push(sliderY);
      sampleYs.sort((a, b) => a - b);

      const samples = sampleYs.map((y) => computeParting(y, sliderY, w, h, scale));

      const leftLeatherEdgePts: string[] = [];
      const rightLeatherEdgePts: string[] = [];
      const leftTapeOuterPts: string[] = [];
      const leftTapeInnerPts: string[] = [];
      const rightTapeOuterPts: string[] = [];
      const rightTapeInnerPts: string[] = [];
      const leftStitch1Pts: string[] = [];
      const leftStitch2Pts: string[] = [];
      const rightStitch1Pts: string[] = [];
      const rightStitch2Pts: string[] = [];

      const tapeInnerOffset = 6.5 * scale;
      const tapeOuterOffset = 25 * scale;
      const leatherOverlapOffset = 14.5 * scale;
      const stitch1Offset = 21.5 * scale;
      const stitch2Offset = 28.5 * scale;

      for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        const lx = cx - s.dx - sweepOffset;
        const rx = cx + s.dx + sweepOffset;

        leftLeatherEdgePts.push(`${(lx - leatherOverlapOffset).toFixed(1)},${s.y.toFixed(1)}`);
        rightLeatherEdgePts.push(`${(rx + leatherOverlapOffset).toFixed(1)},${s.y.toFixed(1)}`);

        leftTapeInnerPts.push(`${(lx - tapeInnerOffset).toFixed(1)},${s.y.toFixed(1)}`);
        leftTapeOuterPts.push(`${(lx - tapeOuterOffset).toFixed(1)},${s.y.toFixed(1)}`);
        rightTapeInnerPts.push(`${(rx + tapeInnerOffset).toFixed(1)},${s.y.toFixed(1)}`);
        rightTapeOuterPts.push(`${(rx + tapeOuterOffset).toFixed(1)},${s.y.toFixed(1)}`);

        leftStitch1Pts.push(`${(lx - stitch1Offset).toFixed(1)},${s.y.toFixed(1)}`);
        leftStitch2Pts.push(`${(lx - stitch2Offset).toFixed(1)},${s.y.toFixed(1)}`);
        rightStitch1Pts.push(`${(rx + stitch1Offset).toFixed(1)},${s.y.toFixed(1)}`);
        rightStitch2Pts.push(`${(rx + stitch2Offset).toFixed(1)},${s.y.toFixed(1)}`);
      }

      const leftFlapPath = `M -120,-20 L ${leftLeatherEdgePts.join(' L ')} L -120,${h + 20} Z`;
      const rightFlapPath = `M ${w + 120},-20 L ${rightLeatherEdgePts.join(' L ')} L ${w + 120},${h + 20} Z`;

      leftFlapRef.current?.setAttribute('d', leftFlapPath);
      rightFlapRef.current?.setAttribute('d', rightFlapPath);
      leftGrainRef.current?.setAttribute('d', leftFlapPath);
      rightGrainRef.current?.setAttribute('d', rightFlapPath);
      leftFlapShadowRef.current?.setAttribute('d', `M ${leftLeatherEdgePts.join(' L ')}`);
      rightFlapShadowRef.current?.setAttribute('d', `M ${rightLeatherEdgePts.join(' L ')}`);
      leftEdgeRef.current?.setAttribute('d', `M ${leftLeatherEdgePts.join(' L ')}`);
      rightEdgeRef.current?.setAttribute('d', `M ${rightLeatherEdgePts.join(' L ')}`);

      leftStitch1Ref.current?.setAttribute('d', `M ${leftStitch1Pts.join(' L ')}`);
      leftStitch2Ref.current?.setAttribute('d', `M ${leftStitch2Pts.join(' L ')}`);
      rightStitch1Ref.current?.setAttribute('d', `M ${rightStitch1Pts.join(' L ')}`);
      rightStitch2Ref.current?.setAttribute('d', `M ${rightStitch2Pts.join(' L ')}`);

      leftTapeRef.current?.setAttribute(
        'd',
        `M ${leftTapeOuterPts.join(' L ')} L ${[...leftTapeInnerPts].reverse().join(' L ')} Z`
      );
      rightTapeRef.current?.setAttribute(
        'd',
        `M ${rightTapeOuterPts.join(' L ')} L ${[...rightTapeInnerPts].reverse().join(' L ')} Z`
      );
      leftCordRef.current?.setAttribute('d', `M ${leftTapeInnerPts.join(' L ')}`);
      rightCordRef.current?.setAttribute('d', `M ${rightTapeInnerPts.join(' L ')}`);

      // Update staggered interlocking metal teeth
      for (let i = 0; i < teethIndices.length; i++) {
        const yR = yTop + i * pitch;
        const pR = computeParting(yR, sliderY, w, h, scale);
        const rx = cx + pR.dx + sweepOffset + tapeInnerOffset;
        const rEl = rightTeethRefs.current[i];
        if (rEl) {
          rEl.setAttribute(
            'transform',
            `translate(${rx.toFixed(1)} ${yR.toFixed(1)}) rotate(${pR.angleDeg.toFixed(2)}) scale(${(-scale).toFixed(3)} ${scale.toFixed(3)})`
          );
        }

        const yL = yTop + i * pitch + pitch * 0.5;
        const pL = computeParting(yL, sliderY, w, h, scale);
        const lx = cx - pL.dx - sweepOffset - tapeInnerOffset;
        const lEl = leftTeethRefs.current[i];
        if (lEl) {
          lEl.setAttribute(
            'transform',
            `translate(${lx.toFixed(1)} ${yL.toFixed(1)}) rotate(${(-pL.angleDeg).toFixed(2)}) scale(${scale.toFixed(3)})`
          );
        }
      }

      // Top stops (crimped metal caps at collar end)
      const pTop = computeParting(yTop - 8 * scale, sliderY, w, h, scale);
      leftTopStopRef.current?.setAttribute(
        'transform',
        `translate(${(cx - pTop.dx - sweepOffset - tapeInnerOffset).toFixed(1)} ${(yTop - 8 * scale).toFixed(1)}) rotate(${(-pTop.angleDeg).toFixed(2)}) scale(${scale.toFixed(3)})`
      );
      rightTopStopRef.current?.setAttribute(
        'transform',
        `translate(${(cx + pTop.dx + sweepOffset + tapeInnerOffset).toFixed(1)} ${(yTop - 8 * scale).toFixed(1)}) rotate(${pTop.angleDeg.toFixed(2)}) scale(${(-scale).toFixed(3)} ${scale.toFixed(3)})`
      );

      // Bottom separating retainer box & insertion pin
      const boxY = yEnd + 18 * scale;
      leftBoxRef.current?.setAttribute(
        'transform',
        `translate(${(cx - sweepOffset).toFixed(1)} ${boxY.toFixed(1)}) scale(${scale.toFixed(3)})`
      );
      rightPinRef.current?.setAttribute(
        'transform',
        `translate(${(cx + sweepOffset).toFixed(1)} ${boxY.toFixed(1)}) scale(${scale.toFixed(3)})`
      );

      // Slider moves with the left retainer side during final sweep-off
      const sliderX = cx - sweepOffset;
      sliderRef.current?.setAttribute(
        'transform',
        `translate(${sliderX.toFixed(1)} ${sliderY.toFixed(1)}) scale(${scale.toFixed(3)})`
      );

      // Pull tab dynamic inertia: gentle anticipation tug, velocity tilt, damped settle
      const preTug = progress < PULL_START ? Math.sin((progress / PULL_START) * Math.PI) * -7 : 0;
      const speedImpulse = pullNorm > 0 && pullNorm < 1 ? Math.sin(pullNorm * Math.PI) * 11 : 0;
      const settleSwing = pullNorm >= 1 ? Math.sin((progress - PULL_END) * 28) * Math.exp(-(progress - PULL_END) * 9) * 8 : 0;
      const pullAngle = preTug + speedImpulse + settleSwing;
      pullTabRef.current?.setAttribute('transform', `rotate(${pullAngle.toFixed(2)})`);
    };

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = clamp(elapsed / TOTAL_DURATION_MS);
      applyFrame(progress);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setIsOpen(false);
      }
    };

    applyFrame(0);
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [geometry, reduce, viewport.synced]);

  const { w, h, cx, scale, pitch, yTop, yStart, yEnd, teethIndices } = geometry;
  const tapeInnerOffset = 6.5 * scale;
  const tapeOuterOffset = 25 * scale;
  const leatherOverlapOffset = 14.5 * scale;
  const stitch1Offset = 21.5 * scale;
  const stitch2Offset = 28.5 * scale;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0.08 : 0.22, ease: 'easeOut' }}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[200] overflow-hidden select-none"
        >
          <svg
            viewBox={`0 0 ${w} ${h}`}
            preserveAspectRatio={viewport.synced ? 'none' : 'xMidYMid slice'}
            className="h-full w-full block"
          >
            <defs>
              {/* Full-grain matte black motorcycle leather gradient */}
              <linearGradient id={`${uid}-leather-l`} x1="0%" y1="0%" x2="100%" y2="8%">
                <stop offset="0%" stopColor="#070708" />
                <stop offset="55%" stopColor="#121214" />
                <stop offset="88%" stopColor="#1b1b1e" />
                <stop offset="97%" stopColor="#141416" />
                <stop offset="100%" stopColor="#09090a" />
              </linearGradient>
              <linearGradient id={`${uid}-leather-r`} x1="100%" y1="0%" x2="0%" y2="8%">
                <stop offset="0%" stopColor="#070708" />
                <stop offset="55%" stopColor="#121214" />
                <stop offset="88%" stopColor="#1b1b1e" />
                <stop offset="97%" stopColor="#141416" />
                <stop offset="100%" stopColor="#09090a" />
              </linearGradient>

              {/* Micro pebbled leather grain pattern */}
              <pattern id={`${uid}-grain`} width="64" height="64" patternUnits="userSpaceOnUse">
                <rect width="64" height="64" fill="transparent" />
                <circle cx="7" cy="9" r="1.1" fill="rgba(255,255,255,0.022)" />
                <circle cx="21" cy="5" r="0.9" fill="rgba(0,0,0,0.35)" />
                <circle cx="34" cy="14" r="1.2" fill="rgba(255,255,255,0.018)" />
                <circle cx="52" cy="8" r="1" fill="rgba(0,0,0,0.32)" />
                <circle cx="13" cy="26" r="1.3" fill="rgba(0,0,0,0.28)" />
                <circle cx="28" cy="31" r="0.9" fill="rgba(255,255,255,0.02)" />
                <circle cx="46" cy="25" r="1.1" fill="rgba(255,255,255,0.016)" />
                <circle cx="59" cy="34" r="1" fill="rgba(0,0,0,0.3)" />
                <circle cx="6" cy="46" r="1" fill="rgba(255,255,255,0.02)" />
                <circle cx="22" cy="52" r="1.2" fill="rgba(0,0,0,0.34)" />
                <circle cx="39" cy="45" r="1" fill="rgba(255,255,255,0.018)" />
                <circle cx="54" cy="56" r="1.1" fill="rgba(0,0,0,0.3)" />
                <path d="M0 18 Q16 14 32 19 T64 17" stroke="rgba(255,255,255,0.012)" strokeWidth="0.7" fill="none" />
                <path d="M0 49 Q20 53 40 48 T64 51" stroke="rgba(0,0,0,0.22)" strokeWidth="0.8" fill="none" />
              </pattern>

              {/* Woven herringbone / twill zipper fabric tape pattern */}
              <pattern id={`${uid}-tape`} width="8" height="8" patternUnits="userSpaceOnUse">
                <rect width="8" height="8" fill="#131316" />
                <path d="M0 4 L4 0 L8 4 L4 8 Z" fill="none" stroke="#1e1e23" strokeWidth="1" />
                <path d="M0 0 L8 8 M8 0 L0 8" stroke="#0b0b0d" strokeWidth="0.75" opacity="0.65" />
              </pattern>

              {/* Brushed gunmetal / antique silver tooth gradient */}
              <linearGradient id={`${uid}-tooth-metal`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6a6a70" />
                <stop offset="28%" stopColor="#d4d4d8" />
                <stop offset="52%" stopColor="#8e8e95" />
                <stop offset="82%" stopColor="#46464b" />
                <stop offset="100%" stopColor="#1e1e21" />
              </linearGradient>

              {/* Slider body brushed steel gradient */}
              <linearGradient id={`${uid}-slider-body`} x1="0%" y1="0%" x2="100%" y2="25%">
                <stop offset="0%" stopColor="#262629" />
                <stop offset="22%" stopColor="#7a7a82" />
                <stop offset="46%" stopColor="#e4e4e7" />
                <stop offset="68%" stopColor="#626268" />
                <stop offset="100%" stopColor="#1c1c1f" />
              </linearGradient>

              <linearGradient id={`${uid}-slider-face`} x1="15%" y1="0%" x2="85%" y2="100%">
                <stop offset="0%" stopColor="#94949c" />
                <stop offset="42%" stopColor="#3c3c42" />
                <stop offset="100%" stopColor="#19191c" />
              </linearGradient>

              <linearGradient id={`${uid}-pull-metal`} x1="0%" y1="0%" x2="100%" y2="15%">
                <stop offset="0%" stopColor="#3b3b40" />
                <stop offset="30%" stopColor="#d8d8de" />
                <stop offset="56%" stopColor="#8b8b93" />
                <stop offset="100%" stopColor="#232327" />
              </linearGradient>

              <filter id={`${uid}-soft-shadow`} x="-35%" y="-25%" width="170%" height="170%">
                <feDropShadow dx="0" dy="5" stdDeviation="4.5" floodColor="#000000" floodOpacity="0.72" />
              </filter>
            </defs>

            {/* Drop shadow cast by parting leather flaps onto the Hero underneath */}
            <path
              ref={leftFlapShadowRef}
              d={`M ${cx - leatherOverlapOffset},-20 L ${cx - leatherOverlapOffset},${h + 20}`}
              fill="none"
              stroke="rgba(0,0,0,0.72)"
              strokeWidth={28 * scale}
              strokeLinecap="round"
            />
            <path
              ref={rightFlapShadowRef}
              d={`M ${cx + leatherOverlapOffset},-20 L ${cx + leatherOverlapOffset},${h + 20}`}
              fill="none"
              stroke="rgba(0,0,0,0.72)"
              strokeWidth={28 * scale}
              strokeLinecap="round"
            />

            {/* Woven fabric zipper tape (Left & Right) */}
            <path
              ref={leftTapeRef}
              d={`M ${cx - tapeOuterOffset},-20 L ${cx - tapeOuterOffset},${h + 20} L ${cx - tapeInnerOffset},${h + 20} L ${cx - tapeInnerOffset},-20 Z`}
              fill={`url(#${uid}-tape)`}
            />
            <path
              ref={rightTapeRef}
              d={`M ${cx + tapeOuterOffset},-20 L ${cx + tapeOuterOffset},${h + 20} L ${cx + tapeInnerOffset},${h + 20} L ${cx + tapeInnerOffset},-20 Z`}
              fill={`url(#${uid}-tape)`}
            />

            {/* Corded inner tape bead holding the metal teeth */}
            <path
              ref={leftCordRef}
              d={`M ${cx - tapeInnerOffset},-20 L ${cx - tapeInnerOffset},${h + 20}`}
              fill="none"
              stroke="#242429"
              strokeWidth={2.4 * scale}
            />
            <path
              ref={rightCordRef}
              d={`M ${cx + tapeInnerOffset},-20 L ${cx + tapeInnerOffset},${h + 20}`}
              fill="none"
              stroke="#242429"
              strokeWidth={2.4 * scale}
            />

            {/* Leather jacket flaps (Left & Right) */}
            <path
              ref={leftFlapRef}
              d={`M -120,-20 L ${cx - leatherOverlapOffset},-20 L ${cx - leatherOverlapOffset},${h + 20} L -120,${h + 20} Z`}
              fill={`url(#${uid}-leather-l)`}
            />
            <path
              ref={rightFlapRef}
              d={`M ${w + 120},-20 L ${cx + leatherOverlapOffset},-20 L ${cx + leatherOverlapOffset},${h + 20} L ${w + 120},${h + 20} Z`}
              fill={`url(#${uid}-leather-r)`}
            />

            {/* Pebbled leather grain clipped strictly to the left & right flaps */}
            <path
              ref={leftGrainRef}
              d={`M -120,-20 L ${cx - leatherOverlapOffset},-20 L ${cx - leatherOverlapOffset},${h + 20} L -120,${h + 20} Z`}
              fill={`url(#${uid}-grain)`}
              style={{ mixBlendMode: 'overlay', opacity: 0.9 }}
            />
            <path
              ref={rightGrainRef}
              d={`M ${w + 120},-20 L ${cx + leatherOverlapOffset},-20 L ${cx + leatherOverlapOffset},${h + 20} L ${w + 120},${h + 20} Z`}
              fill={`url(#${uid}-grain)`}
              style={{ mixBlendMode: 'overlay', opacity: 0.9 }}
            />

            {/* Folded leather welt edge specular highlight */}
            <path
              ref={leftEdgeRef}
              d={`M ${cx - leatherOverlapOffset},-20 L ${cx - leatherOverlapOffset},${h + 20}`}
              fill="none"
              stroke="rgba(255,255,255,0.11)"
              strokeWidth={1.6 * scale}
            />
            <path
              ref={rightEdgeRef}
              d={`M ${cx + leatherOverlapOffset},-20 L ${cx + leatherOverlapOffset},${h + 20}`}
              fill="none"
              stroke="rgba(255,255,255,0.11)"
              strokeWidth={1.6 * scale}
            />

            {/* Double-needle leather topstitching along zipper welt */}
            <path
              ref={leftStitch1Ref}
              d={`M ${cx - stitch1Offset},-20 L ${cx - stitch1Offset},${h + 20}`}
              fill="none"
              stroke="rgba(218,214,205,0.22)"
              strokeWidth={1.3 * scale}
              strokeDasharray={`${6.5 * scale} ${4.5 * scale}`}
              strokeLinecap="round"
            />
            <path
              ref={leftStitch2Ref}
              d={`M ${cx - stitch2Offset},-20 L ${cx - stitch2Offset},${h + 20}`}
              fill="none"
              stroke="rgba(218,214,205,0.16)"
              strokeWidth={1.25 * scale}
              strokeDasharray={`${6.5 * scale} ${4.5 * scale}`}
              strokeLinecap="round"
            />
            <path
              ref={rightStitch1Ref}
              d={`M ${cx + stitch1Offset},-20 L ${cx + stitch1Offset},${h + 20}`}
              fill="none"
              stroke="rgba(218,214,205,0.22)"
              strokeWidth={1.3 * scale}
              strokeDasharray={`${6.5 * scale} ${4.5 * scale}`}
              strokeLinecap="round"
            />
            <path
              ref={rightStitch2Ref}
              d={`M ${cx + stitch2Offset},-20 L ${cx + stitch2Offset},${h + 20}`}
              fill="none"
              stroke="rgba(218,214,205,0.16)"
              strokeWidth={1.25 * scale}
              strokeDasharray={`${6.5 * scale} ${4.5 * scale}`}
              strokeLinecap="round"
            />

            {/* Staggered interlocking YKK-style metal zipper teeth */}
            <g>
              {teethIndices.map((i) => {
                const yR = yTop + i * pitch;
                const yL = yTop + i * pitch + pitch * 0.5;
                return (
                  <g key={i}>
                    <g
                      ref={(el) => {
                        rightTeethRefs.current[i] = el;
                      }}
                      transform={`translate(${(cx + tapeInnerOffset).toFixed(1)} ${yR.toFixed(1)}) scale(${-scale} ${scale})`}
                    >
                      <path d={TOOTH_BODY_PATH} fill={`url(#${uid}-tooth-metal)`} stroke="#0a0a0c" strokeWidth="0.7" />
                      <path d={TOOTH_HIGHLIGHT_PATH} fill="rgba(255,255,255,0.34)" />
                      <path d={TOOTH_SHADOW_PATH} fill="rgba(0,0,0,0.42)" />
                    </g>
                    <g
                      ref={(el) => {
                        leftTeethRefs.current[i] = el;
                      }}
                      transform={`translate(${(cx - tapeInnerOffset).toFixed(1)} ${yL.toFixed(1)}) scale(${scale})`}
                    >
                      <path d={TOOTH_BODY_PATH} fill={`url(#${uid}-tooth-metal)`} stroke="#0a0a0c" strokeWidth="0.7" />
                      <path d={TOOTH_HIGHLIGHT_PATH} fill="rgba(255,255,255,0.34)" />
                      <path d={TOOTH_SHADOW_PATH} fill="rgba(0,0,0,0.42)" />
                    </g>
                  </g>
                );
              })}
            </g>

            {/* Crimped metal top stops */}
            <g
              ref={leftTopStopRef}
              transform={`translate(${(cx - tapeInnerOffset).toFixed(1)} ${(yTop - 8 * scale).toFixed(1)}) scale(${scale})`}
            >
              <rect x="-8.5" y="-5" width="12.5" height="9" rx="2" fill={`url(#${uid}-tooth-metal)`} stroke="#0a0a0c" strokeWidth="0.8" />
              <line x1="-6.5" y1="-3" x2="2" y2="-3" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
            </g>
            <g
              ref={rightTopStopRef}
              transform={`translate(${(cx + tapeInnerOffset).toFixed(1)} ${(yTop - 8 * scale).toFixed(1)}) scale(${-scale} ${scale})`}
            >
              <rect x="-8.5" y="-5" width="12.5" height="9" rx="2" fill={`url(#${uid}-tooth-metal)`} stroke="#0a0a0c" strokeWidth="0.8" />
              <line x1="-6.5" y1="-3" x2="2" y2="-3" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
            </g>

            {/* Bottom separating zipper retainer box (left) & insertion pin (right) */}
            <g ref={leftBoxRef} transform={`translate(${cx} ${yEnd + 18 * scale}) scale(${scale})`}>
              <path
                d="M -13 -10 L 0 -10 L 0 13 L -10 13 C -12 13 -13 11.5 -13 9.5 Z"
                fill={`url(#${uid}-slider-body)`}
                stroke="#09090b"
                strokeWidth="0.9"
              />
              <rect x="-10.5" y="-6.5" width="8.5" height="15" rx="1.5" fill={`url(#${uid}-slider-face)`} opacity="0.85" />
              <line x1="-11" y1="-8" x2="-1.5" y2="-8" stroke="rgba(255,255,255,0.3)" strokeWidth="0.9" />
            </g>
            <g ref={rightPinRef} transform={`translate(${cx} ${yEnd + 18 * scale}) scale(${scale})`}>
              <path
                d="M 1 -10 L 13 -10 L 13 9.5 C 13 11.5 12 13 10 13 L 1 13 Z"
                fill={`url(#${uid}-slider-body)`}
                stroke="#09090b"
                strokeWidth="0.9"
              />
              <rect x="3" y="-6.5" width="7.5" height="15" rx="1.2" fill={`url(#${uid}-slider-face)`} opacity="0.85" />
              <line x1="2.5" y1="-8" x2="11" y2="-8" stroke="rgba(255,255,255,0.3)" strokeWidth="0.9" />
            </g>

            {/* Heavy-duty YKK #10 metal slider & articulated LAVEZA pull tab */}
            <g ref={sliderRef} transform={`translate(${cx} ${yStart}) scale(${scale})`} filter={`url(#${uid}-soft-shadow)`}>
              {/* Outer cast-metal slider body (flared top mouth -> tapered throat) */}
              <path
                d="M -14.5 -20 L 14.5 -20 C 16.5 -20 17.5 -17.5 16.8 -14 L 12.2 14.5 C 11.6 18.5 9.6 20.5 6.8 20.5 L -6.8 20.5 C -9.6 20.5 -11.6 18.5 -12.2 14.5 L -16.8 -14 C -17.5 -17.5 -16.5 -20 -14.5 -20 Z"
                fill={`url(#${uid}-slider-body)`}
                stroke="#09090b"
                strokeWidth="1"
              />
              {/* Chamfered top highlight */}
              <path
                d="M -13.5 -18.5 L 13.5 -18.5 C 14.6 -18.5 15.2 -17 14.8 -14.5"
                fill="none"
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="1"
                strokeLinecap="round"
              />
              {/* Recessed inner slider faceplate */}
              <path
                d="M -11.5 -15 L 11.5 -15 L 8.2 14.5 C 7.9 16.5 6.8 17.2 5 17.2 L -5 17.2 C -6.8 17.2 -7.9 16.5 -8.2 14.5 Z"
                fill={`url(#${uid}-slider-face)`}
                stroke="rgba(0,0,0,0.6)"
                strokeWidth="0.8"
              />
              {/* Central crown bridge holding the pull tab */}
              <rect x="-4.5" y="-11" width="9" height="17.5" rx="3" fill={`url(#${uid}-slider-body)`} stroke="#0a0a0c" strokeWidth="0.9" />
              <rect x="-2.4" y="-6.5" width="4.8" height="8" rx="1.6" fill="#0d0d0f" />
              <line x1="-3.2" y1="-9.5" x2="3.2" y2="-9.5" stroke="rgba(255,255,255,0.45)" strokeWidth="0.9" />

              {/* Articulated pull tab pivoted at crown center (0, -2) */}
              <g transform="translate(0 -2)">
                <g ref={pullTabRef}>
                  {/* Pivot loop ring */}
                  <rect x="-3.4" y="-3.5" width="6.8" height="10" rx="2.5" fill={`url(#${uid}-pull-metal)`} stroke="#09090c" strokeWidth="0.85" />
                  {/* Main sculpted leather/metal jacket puller blade */}
                  <path
                    d="M -5.8 5 L 5.8 5 C 7.2 5 7.9 6.2 8.2 8.5 L 9.5 41 C 9.8 45 7.4 48.5 0 48.5 C -7.4 48.5 -9.8 45 -9.5 41 L -8.2 8.5 C -7.9 6.2 -7.2 5 -5.8 5 Z"
                    fill={`url(#${uid}-pull-metal)`}
                    stroke="#09090c"
                    strokeWidth="0.95"
                  />
                  {/* Upper eyelet cutout */}
                  <rect x="-3.2" y="8" width="6.4" height="5" rx="1.8" fill="#121215" stroke="rgba(255,255,255,0.22)" strokeWidth="0.5" />
                  {/* Recessed dark gunmetal inlay plate */}
                  <rect x="-5.8" y="15.5" width="11.6" height="27.5" rx="2.8" fill="#19191d" stroke="rgba(255,255,255,0.14)" strokeWidth="0.6" />
                  {/* Signature LAVEZA crimson enamel stripe */}
                  <rect x="-4.4" y="40.2" width="8.8" height="2.2" rx="1" fill="#c8102e" />
                  {/* Embossed vertical brand mark */}
                  <text
                    x="0"
                    y="28.2"
                    textAnchor="middle"
                    dominantBaseline="central"
                    transform="rotate(-90 0 28.2)"
                    fill="rgba(239,237,230,0.68)"
                    fontSize="4.6"
                    fontWeight="700"
                    letterSpacing="1.3"
                    fontFamily="Arial, Helvetica, sans-serif"
                  >
                    LAVEZA
                  </text>
                  {/* Specular edge catchlight */}
                  <line x1="-6.8" y1="8" x2="-8" y2="41" stroke="rgba(255,255,255,0.32)" strokeWidth="0.8" strokeLinecap="round" />
                </g>
              </g>
            </g>
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
