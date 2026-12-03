import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Sparkles } from 'lucide-react';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
const easeOutBack = (t) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

/**
 * Reusable 60fps SVG scene canvas matching CartPackAnimation's realistic NR Fish Market
 * kraft parcel bag & natural silver-blue ocean fish aesthetic:
 * Unseals bag -> fish leaps out with a clean 360° celebratory flip -> lands beside a crisp
 * "DELIVERED" ribbon & two twinkling water-droplet sparkles.
 */
export function RealisticDeliveryScene({ replayKey = 0, compact = false }) {
  const bagBackRef = useRef(null);
  const bagFrontRef = useRef(null);
  const sealStickerRef = useRef(null);
  const leftFlapRef = useRef(null);
  const rightFlapRef = useRef(null);
  const fishGroupRef = useRef(null);
  const fishTailRef = useRef(null);
  const bagSplashRef = useRef(null);
  const fishShadowRef = useRef(null);
  const ribbonRef = useRef(null);
  const dropletOneRef = useRef(null);
  const dropletTwoRef = useRef(null);

  useEffect(() => {
    let rafId = null;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;

      // 1. Bag landing squash + seal pop (0ms - 360ms)
      const bagAppearP = easeOutBack(clamp01(elapsed / 320));
      const bagScale = 0.85 + 0.15 * bagAppearP;
      const sealLift = easeOutCubic(clamp01((elapsed - 110) / 230));
      if (sealStickerRef.current) {
        sealStickerRef.current.style.transform = `translateY(${(-18 * sealLift).toFixed(2)}px) rotate(${(18 * sealLift).toFixed(1)}deg) scale(${(1 - 0.35 * sealLift).toFixed(3)})`;
        sealStickerRef.current.style.opacity = clamp01(1 - sealLift * 1.15).toFixed(3);
      }

      const flapOpen = easeOutBack(clamp01((elapsed - 160) / 260));
      if (leftFlapRef.current) {
        leftFlapRef.current.style.transform = `rotate(${(-28 * flapOpen).toFixed(1)}deg)`;
      }
      if (rightFlapRef.current) {
        rightFlapRef.current.style.transform = `rotate(${(28 * flapOpen).toFixed(1)}deg)`;
      }

      // Recoil bounce as fish springs out of the kraft parcel bag (280ms - 740ms)
      const launchRaw = clamp01((elapsed - 280) / 460);
      let squashX = bagScale;
      let squashY = bagScale;
      if (launchRaw > 0 && launchRaw < 1) {
        const wave = Math.sin(launchRaw * Math.PI * 2) * (1 - launchRaw);
        squashX = bagScale * (1 + wave * 0.08);
        squashY = bagScale * (1 - wave * 0.09);
      }
      const bagTf = `scale(${squashX.toFixed(3)}, ${squashY.toFixed(3)})`;
      if (bagBackRef.current) bagBackRef.current.style.transform = bagTf;
      if (bagFrontRef.current) bagFrontRef.current.style.transform = bagTf;

      // Bag splash droplets when fish breaks out (260ms - 760ms)
      const splashRaw = clamp01((elapsed - 260) / 500);
      if (bagSplashRef.current) {
        const sy = -18 * easeOutCubic(splashRaw);
        const sOp = splashRaw <= 0 || splashRaw >= 1 ? 0 : Math.sin(splashRaw * Math.PI) * 0.85;
        bagSplashRef.current.style.transform = `translateY(${sy.toFixed(1)}px) scale(${(0.75 + 0.45 * splashRaw).toFixed(3)})`;
        bagSplashRef.current.style.opacity = sOp.toFixed(3);
      }

      // 2. Realistic ocean fish leaps from bag (86, 102) -> peak (136, 28) -> land beside ribbon (182, 114)
      const leapRaw = clamp01((elapsed - 290) / 1140);
      const t = easeInOutSine(leapRaw);
      if (fishGroupRef.current) {
        const u = 1 - t;
        const fx = u * u * 84 + 2 * u * t * 134 + t * t * 182;
        const fy = u * u * 102 + 2 * u * t * 16 + t * t * 114;

        // Smooth celebratory 360 flip during the arc + settle onto resting horizon
        const flipAngle = leapRaw < 0.1 ? -55 * (1 - leapRaw / 0.1) : (leapRaw * 360) - 55 * Math.pow(1 - leapRaw, 2);
        const settleIdleY = leapRaw >= 1 ? Math.sin((elapsed - 1430) * 0.0032) * 2.2 : 0;

        // Landing squash bounce (1340ms - 1650ms)
        const landRaw = clamp01((elapsed - 1340) / 310);
        let landSX = 1;
        let landSY = 1;
        if (landRaw > 0 && landRaw < 1) {
          const w = Math.sin(landRaw * Math.PI * 2) * (1 - landRaw);
          landSX = 1 + w * 0.1;
          landSY = 1 - w * 0.1;
        }
        const leapScale = leapRaw < 0.2 ? 0.45 + 0.55 * easeOutCubic(leapRaw / 0.2) : 1;
        const fishOp = leapRaw < 0.08 ? clamp01(leapRaw / 0.08) : 1;

        fishGroupRef.current.style.transform = `translate(${fx.toFixed(2)}px, ${(fy + settleIdleY).toFixed(2)}px) rotate(${(leapRaw >= 1 ? 0 : flipAngle).toFixed(1)}deg) scale(${(leapScale * landSX).toFixed(3)}, ${(leapScale * landSY).toFixed(3)})`;
        fishGroupRef.current.style.opacity = fishOp.toFixed(3);
      }

      // Tail fin natural ocean swim flutter
      if (fishTailRef.current) {
        const wagAmp = leapRaw < 1 ? 11 : 4.5;
        const wagSpeed = leapRaw < 1 ? 0.026 : 0.0065;
        fishTailRef.current.style.transform = `rotate(${(Math.sin(elapsed * wagSpeed) * wagAmp).toFixed(1)}deg)`;
      }

      // Ground shadow below landed fish
      if (fishShadowRef.current) {
        const shP = easeOutCubic(clamp01((elapsed - 1150) / 300));
        fishShadowRef.current.style.opacity = (0.18 * shP).toFixed(3);
        fishShadowRef.current.style.transform = `scaleX(${(0.4 + 0.6 * shP).toFixed(3)})`;
      }

      // 3. Crisp "DELIVERED" ribbon reveal beside landed fish (1020ms - 1520ms)
      const ribP = easeOutBack(clamp01((elapsed - 1020) / 480));
      if (ribbonRef.current) {
        ribbonRef.current.style.transform = `translateX(${((1 - ribP) * 14).toFixed(2)}px) scale(${(0.55 + 0.45 * ribP).toFixed(3)})`;
        ribbonRef.current.style.opacity = clamp01(ribP * 1.4).toFixed(3);
      }

      // 4. Two Tiny Water-Droplet Sparkles above/around ribbon (1260ms+)
      const d1P = easeOutBack(clamp01((elapsed - 1240) / 440));
      const d1Float = elapsed > 1680 ? Math.sin((elapsed - 1680) * 0.0035) * 2.5 : 0;
      if (dropletOneRef.current) {
        dropletOneRef.current.style.transform = `translateY(${((1 - d1P) * 14 + d1Float).toFixed(2)}px) scale(${(0.2 + 0.8 * d1P).toFixed(3)})`;
        dropletOneRef.current.style.opacity = clamp01(d1P).toFixed(3);
      }

      const d2P = easeOutBack(clamp01((elapsed - 1370) / 440));
      const d2Float = elapsed > 1810 ? Math.sin((elapsed - 1810) * 0.0038) * 2.8 : 0;
      if (dropletTwoRef.current) {
        dropletTwoRef.current.style.transform = `translateY(${((1 - d2P) * 14 + d2Float).toFixed(2)}px) scale(${(0.2 + 0.8 * d2P).toFixed(3)})`;
        dropletTwoRef.current.style.opacity = clamp01(d2P).toFixed(3);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [replayKey]);

  return (
    <svg
      key={replayKey}
      viewBox="0 0 420 168"
      className={`w-full h-auto overflow-visible select-none ${compact ? 'max-h-[126px]' : 'max-h-[168px]'}`}
      role="img"
      aria-label="Fresh catch delivered celebration: realistic fish leaps from insulated NR parcel bag beside DELIVERED ribbon"
    >
      <defs>
        <linearGradient id="delivFishScale" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="42%" stopColor="#38bdf8" />
          <stop offset="72%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#f8fafc" />
        </linearGradient>
        <linearGradient id="delivKraftFront" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e3c79e" />
          <stop offset="60%" stopColor="#cfa977" />
          <stop offset="100%" stopColor="#b98e59" />
        </linearGradient>
        <linearGradient id="delivKraftSide" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#b08652" />
          <stop offset="100%" stopColor="#8d683b" />
        </linearGradient>
        <linearGradient id="delivRibbonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0f3d2e" />
          <stop offset="100%" stopColor="#14532d" />
        </linearGradient>
        <linearGradient id="delivDropGrad" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="55%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
      </defs>

      {/* Bag Floor Shadow */}
      <ellipse cx="86" cy="148" rx="40" ry="6" fill="#0f3d2e" opacity="0.14" />

      {/* Fish Landing Floor Shadow */}
      <ellipse
        ref={fishShadowRef}
        cx="184"
        cy="148"
        rx="28"
        ry="5"
        fill="#0284c7"
        style={{ transformOrigin: '184px 148px', opacity: 0 }}
      />

      {/* 1. REALISTIC KRAFT BAG BACK WALL & HANDLE */}
      <g ref={bagBackRef} style={{ transformOrigin: '86px 146px' }}>
        <path
          d="M 66 76 C 66 50, 106 50, 106 76"
          fill="none"
          stroke="#0a2e23"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <ellipse cx="86" cy="78" rx="36" ry="7.5" fill="#5c4020" />
        <path
          d="M 50 78 L 45 140 Q 45 147 53 147 L 119 147 Q 127 147 127 140 L 122 78 Z"
          fill="#6f4f28"
        />
        {/* Open Side Collar Flaps */}
        <path
          ref={leftFlapRef}
          d="M 50 78 L 68 78 L 62 67 L 46 70 Z"
          fill="#c59c67"
          style={{ transformOrigin: '50px 78px' }}
        />
        <path
          ref={rightFlapRef}
          d="M 104 78 L 122 78 L 126 70 L 110 67 Z"
          fill="#b08652"
          style={{ transformOrigin: '122px 78px' }}
        />
      </g>

      {/* 2. NATURAL REALISTIC OCEAN FISH (Matches CartPackAnimation) */}
      <g ref={fishGroupRef} style={{ transformOrigin: '0px 0px', opacity: 0 }}>
        {/* Center fish artwork on (0,0) so rotation flips cleanly around center of mass */}
        <g transform="translate(-88, -68)">
          <g ref={fishTailRef} style={{ transformOrigin: '56px 68px' }}>
            <path d="M56 68 L36 53 Q44 68 36 83 Z" fill="#0369a1" />
          </g>
          <path d="M77 53 Q90 41 104 54 Z" fill="#7dd3fc" opacity="0.92" />
          <path d="M80 82 Q88 92 96 82 Z" fill="#38bdf8" opacity="0.88" />
          <path
            d="M54 68 C68 48, 110 48, 127 68 C110 88, 68 88, 54 68 Z"
            fill="url(#delivFishScale)"
            stroke="#0369a1"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          {/* Natural lateral sheen highlight */}
          <path
            d="M66 66 C82 59, 102 60, 116 66"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.75"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Pectoral fin */}
          <path d="M98 71 Q90 79 84 74 Q92 70 98 71 Z" fill="#bae6fd" />
          {/* Natural Gill Line */}
          <path
            d="M107 58 Q101 68 107 77"
            fill="none"
            stroke="#075985"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Realistic Eye */}
          <circle cx="116" cy="65" r="3" fill="#0f172a" />
          <circle cx="117" cy="64" r="1.05" fill="#ffffff" />
        </g>
      </g>

      {/* Micro ocean splash droplets above bag rim */}
      <g ref={bagSplashRef} style={{ transformOrigin: '86px 72px', opacity: 0 }}>
        <circle cx="64" cy="64" r="2.4" fill="#38bdf8" />
        <circle cx="109" cy="62" r="2.6" fill="#42cbf5" />
        <circle cx="88" cy="52" r="2.1" fill="#7dd3fc" />
      </g>

      {/* 3. REALISTIC KRAFT BAG FRONT & WAVE BRANDING */}
      <g ref={bagFrontRef} style={{ transformOrigin: '86px 146px' }}>
        <path
          d="M 50 78 L 44 140 Q 44 147 52 147 L 111 147 L 109 78 Q 80 84 50 78 Z"
          fill="url(#delivKraftFront)"
        />
        {/* Side Gusset */}
        <path
          d="M 109 78 L 111 147 L 121 147 Q 129 147 129 140 L 122 78 Z"
          fill="url(#delivKraftSide)"
        />
        <path d="M 119 82 L 121 144" stroke="#75552f" strokeWidth="1.1" strokeOpacity="0.6" />
        {/* Emerald & Aqua NR Wave Band */}
        <path
          d="M 46 112 Q 70 105 92 112 T 110 112 L 110 125 Q 88 131 66 125 T 45 125 Z"
          fill="#0f3d2e"
        />
        <path
          d="M 45 121 Q 68 117 90 121 T 110 121 L 110 126 Q 88 131 66 126 T 45 126 Z"
          fill="#42cbf5"
        />
        {/* Front Handle */}
        <path
          d="M 68 81 C 68 57, 104 57, 104 81"
          fill="none"
          stroke="#0f3d2e"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        {/* Emerald Sticker Seal popping cleanly at start */}
        <rect
          ref={sealStickerRef}
          x="78"
          y="74"
          width="15"
          height="16"
          rx="3"
          fill="#0f3d2e"
          style={{ transformOrigin: '86px 76px' }}
        />
      </g>

      {/* 4. CRISP "DELIVERED" RIBBON NEXT TO LANDING SPOT */}
      <g ref={ribbonRef} style={{ transformOrigin: '308px 112px', opacity: 0 }}>
        <polygon points="232,99 249,99 249,125 232,125 240,112" fill="#09291e" />
        <polygon points="396,99 379,99 379,125 396,125 388,112" fill="#09291e" />
        <rect
          x="244"
          y="91"
          width="140"
          height="42"
          rx="10"
          fill="url(#delivRibbonGrad)"
          stroke="#42cbf5"
          strokeWidth="2"
        />
        <rect
          x="248.5"
          y="95.5"
          width="131"
          height="33"
          rx="7"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <circle cx="265" cy="112" r="10" fill="#42cbf5" />
        <path
          d="M 260.5 112 L 263.8 115.3 L 270 108.5"
          fill="none"
          stroke="#0f3d2e"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text
          x="328"
          y="117"
          textAnchor="middle"
          fill="#ffffff"
          fontFamily="Outfit, sans-serif"
          fontWeight="800"
          fontSize="14.5"
          letterSpacing="2"
        >
          DELIVERED
        </text>
      </g>

      {/* 5. TWO TINY WATER-DROPLET SPARKLES */}
      <g ref={dropletOneRef} style={{ transformOrigin: '248px 62px', opacity: 0 }}>
        <path
          d="M 248 49 C 253 56.5 255.2 61 255.2 64.2 A 7.2 7.2 0 1 1 240.8 64.2 C 240.8 61 243 56.5 248 49 Z"
          fill="url(#delivDropGrad)"
        />
        <circle cx="245.8" cy="63" r="1.6" fill="#ffffff" fillOpacity="0.9" />
        <path
          d="M 259 48 L 260.4 51.8 L 264.2 53.2 L 260.4 54.6 L 259 58.4 L 257.6 54.6 L 253.8 53.2 L 257.6 51.8 Z"
          fill="#42cbf5"
        />
      </g>

      <g ref={dropletTwoRef} style={{ transformOrigin: '372px 66px', opacity: 0 }}>
        <path
          d="M 372 54 C 376.5 60.5 378.5 64.5 378.5 67.3 A 6.5 6.5 0 1 1 365.5 67.3 C 365.5 64.5 367.5 60.5 372 54 Z"
          fill="url(#delivDropGrad)"
        />
        <circle cx="370" cy="66.2" r="1.4" fill="#ffffff" fillOpacity="0.9" />
        <path
          d="M 383 53 L 384.2 56.3 L 387.5 57.5 L 384.2 58.7 L 383 62 L 381.8 58.7 L 378.5 57.5 L 381.8 56.3 Z"
          fill="#0284c7"
        />
      </g>
    </svg>
  );
}

/**
 * Dedicated 60fps Courier-to-Doorstep Cold-Box Arrival SVG animation for TrackOrder:
 * An NR Fish Market express rider rides in smoothly with an insulated catch box,
 * brakes gently at the glowing customer doorstep, places the chilled NR catch crate,
 * and draws a crisp emerald verified DELIVERED checkmark seal with frost sparkles.
 */
export function TrackOrderDeliveryScene({ replayKey = 0, compact = false }) {
  const riderRef = useRef(null);
  const wheelBackRef = useRef(null);
  const wheelFrontRef = useRef(null);
  const speedLinesRef = useRef(null);
  const roadGlowRef = useRef(null);
  const crateRef = useRef(null);
  const badgeGroupRef = useRef(null);
  const checkPathRef = useRef(null);
  const frostOneRef = useRef(null);
  const frostTwoRef = useRef(null);

  useEffect(() => {
    let rafId = null;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;

      // 1. Scooter travels smoothly from off-left (-20) -> brakes at doorstep (188) (0ms - 1080ms)
      const rideRaw = clamp01(elapsed / 1080);
      const rideEased = easeOutCubic(rideRaw);
      const rx = -20 + rideEased * 208;

      // Subtle suspension bounce + brake pitch
      let pitch = 0;
      if (rideRaw > 0.8 && rideRaw < 1) {
        const bp = (rideRaw - 0.8) / 0.2;
        pitch = -4.2 * Math.sin(bp * Math.PI);
      } else if (rideRaw < 0.8) {
        pitch = Math.sin(elapsed * 0.025) * 0.7;
      }

      if (riderRef.current) {
        riderRef.current.style.transform = `translate(${rx.toFixed(2)}px, 0px) rotate(${pitch.toFixed(2)}deg)`;
      }

      // Wheels rotate with travel
      const wheelRot = rideEased * 720;
      if (wheelBackRef.current) {
        wheelBackRef.current.style.transform = `rotate(${wheelRot.toFixed(1)}deg)`;
      }
      if (wheelFrontRef.current) {
        wheelFrontRef.current.style.transform = `rotate(${wheelRot.toFixed(1)}deg)`;
      }

      // Wind speed lines fade out smoothly when braking
      if (speedLinesRef.current) {
        const spOp = rideRaw < 0.78 ? 0.75 * (1 - rideRaw / 0.9) : 0;
        speedLinesRef.current.style.opacity = Math.max(0, spOp).toFixed(3);
      }

      // Road active progress sweep
      if (roadGlowRef.current) {
        roadGlowRef.current.style.transform = `scaleX(${(0.08 + 0.92 * rideEased).toFixed(3)})`;
      }

      // 2. Chilled NR Seafood Crate pops onto doorstep pad (880ms - 1340ms)
      const crateP = easeOutBack(clamp01((elapsed - 880) / 460));
      if (crateRef.current) {
        const cy = (1 - crateP) * -14;
        crateRef.current.style.transform = `translateY(${cy.toFixed(2)}px) scale(${(0.45 + 0.55 * crateP).toFixed(3)})`;
        crateRef.current.style.opacity = clamp01(crateP * 1.5).toFixed(3);
      }

      // 3. Verified DELIVERED emerald seal badge + checkmark draw (1120ms - 1680ms)
      const badgeP = easeOutBack(clamp01((elapsed - 1120) / 420));
      if (badgeGroupRef.current) {
        badgeGroupRef.current.style.transform = `scale(${(0.5 + 0.5 * badgeP).toFixed(3)})`;
        badgeGroupRef.current.style.opacity = clamp01(badgeP * 1.5).toFixed(3);
      }

      const checkP = easeOutCubic(clamp01((elapsed - 1280) / 380));
      if (checkPathRef.current) {
        const totalLen = 36;
        checkPathRef.current.style.strokeDashoffset = (totalLen * (1 - checkP)).toFixed(2);
      }

      // 4. Two water/frost sparkles float gently (1380ms+)
      const f1P = easeOutBack(clamp01((elapsed - 1360) / 420));
      const f1Float = elapsed > 1780 ? Math.sin((elapsed - 1780) * 0.0035) * 2.5 : 0;
      if (frostOneRef.current) {
        frostOneRef.current.style.transform = `translateY(${((1 - f1P) * 12 + f1Float).toFixed(2)}px) scale(${(0.2 + 0.8 * f1P).toFixed(3)})`;
        frostOneRef.current.style.opacity = clamp01(f1P).toFixed(3);
      }

      const f2P = easeOutBack(clamp01((elapsed - 1480) / 420));
      const f2Float = elapsed > 1900 ? Math.sin((elapsed - 1900) * 0.0038) * 2.6 : 0;
      if (frostTwoRef.current) {
        frostTwoRef.current.style.transform = `translateY(${((1 - f2P) * 12 + f2Float).toFixed(2)}px) scale(${(0.2 + 0.8 * f2P).toFixed(3)})`;
        frostTwoRef.current.style.opacity = clamp01(f2P).toFixed(3);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [replayKey]);

  return (
    <svg
      key={replayKey}
      viewBox="0 0 420 168"
      className={`w-full h-auto overflow-visible select-none ${compact ? 'max-h-[126px]' : 'max-h-[168px]'}`}
      role="img"
      aria-label="NR Fish Market courier arriving at doorstep with chilled seafood box and verified delivered seal"
    >
      <defs>
        <linearGradient id="trackRoadGlow" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0f3d2e" />
          <stop offset="65%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#42cbf5" />
        </linearGradient>
        <linearGradient id="trackDropGrad" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="55%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
      </defs>

      {/* Road Track & Glowing Arrival Progress */}
      <line x1="20" y1="142" x2="395" y2="142" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" strokeDasharray="6 6" />
      <rect
        ref={roadGlowRef}
        x="20"
        y="140.5"
        width="265"
        height="3"
        rx="1.5"
        fill="url(#trackRoadGlow)"
        style={{ transformOrigin: '20px 142px' }}
      />

      {/* Doorstep Glow Pad */}
      <ellipse cx="328" cy="143" rx="52" ry="6.5" fill="#0f3d2e" opacity="0.12" />

      {/* Customer Doorstep Home Silhouette */}
      <g>
        <path
          d="M 310 92 L 348 64 L 386 92 L 386 140 L 310 140 Z"
          fill="#ffffff"
          stroke="#0f3d2e"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M 303 95 L 348 60 L 393 95"
          fill="none"
          stroke="#0f3d2e"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Door + Window */}
        <rect x="339" y="106" width="18" height="34" rx="2.5" fill="#0f3d2e" />
        <circle cx="353" cy="124" r="1.6" fill="#42cbf5" />
        <rect x="319" y="104" width="13" height="13" rx="2.5" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.2" />
        <rect x="364" y="104" width="13" height="13" rx="2.5" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.2" />
      </g>

      {/* Chilled NR Cold-Pack Crate Placed on Doorstep */}
      <g ref={crateRef} style={{ transformOrigin: '295px 140px', opacity: 0 }}>
        <rect
          x="275"
          y="108"
          width="40"
          height="32"
          rx="5"
          fill="#e3c79e"
          stroke="#0f3d2e"
          strokeWidth="2"
        />
        <rect x="273" y="104" width="44" height="8" rx="3" fill="#0f3d2e" />
        {/* Aqua cold wave band */}
        <path d="M 275 123 Q 285 118 295 123 T 315 123 L 315 130 Q 305 135 295 130 T 275 130 Z" fill="#0f3d2e" />
        <path d="M 275 127 Q 285 123 295 127 T 315 127 L 315 131 Q 305 135 295 131 T 275 131 Z" fill="#42cbf5" />
      </g>

      {/* Express Scooter Courier with Chilled Fish Box */}
      <g ref={riderRef} style={{ transformOrigin: '36px 140px' }}>
        {/* Speed lines */}
        <g ref={speedLinesRef}>
          <line x1="-18" y1="96" x2="2" y2="96" stroke="#42cbf5" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="-26" y1="108" x2="-4" y2="108" stroke="#0284c7" strokeWidth="2" strokeLinecap="round" />
          <line x1="-14" y1="120" x2="4" y2="120" stroke="#7dd3fc" strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* Rear Chilled Carrier Box */}
        <rect x="2" y="88" width="26" height="22" rx="4" fill="#0f3d2e" stroke="#42cbf5" strokeWidth="1.5" />
        <path d="M 9 99 C 12 95, 19 95, 22 99 C 19 103, 12 103, 9 99 Z" fill="#42cbf5" />

        {/* Scooter Body */}
        <path
          d="M 10 124 L 22 110 L 42 110 L 52 94 L 62 94 L 66 124 Z"
          fill="#0f3d2e"
          stroke="#0a2e23"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Handlebar & Glowing Headlight */}
        <line x1="56" y1="94" x2="64" y2="88" stroke="#0f3d2e" strokeWidth="3" strokeLinecap="round" />
        <circle cx="65" cy="96" r="3.5" fill="#42cbf5" />
        <path d="M 69 94 L 84 89 L 84 103 Z" fill="#42cbf5" fillOpacity="0.22" />

        {/* Courier Rider */}
        <path d="M 33 110 L 39 92 L 53 96" fill="none" stroke="#0284c7" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="40" cy="80" r="8" fill="#0f3d2e" />
        <path d="M 41 76 Q 48 76 48 81 L 41 81 Z" fill="#42cbf5" />

        {/* Rear Wheel */}
        <g ref={wheelBackRef} style={{ transformOrigin: '18px 131px' }}>
          <circle cx="18" cy="131" r="10.5" fill="#1e293b" stroke="#0f3d2e" strokeWidth="2" />
          <circle cx="18" cy="131" r="4.5" fill="#e2e8f0" />
          <line x1="18" y1="122" x2="18" y2="140" stroke="#94a3b8" strokeWidth="1.2" />
          <line x1="9" y1="131" x2="27" y2="131" stroke="#94a3b8" strokeWidth="1.2" />
        </g>

        {/* Front Wheel */}
        <g ref={wheelFrontRef} style={{ transformOrigin: '60px 131px' }}>
          <circle cx="60" cy="131" r="10.5" fill="#1e293b" stroke="#0f3d2e" strokeWidth="2" />
          <circle cx="60" cy="131" r="4.5" fill="#e2e8f0" />
          <line x1="60" y1="122" x2="60" y2="140" stroke="#94a3b8" strokeWidth="1.2" />
          <line x1="51" y1="131" x2="69" y2="131" stroke="#94a3b8" strokeWidth="1.2" />
        </g>
      </g>

      {/* Verified DELIVERED Emerald Seal + Stroke Checkmark */}
      <g ref={badgeGroupRef} style={{ transformOrigin: '348px 42px', opacity: 0 }}>
        <circle cx="348" cy="42" r="20" fill="#0f3d2e" stroke="#42cbf5" strokeWidth="2.5" />
        <path
          ref={checkPathRef}
          d="M 338 42 L 345 49 L 359 35"
          fill="none"
          stroke="#42cbf5"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="36"
          strokeDashoffset="36"
        />
      </g>

      {/* Two Water-Droplet Sparkles around Verified Seal */}
      <g ref={frostOneRef} style={{ transformOrigin: '306px 42px', opacity: 0 }}>
        <path
          d="M 306 31 C 310.2 37.5 312 41.2 312 44 A 6 6 0 1 1 300 44 C 300 41.2 301.8 37.5 306 31 Z"
          fill="url(#trackDropGrad)"
        />
        <circle cx="304.2" cy="43" r="1.4" fill="#ffffff" fillOpacity="0.9" />
      </g>

      <g ref={frostTwoRef} style={{ transformOrigin: '388px 46px', opacity: 0 }}>
        <path
          d="M 388 36 C 391.8 41.8 393.5 45.2 393.5 47.7 A 5.5 5.5 0 1 1 382.5 47.7 C 382.5 45.2 384.2 41.8 388 36 Z"
          fill="url(#trackDropGrad)"
        />
        <circle cx="386.4" cy="46.8" r="1.2" fill="#ffffff" fillOpacity="0.9" />
      </g>
    </svg>
  );
}

