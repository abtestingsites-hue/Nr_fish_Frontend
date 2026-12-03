import React, { useEffect, useRef } from 'react';

/**
 * Realistic metallic silver-blue ocean fish SVG with smooth ref-driven tail fin flex.
 */
function NaturalFishSvg({ uid, tailRef }) {
  return (
    <g>
      <defs>
        <linearGradient id={`natFishBody-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="42%" stopColor="#38bdf8" />
          <stop offset="72%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#f8fafc" />
        </linearGradient>
      </defs>

      {/* Flexing Caudal Tail Fin */}
      <g ref={tailRef} style={{ transformOrigin: '-34px 0px' }}>
        <path d="M -33 0 L -56 -16 Q -47 0 -56 16 Z" fill="#0369a1" />
      </g>

      {/* Dorsal & Pelvic Translucent Fins */}
      <path d="M -12 -18 Q 3 -33 17 -17 Z" fill="#7dd3fc" opacity="0.92" />
      <path d="M -8 17 Q 1 28 10 17 Z" fill="#38bdf8" opacity="0.86" />

      {/* Streamlined Realistic Fish Body */}
      <path
        d="M -36 0 C -21 -23, 25 -23, 44 0 C 25 23, -21 23, -36 0 Z"
        fill={`url(#natFishBody-${uid})`}
        stroke="#0369a1"
        strokeOpacity="0.4"
        strokeWidth="1.2"
      />

      {/* Metallic Lateral Shimmer */}
      <path
        d="M -23 -2 C -5 -10, 17 -9, 32 -2"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.82"
        strokeWidth="2.1"
        strokeLinecap="round"
      />

      {/* Pectoral Fin */}
      <path d="M 12 4 Q 1 13 -5 7 Q 4 2 12 4 Z" fill="#bae6fd" opacity="0.95" />

      {/* Gill Arc */}
      <path
        d="M 21 -11 Q 14 0 21 11"
        fill="none"
        stroke="#075985"
        strokeWidth="1.7"
        strokeLinecap="round"
      />

      {/* Glossy Eye */}
      <circle cx="31" cy="-3.5" r="3.4" fill="#0f172a" />
      <circle cx="32.1" cy="-4.6" r="1.2" fill="#ffffff" />
    </g>
  );
}

/**
 * Smooth 60fps full swimming fish loader gliding gracefully across open ocean waves
 * with natural tail flex, swimming bob/tilt, and rising water bubbles.
 */
export function FishSkeletonLoader({ label = 'Preparing your fresh catch...' }) {
  const fishGroupRef = useRef(null);
  const tailRef = useRef(null);
  const ripple1Ref = useRef(null);
  const bubble1Ref = useRef(null);
  const bubble2Ref = useRef(null);
  const bubble3Ref = useRef(null);

  useEffect(() => {
    const PASS_MS = 2500;
    const CYCLE_MS = PASS_MS * 2;
    const start = performance.now();
    let rafId = null;

    const tick = (now) => {
      const elapsed = now - start;
      const cycleElapsed = elapsed % CYCLE_MS;
      const goingRight = cycleElapsed < PASS_MS;
      const p = goingRight ? cycleElapsed / PASS_MS : (cycleElapsed - PASS_MS) / PASS_MS;

      // Smooth cosine easing for fluid natural swimming glide
      const eased = 0.5 - 0.5 * Math.cos(Math.PI * p);
      const bobY = 64 + Math.sin(elapsed * 0.0045) * 6;
      const swimTilt = Math.cos(elapsed * 0.0045) * 4;

      // Smooth entry/exit fade near edges
      const edgeFade = p < 0.09 ? p / 0.09 : p > 0.91 ? (1 - p) / 0.09 : 1;

      // Continuous tail flex synchronized with swim velocity
      const speedBoost = Math.sin(p * Math.PI);
      const tailWag = Math.sin(elapsed * 0.017) * (8 + speedBoost * 6);
      if (tailRef.current) {
        tailRef.current.style.transform = `rotate(${tailWag.toFixed(1)}deg)`;
      }

      if (fishGroupRef.current) {
        const x = goingRight ? 26 + eased * 328 : 354 - eased * 328;
        const flip = goingRight ? '' : ' scale(-1, 1)';
        fishGroupRef.current.setAttribute(
          'transform',
          `translate(${x.toFixed(2)}, ${bobY.toFixed(2)})${flip} rotate(${swimTilt.toFixed(1)})`
        );
        fishGroupRef.current.style.opacity = edgeFade.toFixed(3);
      }

      if (ripple1Ref.current) {
        const shiftX = Math.sin(elapsed * 0.0028) * 16;
        ripple1Ref.current.setAttribute('transform', `translate(${shiftX.toFixed(1)}, 0)`);
      }

      if (bubble1Ref.current) {
        const bp = (elapsed * 0.00048) % 1;
        bubble1Ref.current.setAttribute('cy', (104 - bp * 72).toFixed(1));
        bubble1Ref.current.style.opacity = (Math.sin(bp * Math.PI) * 0.7).toFixed(2);
      }
      if (bubble2Ref.current) {
        const bp2 = ((elapsed + 950) * 0.0004) % 1;
        bubble2Ref.current.setAttribute('cy', (106 - bp2 * 66).toFixed(1));
        bubble2Ref.current.style.opacity = (Math.sin(bp2 * Math.PI) * 0.55).toFixed(2);
      }
      if (bubble3Ref.current) {
        const bp3 = ((elapsed + 1850) * 0.00044) % 1;
        bubble3Ref.current.setAttribute('cy', (104 - bp3 * 70).toFixed(1));
        bubble3Ref.current.style.opacity = (Math.sin(bp3 * Math.PI) * 0.6).toFixed(2);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center select-none pointer-events-none">
      {/* Unboxed Open-Air Ocean Swim Stage */}
      <div className="relative w-[320px] sm:w-[400px] h-[136px]">
        <svg viewBox="0 0 380 136" className="w-full h-full overflow-visible" aria-label="Loading">
          <defs>
            <linearGradient id="natRippleGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#42cbf5" stopOpacity="0" />
              <stop offset="30%" stopColor="#42cbf5" stopOpacity="0.5" />
              <stop offset="70%" stopColor="#0f3d2e" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#42cbf5" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Rising Ocean Bubbles */}
          <circle ref={bubble1Ref} cx="115" cy="95" r="3.2" fill="#42cbf5" opacity="0" />
          <circle ref={bubble2Ref} cx="195" cy="95" r="2.3" fill="#38bdf8" opacity="0" />
          <circle ref={bubble3Ref} cx="268" cy="95" r="2.8" fill="#7dd3fc" opacity="0" />

          {/* Full Swimming Fish */}
          <g ref={fishGroupRef} transform="translate(26, 64)">
            <NaturalFishSvg uid="swim" tailRef={tailRef} />
          </g>

          {/* Soft Organic Water Current Line Underneath */}
          <g ref={ripple1Ref}>
            <path
              d="M 45 112 Q 95 106 145 112 T 245 112 T 335 112"
              fill="none"
              stroke="url(#natRippleGrad)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>

      {/* Brand Typography Below */}
      <div className="mt-1 text-center">
        <p className="brand-font text-2xl text-[#0f3d2e] leading-none">NR Fish Market</p>
        {label && (
          <p className="mt-1.5 text-sm font-medium text-gray-500 tracking-wide">
            {label}
          </p>
        )}
      </div>
    </div>
  );
}

function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-[200] bg-white/85 backdrop-blur-md flex items-center justify-center p-4">
      <FishSkeletonLoader />
    </div>
  );
}

export default LoadingScreen;
