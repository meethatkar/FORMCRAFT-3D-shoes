import React, { useRef, Suspense, forwardRef, useImperativeHandle, useState, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Environment, Html } from '@react-three/drei';
import { ShoeModel } from './ShoeModel';
import { CanvasControls } from './CanvasControls';
import { COLOR_REGIONS } from '../../data/colors';
import * as THREE from 'three';

function CanvasLoader() {
  return (
    <Html center>
      <div className="flex flex-col items-center justify-center bg-white/90 backdrop-blur-md px-6 py-4 rounded-2xl shadow-float border border-[#E4E2DC]">
        <div className="w-10 h-10 border-3 border-[#FF5A1F] border-t-transparent rounded-full animate-spin mb-3" />
        <span className="text-xs uppercase font-mono tracking-widest text-[#171717] font-semibold">
          Preparing 3D Studio
        </span>
        <span className="text-[11px] text-[#71717A] mt-0.5">Loading Signature Materials...</span>
      </div>
    </Html>
  );
}

// Dynamically adjusts camera distance and FOV based on canvas width & aspect ratio
function AdaptiveCamera({ isMiniPip }) {
  const { size, camera } = useThree();

  useEffect(() => {
    if (isMiniPip) {
      camera.position.set(0, 0.25, 2.75);
      camera.fov = 42;
      camera.updateProjectionMatrix();
      return;
    }

    const aspect = size.width / Math.max(size.height, 1);
    if (aspect < 0.85) {
      // Narrow mobile portrait
      camera.position.set(0, 0.25, 3.8);
      camera.fov = 48;
    } else if (aspect < 1.2) {
      // Tablet / square viewport
      camera.position.set(0, 0.3, 3.3);
      camera.fov = 44;
    } else {
      // Standard desktop / wide viewport
      camera.position.set(0, 0.32, 2.7);
      camera.fov = 40;
    }
    camera.updateProjectionMatrix();
  }, [size.width, size.height, camera, isMiniPip]);

  return null;
}

// Invalidate frame on color change to support on-demand rendering
function FrameInvalidator({ customization }) {
  const { invalidate } = useThree();
  useEffect(() => {
    invalidate();
  }, [customization, invalidate]);
  return null;
}

