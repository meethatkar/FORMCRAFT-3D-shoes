import React, { useRef, useState, useEffect } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

/**
 * Masked Y-Axis TextReveal:
 * - Old text exits upward (yPercent: -110) and unmounts on complete.
 * - New text enters from bottom (yPercent: 110 -> 0) inside overflow-y-hidden.
 * - Supports 'word' | 'letter' | 'line' modes with GPU-composited transforms.
 */
function renderSplitItems(text, mode, itemClassName, itemRoleClass) {
  if (mode === 'line') {
    return text.split('\n').map((line, i) => (
      <span key={i} className={`${itemRoleClass} block will-change-transform ${itemClassName}`}>
        {line}
      </span>
    ));
  }

  if (mode === 'word') {
    return text.split(' ').map((word, i) => (
      <span
        key={i}
        className={`${itemRoleClass} inline-block mx-[0.16em] will-change-transform ${itemClassName}`}
      >
        {word}
      </span>
    ));
  }

  // Default: 'letter'
  return text.split(' ').map((word, wIdx) => (
    <span key={wIdx} className="inline-block whitespace-nowrap mx-[0.15em]">
      {word.split('').map((char, cIdx) => (
        <span
          key={cIdx}
          className={`${itemRoleClass} inline-block will-change-transform ${itemClassName}`}
        >
          {char}
        </span>
      ))}
    </span>
  ));
}

export function TextReveal({
  text = '',
  mode = 'letter', // 'word' | 'letter' | 'line'
  className = '',
  itemClassName = '',
  delay = 0,
  duration = 0.55,
  staggerEach = 0.02,
  from = 'start',
}) {
  const containerRef = useRef(null);
  const [currentText, setCurrentText] = useState(text);
  const [prevText, setPrevText] = useState(null);
  const [prevItemClass, setPrevItemClass] = useState(itemClassName);
  const [currentItemClass, setCurrentItemClass] = useState(itemClassName);

  useEffect(() => {
    if (text !== currentText) {
      setPrevText(currentText);
      setPrevItemClass(currentItemClass);
      setCurrentText(text);
      setCurrentItemClass(itemClassName);
    } else if (itemClassName !== currentItemClass) {
      setCurrentItemClass(itemClassName);
    }
  }, [text, itemClassName, currentText, currentItemClass]);

  useGSAP(
    () => {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) {
        setPrevText(null);
        return;
      }

      const outTargets = containerRef.current?.querySelectorAll('.tr-out');
      const inTargets = containerRef.current?.querySelectorAll('.tr-in');

      if (outTargets && outTargets.length > 0) {
        gsap.fromTo(
          outTargets,
          { yPercent: 0, autoAlpha: 1 },
          {
            yPercent: -115,
            autoAlpha: 0,
            duration: duration * 0.75,
            ease: 'power2.in',
            force3D: true,
            stagger: { each: staggerEach * 0.6, from },
            onComplete: () => setPrevText(null),
          }
        );
      }

      if (inTargets && inTargets.length > 0) {
        gsap.fromTo(
          inTargets,
          { yPercent: 115, autoAlpha: 0 },
          {
            yPercent: 0,
            autoAlpha: 1,
            duration,
            delay: prevText ? duration * 0.2 : delay,
            ease: 'power3.out',
            force3D: true,
            stagger: { each: staggerEach, from },
          }
        );
      }
    },
    { scope: containerRef, dependencies: [currentText, mode] }
  );

  return (
    <span
      ref={containerRef}
      className={`relative inline-block overflow-hidden align-bottom ${className}`}
    >
      {/* Exiting Old Text (moves up and unmounts) */}
      {prevText && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 pointer-events-none select-none"
        >
          {renderSplitItems(prevText, mode, prevItemClass, 'tr-out')}
        </span>
      )}

      {/* Entering New Text (comes from bottom) */}
      <span className="inline-block">
        {renderSplitItems(currentText, mode, currentItemClass, 'tr-in')}
      </span>
    </span>
  );
}
