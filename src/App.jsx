import React, { Suspense, lazy } from 'react';
import { ShoeProvider } from './context/ShoeContext';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { SectionSkeleton } from './components/common/SectionSkeleton';
import { StairsLoader } from './components/common/StairsLoader';
import { CursorTrail } from './components/common/CursorTrail';
import { CustomCursor } from './components/common/CustomCursor';
import TextLoop from './components/common/TextLoop';

// Code-splitting & Lazy Loading for below-the-fold modules
const Configurator = lazy(() =>
  import('./components/Configurator/Configurator').then((module) => ({
    default: module.Configurator,
  }))
);

const MaterialSection = lazy(() =>
  import('./components/MaterialSection/MaterialSection').then((module) => ({
    default: module.MaterialSection,
  }))
);

const ProductGallery = lazy(() =>
  import('./components/ProductGallery/ProductGallery').then((module) => ({
    default: module.ProductGallery,
  }))
);

const FinalCTA = lazy(() =>
  import('./components/FinalCTA/FinalCTA').then((module) => ({
    default: module.FinalCTA,
  }))
);

const ContactDeveloper = lazy(() =>
  import('./components/ContactDeveloper/ContactDeveloper').then((module) => ({
    default: module.ContactDeveloper,
  }))
);

const Footer = lazy(() =>
  import('./components/Footer/Footer').then((module) => ({
    default: module.Footer,
  }))
);

export default function App() {
  const handleSelectVariation = (product) => {
    const customizerEl = document.getElementById('customizer');
    if (customizerEl) {
      customizerEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <ShoeProvider>
      <StairsLoader />
      <CursorTrail color="#FF5A1F" lineWidth={2.5} trailDuration={320} />
      <CustomCursor />
      <div className="min-h-screen w-full max-w-[1900px] mx-auto bg-[#F5F4F0] text-[#171717] flex flex-col font-sans selection:bg-[#FF5A1F] selection:text-white">
      {/* Critical Path: Sticky Header & Editorial Hero render immediately (0ms blocking time) */}
      <Header />

      <main className="flex-1">
        {/* Instant Paint Hero Section */}
        <Hero />

        {/* Section 3: Interactive 3D Configurator (Lazy Loaded) */}
        <Suspense fallback={<SectionSkeleton height="h-[640px]" label="Opening 3D Footwear Studio..." />}>
          <Configurator />
        </Suspense>

        {/* Section 4: Material & Craftsmanship (Lazy Loaded) */}
        <Suspense fallback={<SectionSkeleton height="h-[480px]" label="Loading Materials Spec..." />}>
          <MaterialSection />
        </Suspense>

        {/* Kinetic Brand Ribbon */}
        <div className="w-full my-6 sm:my-10">
          <TextLoop
            text="DESIGNED BY YOU ✦ CRAFTED TO ORDER ✦ 1 OF 1 EDITION"
            shape="wave"
            speed={90}
            direction="forward"
            curviness={36}
            fontSize={36}
            fontWeight={800}
            letterSpacing={2}
            uppercase
            ribbon
            ribbonColor="#FF5A1F"
            ribbonWidth={68}
            cross
            crossColor="#171717"
            crossAngle={10}
            edgeFade={0.18}
            cropY={90}
            draggable
            scrollBoost={0}
            pauseOnHover={false}
          />
        </div>

        {/* Section 5: Explore More Designs (Lazy Loaded) */}
        <Suspense fallback={<SectionSkeleton height="h-[480px]" label="Loading Product Variations..." />}>
          <ProductGallery onSelectVariation={handleSelectVariation} />
        </Suspense>

        {/* Section 6: Final Closing CTA (Lazy Loaded) */}
        <Suspense fallback={<SectionSkeleton height="h-[360px]" label="Loading..." />}>
          <FinalCTA />
        </Suspense>

        {/* Contact Developer Section (Lazy Loaded) */}
        <Suspense fallback={<SectionSkeleton height="h-[220px]" label="Loading..." />}>
          <ContactDeveloper />
        </Suspense>
      </main>

      {/* Footer (Lazy Loaded) */}
      <Suspense fallback={<div className="h-24 bg-[#ECEAE4]/60" />}>
        <Footer />
      </Suspense>
      </div>
    </ShoeProvider>
  );
}
