import React from 'react';
import { RotateCw, Compass, Maximize2, Minimize2 } from 'lucide-react';

export function CanvasControls({
  onReset,
  autoRotate,
  onToggleAutoRotate,
  onSetView,
  activeView,
  isFullscreen,
  onToggleFullscreen,
}) {
  const angleButtons = [
    { id: 'front', label: 'Isometric' },
    { id: 'side', label: 'Profile' },
    { id: 'heel', label: 'Heel' },
    { id: 'top', label: 'Top Down' },
  ];

  return (
    <>
      {/* Floating Canvas Top Left: Viewport Status */}
      <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-10 flex flex-wrap items-center gap-2 pointer-events-none">
        <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-white/90 backdrop-blur-md rounded-full border border-[#E4E2DC] text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-[#171717] shadow-sm pointer-events-auto">
          <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
          <span className="sm:hidden">3D Studio</span>
          <span className="hidden sm:inline">Interactive 3D Viewport</span>
        </div>
      </div>

      {/* Floating Canvas Top Right: Camera & Fullscreen Actions */}
      <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 flex items-center gap-1.5">
        <button
          onClick={onReset}
          title="Reset Camera Position"
          aria-label="Reset Camera Position"
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-white/90 hover:bg-white text-[#171717] text-xs font-medium rounded-full border border-[#E4E2DC] shadow-sm transition-all duration-200 hover:border-[#171717] cursor-pointer"
        >
          <RotateCw className="w-3.5 h-3.5 text-[#FF5A1F]" />
          <span className="hidden sm:inline">Reset Angle</span>
        </button>

        <button
          onClick={onToggleAutoRotate}
          title={autoRotate ? 'Pause Turntable' : 'Start Turntable Rotation'}
          aria-label={autoRotate ? 'Pause Turntable' : 'Start Turntable Rotation'}
          className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border text-xs font-medium shadow-sm transition-all duration-200 cursor-pointer ${
            autoRotate
              ? 'bg-[#FF5A1F] text-white border-[#FF5A1F]'
              : 'bg-white/90 hover:bg-white text-[#171717] border-[#E4E2DC]'
          }`}
        >
          <Compass className={`w-3.5 h-3.5 ${autoRotate ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">{autoRotate ? 'Rotating' : 'Auto Rotate'}</span>
        </button>

        <button
          onClick={onToggleFullscreen}
          title={isFullscreen ? 'Exit Full Screen' : 'Full Screen Studio'}
          aria-label={isFullscreen ? 'Exit Full Screen' : 'Full Screen Studio'}
          className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border text-xs font-medium shadow-sm transition-all duration-200 cursor-pointer ${
            isFullscreen
              ? 'bg-[#171717] text-white border-[#171717]'
              : 'bg-white/90 hover:bg-white text-[#171717] border-[#E4E2DC] hover:border-[#171717]'
          }`}
        >
          {isFullscreen ? (
            <Minimize2 className="w-3.5 h-3.5" />
          ) : (
            <Maximize2 className="w-3.5 h-3.5" />
          )}
          <span className="hidden sm:inline">{isFullscreen ? 'Exit' : 'Full Screen'}</span>
        </button>
      </div>

      {/* Floating Bottom Left: Quick View Angles (visible on mobile & desktop) */}
      <div
        className={`absolute left-3 sm:left-4 z-10 flex items-center gap-1 p-1 bg-white/90 backdrop-blur-md rounded-full border border-[#E4E2DC] shadow-sm text-xs max-w-[calc(100%-1.5rem)] overflow-x-auto no-scrollbar ${
          isFullscreen ? 'bottom-36 sm:bottom-32' : 'bottom-3 sm:bottom-4'
        }`}
      >
        <span className="hidden sm:inline px-2 text-[10px] font-mono uppercase text-[#71717A] tracking-wider shrink-0">
          Angles:
        </span>
        {angleButtons.map((btn) => (
          <button
            key={btn.id}
            onClick={() => onSetView(btn.id)}
            className={`px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-medium whitespace-nowrap transition cursor-pointer shrink-0 ${
              activeView === btn.id
                ? 'bg-[#171717] text-white'
                : 'text-[#171717] hover:bg-[#F5F4F0]'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* Floating Bottom Right: Drag & Rotate Hint (desktop/tablet) */}
      <div
        className={`absolute right-4 z-10 pointer-events-none text-right hidden md:block ${
          isFullscreen ? 'bottom-32' : 'bottom-4'
        }`}
      >
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/80 backdrop-blur-sm rounded-full border border-[#E4E2DC]/80 text-[10px] font-mono uppercase tracking-wider text-[#71717A]">
          <span>Drag to rotate • Pinch to zoom</span>
        </div>
      </div>
    </>
  );
}

