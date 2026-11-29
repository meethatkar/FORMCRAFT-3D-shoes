import React, { memo, useState, useCallback } from 'react';
import { Shuffle, RotateCcw, Link2, Download, CheckCheck } from 'lucide-react';
import confetti from 'canvas-confetti';
import { PresetThemes } from './PresetThemes';
import { OrderSummaryCard } from './OrderSummaryCard';
import { buildShareUrl, getDesignId } from '../../utils/shareBuild';

export const ConfiguratorControls = memo(function ConfiguratorControls({
  customization,
  onReset,
  onRandomize,
  onApplyPreset,
  activePresetId,
  onExportPng,
  onOpenOrderModal,
}) {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = useCallback(() => {
    const shareUrl = buildShareUrl(customization, activePresetId);
    const designId = getDesignId(customization);
    navigator.clipboard?.writeText(shareUrl);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', shareUrl);
    }
    setCopied(designId);
    setTimeout(() => setCopied(false), 2400);

    // Fire festive confetti
    confetti({
      particleCount: 55,
      spread: 65,
      origin: { y: 0.8 },
      colors: ['#FF5A1F', '#171717', '#F5F4F0', '#10B981'],
    });
  }, [customization, activePresetId]);

  return (
    <div className="flex flex-col gap-3.5">
      {/* Memoized Designer Presets Component */}
      <PresetThemes
        activePresetId={activePresetId}
        onApplyPreset={onApplyPreset}
      />

      {/* Global Actions: Randomize, Reset, Copy Link, Export PNG */}
      <div className="pt-2 border-t border-[#E6E4DC] grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2">
        <button
          onClick={onRandomize}
          className="flex items-center justify-center gap-1.5 px-3 py-2 bg-white hover:bg-[#FAF9F5] text-[#171717] rounded-xl border border-[#E4E2DC] hover:border-[#171717] text-xs font-bold transition shadow-xs cursor-pointer"
        >
          <Shuffle className="w-3.5 h-3.5 text-[#FF5A1F]" />
          <span>Randomize</span>
        </button>

        <button
          onClick={onReset}
          className="flex items-center justify-center gap-1.5 px-3 py-2 bg-white hover:bg-[#FAF9F5] text-[#171717] rounded-xl border border-[#E4E2DC] hover:border-[#171717] text-xs font-bold transition shadow-xs cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#71717A]" />
          <span>Reset Spec</span>
        </button>

        <button
          onClick={handleCopyLink}
          className="flex items-center justify-center gap-1.5 px-3 py-2 bg-white hover:bg-[#FAF9F5] text-[#171717] rounded-xl border border-[#E4E2DC] hover:border-[#171717] text-xs font-bold transition shadow-xs cursor-pointer"
          title="Copy Shareable Build Link"
        >
          {copied ? (
            <>
              <CheckCheck className="w-3.5 h-3.5 text-[#10B981]" />
              <span className="text-[#10B981]">Saved {copied}</span>
            </>
          ) : (
            <>
              <Link2 className="w-3.5 h-3.5 text-[#FF5A1F]" />
              <span>Copy Link</span>
            </>
          )}
        </button>

        <button
          onClick={onExportPng}
          className="flex items-center justify-center gap-1.5 px-3 py-2 bg-white hover:bg-[#FAF9F5] text-[#171717] rounded-xl border border-[#E4E2DC] hover:border-[#171717] text-xs font-bold transition shadow-xs cursor-pointer"
          title="Download Studio Render PNG"
        >
          <Download className="w-3.5 h-3.5 text-[#71717A]" />
          <span>Export PNG</span>
        </button>
      </div>

      {/* Checkout / Summary Box Component */}
      <OrderSummaryCard onOpenOrderModal={onOpenOrderModal} />
    </div>
  );
});
