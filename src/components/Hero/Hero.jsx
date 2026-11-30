import React, { useState, useRef, useEffect, Suspense } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Environment, Html } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ShoeModel } from '../Configurator/ShoeModel';
import { HERO_SLIDES } from '../../data/heroSlides';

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

export function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoRotating, setIsAutoRotating] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const heroRef = useRef(null);

  const activeSlide = HERO_SLIDES[activeIndex];

  // Auto-cycle slides every 5.5s unless user interacted
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [isPaused]);

  // GSAP entrance sequence
  useEffect(() => {
    if (!heroRef.current) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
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
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const handleSelectSlide = (idx) => {
    setActiveIndex(idx);
    setIsPaused(true);
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
    setIsPaused(true);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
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

        {/* Centered Giant Condensed Display Headline */}
        <div className="relative z-10 text-center max-w-4xl mx-auto">
          <h1
            className={`hero-headline text-6xl sm:text-8xl lg:text-[7.5rem] font-black font-display uppercase tracking-tighter leading-[0.88] bg-gradient-to-b ${activeSlide.headlineGradient} bg-clip-text text-transparent transition-all duration-700`}
          >
            FORMCRAFT
          </h1>

          <p
            className="hero-sub mt-3 sm:mt-4 text-sm sm:text-base font-medium tracking-wide transition-colors duration-700"
            style={{ color: activeSlide.subtextColor }}
          >
            Not Just a Sneaker. Make It Yours. Design Every Detail in 3D.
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

        {/* Left / Right Slide Arrows */}
        <button
          onClick={handlePrev}
          aria-label="Previous colorway"
          className={`hidden sm:flex absolute left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full items-center justify-center border backdrop-blur-md transition cursor-pointer ${
            activeSlide.isDark
              ? 'bg-white/10 hover:bg-white/20 text-white border-white/20'
              : 'bg-white/80 hover:bg-white text-[#171717] border-[#E4E2DC]'
          }`}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={handleNext}
          aria-label="Next colorway"
          className={`hidden sm:flex absolute right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full items-center justify-center border backdrop-blur-md transition cursor-pointer ${
            activeSlide.isDark
              ? 'bg-white/10 hover:bg-white/20 text-white border-white/20'
              : 'bg-white/80 hover:bg-white text-[#171717] border-[#E4E2DC]'
          }`}
        >
          <ChevronRight className="w-5 h-5" />
        </button>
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
          frameloop={isAutoRotating ? 'always' : 'demand'}
          dpr={[1, Math.min(typeof window !== 'undefined' ? window.devicePixelRatio : 1, 2)]}
          camera={{ position: [0, 0.25, 3.35], fov: 42 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            stencil: false,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.15,
          }}
        >
          <HeroFrameInvalidator customization={activeSlide.shoeColors} />

          <ambientLight intensity={0.8} />
          <directionalLight position={[5, 8, 5]} intensity={1.4} castShadow />
          <directionalLight position={[-5, 3, -4]} intensity={0.65} color="#e0e7ff" />
          <spotLight position={[0, 6, -6]} intensity={0.85} angle={0.6} penumbra={0.8} />

          <Environment preset="city" />

          <Suspense fallback={<HeroCanvasLoader />}>
            <ShoeModel
              customization={activeSlide.shoeColors}
              autoRotate={isAutoRotating}
              scale={1.05}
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
