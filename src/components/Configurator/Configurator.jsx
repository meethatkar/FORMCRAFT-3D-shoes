import React, { useState, useRef, useCallback, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ConfiguratorHeader } from './ConfiguratorHeader';
import { ShoeCanvas } from './ShoeCanvas';
import { SpecificationBar } from './SpecificationBar';
import { ColorSelector } from './ColorSelector';
import { ConfiguratorControls } from './ConfiguratorControls';
import { OrderModal } from './OrderModal';
import { COLOR_REGIONS, INITIAL_CUSTOMIZATION, PRESET_THEMES } from '../../data/colors';
import { parseBuildFromUrl, getDesignId } from '../../utils/shareBuild';
import { Sliders, Sparkles, X } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export function Configurator() {
  const [initialParsed] = useState(() => parseBuildFromUrl());
  const [customization, setCustomization] = useState(
    () => initialParsed?.customization || INITIAL_CUSTOMIZATION
  );
  const [activeRegionId, setActiveRegionId] = useState('mesh');
  const [autoRotate, setAutoRotate] = useState(false);
  const [activePresetId, setActivePresetId] = useState(
    () => initialParsed?.presetId || 'craft-orange'
  );
  const [showSharedBanner, setShowSharedBanner] = useState(
    () => Boolean(initialParsed?.isShared)
  );
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isMiniPip, setIsMiniPip] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const canvasRef = useRef();
  const sectionRef = useRef();
  const canvasSlotRef = useRef();
  const pipWrapperRef = useRef();

  // Scroll to customizer when landing on a shared build link
  useEffect(() => {
    if (initialParsed?.isShared) {
      const el = document.getElementById('customizer');
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 150);
      }
    }
  }, [initialParsed]);

  // Listen for preset quick-launch events from Hero or ProductGallery
  useEffect(() => {
    const handlePresetEvent = (event) => {
      const presetId = event.detail?.presetId;
      if (!presetId) return;
      const preset = PRESET_THEMES.find((p) => p.id === presetId);
      if (preset) {
        setCustomization(preset.colors);
        setActivePresetId(preset.id);
        setShowSharedBanner(false);
      }
    };
    window.addEventListener('formcraft:apply-preset', handlePresetEvent);
    return () => window.removeEventListener('formcraft:apply-preset', handlePresetEvent);
  }, []);

  // Mobile-only GSAP ScrollTrigger: shrink 3D canvas to bottom-left PiP on scroll, fade out after section
  useEffect(() => {
    if (isFullscreen) return;
    const sectionEl = sectionRef.current;
    const slotEl = canvasSlotRef.current;
    const pipEl = pipWrapperRef.current;
    if (!sectionEl || !slotEl || !pipEl) return;

    const mm = gsap.matchMedia();

    mm.add('(max-width: 1023px)', () => {
      let isSectionPast = false;

      const enterPip = () => {
        if (isSectionPast) return;
        const rect = slotEl.getBoundingClientRect();
        slotEl.style.minHeight = `${rect.height}px`;
        setIsMiniPip(true);

        const pipSize = 148;
        const margin = 12;
        const targetTop = window.innerHeight - pipSize - margin;
        const targetLeft = window.innerWidth - pipSize - margin;

        gsap.killTweensOf(pipEl);
        gsap.set(pipEl, {
          position: 'fixed',
          top: rect.top,
          left: rect.left,
          right: 'auto',
          bottom: 'auto',
          width: rect.width,
          height: rect.height,
          zIndex: 40,
          opacity: 1,
          scale: 1,
          pointerEvents: 'auto',
        });

        gsap.to(pipEl, {
          top: targetTop,
          left: targetLeft,
          width: pipSize,
          height: pipSize,
          duration: 0.45,
          ease: 'power3.out',
          overwrite: 'auto',
          onComplete: () => {
            if (!isSectionPast) {
              gsap.set(pipEl, {
                top: 'auto',
                left: 'auto',
                right: margin,
                bottom: margin,
              });
            }
          },
        });
      };

      const clearPipStyles = () => {
        setIsMiniPip(false);
        gsap.killTweensOf(pipEl);
        gsap.set(pipEl, {
          clearProps: 'position,right,left,bottom,top,width,height,zIndex,transformOrigin,scale,opacity,pointerEvents',
        });
        slotEl.style.minHeight = '';
      };

      const exitPipToInline = () => {
        const slotRect = slotEl.getBoundingClientRect();
        const pipRect = pipEl.getBoundingClientRect();

        gsap.killTweensOf(pipEl);
        gsap.set(pipEl, {
          position: 'fixed',
          top: pipRect.top,
          left: pipRect.left,
          right: 'auto',
          bottom: 'auto',
          width: pipRect.width,
          height: pipRect.height,
          opacity: 1,
          scale: 1,
        });

        gsap.to(pipEl, {
          top: slotRect.top,
          left: slotRect.left,
          width: slotRect.width,
          height: slotRect.height,
          duration: 0.38,
          ease: 'power3.out',
          overwrite: 'auto',
          onComplete: clearPipStyles,
        });
      };

      const fadeOutPip = () => {
        isSectionPast = true;
        gsap.to(pipEl, {
          opacity: 0,
          y: 16,
          scale: 0.9,
          duration: 0.25,
          ease: 'power2.in',
          overwrite: 'auto',
          onComplete: () => {
            if (isSectionPast) {
              gsap.set(pipEl, { zIndex: -1, pointerEvents: 'none' });
            }
          },
        });
      };

      const restorePipFromFade = () => {
        isSectionPast = false;
        gsap.set(pipEl, {
          position: 'fixed',
          right: 12,
          bottom: 12,
          left: 'auto',
          top: 'auto',
          width: 148,
          height: 148,
          zIndex: 40,
          pointerEvents: 'auto',
        });
        gsap.to(pipEl, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.3,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      };

      // Trigger 1: Fluidly slide to bottom-right PiP once 40% of the 3D canvas has scrolled past the top
      const pinTrigger = ScrollTrigger.create({
        trigger: slotEl,
        start: '40% top',
        onEnter: enterPip,
        onLeaveBack: exitPipToInline,
      });

      // Trigger 2: Fade out & hide behind (z-index: -1) once whole customizer section is scrolled past
      const fadeTrigger = ScrollTrigger.create({
        trigger: sectionEl,
        start: 'bottom 80%',
        onEnter: fadeOutPip,
        onLeaveBack: restorePipFromFade,
      });

      return () => {
        pinTrigger.kill();
        fadeTrigger.kill();
        clearPipStyles();
      };
    });

    return () => mm.revert();
  }, [isFullscreen]);

  const handleUpdateColor = useCallback((regionId, hex) => {
    setCustomization((prev) => {
      const next = { ...prev, [regionId]: hex };
      if (regionId === 'laces' && !prev._customCaps) {
        next.caps = hex;
      }
      return next;
    });
    setActivePresetId('custom');
  }, []);

  const handleReset = useCallback(() => {
    setCustomization(INITIAL_CUSTOMIZATION);
    setActivePresetId('craft-orange');
    if (canvasRef.current?.resetCamera) {
      canvasRef.current.resetCamera();
    }
  }, []);

  const handleRandomize = useCallback(() => {
    const randomColors = {};
    COLOR_REGIONS.forEach((region) => {
      const randomIndex = Math.floor(Math.random() * region.colors.length);
      randomColors[region.id] = region.colors[randomIndex].hex;
    });
    randomColors.caps = randomColors.laces;
    randomColors.inner = randomColors.heel;
    setCustomization(randomColors);
    setActivePresetId('custom');
  }, []);

  const handleApplyPreset = useCallback((preset) => {
    setCustomization(preset.colors);
    setActivePresetId(preset.id);
  }, []);

  const handleSelectRegion = useCallback((regionId) => {
    setActiveRegionId(regionId);
  }, []);

  const handleToggleAutoRotate = useCallback(() => {
    setAutoRotate((prev) => !prev);
  }, []);

  const handleExportPng = useCallback(() => {
    canvasRef.current?.captureSnapshot(customization);
  }, [customization]);

  return (
    <section
      id="customizer"
      ref={sectionRef}
      className="relative py-16 sm:py-20 lg:py-28 px-4 sm:px-6 lg:px-12 max-w-[1900px] mx-auto"
    >
      {/* Modular Section Header Component */}
      <ConfiguratorHeader />

      {/* Shared Build Remix Banner */}
      {showSharedBanner && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#171717] text-white border border-zinc-800 shadow-soft">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm">
            <Sparkles className="w-4 h-4 text-[#FF5A1F] shrink-0" />
            <span>
              <strong className="font-display">
                Design {getDesignId(customization)} Loaded
              </strong>{' '}
              — tweak any zone below to remix this colorway.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleRandomize}
              className="px-3 py-1 rounded-full bg-[#FF5A1F] hover:bg-[#E04810] text-white text-xs font-bold transition cursor-pointer"
            >
              Remix Random
            </button>
            <button
              onClick={() => setShowSharedBanner(false)}
              className="p-1 text-zinc-400 hover:text-white transition cursor-pointer"
              aria-label="Dismiss shared build banner"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Dual-Pane Responsive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Column: Interactive 3D Canvas (Sticky on desktop, GSAP PiP on mobile) */}
        <div
          className={`lg:col-span-7 xl:col-span-8 flex flex-col gap-4 w-full ${
            isFullscreen ? 'relative z-[100]' : 'lg:sticky lg:top-24'
          }`}
        >
          <div ref={canvasSlotRef} className="w-full">
            <div ref={pipWrapperRef} className="w-full">
              <ShoeCanvas
                ref={canvasRef}
                customization={customization}
                activeRegion={activeRegionId}
                onSelectRegion={handleSelectRegion}
                onUpdateColor={handleUpdateColor}
                autoRotate={autoRotate}
                onToggleAutoRotate={handleToggleAutoRotate}
                isMiniPip={isMiniPip}
                onFullscreenChange={setIsFullscreen}
              />
            </div>
          </div>

          {/* Memoized Specification Bar */}
          <SpecificationBar customization={customization} />
        </div>

        {/* Right Column: HTML Customization Panel */}
        <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-4 w-full">
          <div className="p-4 sm:p-5 bg-[#FAF9F5] rounded-3xl border border-[#E6E4DC] shadow-soft flex flex-col gap-4">
            <div className="flex items-center justify-between pb-2.5 border-b border-[#E6E4DC]">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#FF5A1F]" />
                <h3 className="text-base font-bold text-[#171717] font-display uppercase tracking-wider">
                  Material Director
                </h3>
              </div>
              <span className="text-[11px] font-mono uppercase text-[#71717A] bg-white px-2 py-0.5 rounded-md border border-[#E6E4DC]">
                Real-Time
              </span>
            </div>

            {/* Memoized Color Swatch & Category Selector Component */}
            <ColorSelector
              activeRegionId={activeRegionId}
              onSelectRegion={handleSelectRegion}
              customization={customization}
              onUpdateColor={handleUpdateColor}
            />

            {/* Memoized Controls, Presets & Checkout Component */}
            <ConfiguratorControls
              customization={customization}
              onReset={handleReset}
              onRandomize={handleRandomize}
              onApplyPreset={handleApplyPreset}
              activePresetId={activePresetId}
              onExportPng={handleExportPng}
              onOpenOrderModal={() => setIsOrderModalOpen(true)}
            />
          </div>
        </div>
      </div>

      {/* Reservation / Order Modal */}
      <OrderModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        customization={customization}
      />
    </section>
  );
}
