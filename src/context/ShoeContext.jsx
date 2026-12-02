import React, { createContext, useContext, useState, useCallback } from 'react';
import { COLOR_REGIONS, INITIAL_CUSTOMIZATION } from '../data/colors';

const ShoeContext = createContext(null);

export function ShoeProvider({ children }) {
  const [customization, setCustomization] = useState(INITIAL_CUSTOMIZATION);
  const [activePresetId, setActivePresetId] = useState('crimson-ember');
  const [isHeroModelLoaded, setIsHeroModelLoaded] = useState(false);

  const updateColor = useCallback((regionId, hex) => {
    setCustomization((prev) => {
      const next = { ...prev, [regionId]: hex };
      if (regionId === 'laces' && !prev._customCaps) {
        next.caps = hex;
      }
      return next;
    });
    setActivePresetId('custom');
  }, []);

  const applyPreset = useCallback((preset) => {
    setCustomization(preset.colors || preset.shoeColors);
    setActivePresetId(preset.id);
  }, []);

  const resetCustomization = useCallback(() => {
    setCustomization(INITIAL_CUSTOMIZATION);
    setActivePresetId('crimson-ember');
  }, []);

  const randomizeCustomization = useCallback(() => {
    const randomColors = {};
    COLOR_REGIONS.forEach((region) => {
      const randomIndex = Math.floor(Math.random() * region.colors.length);
      randomColors[region.id] = region.colors[randomIndex].hex;
    });
    randomColors.caps = randomColors.laces;
    randomColors.inner = randomColors.heel;
    setCustomization(randomColors);
    setActivePresetId('custom');
  }, []);

  return (
    <ShoeContext.Provider
      value={{
        customization,
        activePresetId,
        isHeroModelLoaded,
        setIsHeroModelLoaded,
        updateColor,
        applyPreset,
        resetCustomization,
        randomizeCustomization,
      }}
    >
      {children}
    </ShoeContext.Provider>
  );
}

export function useShoe() {
  const ctx = useContext(ShoeContext);
  if (!ctx) {
    throw new Error('useShoe must be used within a ShoeProvider');
  }
  return ctx;
}

