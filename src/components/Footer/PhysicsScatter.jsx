import React, { useRef, useState, useEffect } from 'react';
import Matter from 'matter-js';

export function PhysicsScatter({
  children,
  wrapperClassName = 'absolute top-0 left-0 z-0 w-full h-full overflow-hidden pointer-events-none',
  containerClassName = 'flex justify-center items-end flex-wrap gap-6 pt-8 w-full px-6 md:px-10 pointer-events-auto',
  itemClassName = '',
}) {
  const containerRef = useRef(null);
  const elementsRef = useRef(null);
  const canvasContainerRef = useRef(null);

  const [effectStarted, setEffectStarted] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setEffectStarted(entry.isIntersecting);
      },
      {
        threshold: 0,
        rootMargin: '0px 0px -10% 0px',
      }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!effectStarted) return;

    let engine;
    let render;
    let runner;
    let loopId;
    let onMouseMove;

    const currentCanvas = canvasContainerRef.current;
    const currentElements = elementsRef.current;

    const initTimer = setTimeout(() => {
      const { Engine, Render, World, Bodies, Runner, Sleeping, Mouse, MouseConstraint } = Matter;

      if (!containerRef.current || !currentCanvas || !currentElements) return;

      const containerRect = containerRef.current.getBoundingClientRect();
      const width = containerRect.width;
      const height = containerRect.height;

      if (width <= 0 || height <= 0) return;

      engine = Engine.create();
      engine.world.gravity.y = 0.9;

      render = Render.create({
        element: currentCanvas,
        engine,
        options: {
          width,
          height,
          background: 'transparent',
          wireframes: false,
        },
      });

      const boundaryOptions = {
        isStatic: true,
        render: { fillStyle: 'transparent' },
        friction: 0.15,
        restitution: 0.65,
      };

      const thickness = 500;
      const floor = Bodies.rectangle(width / 2, height + thickness / 2, width * 3, thickness, boundaryOptions);
      const ceiling = Bodies.rectangle(width / 2, -thickness / 2, width * 3, thickness, boundaryOptions);
      const leftWall = Bodies.rectangle(-thickness / 2, height / 2, thickness, height * 3, boundaryOptions);
      const rightWall = Bodies.rectangle(width + thickness / 2, height / 2, thickness, height * 3, boundaryOptions);

      const itemDivs = currentElements.querySelectorAll('.scatter-item');

      const shoeBodies = [...itemDivs].map((elem) => {
        const rect = elem.getBoundingClientRect();
        const bodyWidth = rect.width || 96;
        const bodyHeight = rect.height || 64;
        const x = rect.left - containerRect.left + bodyWidth / 2;
        const y = rect.top - containerRect.top + bodyHeight / 2;

        const body = Bodies.rectangle(x, y, bodyWidth * 0.9, bodyHeight * 0.65, {
          render: { fillStyle: 'transparent' },
          restitution: 0.65,
          frictionAir: 0.018,
          friction: 0.08,
          chamfer: { radius: Math.min(bodyWidth, bodyHeight) * 0.2 },
        });

        Matter.Body.setVelocity(body, {
          x: (Math.random() - 0.5) * 4,
          y: 0,
        });
        Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.08);

        return { elem, body };
      });

      shoeBodies.forEach(({ elem, body }) => {
        elem.style.position = 'absolute';
        elem.style.left = `${body.position.x}px`;
        elem.style.top = `${body.position.y}px`;
        elem.style.transform = 'translate(-50%, -50%)';
        elem.style.margin = '0';
      });

      const mousePos = { x: -1000, y: -1000 };
      onMouseMove = (e) => {
        const rect = containerRef.current?.getBoundingClientRect();
        if (rect) {
          mousePos.x = e.clientX - rect.left;
          mousePos.y = e.clientY - rect.top;
        }
      };

      window.addEventListener('mousemove', onMouseMove, { passive: true });

      Matter.Events.on(engine, 'beforeUpdate', () => {
        shoeBodies.forEach(({ body }) => {
          if (Sleeping) Sleeping.set(body, false);

          const dx = body.position.x - mousePos.x;
          const dy = body.position.y - mousePos.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist > 0 && dist < 160) {
            const forceMagnitude = (160 - dist) * 0.00025;
            Matter.Body.applyForce(body, body.position, {
              x: (dx / dist) * forceMagnitude,
              y: (dy / dist) * forceMagnitude,
            });
          }
        });
      });

      const mouse = Mouse.create(currentCanvas);
      const mouseConstraint = MouseConstraint.create(engine, {
        mouse,
        constraint: {
          stiffness: 0.15,
          render: { visible: false },
        },
      });
      render.mouse = mouse;

      World.add(engine.world, [
        floor,
        leftWall,
        rightWall,
        ceiling,
        mouseConstraint,
        ...shoeBodies.map((sb) => sb.body),
      ]);

      runner = Runner.create();
      Runner.run(runner, engine);
      Render.run(render);

      const syncDOMLoop = () => {
        shoeBodies.forEach(({ body, elem }) => {
          elem.style.left = `${body.position.x}px`;
          elem.style.top = `${body.position.y}px`;
          elem.style.transform = `translate3d(-50%, -50%, 0) rotate(${body.angle}rad)`;
        });
        loopId = requestAnimationFrame(syncDOMLoop);
      };

      syncDOMLoop();
    }, 50);

    return () => {
      clearTimeout(initTimer);
      if (onMouseMove) window.removeEventListener('mousemove', onMouseMove);
      if (loopId) cancelAnimationFrame(loopId);
      if (render) {
        Matter.Render.stop(render);
        if (render.canvas && currentCanvas?.contains(render.canvas)) {
          currentCanvas.removeChild(render.canvas);
        }
      }
      if (runner) Matter.Runner.stop(runner);
      if (engine) {
        Matter.World.clear(engine.world, false);
        Matter.Engine.clear(engine);
      }

      if (currentElements) {
        currentElements.querySelectorAll('.scatter-item').forEach((elem) => {
          elem.style.position = '';
          elem.style.left = '';
          elem.style.top = '';
          elem.style.transform = '';
          elem.style.margin = '';
        });
      }
    };
  }, [effectStarted]);

  return (
    <div ref={containerRef} className={wrapperClassName}>
      <div ref={elementsRef} className={containerClassName}>
        {React.Children.map(children, (child, index) => {
          const customClass =
            typeof itemClassName === 'function' ? itemClassName(index) : itemClassName;
          return (
            <div key={index} className={`scatter-item will-change-transform select-none ${customClass}`}>
              {child}
            </div>
          );
        })}
      </div>

      {/* Interaction canvas overlay */}
      <div className="absolute top-0 left-0 w-full h-full" ref={canvasContainerRef} />
    </div>
  );
}