/**
 * Inline Liquid-Glass Celebration Banner Card used inside TrackOrder once delivered.
 */
const OrderDeliveredCelebration = ({
  orderId,
  agentName,
  className = '',
  compact = false,
}) => {
  const [replayKey, setReplayKey] = useState(0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className={`relative overflow-hidden rounded-[28px] border border-white/80 bg-gradient-to-br from-white/75 via-[#f0fdf9]/65 to-[#dff7ff]/60 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_20px_50px_rgba(12,36,28,0.09),inset_0_1.5px_1px_rgba(255,255,255,0.9)] ${
        compact ? 'p-4' : 'p-5 md:p-6'
      } ${className}`}
    >
      {/* Top Specular Liquid Sheen & Subtle Refractive Orbs */}
      <div className="pointer-events-none absolute inset-x-10 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white to-transparent opacity-90" />
      <div className="pointer-events-none absolute -top-16 -right-14 h-44 w-44 rounded-full bg-[#42cbf5]/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-12 h-40 w-40 rounded-full bg-[#0f3d2e]/12 blur-3xl" />

      <div className="relative z-10 flex flex-col md:flex-row items-center gap-5">
        <div className="w-full md:w-[410px] shrink-0 rounded-2xl bg-gradient-to-b from-white/75 to-[#ecfeff]/55 backdrop-blur-md border border-white/80 shadow-[inset_0_1px_4px_rgba(15,61,46,0.06)] px-3 py-2">
          <TrackOrderDeliveryScene replayKey={replayKey} compact={compact} />
        </div>

        <div className="flex-1 text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100/80 border border-emerald-200 px-3 py-1 text-xs font-bold text-[#0f3d2e] mb-2">
            <Sparkles size={13} className="text-[#0284c7]" />
            <span>Order Delivered{orderId ? ` • #${String(orderId).slice(0, 8)}` : ''}</span>
          </div>

          <h2 className="text-xl md:text-2xl font-bold text-[#0f3d2e] leading-snug">
            Fresh Catch Delivered!
          </h2>

          <p className="mt-1.5 text-sm text-gray-600 leading-relaxed max-w-md mx-auto md:mx-0">
            {agentName
              ? `Handed over fresh by ${agentName}. Thank you for ordering from NR Fish Market!`
              : 'Your order has arrived cold-packed and kitchen-ready. Thank you for ordering from NR Fish Market!'}
          </p>

          <div className="mt-3.5 flex flex-wrap items-center justify-center md:justify-start gap-2.5">
            <button
              type="button"
              onClick={() => setReplayKey((k) => k + 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0f3d2e] hover:bg-[#14532d] text-white text-xs font-bold shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <RotateCcw size={13} />
              <span>Replay Animation</span>
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default OrderDeliveredCelebration;
