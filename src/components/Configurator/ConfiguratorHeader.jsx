import React from "react";
import { Sparkles } from "lucide-react";

export function ConfiguratorHeader() {
  return (
    <div className="mb-8 lg:mb-12">
      <div className="flex items-center gap-2 mb-3">
        <span className="w-2.5 h-2.5 rounded-full bg-[#FF5A1F]" />
        <span className="text-xs font-mono uppercase tracking-widest text-[#71717A] font-semibold">
          Interactive 3D Studio
        </span>
      </div>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#171717] tracking-tight font-display uppercase">
            STUDIO CUSTOMIZER
          </h2>
          <p className="text-[#71717A] text-sm sm:text-base max-w-xl mt-2">
            Every curve, overlay, and lace is yours to direct. Rotate in 360°,
            inspect tactile textures, and preview your custom colorway in real
            time.
          </p>
        </div>

        {/* Live Studio Status Badge */}
        <div className="hidden sm:flex items-center gap-3 px-4 py-2 bg-white rounded-full border border-[#E4E2DC] shadow-xs text-xs font-mono shrink-0">
          <div className="flex items-center gap-1.5 text-[#10B981]">
            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-ping" />
            <span>3D Studio Active</span>
          </div>
          <span className="text-zinc-300">|</span>
          <div className="text-[#171717] font-semibold flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#FF5A1F]" />
            <span>Real-Time Preview</span>
          </div>
        </div>
      </div>

      {/* Compact Product Introduction Strip (Gap 1 Fix) */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-white border border-[#E6E4DC] shadow-2xs">
          <span className="block text-[10px] font-mono uppercase tracking-widest text-[#71717A]">
            The Silhouette
          </span>
          <div className="text-sm font-bold text-[#171717] mt-0.5">
            KICKS-01 / SPEC-X
          </div>
          <p className="text-xs text-[#52525B] mt-0.5">
            Handcrafted low-top performance runner built for daily street wear.
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-[#E6E4DC] shadow-2xs">
          <span className="block text-[10px] font-mono uppercase tracking-widest text-[#71717A]">
            Why It&apos;s Different
          </span>
          <div className="text-sm font-bold text-[#171717] mt-0.5">
            Made-to-Order Craft
          </div>
          <p className="text-xs text-[#52525B] mt-0.5">
            Dual-density foam sole &amp; breathable 3D-knit upper with zero
            stock waste.
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-[#E6E4DC] shadow-2xs">
          <span className="block text-[10px] font-mono uppercase tracking-widest text-[#71717A]">
            What You Customize
          </span>
          <div className="text-sm font-bold text-[#171717] mt-0.5">
            5 Independent Zones
          </div>
          <p className="text-xs text-[#52525B] mt-0.5">
            Upper mesh, sole unit, laces, heel counter, and side logo stripes.
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#171717] text-white border border-[#171717] shadow-2xs">
          <span className="block text-[10px] font-mono uppercase tracking-widest text-zinc-400">
            All-In Price
          </span>
          <div className="text-sm font-bold text-white mt-0.5 flex items-baseline gap-2">
            <span className="text-base font-extrabold text-[#FF5A1F]">
              1 of 1 Edition
            </span>
            <span className="text-[11px] font-mono text-zinc-300">
              Flat Rate
            </span>
          </div>
          <p className="text-xs text-zinc-300 mt-0.5">
            Includes bespoke assembly, 5–7 day turnaround &amp; free global
            shipping.
          </p>
        </div>
      </div>
    </div>
  );
}
