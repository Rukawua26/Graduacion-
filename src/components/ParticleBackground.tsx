import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  baseVx: number;
  baseVy: number;
  alpha: number;
  maxAlpha: number;
  alphaSpeed: number;
  color: string;
  type: 'snow' | 'gold-star' | 'glimmer' | 'crystal';
  rotation: number;
  rotationSpeed: number;
  twinklePhase: number;
  swingFactor: number;
}

export const ParticleBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const mouse = {
      x: -1000,
      y: -1000,
      radius: 150,
      isHovered: false,
    };

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.isHovered = true;
    };

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
      mouse.isHovered = false;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        mouse.x = e.touches[0].clientX;
        mouse.y = e.touches[0].clientY;
        mouse.isHovered = true;
      }
    };

    const handleTouchEnd = () => {
      mouse.x = -1000;
      mouse.y = -1000;
      mouse.isHovered = false;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd);

    // Particle Palette
    const silverColor = 'rgba(241, 245, 249, ';   // Radiant Silver
    const steelSilver = 'rgba(203, 213, 225, ';   // Steel Silver
    const softLilac = 'rgba(216, 180, 254, ';     // Soft Lilac / Violet
    const whiteSnow = 'rgba(255, 255, 255, ';     // Pure Soft White Snow

    const particleCount = Math.min(Math.floor(width / 11), 110);
    const particles: Particle[] = [];

    for (let i = 0; i < particleCount; i++) {
      const rand = Math.random();
      let type: Particle['type'] = 'snow';
      let color = whiteSnow;

      if (rand < 0.40) {
        type = 'snow'; // Soft falling snow flake
        color = whiteSnow;
      } else if (rand < 0.70) {
        type = 'gold-star'; // Shimmering silver star
        color = Math.random() > 0.5 ? silverColor : steelSilver;
      } else if (rand < 0.90) {
        type = 'glimmer'; // Floating lilac ambient crystal
        color = softLilac;
      } else {
        type = 'crystal'; // Silver micro-diamond
        color = silverColor;
      }

      // Slower, graceful downward drifting speed with a soft horizontal swing
      const baseVy = type === 'snow' ? Math.random() * 0.55 + 0.35 : Math.random() * 0.4 + 0.25;
      const baseVx = (Math.random() - 0.5) * 0.3;

      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: type === 'snow' ? Math.random() * 2.8 + 1.2 : type === 'gold-star' ? Math.random() * 2.4 + 1.4 : Math.random() * 2.0 + 1.0,
        vx: baseVx,
        vy: baseVy,
        baseVx,
        baseVy,
        alpha: Math.random() * 0.5 + 0.3,
        maxAlpha: Math.random() * 0.45 + 0.55,
        alphaSpeed: (Math.random() * 0.008 + 0.003) * (Math.random() > 0.5 ? 1 : -1),
        color,
        type,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.02,
        twinklePhase: Math.random() * Math.PI * 2,
        swingFactor: Math.random() * 0.015 + 0.008,
      });
    }

    // Spark bursts on click
    const sparks: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      alpha: number;
      color: string;
    }> = [];

    const handleClick = (e: MouseEvent) => {
      for (let i = 0; i < 18; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 3.5 + 1.2;
        sparks.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() * 2.6 + 1,
          alpha: 1,
          color: Math.random() > 0.4 ? silverColor : whiteSnow,
        });
      }
    };

    window.addEventListener('click', handleClick);

    let time = 0;

    const render = () => {
      time += 0.02;
      ctx.clearRect(0, 0, width, height);

      // Render subtle connection web for nearby silver stars
      const maxDistance = 100;
      for (let i = 0; i < particles.length; i++) {
        const pA = particles[i];
        if (pA.type === 'gold-star' || pA.type === 'crystal') {
          for (let j = i + 1; j < particles.length; j++) {
            const pB = particles[j];
            if (pB.type === 'gold-star' || pB.type === 'crystal') {
              const dx = pA.x - pB.x;
              const dy = pA.y - pB.y;
              const dist = Math.sqrt(dx * dx + dy * dy);

              if (dist < maxDistance) {
                const lineAlpha = (1 - dist / maxDistance) * 0.12 * Math.min(pA.alpha, pB.alpha);
                ctx.beginPath();
                ctx.moveTo(pA.x, pA.y);
                ctx.lineTo(pB.x, pB.y);
                ctx.strokeStyle = `rgba(226, 232, 240, ${lineAlpha})`;
                ctx.lineWidth = 0.5;
                ctx.stroke();
              }
            }
          }
        }

        // Interactive mouse repellent & line link
        if (mouse.isHovered) {
          const dxMouse = mouse.x - pA.x;
          const dyMouse = mouse.y - pA.y;
          const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);

          if (distMouse < mouse.radius) {
            const mouseLineAlpha = (1 - distMouse / mouse.radius) * 0.35;
            ctx.beginPath();
            ctx.moveTo(pA.x, pA.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(241, 245, 249, ${mouseLineAlpha})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();

            // Gentle push
            const force = (1 - distMouse / mouse.radius) * 0.6;
            pA.vx -= (dxMouse / distMouse) * force * 0.12;
            pA.vy -= (dyMouse / distMouse) * force * 0.12;
          }
        }
      }

      // Draw all particles
      particles.forEach((p) => {
        // Natural gentle swaying like falling snowflakes and floating stellar dust
        p.vx = p.vx * 0.98 + (p.baseVx + Math.sin(time + p.twinklePhase) * 0.25) * 0.02;
        p.vy = p.vy * 0.98 + p.baseVy * 0.02;

        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;

        // Twinkling alpha pulse
        p.alpha += p.alphaSpeed;
        if (p.alpha >= p.maxAlpha || p.alpha <= 0.15) {
          p.alphaSpeed = -p.alphaSpeed;
        }

        // When falling off bottom, respawn seamlessly at the top
        if (p.y > height + 15) {
          p.y = -15;
          p.x = Math.random() * width;
        }
        if (p.x < -15) p.x = width + 15;
        if (p.x > width + 15) p.x = -15;

        const currentAlpha = Math.max(0, Math.min(1, p.alpha));

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        if (p.type === 'snow') {
          // Soft glowing round snowflake
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size * 1.6);
          grad.addColorStop(0, `${p.color}${currentAlpha})`);
          grad.addColorStop(0.5, `${p.color}${currentAlpha * 0.5})`);
          grad.addColorStop(1, `${p.color}0)`);

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 1.6, 0, Math.PI * 2);
          ctx.fill();

          // Core dot
          ctx.fillStyle = `${p.color}${Math.min(1, currentAlpha * 1.2)})`;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.6, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 'gold-star') {
          // 4-Point Silver Star Flare (Brillo Estelar Plateado)
          const starRadius = p.size * 2.8;
          ctx.strokeStyle = `${p.color}${currentAlpha * 0.9})`;
          ctx.lineWidth = 0.8;
          ctx.shadowBlur = 8;
          ctx.shadowColor = '#e2e8f0';

          // Horizontal & vertical beams
          ctx.beginPath();
          ctx.moveTo(-starRadius, 0);
          ctx.lineTo(starRadius, 0);
          ctx.moveTo(0, -starRadius);
          ctx.lineTo(0, starRadius);
          ctx.stroke();

          // Diagonal micro beams
          ctx.beginPath();
          ctx.strokeStyle = `${p.color}${currentAlpha * 0.4})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(-starRadius * 0.5, -starRadius * 0.5);
          ctx.lineTo(starRadius * 0.5, starRadius * 0.5);
          ctx.moveTo(starRadius * 0.5, -starRadius * 0.5);
          ctx.lineTo(-starRadius * 0.5, starRadius * 0.5);
          ctx.stroke();

          // Star center diamond
          ctx.fillStyle = `rgba(255, 255, 255, ${currentAlpha})`;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 'crystal') {
          // Diamond shape
          ctx.fillStyle = `${p.color}${currentAlpha})`;
          ctx.shadowBlur = 6;
          ctx.shadowColor = '#cbd5e1';
          ctx.beginPath();
          ctx.moveTo(0, -p.size * 1.4);
          ctx.lineTo(p.size * 1.2, 0);
          ctx.lineTo(0, p.size * 1.4);
          ctx.lineTo(-p.size * 1.2, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          // Glimmer circle
          ctx.fillStyle = `${p.color}${currentAlpha})`;
          ctx.shadowBlur = 5;
          ctx.shadowColor = '#c084fc';
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      });

      // Render click sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.06; // gravity
        s.alpha -= 0.022;

        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = `${s.color}${s.alpha})`;
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#e2e8f0';
        ctx.fill();
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('click', handleClick);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.98 }}
    />
  );
};
