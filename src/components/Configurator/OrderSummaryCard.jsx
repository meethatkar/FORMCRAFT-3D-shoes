import React, { memo } from 'react';
import { Sparkles } from 'lucide-react';

export const OrderSummaryCard = memo(function OrderSummaryCard({ onOpenOrderModal }) {
  return (
    <div className="p-3.5 rounded-2xl bg-[#171717] text-white shadow-float">
      <div className="flex items-center justify-between mb-2.5">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">
            Bespoke Configuration
          </span>
          <div className="text-xl font-extrabold font-display text-white">
            Custom Build Ready
          </div>
        </div>
        <div className="text-right">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FF5A1F]/20 text-[#FF5A1F] text-[10px] font-mono uppercase tracking-wider font-semibold">
            <Sparkles className="w-3 h-3" />
            1 of 1 Edition
          </span>
        </div>
      </div>

      <button
        onClick={onOpenOrderModal}
        className="w-full py-2.5 px-4 bg-[#FF5A1F] hover:bg-[#E04810] text-white font-bold text-sm rounded-xl transition duration-200 shadow-glow flex items-center justify-center gap-2 group cursor-pointer"
      >
        <span>Lock In & Order Custom Pair</span>
        <span className="transition-transform group-hover:translate-x-1">→</span>
      </button>
      <p className="text-[10px] text-zinc-400 text-center mt-2 font-mono">
        Handcrafted on demand in 5-7 business days • Global complimentary shipping
      </p>
    </div>
  );
});
