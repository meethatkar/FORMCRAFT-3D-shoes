import React, { memo, useMemo } from 'react';
import { getDesignId } from '../../utils/shareBuild';

export const SpecificationBar = memo(function SpecificationBar({ customization }) {
  const designId = useMemo(() => getDesignId(customization), [customization]);

  const parts = useMemo(
    () => [
      { label: 'Upper', color: customization.mesh },
      { label: 'Sole', color: customization.sole },
      { label: 'Laces', color: customization.laces },
      { label: 'Heel', color: customization.heel },
      { label: 'Logo', color: customization.stripes },
    ],
    [
      customization.mesh,
      customization.sole,
      customization.laces,
      customization.heel,
      customization.stripes,
    ]
  );

  return (
    <div className="hidden md:flex flex-col gap-2.5 p-3.5 sm:p-4 bg-white rounded-2xl border border-[#E6E4DC] shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[#71717A]">
            Design ID:
          </span>
          <span className="px-2 py-0.5 rounded-md bg-[#FAF9F5] border border-[#E6E4DC] text-xs font-bold font-mono text-[#171717]">
            {designId}
          </span>
          <span className="text-xs font-mono text-[#71717A]">
            • FORMCRAFT-01
          </span>
        </div>

        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar text-xs">
          {parts.map((part) => (
            <div key={part.label} className="flex items-center gap-1.5 shrink-0">
              <span className="text-[#71717A] text-[11px]">{part.label}:</span>
              <span
                className="w-2.5 h-2.5 rounded-full border border-black/20 transition-colors duration-200"
                style={{ backgroundColor: part.color }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Material & Ownership Value Strip (Gap 2 Fix) */}
      <div className="pt-2 border-t border-[#F0EFE9] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#52525B]">
        <span>290g Featherweight • 3D-Knit &amp; Full-Grain</span>
        <span>5–7 Day Bespoke Build • 30-Day Fit Guarantee • $245.00</span>
      </div>
    </div>
  );
});