export const ShoeCanvas = forwardRef(function ShoeCanvas(
  {
    customization,
    activeRegion,
    onSelectRegion,
    onUpdateColor,
    autoRotate,
    onToggleAutoRotate,
    isMiniPip = false,
    onFullscreenChange,
  },
  ref
) {
  const controlsRef = useRef();
  const containerRef = useRef();
  const [activeView, setActiveView] = useState('front');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    setIsFullscreen((prev) => {
      const next = !prev;
      onFullscreenChange?.(next);
      return next;
    });
  };

  // Lock body scroll & listen for Escape when in full-screen mode
  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false);
        onFullscreenChange?.(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullscreen, onFullscreenChange]);

  const maxDpr =
    typeof window !== 'undefined'
      ? Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2)
      : 1.5;

  // Expose camera & snapshot methods to parent
  useImperativeHandle(ref, () => ({
    resetCamera: () => {
      handleReset();
    },
    setCameraView: (view) => {
      handleSetView(view);
    },
    captureSnapshot: (customColors) => {
      const webglCanvas = containerRef.current?.querySelector('canvas');
      if (!webglCanvas) return false;

      const size = 1080;
      const out = document.createElement('canvas');
      out.width = size;
      out.height = size;
      const ctx = out.getContext('2d');
      if (!ctx) return false;

      // Studio radial background
      const grad = ctx.createRadialGradient(size / 2, size * 0.45, 60, size / 2, size / 2, size * 0.72);
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.65, '#F5F4F0');
      grad.addColorStop(1, '#EBE7DF');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);

      // Draw WebGL shoe render centered
      const srcAspect = webglCanvas.width / Math.max(webglCanvas.height, 1);
      const drawW = srcAspect >= 1 ? size * 0.92 : size * 0.92 * srcAspect;
      const drawH = srcAspect >= 1 ? (size * 0.92) / srcAspect : size * 0.92;
      const drawX = (size - drawW) / 2;
      const drawY = (size - drawH) / 2 - 20;
      ctx.drawImage(webglCanvas, drawX, drawY, drawW, drawH);

      // Top-left brand badge
      ctx.fillStyle = '#171717';
      ctx.font = '700 22px monospace';
      ctx.fillText('FORMCRAFT-01 / SPEC-X', 56, 72);
      ctx.fillStyle = '#FF5A1F';
      ctx.font = '600 16px monospace';
      ctx.fillText('CUSTOM 3D STUDIO BUILD', 56, 100);

      // Bottom spec bar
      const barY = size - 116;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.beginPath();
      ctx.roundRect(48, barY, size - 96, 68, 20);
      ctx.fill();
      ctx.strokeStyle = '#E6E4DC';
      ctx.lineWidth = 2;
      ctx.stroke();

      const specs = [
        { label: 'UPPER', color: customColors?.mesh || '#FFFFFF' },
        { label: 'SOLE', color: customColors?.sole || '#18181B' },
        { label: 'LACES', color: customColors?.laces || '#FFFFFF' },
        { label: 'HEEL', color: customColors?.heel || '#FF5A1F' },
        { label: 'LOGO', color: customColors?.stripes || '#FF5A1F' },
      ];

      ctx.font = '700 15px monospace';
      const startX = 84;
      const stepX = (size - 168) / specs.length;
      specs.forEach((spec, idx) => {
        const x = startX + idx * stepX;
        const y = barY + 34;
        ctx.fillStyle = spec.color;
        ctx.beginPath();
        ctx.arc(x + 10, y, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.2)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#171717';
        ctx.fillText(spec.label, x + 28, y + 5);
      });

      const link = document.createElement('a');
      link.download = 'formcraft-01-spec-x.png';
      link.href = out.toDataURL('image/png');
      link.click();
      return true;
    },
  }));

  const handleReset = () => {
    if (controlsRef.current) {
      controlsRef.current.reset();
      controlsRef.current.object.position.set(0, 0.32, 2.7);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
      setActiveView('front');
    }
  };

  const handleSetView = (view) => {
    if (!controlsRef.current) return;
    const cam = controlsRef.current.object;
    setActiveView(view);
    switch (view) {
      case 'side':
        cam.position.set(-2.6, 0.15, 0);
        break;
      case 'heel':
        cam.position.set(2.2, 0.35, -1.2);
        break;
      case 'top':
        cam.position.set(0, 3.0, 0.3);
        break;
      case 'front':
      default:
        cam.position.set(-1.6, 0.45, 2.0);
        break;
    }
    controlsRef.current.target.set(0, 0, 0);
    controlsRef.current.update();
  };

  const currentRegionObj =
    COLOR_REGIONS.find((r) => r.id === activeRegion) || COLOR_REGIONS[0];
  const currentRegionColor = customization[currentRegionObj.id] || '#FFFFFF';

  return (
    <div
      ref={containerRef}
      className={
        isFullscreen
          ? 'fixed inset-0 z-[100] w-screen h-dvh bg-gradient-to-b from-[#FAF9F5] via-[#F3F1EC] to-[#EBE7DF] select-none overflow-hidden'
          : `relative w-full rounded-3xl overflow-hidden bg-gradient-to-b from-[#FAF9F5] via-[#F3F1EC] to-[#EBE7DF] border select-none ${
              isMiniPip
                ? 'h-full rounded-2xl border-[#171717]/20 shadow-2xl'
                : 'h-[340px] sm:h-[460px] md:h-[520px] lg:h-[580px] xl:h-[620px] border-[#E6E4DC] shadow-soft'
            }`
      }
      style={{ touchAction: isMiniPip && !isFullscreen ? 'auto' : 'none' }}
    >
      {/* Decorative Canvas Grid Overlay */}
      <div className="absolute inset-0 pointer-events-none noise-overlay" />

      {/* Subtle Studio Lighting Vignette */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.85)_0%,transparent_75%)]" />

      {/* Modular Canvas Overlay Controls (hidden in mini PiP mode) */}
      {(!isMiniPip || isFullscreen) && (
        <CanvasControls
          onReset={handleReset}
          autoRotate={autoRotate}
          onToggleAutoRotate={onToggleAutoRotate}
          onSetView={handleSetView}
          activeView={activeView}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
        />
      )}

      {/* Mini PiP tap-to-scroll-back overlay */}
      {isMiniPip && !isFullscreen && (
        <button
          type="button"
          onClick={() => {
            document.getElementById('customizer')?.scrollIntoView({ behavior: 'smooth' });
          }}
          aria-label="Return to 3D Studio"
          className="absolute inset-0 z-20 flex items-end justify-center pb-2 bg-transparent cursor-pointer"
        >
          <span className="px-2.5 py-0.5 rounded-full bg-[#171717]/85 text-white text-[10px] font-mono uppercase tracking-wider shadow-md">
            Live 3D ↑
          </span>
        </button>
      )}

      {/* Three.js R3F WebGL Canvas with Performance Optimizations */}
      <Canvas
        shadows
        // Frameloop: automatically switches between always (during auto-rotation) and demand (when idle)
        frameloop={autoRotate ? 'always' : 'demand'}
        // Clamp DPR to max 1.5 on mobile and 2 on desktop to prevent GPU fillrate stalls
        dpr={[1, maxDpr]}
        camera={{ position: [0, 0.32, 2.7], fov: 40 }}
        gl={{
          antialias: true,
          alpha: true,
          preserveDrawingBuffer: true,
          powerPreference: 'high-performance',
          stencil: false,
          depth: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
      >
        {/* Adaptive Viewport Camera adjustment */}
        <AdaptiveCamera isMiniPip={isMiniPip && !isFullscreen} />

        {/* Invalidate WebGL render on color state changes */}
        <FrameInvalidator customization={customization} />

        {/* Studio Lighting */}
        <ambientLight intensity={0.7} />

        {/* Key Directional Light */}
        <directionalLight
          position={[5, 8, 5]}
          intensity={1.4}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={0.5}
          shadow-camera-far={15}
          shadow-bias={-0.0001}
        />

        {/* Fill Cool Light */}
        <directionalLight position={[-6, 4, -4]} intensity={0.65} color="#e0e7ff" />

        {/* Rim Backlight */}
        <spotLight
          position={[0, 6, -6]}
          intensity={0.9}
          angle={0.6}
          penumbra={0.8}
          color="#ffffff"
        />

        {/* Studio Environment Reflections */}
        <Environment preset="city" />

        <Suspense fallback={<CanvasLoader />}>
          <ShoeModel
            customization={customization}
            activeRegion={activeRegion}
            onSelectRegion={onSelectRegion}
            autoRotate={autoRotate}
            scale={1.176}
          />

          {/* Optimized Contact Shadow */}
          <ContactShadows
            position={[0, -0.62, 0]}
            opacity={0.65}
            scale={4.5}
            blur={2.4}
            far={1.6}
            resolution={512}
            color="#09090b"
          />
        </Suspense>

        {/* Orbit Controls with Demand Invalidation */}
        <OrbitControls
          ref={controlsRef}
          makeDefault
          enablePan={false}
          enableZoom={true}
          minDistance={1.6}
          maxDistance={4.2}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 1.95}
          rotateSpeed={0.8}
          dampingFactor={0.05}
          enableDamping={true}
        />
      </Canvas>

      {/* Full-Screen Floating Customization Dock */}
      {isFullscreen && onUpdateColor && (
        <div className="absolute bottom-3 left-3 right-3 sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-xl z-20 p-2.5 sm:p-3 rounded-2xl bg-white/95 backdrop-blur-md border border-[#E4E2DC] shadow-2xl flex flex-col gap-2">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {COLOR_REGIONS.map((region) => {
              const isActive = region.id === activeRegion;
              const dotColor = customization[region.id] || '#FFFFFF';
              return (
                <button
                  key={region.id}
                  onClick={() => onSelectRegion(region.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold whitespace-nowrap transition shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#171717] text-white'
                      : 'bg-[#F5F4F0] text-[#52525B] hover:text-[#171717]'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                    style={{ backgroundColor: dotColor }}
                  />
                  <span>{region.id === 'stripes' ? 'Logo' : region.shortName}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1 border-t border-[#F0EFE9]">
            <span className="text-[10px] font-mono uppercase text-[#71717A] shrink-0">
              {currentRegionObj.shortName}:
            </span>
            {currentRegionObj.colors.map((color) => {
              const isSelected =
                currentRegionColor.toLowerCase() === color.hex.toLowerCase();
              return (
                <button
                  key={color.hex + color.name}
                  onClick={() => onUpdateColor(currentRegionObj.id, color.hex)}
                  title={color.name}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-medium shrink-0 transition cursor-pointer ${
                    isSelected
                      ? 'border-[#FF5A1F] bg-[#FFF8F5] text-[#171717] ring-1 ring-[#FF5A1F]'
                      : 'border-[#E6E4DC] bg-white text-[#52525B]'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: color.hex }}
                  />
                  <span>{color.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
});
