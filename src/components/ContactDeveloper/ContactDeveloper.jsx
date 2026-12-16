import React from 'react';
import { Mail, MessageCircle } from 'lucide-react';

export function ContactDeveloper() {
  return (
    <section
      id="contact-developer"
      className="py-16 sm:py-20 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto border-t border-[#E6E4DC]"
    >
      <div className="rounded-3xl bg-white border border-[#E6E4DC] p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-soft">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-[#FF5A1F] font-semibold">
            Available for Hire & Freelance Projects
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold font-display uppercase tracking-tight text-[#171717] mt-1">
            Contact Developer
          </h2>
          <p className="text-sm text-[#52525B] mt-2 max-w-xl">
            Need a custom interactive 3D web experience, Three.js configurator, or React frontend? Let&apos;s build something remarkable.
          </p>
        </div>

        {/* Contact Buttons Only */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href="mailto:motiongrid.digital@gmail.com"
            className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#171717] hover:bg-[#FF5A1F] text-white text-xs font-bold uppercase tracking-wider transition-all duration-200 shadow-sm"
          >
            <Mail className="w-4 h-4" />
            <span>Gmail</span>
          </a>

          <a
            href="https://wa.me/918355959889"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold uppercase tracking-wider transition-all duration-200 shadow-sm"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  );
}

