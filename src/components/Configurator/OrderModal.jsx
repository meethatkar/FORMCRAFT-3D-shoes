import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Ruler,
  Truck,
  RotateCcw,
  CreditCard,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { getDesignId } from '../../utils/shareBuild';

// Standard industry footwear size chart (US Men's / Unisex, UK, EU, Mondopoint CM, Inches)
const SIZE_CHART = [
  { us: 'US 7', uk: '6', eu: '40', cm: '25.0', inch: '9.84' },
  { us: 'US 8', uk: '7', eu: '41', cm: '26.0', inch: '10.24' },
  { us: 'US 9', uk: '8', eu: '42.5', cm: '27.0', inch: '10.63' },
  { us: 'US 10', uk: '9', eu: '44', cm: '28.0', inch: '11.02' },
  { us: 'US 11', uk: '10', eu: '45', cm: '29.0', inch: '11.42' },
  { us: 'US 12', uk: '11', eu: '46', cm: '30.0', inch: '11.81' },
  { us: 'US 13', uk: '12', eu: '47.5', cm: '31.0', inch: '12.20' },
];

export function OrderModal({ isOpen, onClose, customization }) {
  const [selectedSize, setSelectedSize] = useState('US 10');
  const [showSizeChart, setShowSizeChart] = useState(false);
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const designId = useMemo(() => getDesignId(customization), [customization]);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const activeSizeObj =
    SIZE_CHART.find((s) => s.us === selectedSize) || SIZE_CHART[3];

  const specs = [
    { label: 'Upper', color: customization.mesh },
    { label: 'Sole', color: customization.sole },
    { label: 'Laces', color: customization.laces },
    { label: 'Heel', color: customization.heel },
    { label: 'Logo', color: customization.stripes },
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    confetti({
      particleCount: 90,
      spread: 75,
      origin: { y: 0.6 },
      colors: ['#FF5A1F', '#FFFFFF', '#10B981'],
    });
  };

  function handleClose() {
    setSubmitted(false);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-[120] flex justify-end bg-black/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      {/* Slide-Over Purchase Drawer */}
      <div className="relative w-full max-w-lg h-dvh overflow-y-auto bg-[#FAF9F5] border-l border-[#E6E4DC] shadow-2xl p-6 sm:p-8 text-[#171717] flex flex-col justify-between">
        <div>
          <button
            onClick={handleClose}
            className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white border border-[#E6E4DC] flex items-center justify-center text-[#71717A] hover:text-[#171717] transition cursor-pointer"
            aria-label="Close purchase drawer"
          >
            <X className="w-4 h-4" />
          </button>

          {!submitted ? (
            <>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FF5A1F]/15 text-[#FF5A1F] text-[10px] font-mono uppercase tracking-wider font-semibold mb-3">
                <Sparkles className="w-3 h-3" />
                <span>Design {designId} • 1 of 1</span>
              </div>

              <h3
                id="order-drawer-title"
                className="text-2xl font-extrabold font-display tracking-tight"
              >
                Checkout &amp; Build Review
              </h3>
              <p className="text-xs sm:text-sm text-[#52525B] mt-1">
                Review your custom specification, sizing, production timeline, and return policy before locking in your pair.
              </p>

              {/* 5-Zone Color Recipe */}
              <div className="mt-5 p-3.5 rounded-2xl bg-white border border-[#E6E4DC]">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#71717A]">
                    Specification • {designId}
                  </span>
                  <span className="text-xs font-extrabold font-mono text-[#171717]">
                    $245.00
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {specs.map((item) => (
                    <div key={item.label} className="flex flex-col items-center gap-1">
                      <span
                        className="w-6 h-6 rounded-full border border-black/15 shadow-2xs"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-[10px] font-mono font-semibold text-[#171717]">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
                {/* Size Selector + Industry Size Chart */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-[#71717A]">
                        Select Size
                      </span>
                      <span className="text-[10px] font-mono text-[#171717] bg-white px-2 py-0.5 rounded-full border border-[#E6E4DC]">
                        EU {activeSizeObj.eu} • {activeSizeObj.cm} cm / {activeSizeObj.inch}&quot;
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowSizeChart((prev) => !prev)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FF5A1F] hover:text-[#E04810] transition cursor-pointer"
                    >
                      <Ruler className="w-3.5 h-3.5" />
                      <span>{showSizeChart ? 'Hide Chart' : 'Size Chart'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                    {SIZE_CHART.map((size) => (
                      <button
                        type="button"
                        key={size.us}
                        onClick={() => setSelectedSize(size.us)}
                        className={`py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                          selectedSize === size.us
                            ? 'bg-[#171717] text-white border-[#171717]'
                            : 'bg-white text-[#171717] border-[#E6E4DC] hover:border-[#171717]'
                        }`}
                      >
                        {size.us}
                      </button>
                    ))}
                  </div>

                  {showSizeChart && (
                    <div className="mt-3 rounded-2xl bg-white border border-[#E6E4DC] overflow-hidden">
                      <div className="px-3 py-2 bg-[#F5F4F0] border-b border-[#E6E4DC] flex items-center justify-between">
                        <span className="text-[10px] font-mono uppercase tracking-widest text-[#52525B] font-semibold">
                          Industry Footwear Size Chart
                        </span>
                        <span className="text-[10px] font-mono text-[#71717A]">
                          Tap row to select
                        </span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs font-mono">
                          <thead>
                            <tr className="border-b border-[#F0EFE9] text-[10px] text-[#71717A] uppercase">
                              <th className="py-2 px-3">US</th>
                              <th className="py-2 px-3">UK</th>
                              <th className="py-2 px-3">EU</th>
                              <th className="py-2 px-3">CM</th>
                              <th className="py-2 px-3">Inches</th>
                            </tr>
                          </thead>
                          <tbody>
                            {SIZE_CHART.map((row) => {
                              const isSelected = row.us === selectedSize;
                              return (
                                <tr
                                  key={row.us}
                                  onClick={() => setSelectedSize(row.us)}
                                  className={`border-b last:border-b-0 border-[#F0EFE9] cursor-pointer transition ${
                                    isSelected
                                      ? 'bg-[#FFF8F5] text-[#FF5A1F] font-bold'
                                      : 'hover:bg-[#FAF9F5] text-[#171717]'
                                  }`}
                                >
                                  <td className="py-1.5 px-3">{row.us.replace('US ', '')}</td>
                                  <td className="py-1.5 px-3">{row.uk}</td>
                                  <td className="py-1.5 px-3">{row.eu}</td>
                                  <td className="py-1.5 px-3">{row.cm} cm</td>
                                  <td className="py-1.5 px-3">{row.inch}&quot;</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>

                {/* Production, Returns & Payment Assurance (Gap 4 Fix) */}
                <div className="grid grid-cols-1 gap-2 p-3.5 rounded-2xl bg-white border border-[#E6E4DC] text-xs">
                  <div className="flex items-start gap-2.5">
                    <Truck className="w-4 h-4 text-[#FF5A1F] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[#171717]">Production &amp; Delivery:</span>{' '}
                      <span className="text-[#52525B]">
                        Handcrafted on demand in 5–7 business days. Free tracked global shipping.
                      </span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <RotateCcw className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[#171717]">Returns &amp; Fit Guarantee:</span>{' '}
                      <span className="text-[#52525B]">
                        30-day free size exchange on unworn pairs + 1-year sole &amp; stitching warranty.
                      </span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CreditCard className="w-4 h-4 text-[#171717] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[#171717]">Payment Options:</span>{' '}
                      <span className="text-[#52525B]">
                        Card, Apple Pay, Google Pay, or 4× interest-free installments (Demo preview).
                      </span>
                    </div>
                  </div>
                </div>

                {/* Email Input */}
                <div>
                  <label
                    htmlFor="reserve-email"
                    className="block text-[10px] font-mono uppercase tracking-widest text-[#71717A] mb-1.5"
                  >
                    Email for Build Sheet &amp; Production Slot
                  </label>
                  <input
                    id="reserve-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#E6E4DC] focus:border-[#FF5A1F] focus:outline-none text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 px-5 bg-[#FF5A1F] hover:bg-[#E04810] text-white font-bold text-sm rounded-xl transition shadow-glow flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Confirm 1-of-1 Reservation • $245.00</span>
                </button>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#71717A] font-mono">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
                  <span>Demo preview • No real booking or payment is processed</span>
                </div>
              </form>
            </>
          ) : (
            <div className="py-8 text-center flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-[#10B981]/15 text-[#10B981] flex items-center justify-center mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-extrabold font-display">
                Build Specification Locked!
              </h3>
              <p className="text-sm text-[#52525B] mt-2 max-w-sm">
                Design <span className="font-mono font-bold text-[#171717]">{designId}</span> ({selectedSize}) preview sheet was generated for <span className="font-semibold text-[#171717]">{email}</span>.
              </p>

              {/* Dummy Product Disclaimer */}
              <div className="mt-5 w-full p-3.5 rounded-2xl bg-[#FFF8F5] border border-[#FF5A1F]/30 text-left">
                <p className="text-xs font-bold text-[#171717]">
                  Demo Product Notice
                </p>
                <p className="text-xs text-[#52525B] mt-0.5 leading-relaxed">
                  This is a dummy showcase product — no real booking, order, or payment has been placed.
                </p>
              </div>

              {/* Developer Inquiry CTA */}
              <div className="mt-3 w-full p-3.5 rounded-2xl bg-white border border-[#E6E4DC] text-left">
                <p className="text-xs font-bold text-[#171717]">
                  Want a 3D configurator like this for your business?
                </p>
                <p className="text-xs text-[#52525B] mt-0.5 leading-relaxed">
                  Contact the developer if you&apos;re interested in building a custom interactive 3D showcase or e-commerce experience.
                </p>
              </div>

              <button
                onClick={handleClose}
                className="mt-6 px-6 py-2.5 bg-[#171717] text-white text-xs font-bold uppercase tracking-wider rounded-full hover:bg-zinc-800 transition cursor-pointer"
              >
                Back to Studio
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
