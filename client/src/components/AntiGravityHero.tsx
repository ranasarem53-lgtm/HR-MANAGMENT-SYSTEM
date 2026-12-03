 import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  text: string;
  color: string;
}

const SKILLS = [
  'React',
  'TypeScript',
  'Zod',
  'Gemini AI',
  'Canvas API',
  'Vitest',
  'Firebase',
  'Tailwind CSS',
  'Clean Architecture',
];

export const AntiGravityHero: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = 380);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = 380;
    };

    window.addEventListener('resize', handleResize);

    const particles: Particle[] = SKILLS.map((skill, index) => {
      const radius = 32 + skill.length * 3;
      return {
        x: Math.random() * (width - radius * 2) + radius,
        y: Math.random() * (height - radius * 2) + radius,
        vx: (Math.random() - 0.5) * 1.2,
        vy: (Math.random() - 0.5) * 1.2,
        radius,
        text: skill,
        color: index % 2 === 0 ? '#38bdf8' : '#34d399',
      };
    });

    const mouse = { x: -1000, y: -1000, isHovering: false };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.isHovering = true;
    };

    const handleMouseLeave = () => {
      mouse.isHovering = false;
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);

    const updatePhysics = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        if (mouse.isHovering) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          const forceRadius = 120;

          if (dist < forceRadius && dist > 0) {
            const force = (forceRadius - dist) / forceRadius;
            p.vx += (dx / dist) * force * 0.7;
            p.vy += (dy / dist) * force * 0.7;
          }
        }

        p.vx *= 0.985;
        p.vy *= 0.985;

        if (p.x - p.radius < 0) {
          p.x = p.radius;
          p.vx *= -1;
        } else if (p.x + p.radius > width) {
          p.x = width - p.radius;
          p.vx *= -1;
        }

        if (p.y - p.radius < 0) {
          p.y = p.radius;
          p.vy *= -1;
        } else if (p.y + p.radius > height) {
          p.y = height - p.radius;
          p.vy *= -1;
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = p.color;
        ctx.stroke();

        ctx.fillStyle = '#f8fafc';
        ctx.font = '600 13px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.text, p.x, p.y);
        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(updatePhysics);
    };

    updatePhysics();

    return () => {
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 p-6 shadow-2xl">
 <div className="relative z-10 max-w-2xl text-right" dir="rtl">
        <span className="inline-block rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400 border border-blue-500/20 mb-3">
          Front-End Software Engineer
        </span>
        <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
          هندسة واجهات معمارية وتجارب تفاعلية فائقة السرعة
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          معرض أعمال تطبيقي يثبت معايير الكود النظيف (Clean Architecture)، واجهات رسومية بسرعة 60 إطار بالثانية، ومحركات نماذج مستقلة خالية من تسريب الذاكرة.
        </p>
      </div>

      <div className="mt-5 relative w-full h-[380px] rounded-xl overflow-hidden border border-slate-800 bg-slate-900/50">
        <canvas ref={canvasRef} className="block w-full h-full cursor-crosshair" />
        <div className="absolute bottom-3 right-3 text-xs text-slate-500 pointer-events-none" dir="rtl">
          حرك الماوس فوق الكبسولات لتفعيل قوى انعدام الجاذبية ✦
        </div>
      </div>
    </div>
  );
};