import React, { useState, useRef, useEffect, Suspense } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Environment, Html } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ShoeModel } from '../Configurator/ShoeModel';
import { HERO_SLIDES } from '../../data/heroSlides';
import { useShoe } from '../../context/ShoeContext';
import { TextReveal } from '../common/TextReveal';
import { useIsMobile } from '../../utils/useIsMobile';

const CUSTOM_FALLBACK_SLIDE = {
  id: 'custom',
  name: 'Custom Edition',
  headline: 'YOURS BY DESIGN.',
  tagline: 'Bespoke colorway crafted in real-time 3D. One of one.',
  bgTop: '#1C1C1E',
  textColor: '#FFFFFF',
  headlineGradient: 'from-white via-zinc-100 to-zinc-400',
  subtextColor: '#D4D4D8',
  ribbonPrimary: '#FF5A1F',
  ribbonSecondary: '#2C2C2E',
  isDark: true,
};

function HeroCanvasLoader() {
  return (
    <Html center>
      <div className="flex items-center gap-2.5 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full shadow-soft border border-[#E4E2DC]">
        <div className="w-4 h-4 border-2 border-[#FF5A1F] border-t-transparent rounded-full animate-spin" />
        <span className="text-[11px] font-mono uppercase tracking-wider text-[#171717]">
          Loading 3D
        </span>
      </div>
    </Html>
  );
}

function HeroFrameInvalidator({ customization }) {
  const { invalidate } = useThree();
  useEffect(() => {
    invalidate();
  }, [customization, invalidate]);
  return null;
}

function HeroModelReady({ onReady }) {
  useEffect(() => {
    onReady();
  }, [onReady]);
  return null;
}

