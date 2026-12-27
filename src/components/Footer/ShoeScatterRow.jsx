import React, { useRef, useEffect, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { PhysicsScatter } from './PhysicsScatter';
import { useIsMobile } from '../../utils/useIsMobile';

function SneakerSilhouette({ upper = '#18181B', sole = '#FFFFFF', accent = '#FF5A1F' }) {
  return (
    <svg
      viewBox="0 0 160 90"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto drop-shadow-md"
      aria-hidden="true"
    >
      {/* Upper */}
      <path
        d="M22 56C20 42 26 24 38 18C44 15 48 25 58 27C70 29 82 22 90 16C94 26 112 40 138 46C148 48 152 56 150 62H22V56Z"
        fill={upper}
      />
      {/* Side Accent Stripes */}
      <path d="M62 34L72 54H82L72 34H62Z" fill={accent} />
      <path d="M78 32L88 54H98L88 32H78Z" fill={accent} />
      {/* Laces */}
      <line x1="86" y1="22" x2="96" y2="26" stroke={sole} strokeWidth="2.5" strokeLinecap="round" />
      <line x1="92" y1="28" x2="102" y2="32" stroke={sole} strokeWidth="2.5" strokeLinecap="round" />
      <line x1="98" y1="34" x2="108" y2="38" stroke={sole} strokeWidth="2.5" strokeLinecap="round" />
      {/* Sole */}
      <path
        d="M16 60H152C154 68 148 75 138 75H24C16 75 14 68 16 60Z"
        fill={sole}
        stroke="#171717"
        strokeOpacity="0.12"
        strokeWidth="1.5"
      />
    </svg>
  );
}

const SHOES = [
  { upper: '#18181B', sole: '#FFFFFF', accent: '#FF5A1F', className: 'w-20 sm:w-28 md:w-36 lg:w-44' },
  { upper: '#EF4444', sole: '#F5EBE1', accent: '#18181B', className: 'w-20 sm:w-28 md:w-36 lg:w-44' },
  { upper: '#FFFFFF', sole: '#18181B', accent: '#FF5A1F', className: 'w-20 sm:w-28 md:w-36 lg:w-44' },
  { upper: '#2563EB', sole: '#FFFFFF', accent: '#F59E0B', className: 'w-20 sm:w-28 md:w-36 lg:w-44' },
  { upper: '#18181B', sole: '#10B981', accent: '#FFFFFF', className: 'w-20 sm:w-28 md:w-36 lg:w-40 -scale-x-100' },
  { upper: '#F5EBE1', sole: '#2B211B', accent: '#D4A373', className: 'w-20 sm:w-28 md:w-36 lg:w-40 -scale-x-100' },
  { upper: '#18181B', sole: '#FFF1F2', accent: '#F472B6', className: 'w-20 sm:w-28 md:w-36 lg:w-40 -scale-x-100' },
  { upper: '#FFFFFF', sole: '#64748B', accent: '#18181B', className: 'w-20 sm:w-28 md:w-36 lg:w-40 -scale-x-100' },
  { upper: '#FF5A1F', sole: '#18181B', accent: '#FFFFFF', className: 'w-20 sm:w-28 md:w-32 lg:w-40' },
  { upper: '#10B981', sole: '#FFFFFF', accent: '#18181B', className: 'w-20 sm:w-28 md:w-32 lg:w-40 -scale-x-100' },
  { upper: '#2B211B', sole: '#D4A373', accent: '#F5EBE1', className: 'w-20 sm:w-28 md:w-32 lg:w-40' },
  { upper: '#2A1829', sole: '#FFF1F2', accent: '#F472B6', className: 'w-20 sm:w-28 md:w-32 lg:w-40 -scale-x-100' },
  { upper: '#0F172A', sole: '#38BDF8', accent: '#FFFFFF', className: 'w-20 sm:w-28 md:w-32 lg:w-40' },
  { upper: '#FFFFFF', sole: '#FF5A1F', accent: '#18181B', className: 'w-20 sm:w-28 md:w-32 lg:w-40 -scale-x-100' },
];

export function ShoeScatterRow() {
  const isMobileOrTablet = useIsMobile(1023);
  const marqueeWrapperRef = useRef(null);
  const trackRef = useRef(null);
  const tweenRef = useRef(null);
  const [isInView, setIsInView] = useState(false);

  // Observe viewport visibility for mobile/tablet marquee
  useEffect(() => {
    if (!isMobileOrTablet) return;
    const el = marqueeWrapperRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [isMobileOrTablet]);

  // Pause/resume GSAP marquee based on viewport visibility
  useEffect(() => {
    if (!tweenRef.current) return;
    if (isInView) tweenRef.current.resume();
    else tweenRef.current.pause();
  }, [isInView]);

  useGSAP(
    () => {
      if (!isMobileOrTablet || !trackRef.current) return;
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) return;

      tweenRef.current = gsap.to(trackRef.current, {
        xPercent: -50,
        duration: 24,
        ease: 'none',
        repeat: -1,
        force3D: true,
        paused: !isInView,
      });
    },
    { scope: marqueeWrapperRef, dependencies: [isMobileOrTablet] }
  );

  if (isMobileOrTablet) {
    return (
      <div
        ref={marqueeWrapperRef}
        className="absolute inset-x-0 bottom-2 z-0 overflow-hidden pointer-events-none opacity-80"
      >
        <div
          ref={trackRef}
          className="flex items-center gap-6 w-max will-change-transform"
        >
          {[...SHOES, ...SHOES].map((shoe, idx) => (
            <div key={idx} className={`${shoe.className} shrink-0 select-none`}>
              <SneakerSilhouette
                upper={shoe.upper}
                sole={shoe.sole}
                accent={shoe.accent}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-80">
      <PhysicsScatter
        wrapperClassName="absolute inset-0 z-0 w-full h-full overflow-hidden"
        containerClassName="flex justify-center items-end flex-wrap gap-5 pt-8 w-full px-6"
      >
        {SHOES.map((shoe, idx) => (
          <div key={idx} className={`${shoe.className} pointer-events-none select-none`}>
            <SneakerSilhouette
              upper={shoe.upper}
              sole={shoe.sole}
              accent={shoe.accent}
            />
          </div>
        ))}
      </PhysicsScatter>
    </div>
  );
}

