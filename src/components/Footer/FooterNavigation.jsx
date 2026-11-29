import React from 'react';

export function FooterNavigation() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-8">
      <div>
        <span className="text-[11px] font-mono uppercase tracking-widest text-[#71717A] font-semibold block mb-4">
          Experience
        </span>
        <ul className="flex flex-col gap-2.5 text-xs font-medium text-[#171717]">
          <li><a href="#hero" className="hover:text-[#FF5A1F] transition">Lookbook</a></li>
          <li><a href="#customizer" className="hover:text-[#FF5A1F] transition">3D Studio</a></li>
          <li><a href="#craftsmanship" className="hover:text-[#FF5A1F] transition">Materials &amp; Craft</a></li>
          <li><a href="#explore" className="hover:text-[#FF5A1F] transition">Silhouettes</a></li>
        </ul>
      </div>

      <div>
        <span className="text-[11px] font-mono uppercase tracking-widest text-[#71717A] font-semibold block mb-4">
          Craft &amp; Care
        </span>
        <ul className="flex flex-col gap-2.5 text-xs font-mono text-[#52525B]">
          <li>Made-to-Order</li>
          <li>5–7 Day Turnaround</li>
          <li>Zero Stock Waste</li>
          <li>Global Shipping</li>
          <li>Handcrafted Finish</li>
        </ul>
      </div>

      <div className="col-span-2 sm:col-span-1">
        <span className="text-[11px] font-mono uppercase tracking-widest text-[#71717A] font-semibold block mb-4">
          Studio Status
        </span>
        <div className="p-3 bg-white rounded-xl border border-[#DFDDD6] text-xs">
          <div className="flex items-center gap-2 text-[#10B981] font-semibold mb-1">
            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
            <span>Studio Open</span>
          </div>
          <p className="text-[11px] text-[#71717A] font-mono">
            All materials &amp; colorways ready for your custom build.
          </p>
        </div>
      </div>
    </div>
  );
}

