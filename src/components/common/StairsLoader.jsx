import React, { useRef, useState, useEffect } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useShoe } from "../../context/ShoeContext";
import "./StairsLoader.css";

export function StairsLoader({
  barCount = 8,
  barColor = "#0B0D14", // Deep obsidian-navy background
  revealDuration = 0.65,
  revealEase = "power3.inOut",
  revealStaggerFrom = "edges",
  staggerAmount = 0.25,
}) {
  const { isHeroModelLoaded } = useShoe();
  const [shouldRender, setShouldRender] = useState(true);
  const loaderRef = useRef(null);
  const barsRef = useRef([]);
  const brandRef = useRef(null);

  useEffect(() => {
    if (!isHeroModelLoaded) {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isHeroModelLoaded]);

  useGSAP(
    () => {
      if (!isHeroModelLoaded || !shouldRender) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      if (prefersReducedMotion) {
        document.body.style.overflow = "";
        setShouldRender(false);
        return;
      }

      const bars = barsRef.current.filter(Boolean);

      // Force initial GPU layer promotion before timeline starts
      gsap.set(bars, {
        yPercent: 0,
        force3D: true,
        backfaceVisibility: "hidden",
      });

      const tl = gsap.timeline({
        // Brief buffer lets Three.js finish initial WebGL shader compilation before reveal
        delay: 0.15,
        onComplete: () => {
          document.body.style.overflow = "";
          setShouldRender(false);
        },
      });

      if (brandRef.current) {
        tl.to(brandRef.current, {
          opacity: 0,
          y: -14,
          duration: 0.25,
          ease: "power2.in",
          force3D: true,
        });
      }

      tl.to(
        bars,
        {
          yPercent: 100,
          ease: revealEase,
          force3D: true,
          stagger: {
            from: revealStaggerFrom,
            amount: staggerAmount,
          },
          duration: revealDuration,
        },
        "-=0.05",
      );
    },
    { scope: loaderRef, dependencies: [isHeroModelLoaded, shouldRender] },
  );

  if (!shouldRender) return null;

  return (
    <div
      ref={loaderRef}
      id="stairs-loader"
      className="fixed inset-0 z-[9999] h-dvh w-full flex overflow-hidden pointer-events-auto select-none"
      aria-live="polite"
      aria-busy={!isHeroModelLoaded}
    >
      {/* 8 GPU-Composited Stair Bars */}
      {Array.from({ length: barCount }).map((_, i) => (
        <div
          key={i}
          ref={(el) => (barsRef.current[i] = el)}
          className="flex-1 h-full will-change-transform -mr-[0.5px]"
          style={{
            backgroundColor: barColor,
            transform: "translate3d(0, 0, 0)",
          }}
        />
      ))}

      {/* Centered Brand & Custom Boxed Loader */}
      <div
        ref={brandRef}
        className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-6 px-6 text-center text-white pointer-events-none will-change-transform"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FF5A1F] flex items-center justify-center text-white font-black font-display text-xl shadow-[0_0_24px_rgba(255,90,31,0.45)]">
            K
          </div>
          <span className="text-3xl sm:text-4xl font-black font-display tracking-wider uppercase">
            KICKS
          </span>
        </div>

        {/* Boxed Wrapper for Custom Loader */}
        <div className="px-7 pt-10 pb-5 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-md shadow-2xl flex flex-col items-center justify-center">
          <div className="kicks-loader" />
        </div>

        <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-slate-400">
          Calibrating 3D Studio...
        </span>
      </div>
    </div>
  );
}
