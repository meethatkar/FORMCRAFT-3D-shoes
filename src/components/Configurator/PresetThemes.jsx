import React, { memo, useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { PRESET_THEMES } from '../../data/colors';

export const PresetThemes = memo(function PresetThemes({ activePresetId, onApplyPreset }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const selectedPreset = PRESET_THEMES.find((p) => p.id === activePresetId);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (preset) => {
    onApplyPreset(preset);
    setIsOpen(false);
  };

  return (
    <div ref={dropdownRef} className="relative">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-mono uppercase tracking-widest text-[#71717A]">
          03 / Designer Presets
        </span>
        <span className="text-[11px] font-mono text-[#71717A]">
          {PRESET_THEMES.length} Curated Builds
        </span>
      </div>

      {/* Custom Dropdown Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label="Select Designer Preset"
        className={`w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl border bg-white text-left transition-all duration-200 cursor-pointer shadow-2xs ${
          isOpen
            ? 'border-[#FF5A1F] ring-2 ring-[#FF5A1F]/20'
            : 'border-[#E6E4DC] hover:border-[#171717]'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          {selectedPreset ? (
            <>
              {/* 3-Dot Color Swatch Preview */}
              <div className="flex items-center -space-x-1 shrink-0">
                <span
                  className="w-3.5 h-3.5 rounded-full border border-black/15 shadow-2xs"
                  style={{ backgroundColor: selectedPreset.colors.mesh }}
                />
                <span
                  className="w-3.5 h-3.5 rounded-full border border-black/15 shadow-2xs"
                  style={{ backgroundColor: selectedPreset.colors.heel }}
                />
                <span
                  className="w-3.5 h-3.5 rounded-full border border-black/15 shadow-2xs"
                  style={{ backgroundColor: selectedPreset.colors.sole }}
                />
              </div>
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs font-bold text-[#171717] truncate">
                  {selectedPreset.name.split(' (')[0]}
                </span>
                <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#F5F4F0] text-[#71717A] shrink-0">
                  {selectedPreset.tag}
                </span>
              </div>
            </>
          ) : (
            <span className="text-xs font-bold text-[#71717A]">
              Custom Configuration
            </span>
          )}
        </div>

        <ChevronDown
          className={`w-4 h-4 text-[#71717A] shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#FF5A1F]' : ''
          }`}
        />
      </button>

      {/* Custom Dropdown Menu */}
      {isOpen && (
        <div className="absolute left-0 right-0 mt-2 z-30 bg-white rounded-2xl border border-[#E6E4DC] shadow-float p-1.5 max-h-64 overflow-y-auto">
          {PRESET_THEMES.map((preset) => {
            const isSelected = preset.id === activePresetId;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelect(preset)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#FFF8F5] text-[#171717]'
                    : 'hover:bg-[#FAF9F5] text-[#171717]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* 3-Dot Color Swatch Preview */}
                  <div className="flex items-center -space-x-1 shrink-0">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15 shadow-2xs"
                      style={{ backgroundColor: preset.colors.mesh }}
                    />
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15 shadow-2xs"
                      style={{ backgroundColor: preset.colors.heel }}
                    />
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15 shadow-2xs"
                      style={{ backgroundColor: preset.colors.sole }}
                    />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-bold truncate">
                      {preset.name.split(' (')[0]}
                    </span>
                    <span className="text-[10px] font-mono uppercase text-[#71717A]">
                      {preset.tag}
                    </span>
                  </div>
                </div>

                {isSelected && (
                  <Check className="w-4 h-4 text-[#FF5A1F] shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
});