export function Hero() {
  const { customization, activePresetId, applyPreset, setIsHeroModelLoaded } = useShoe();
  const [isAutoRotating, setIsAutoRotating] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const isMobile = useIsMobile();
  const heroRef = useRef(null);
  const tlRef = useRef(null);

  const matchedSlideIndex = HERO_SLIDES.findIndex((s) => s.id === activePresetId);
  const activeIndex = matchedSlideIndex >= 0 ? matchedSlideIndex : -1;
  const activeSlide = matchedSlideIndex >= 0 ? HERO_SLIDES[matchedSlideIndex] : CUSTOM_FALLBACK_SLIDE;

  // Pause all Hero animations & 3D rendering when outside viewport
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!tlRef.current) return;
    if (isInView) tlRef.current.resume();
    else tlRef.current.pause();
  }, [isInView]);

  // Auto-cycle slides every 5.5s unless user interacted or Hero is offscreen
  useEffect(() => {
    if (isPaused || !isInView || activePresetId === 'custom') return;
    const timer = setInterval(() => {
      const nextIdx = (Math.max(activeIndex, 0) + 1) % HERO_SLIDES.length;
      applyPreset(HERO_SLIDES[nextIdx]);
    }, 5500);
    return () => clearInterval(timer);
  }, [isPaused, isInView, activeIndex, activePresetId, applyPreset]);

  // GSAP entrance sequence using useGSAP with automatic scoping & cleanup
  useGSAP(
    () => {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) return;

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tlRef.current = tl;

      tl.fromTo(
        '.hero-headline',
        { opacity: 0, y: 35 },
        { opacity: 1, y: 0, duration: 0.8, delay: 0.15 }
      )
        .fromTo(
          '.hero-sub',
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.6 },
          '-=0.45'
        )
        .fromTo(
          '.hero-cta',
          { opacity: 0, y: 15 },
          { opacity: 1, y: 0, duration: 0.5 },
          '-=0.35'
        )
        .fromTo(
          '.hero-3d-stage',
          { opacity: 0, scale: 0.94 },
          { opacity: 1, scale: 1, duration: 0.9, ease: 'expo.out' },
          '-=0.4'
        );
    },
    { scope: heroRef }
  );

  const handleSelectSlide = (idx) => {
    applyPreset(HERO_SLIDES[idx]);
    setIsPaused(true);
  };

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative w-full min-h-[92vh] flex flex-col justify-between overflow-x-clip"
    >
      {/* Dynamic High-Contrast Upper Backdrop (76% height) */}
      <div
        className="relative flex-1 flex flex-col items-center justify-start pt-28 sm:pt-32 pb-24 sm:pb-32 px-4 transition-colors duration-700 ease-in-out"
        style={{ backgroundColor: activeSlide.bgTop }}
      >
        {/* Flowing Dual-Tone Ribbon Waves Behind Sneaker */}
        <svg
          className="absolute bottom-0 left-0 w-full h-48 sm:h-64 pointer-events-none transition-all duration-700"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
        >
          <path
            d="M0,192 C240,120 480,260 720,180 C960,100 1200,220 1440,140 L1440,320 L0,320 Z"
            fill="none"
            stroke={activeSlide.ribbonSecondary}
            strokeWidth="28"
            className="transition-all duration-700"
          />
          <path
            d="M0,235 C280,170 520,295 760,210 C1020,120 1240,245 1440,175"
            fill="none"
            stroke={activeSlide.ribbonPrimary}
            strokeWidth="22"
            className="transition-all duration-700"
          />
        </svg>

        {/* Centered Giant Condensed 3-Word Interactive Headline */}
        <div className="relative z-30 text-center max-w-6xl mx-auto">
          <h1 className="hero-headline whitespace-nowrap text-[clamp(2rem,6vw,5.75rem)] font-black font-display uppercase tracking-tight leading-[0.9]">
            <TextReveal
              text={activeSlide.headline}
              mode="letter"
              staggerEach={0.02}
              duration={0.55}
              from="start"
              itemClassName={`bg-gradient-to-b ${activeSlide.headlineGradient} bg-clip-text text-transparent`}
            />
          </h1>

          <p
            className="hero-sub mt-3 sm:mt-4 text-sm sm:text-base font-medium tracking-wide transition-colors duration-700"
            style={{ color: activeSlide.subtextColor }}
          >
            {activeSlide.tagline}
          </p>

          {/* Centered Pill CTA */}
          <div className="hero-cta mt-6 flex items-center justify-center gap-3">
            <a
              href="#customizer"
              className={`px-6 py-2.5 rounded-xl text-xs sm:text-sm font-semibold tracking-wide backdrop-blur-md border transition-all duration-300 shadow-sm ${
                activeSlide.isDark
                  ? 'bg-white/15 hover:bg-white/25 text-white border-white/25'
                  : 'bg-[#171717] hover:bg-[#FF5A1F] text-white border-transparent'
              }`}
            >
              Design Your Sneaker →
            </a>
          </div>
        </div>
      </div>

      {/* Clean White Bottom Floor Strip */}
      <div className="relative h-32 sm:h-40 bg-white w-full flex flex-col items-center justify-end pb-6 z-10">
        {/* Pagination Dots */}
        <div className="flex items-center gap-2.5 z-20">
          {HERO_SLIDES.map((slide, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={slide.id}
                onClick={() => handleSelectSlide(idx)}
                aria-label={`Select ${slide.name} colorway`}
                className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                  isCurrent
                    ? 'w-6 bg-[#52525B]'
                    : 'w-2.5 bg-[#D4D4D8] hover:bg-[#A1A1AA]'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Centered Interactive 3D Sneaker Stage Overlapping the Seam */}
      <div
        className="hero-3d-stage absolute left-1/2 -translate-x-1/2 bottom-6 sm:bottom-8 w-full max-w-[460px] sm:max-w-[640px] lg:max-w-[780px] h-[340px] sm:h-[420px] lg:h-[480px] z-20"
        style={{ touchAction: 'none' }}
      >
        <Canvas
          shadows
          frameloop={isInView && isAutoRotating ? 'always' : 'demand'}
          dpr={[1, Math.min(typeof window !== 'undefined' ? window.devicePixelRatio : 1, 2)]}
          camera={{ position: [0, 0.22, 3.05], fov: 42 }}
          style={{
            pointerEvents: isMobile ? 'none' : 'auto',
            touchAction: isMobile ? 'pan-y' : 'none',
          }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            stencil: false,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.15,
          }}
        >
          <HeroFrameInvalidator customization={customization} />

          <ambientLight intensity={0.8} />
          <directionalLight position={[5, 8, 5]} intensity={1.4} castShadow />
          <directionalLight position={[-5, 3, -4]} intensity={0.65} color="#e0e7ff" />
          <spotLight position={[0, 6, -6]} intensity={0.85} angle={0.6} penumbra={0.8} />

          <Environment preset="city" />

          <Suspense fallback={<HeroCanvasLoader />}>
            <HeroModelReady onReady={() => setIsHeroModelLoaded(true)} />
            <ShoeModel
              customization={customization}
              autoRotate={isInView && isAutoRotating}
              scale={1.15}
            />
            <ContactShadows
              position={[0, -0.62, 0]}
              opacity={0.55}
              scale={4.5}
              blur={2.4}
              far={1.6}
              resolution={512}
              color="#09090b"
            />
          </Suspense>

          <OrbitControls
            makeDefault
            enablePan={false}
            enableZoom={false}
            minPolarAngle={Math.PI / 5}
            maxPolarAngle={Math.PI / 1.95}
            rotateSpeed={0.8}
            dampingFactor={0.05}
            enableDamping
            onStart={() => {
              setIsAutoRotating(false);
              setIsPaused(true);
            }}
          />
        </Canvas>
      </div>
    </section>
  );
}
