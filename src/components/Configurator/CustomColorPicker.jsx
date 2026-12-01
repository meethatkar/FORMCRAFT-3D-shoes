import React, { memo } from 'react';
import { Pipette } from 'lucide-react';

export const CustomColorPicker = memo(function CustomColorPicker({
  regionId,
  regionName,
  currentColor,
  onUpdateColor,
}) {
  const handleColorChange = (e) => {
    onUpdateColor(regionId, e.target.value.toUpperCase());
  };

  return (
    <div className="mt-3 pt-3 border-t border-[#F0EFE9] flex items-center justify-between gap-3">
      <label className="relative flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-[#E6E4DC] bg-[#FAF9F5] hover:border-[#171717] transition-colors cursor-pointer">
        <input
          type="color"
          value={currentColor}
          onChange={handleColorChange}
          aria-label={`Pick custom color for ${regionName}`}
          className="sr-only"
        />
        <span
          className="w-4 h-4 rounded-full border border-black/20 shadow-2xs shrink-0"
          style={{ backgroundColor: currentColor }}
        />
        <span className="text-[11px] font-mono font-bold text-[#171717] uppercase">
          {currentColor}
        </span>
      </label>

      <div className="flex items-center gap-1.5">
        <Pipette className="w-3.5 h-3.5 text-[#FF5A1F] shrink-0" />
        <span className="text-[11px] font-mono uppercase tracking-wider text-[#71717A]">
          Custom {regionName} Hue
        </span>
      </div>
    </div>
  );
});

