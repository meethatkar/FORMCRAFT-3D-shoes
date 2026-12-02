import React, { useEffect, useState } from 'react';
import { useShoe } from '../../context/ShoeContext';

export function PageLoader() {
  const { isHeroModelLoaded } = useShoe();
  const [shouldRender, setShouldRender] = useState(true);

  useEffect(() => {
    if (!isHeroModelLoaded) {
      document.body.style.overflow = 'hidden';
      return;
    }

    // Restore scroll and unmount loader after fade-out transition
    document.body.style.overflow = '';
    const timer = setTimeout(() => {
      setShouldRender(false);
    }, 600);

    return () => {
      document.body.style.overflow = '';
      clearTimeout(timer);
    };
  }, [isHeroModelLoaded]);

  if (!shouldRender) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] bg-[#161618] text-white flex flex-col items-center justify-center transition-opacity duration-500 ease-out ${
        isHeroModelLoaded ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      aria-live="polite"
      aria-busy={!isHeroModelLoaded}
    >
      <div className="flex flex-col items-center gap-5 px-6 text-center">
        {/* Brand Mark */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FF5A1F] flex items-center justify-center text-white font-black font-display text-xl shadow-glow">
            K
          </div>
          <span className="text-3xl sm:text-4xl font-black font-display tracking-wider uppercase">
            KICKS
          </span>
        </div>

        {/* Minimal Progress Bar */}
        <div className="w-48 h-1 bg-white/10 rounded-full overflow-hidden">
          <div
            className={`h-full bg-[#FF5A1F] rounded-full transition-all duration-700 ease-out ${
              isHeroModelLoaded ? 'w-full' : 'w-2/3 animate-pulse'
            }`}
          />
        </div>

        <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-zinc-400">
          Calibrating 3D Studio...
        </span>
      </div>
    </div>
  );
}

