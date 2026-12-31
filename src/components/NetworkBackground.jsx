import { useEffect, useRef } from 'react';

/**
 * Lightweight animated canvas network background evoking an AI knowledge graph.
 * Renders subtle drifting nodes connected by translucent indigo/cyan links.
 * Respects light and dark themes cleanly with minimal CPU usage.
 */
export default function NetworkBackground({ theme = 'dark' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let animationId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const nodeCount = width < 768 ? 22 : 42;
    const nodes = Array.from({ length: nodeCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.32,
      vy: (Math.random() - 0.5) * 0.32,
      r: 1.6 + (i % 3) * 0.85,
      hue: i % 3 === 0 ? '99, 102, 241' : i % 3 === 1 ? '6, 182, 212' : '167, 139, 250',
    }));

    const maxDist = width < 768 ? 115 : 155;

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const isDark = theme === 'dark';

      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;

        if (a.x < -10) a.x = width + 10;
        if (a.x > width + 10) a.x = -10;
        if (a.y < -10) a.y = height + 10;
        if (a.y > height + 10) a.y = -10;

        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);

          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * (isDark ? 0.16 : 0.11);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(99, 102, 241, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${n.hue}, ${isDark ? 0.45 : 0.3})`;
        ctx.fill();
      }

      animationId = window.requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.cancelAnimationFrame(animationId);
    };
  }, [theme]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div
        className="absolute inset-0 kq-bg-grid"
        style={{ opacity: theme === 'dark' ? 0.85 : 0.65 }}
      />
      <div
        className="absolute -left-40 -top-40 h-[28rem] w-[28rem] rounded-full blur-[120px]"
        style={{ background: theme === 'dark' ? 'rgba(99, 102, 241, 0.16)' : 'rgba(99, 102, 241, 0.08)' }}
      />
      <div
        className="absolute -right-32 top-1/3 h-[26rem] w-[26rem] rounded-full blur-[130px]"
        style={{ background: theme === 'dark' ? 'rgba(6, 182, 212, 0.12)' : 'rgba(6, 182, 212, 0.07)' }}
      />
      <div
        className="absolute bottom-0 left-1/3 h-[22rem] w-[22rem] rounded-full blur-[120px]"
        style={{ background: theme === 'dark' ? 'rgba(167, 139, 250, 0.1)' : 'rgba(167, 139, 250, 0.06)' }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
