import React, { useEffect, useRef } from 'react';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
const easeOutBack = (t) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

function PackFlight({ evt, onReachCart, onComplete }) {
  const containerRef = useRef(null);
  const bagGroupBackRef = useRef(null);
  const bagGroupFrontRef = useRef(null);
  const fishRef = useRef(null);
  const fishTailRef = useRef(null);
  const dropletsRef = useRef(null);
  const flapRef = useRef(null);
  const sealRef = useRef(null);
  const onReachCartRef = useRef(onReachCart);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onReachCartRef.current = onReachCart;
    onCompleteRef.current = onComplete;
  }, [onReachCart, onComplete]);

  useEffect(() => {
    const cartEl = document.querySelector('[data-cart-target="true"]');
    const cartRect = cartEl?.getBoundingClientRect();
    const endX =
      cartRect && cartRect.width > 0
        ? cartRect.left + cartRect.width / 2
        : window.innerWidth - 76;
    const endY =
      cartRect && cartRect.height > 0
        ? cartRect.top + cartRect.height / 2
        : 48;

    const startX = evt.origin?.x ?? window.innerWidth / 2;
    const startY = Math.max(
      145,
      Math.min(window.innerHeight - 90, (evt.origin?.y ?? window.innerHeight * 0.55) - 56)
    );

    // Smooth parabolic Bezier control point above both origin & cart icon
    const ctrlX = startX + (endX - startX) * 0.36;
    const ctrlY = Math.max(28, Math.min(startY, endY) - 135);

    const TOTAL_MS = 1900;
    let reachedCart = false;
    let rafId = null;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;

      // 1. Bag entrance (0 - 280ms)
      const appearP = easeOutBack(clamp01(elapsed / 280));
      const baseScale = elapsed < 280 ? 0.45 + 0.55 * appearP : 1;
      const appearOpacity = clamp01(elapsed / 150);

      // 2. Fish graceful dive into open bag (150ms - 820ms)
      const fishRaw = clamp01((elapsed - 150) / 670);
      const fishEased = easeInOutSine(fishRaw);
      if (fishRef.current) {
        // Quadratic Bezier arc from (-56, -14) -> peak (-10, -64) -> inside bag (2, 34)
        const u = 1 - fishEased;
        const fx = u * u * -56 + 2 * u * fishEased * -10 + fishEased * fishEased * 2;
        const fy = u * u * -14 + 2 * u * fishEased * -64 + fishEased * fishEased * 34;
        const fRot = -22 + fishEased * 106;
        const fScale = 0.85 + 0.22 * Math.sin(fishEased * Math.PI) - 0.25 * Math.pow(fishEased, 2);
        const fOp =
          fishRaw < 0.14
            ? fishRaw / 0.14
            : fishRaw > 0.78
              ? clamp01((1 - fishRaw) / 0.22)
              : 1;
        fishRef.current.style.transform = `translate(${fx.toFixed(2)}px, ${fy.toFixed(2)}px) rotate(${fRot.toFixed(1)}deg) scale(${fScale.toFixed(3)})`;
        fishRef.current.style.opacity = fOp.toFixed(3);
      }

      if (fishTailRef.current) {
        const wag = Math.sin(elapsed * 0.025) * 11;
        fishTailRef.current.style.transform = `rotate(${wag.toFixed(1)}deg)`;
      }

      // 3. Bag catch weight squash (680ms - 1080ms)
      const catchRaw = clamp01((elapsed - 680) / 400);
      let squashX = 1;
      let squashY = 1;
      if (catchRaw > 0 && catchRaw < 1) {
        const wave = Math.sin(catchRaw * Math.PI * 2) * (1 - catchRaw);
        squashX = 1 + wave * 0.12;
        squashY = 1 - wave * 0.12;
      }
      const squashTransform = `scale(${squashX.toFixed(3)}, ${squashY.toFixed(3)})`;
      if (bagGroupBackRef.current) bagGroupBackRef.current.style.transform = squashTransform;
      if (bagGroupFrontRef.current) bagGroupFrontRef.current.style.transform = squashTransform;

      // Water splash droplets (680ms - 1100ms)
      const dropRaw = clamp01((elapsed - 680) / 420);
      if (dropletsRef.current) {
        const dropY = -16 * easeOutCubic(dropRaw);
        const dropScale = 0.6 + 0.65 * easeOutCubic(dropRaw);
        const dropOp = dropRaw <= 0 || dropRaw >= 1 ? 0 : Math.sin(dropRaw * Math.PI) * 0.9;
        dropletsRef.current.style.transform = `translateY(${dropY.toFixed(1)}px) scale(${dropScale.toFixed(3)})`;
        dropletsRef.current.style.opacity = dropOp.toFixed(3);
      }

      // 4. Bag flap & emerald seal fold shut (800ms - 1060ms)
      const sealRaw = easeOutCubic(clamp01((elapsed - 780) / 260));
      if (flapRef.current) {
        flapRef.current.style.transform = `scaleY(${sealRaw.toFixed(3)})`;
        flapRef.current.style.opacity = sealRaw.toFixed(3);
      }
      if (sealRef.current) {
        const stickerP = easeOutCubic(clamp01((elapsed - 850) / 220));
        sealRef.current.style.transform = `scaleY(${stickerP.toFixed(3)})`;
        sealRef.current.style.opacity = stickerP.toFixed(3);
      }

      // 5. Continuous 60fps Parabolic Bezier Throw to Navbar Cart Icon (1000ms - 1840ms)
      const flyRaw = clamp01((elapsed - 1000) / 840);
      const flyT = easeInOutCubic(flyRaw);
      const inv = 1 - flyT;
      const curX = inv * inv * startX + 2 * inv * flyT * ctrlX + flyT * flyT * endX;
      const curY = inv * inv * startY + 2 * inv * flyT * ctrlY + flyT * flyT * endY;
      const curScale = baseScale * (1 - 0.72 * Math.pow(flyT, 1.15));
      const curRot = -14 * Math.sin(flyT * Math.PI) + 9 * flyT;
      const fadeOut = flyRaw > 0.85 ? clamp01((1 - flyRaw) / 0.15) : 1;
      const curOpacity = Math.min(appearOpacity, fadeOut);

      if (containerRef.current) {
        containerRef.current.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0) translate(-50%, -50%) rotate(${curRot.toFixed(2)}deg) scale(${curScale.toFixed(3)})`;
        containerRef.current.style.opacity = curOpacity.toFixed(3);
      }

      if (!reachedCart && elapsed >= 1760) {
        reachedCart = true;
        onReachCartRef.current?.();
      }

      if (elapsed < TOTAL_MS) {
        rafId = requestAnimationFrame(tick);
      } else {
        onCompleteRef.current?.(evt.id);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [evt.id]);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        opacity: 0,
        willChange: 'transform, opacity',
      }}
      className="pointer-events-none select-none"
    >
      <div className="w-[128px] h-[128px] drop-shadow-[0_14px_22px_rgba(15,61,46,0.3)]">
        <svg viewBox="0 0 180 180" className="w-full h-full overflow-visible" aria-hidden="true">
          <defs>
            <clipPath id={`bag-inner-clip-${evt.id}`}>
              <rect x="-30" y="-50" width="240" height="205" />
            </clipPath>
            <linearGradient id={`fishScaleGrad-${evt.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="42%" stopColor="#38bdf8" />
              <stop offset="72%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#f8fafc" />
            </linearGradient>
            <linearGradient id={`kraftFrontGrad-${evt.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e3c79e" />
              <stop offset="60%" stopColor="#cfa977" />
              <stop offset="100%" stopColor="#b98e59" />
            </linearGradient>
            <linearGradient id={`kraftSideGrad-${evt.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#b08652" />
              <stop offset="100%" stopColor="#8d683b" />
            </linearGradient>
          </defs>

          {/* 1. BAG BACK WALL & HANDLE */}
          <g ref={bagGroupBackRef} style={{ transformOrigin: '90px 154px' }}>
            <path
              d="M68 78 C68 50, 112 50, 112 78"
              fill="none"
              stroke="#0a2e23"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <ellipse cx="90" cy="80" rx="40" ry="8" fill="#5c4020" />
            <path
              d="M50 80 L45 148 Q45 155 53 155 L127 155 Q135 155 135 148 L130 80 Z"
              fill="#6f4f28"
            />
          </g>

          {/* 2. NATURAL FRESH FISH LEAPING INTO THE BAG */}
          <g clipPath={`url(#bag-inner-clip-${evt.id})`}>
            <g ref={fishRef} style={{ transformOrigin: '90px 68px', opacity: 0 }}>
              <g ref={fishTailRef} style={{ transformOrigin: '56px 68px' }}>
                <path d="M56 68 L36 53 Q44 68 36 83 Z" fill="#0369a1" />
              </g>
              <path d="M77 53 Q90 41 104 54 Z" fill="#7dd3fc" opacity="0.92" />
              <path d="M80 82 Q88 92 96 82 Z" fill="#38bdf8" opacity="0.88" />
              <path
                d="M54 68 C68 48, 110 48, 127 68 C110 88, 68 88, 54 68 Z"
                fill={`url(#fishScaleGrad-${evt.id})`}
                stroke="#0369a1"
                strokeOpacity="0.45"
                strokeWidth="1.2"
              />
              <path
                d="M66 66 C82 59, 102 60, 116 66"
                fill="none"
                stroke="#ffffff"
                strokeOpacity="0.75"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path d="M98 71 Q90 79 84 74 Q92 70 98 71 Z" fill="#bae6fd" />
              <path
                d="M107 58 Q101 68 107 77"
                fill="none"
                stroke="#075985"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <circle cx="116" cy="65" r="3.1" fill="#0f172a" />
              <circle cx="117" cy="64" r="1.1" fill="#ffffff" />
            </g>
          </g>

          {/* 3. SPLASH DROPLETS */}
          <g ref={dropletsRef} style={{ transformOrigin: '90px 76px', opacity: 0 }}>
            <circle cx="65" cy="66" r="2.6" fill="#38bdf8" />
            <circle cx="116" cy="64" r="2.8" fill="#42cbf5" />
            <circle cx="92" cy="54" r="2.2" fill="#7dd3fc" />
          </g>

          {/* 4. REALISTIC KRAFT BAG FRONT & TOP SEAL */}
          <g ref={bagGroupFrontRef} style={{ transformOrigin: '90px 154px' }}>
            <path
              d="M50 80 L43 148 Q43 156 52 156 L118 156 L116 80 Q84 87 50 80 Z"
              fill={`url(#kraftFrontGrad-${evt.id})`}
            />
            <path
              d="M116 80 L118 156 L128 156 Q137 156 137 148 L130 80 Z"
              fill={`url(#kraftSideGrad-${evt.id})`}
            />
            <path d="M126 84 L128 153" stroke="#75552f" strokeWidth="1.2" strokeOpacity="0.6" />
            <path
              d="M46 118 Q72 110 96 118 T117 118 L117 132 Q92 138 68 132 T44 132 Z"
              fill="#0f3d2e"
            />
            <path
              d="M45 128 Q70 123 94 128 T117 128 L117 133 Q92 138 68 133 T44 133 Z"
              fill="#42cbf5"
            />
            <path
              d="M70 83 C70 57, 108 57, 108 83"
              fill="none"
              stroke="#0f3d2e"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              ref={flapRef}
              d="M48 79 Q90 85 132 79 L130 92 Q90 97 50 92 Z"
              fill="#c59c67"
              stroke="#8d683b"
              strokeWidth="1"
              style={{ transformOrigin: '90px 79px', opacity: 0 }}
            />
            <rect
              ref={sealRef}
              x="82"
              y="78"
              width="16"
              height="18"
              rx="3"
              fill="#0f3d2e"
              style={{ transformOrigin: '90px 78px', opacity: 0 }}
            />
          </g>
        </svg>
      </div>
    </div>
  );
}

/**
 * Renders buttery-smooth 60fps animations for fresh fish packing into a kraft bag
 * and arcing naturally onto the top-right Navbar Cart icon.
 */
function CartPackAnimation({ packEvents = [], onReachCart, onComplete }) {
  if (!packEvents.length) return null;

  return (
    <div className="fixed inset-0 z-[150] pointer-events-none overflow-hidden">
      {packEvents.map((evt) => (
        <PackFlight
          key={evt.id}
          evt={evt}
          onReachCart={onReachCart}
          onComplete={onComplete}
        />
      ))}
    </div>
  );
}

export default CartPackAnimation;
