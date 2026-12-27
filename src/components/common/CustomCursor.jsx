import React, { useEffect, useRef, useState } from 'react';

export function CustomCursor() {
  const wrapperRef = useRef(null);
  const dotRef = useRef(null);
  const [label, setLabel] = useState('');
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 601px) and (pointer: fine)');
    if (!mediaQuery.matches) return;

    document.body.classList.add('has-custom-cursor');

    const mouse = { x: -100, y: -100 };
    const prev = { x: -100, y: -100 };
    let angle = 0;
    let rafId = 0;
    let hasMoved = false;
    let isHovered = false;

    const MAX_SQUISH = 0.45;

    const onMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;

      if (!hasMoved) {
        prev.x = mouse.x;
        prev.y = mouse.y;
        hasMoved = true;
        setIsVisible(true);
      }

      if (wrapperRef.current) {
        wrapperRef.current.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0)`;
      }
    };

    const onMouseLeaveWindow = () => setIsVisible(false);
    const onMouseEnterWindow = () => {
      if (hasMoved) setIsVisible(true);
    };

    const onMouseOver = (e) => {
      const target = e.target;
      if (!target || typeof target.closest !== 'function') return;

      const customTarget = target.closest('[data-cursor]');
      if (customTarget) {
        isHovered = true;
        setLabel(customTarget.dataset.cursor || '');
      }
    };

    const onMouseOut = (e) => {
      const target = e.target;
      const related = e.relatedTarget;
      if (!target || typeof target.closest !== 'function') return;

      const leavingTarget = target.closest('[data-cursor]');
      if (leavingTarget && (!related || !leavingTarget.contains(related))) {
        isHovered = false;
        setLabel('');
      }
    };

    const tick = () => {
      const dx = mouse.x - prev.x;
      const dy = mouse.y - prev.y;

      prev.x = mouse.x;
      prev.y = mouse.y;

      const speed = Math.hypot(dx, dy);

      if (dotRef.current) {
        if (isHovered) {
          dotRef.current.style.transform = 'rotate(0deg) scale(0, 0)';
        } else {
          if (speed > 1.2) {
            const targetAngle = Math.atan2(dy, dx) * (180 / Math.PI);
            const diff = (((targetAngle - angle + 180) % 360) + 360) % 360 - 180;
            angle += diff * 0.25;
          }

          const stretch = Math.min(speed * 0.014, MAX_SQUISH);
          const scaleX = 1 + stretch;
          const scaleY = 1 / scaleX;

          dotRef.current.style.transform = `rotate(${angle}deg) scale(${scaleX}, ${scaleY})`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeaveWindow);
    document.addEventListener('mouseenter', onMouseEnterWindow);
    document.addEventListener('mouseover', onMouseOver, { passive: true });
    document.addEventListener('mouseout', onMouseOut, { passive: true });

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      document.body.classList.remove('has-custom-cursor');
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeaveWindow);
      document.removeEventListener('mouseenter', onMouseEnterWindow);
      document.removeEventListener('mouseover', onMouseOver);
      document.removeEventListener('mouseout', onMouseOut);
    };
  }, []);

  const hasLabel = Boolean(label);

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className={`custom-cursor-wrapper ${isVisible ? 'is-visible' : ''}`}
    >
      <div ref={dotRef} className="custom-cursor-dot" />
      <div className={`custom-cursor-pill ${hasLabel ? 'is-active' : ''}`}>
        {label}
      </div>
    </div>
  );
}
