import React, { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import { RotateCcw } from 'lucide-react';
import { ALL_TEN_FIELDS } from '../../data/expertise';
import { useLanguage } from '../../context/LanguageContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export const MatterCapabilitySandbox: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { lang, t } = useLanguage();
  const reducedMotion = useReducedMotion();
  const [resetTick, setResetTick] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || reducedMotion) return;

    const width = container.clientWidth || 720;
    const height = 340;

    const engine = Matter.Engine.create({
      gravity: { x: 0, y: 0.85, scale: 0.001 },
    });

    const render = Matter.Render.create({
      element: container,
      engine,
      options: {
        width,
        height,
        wireframes: false,
        background: '#1A1A1A',
        pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
      },
    });

    const wallStyle = {
      isStatic: true,
      render: { fillStyle: '#2A2825' },
    };

    const walls = [
      Matter.Bodies.rectangle(width / 2, height + 20, width + 40, 40, wallStyle),
      Matter.Bodies.rectangle(width / 2, -20, width + 40, 40, wallStyle),
      Matter.Bodies.rectangle(-20, height / 2, 40, height + 40, wallStyle),
      Matter.Bodies.rectangle(width + 20, height / 2, 40, height + 40, wallStyle),
    ];

    const cols = width < 520 ? 2 : width < 860 ? 3 : 4;
    const horizontalPadding = 20;
    const gap = width < 520 ? 8 : 14;
    const cellWidth = (width - horizontalPadding * 2 - gap * (cols - 1)) / cols;
    const rows = Math.ceil(ALL_TEN_FIELDS.length / cols);
    const rowSpacing = Math.min(54, Math.floor((height - 64) / Math.max(rows, 1)));

    const fieldBodies = ALL_TEN_FIELDS.map((field, idx) => {
      const labelText = field[lang];
      const boxWidth = Math.min(Math.max(cellWidth, 120), 230);
      const boxHeight = width < 520 ? 38 : 42;
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x =
        horizontalPadding +
        boxWidth / 2 +
        col * (cellWidth + gap) +
        ((row % 2) * 6 - 3);
      const y = 32 + row * rowSpacing;
      const isGold = idx % 3 === 0;

      const body = Matter.Bodies.rectangle(
        Math.min(Math.max(x, boxWidth / 2 + 8), width - boxWidth / 2 - 8),
        Math.min(y, height - 30),
        boxWidth,
        boxHeight,
        {
          chamfer: { radius: 8 },
          restitution: 0.55,
          friction: 0.15,
          render: {
            fillStyle: isGold ? '#D98E2B' : '#F7F3EC',
            strokeStyle: isGold ? '#F7F3EC' : '#8A8378',
            lineWidth: 1,
          },
          label: labelText,
        }
      );
      (body as Matter.Body & { isGold?: boolean }).isGold = isGold;
      return body;
    });

    Matter.Composite.add(engine.world, [...walls, ...fieldBodies]);

    const mouse = Matter.Mouse.create(render.canvas);
    const mouseConstraint = Matter.MouseConstraint.create(engine, {
      mouse,
      constraint: {
        stiffness: 0.2,
        render: { visible: false },
      },
    });
    Matter.Composite.add(engine.world, mouseConstraint);
    render.mouse = mouse;

    // Draw crisp typography labels inside each Matter.js body
    Matter.Events.on(render, 'afterRender', () => {
      const ctx = render.context;
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font =
        lang === 'ar'
          ? width < 520
            ? '600 11px "IBM Plex Sans Arabic", sans-serif'
            : '600 13px "IBM Plex Sans Arabic", sans-serif'
          : width < 520
          ? '600 10.5px "Inter", sans-serif'
          : '600 12px "Inter", sans-serif';

      for (const body of fieldBodies) {
        ctx.save();
        ctx.translate(body.position.x, body.position.y);
        ctx.rotate(body.angle);
        ctx.fillStyle = '#1A1A1A';
        ctx.fillText(body.label, 0, 1);
        ctx.restore();
      }
      ctx.restore();
    });

    const runner = Matter.Runner.create();
    Matter.Runner.run(runner, engine);
    Matter.Render.run(render);

    const handleResize = () => {
      if (!container) return;
      const nextWidth = container.clientWidth || 720;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      render.options.width = nextWidth;
      render.canvas.width = nextWidth * ratio;
      render.canvas.height = height * ratio;
      render.canvas.style.width = `${nextWidth}px`;
      render.canvas.style.height = `${height}px`;
      Matter.Render.setPixelRatio(render, ratio);
      Matter.Body.setPosition(walls[0], { x: nextWidth / 2, y: height + 20 });
      Matter.Body.setPosition(walls[1], { x: nextWidth / 2, y: -20 });
      Matter.Body.setPosition(walls[3], { x: nextWidth + 20, y: height / 2 });
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => handleResize())
        : null;
    resizeObserver?.observe(container);
    window.addEventListener('resize', handleResize);

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
      Matter.Render.stop(render);
      Matter.Runner.stop(runner);
      Matter.World.clear(engine.world, false);
      Matter.Engine.clear(engine);
      if (render.canvas && render.canvas.parentNode === container) {
        render.canvas.parentNode.removeChild(render.canvas);
      }
    };
  }, [lang, reducedMotion, resetTick]);

  return (
    <div className="rounded-2xl border border-[#1A1A1A]/15 bg-[#1A1A1A] text-[#F7F3EC] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-[#F7F3EC]/12">
        <div>
          <h3 className="text-base font-semibold">
            {t({
              en: 'Interactive Discipline Sandbox',
              ar: 'ساحة التخصصات التفاعلية',
            })}
          </h3>
          <p className="text-xs text-[#8A8378] mt-0.5">
            {t({
              en: 'Drag and collide the 10 professional disciplines that connect technology, media, and business.',
              ar: 'اسحب وحرّك المجالات العشرة التي تربط التكنولوجيا والإعلام وتطوير الأعمال.',
            })}
          </p>
        </div>
        {!reducedMotion && (
          <button
            type="button"
            onClick={() => setResetTick((v) => v + 1)}
            className="group inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-[#F7F3EC]/20 text-[#F7F3EC] hover:border-[#D98E2B] hover:text-[#D98E2B] transition-[border-color,color,transform] duration-200 active:scale-95 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-rotate-45" />
            <span>{t({ en: 'Reset Physics', ar: 'إعادة الترتيب' })}</span>
          </button>
        )}
      </div>

      {reducedMotion ? (
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {ALL_TEN_FIELDS.map((field) => (
            <div
              key={field.en}
              className="px-4 py-3 rounded-lg bg-[#F7F3EC] text-[#1A1A1A] text-xs font-semibold text-center"
            >
              {t(field)}
            </div>
          ))}
        </div>
      ) : (
        <div
          ref={containerRef}
          data-testid="matter-physics-canvas"
          className="w-full h-[340px] cursor-grab active:cursor-grabbing select-none"
          aria-label={t({
            en: 'Interactive physics playground displaying Sofian Amr ten disciplines',
            ar: 'مساحة تفاعلية تعرض مجالات عمل سفيان عمرو العشرة',
          })}
        />
      )}
    </div>
  );
};
