'use client';

import React, { useEffect, useRef } from 'react';

export function AnimatedBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;

    // Beam definition
    interface Beam {
      x: number;
      y: number;
      length: number;
      thickness: number;
      speed: number;
      opacity: number;
    }

    const beams: Beam[] = [];
    const numBeams = 30;

    const initBeams = () => {
      beams.length = 0;
      for (let i = 0; i < numBeams; i++) {
        beams.push({
          x: Math.random() * canvas.width,
          y: canvas.height + Math.random() * canvas.height, // Start below screen
          length: Math.random() * 150 + 50,
          thickness: Math.random() * 2 + 1,
          speed: Math.random() * 3 + 1.5,
          opacity: Math.random() * 0.5 + 0.3,
        });
      }
    };

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initBeams();
    };

    const drawGrid = () => {
      const gridSize = 40;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
      ctx.lineWidth = 1;
      
      ctx.beginPath();
      for (let x = 0; x <= canvas.width; x += gridSize) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
      }
      for (let y = 0; y <= canvas.height; y += gridSize) {
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
      }
      ctx.stroke();
    };

    const drawPulseGlow = (t: number) => {
      // Pulse between 0 and 1
      const pulse = (Math.sin(t * 0.02) + 1) / 2;
      
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const radius = Math.max(canvas.width, canvas.height);

      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      
      // Core: #111111 to #050505
      const r = Math.floor(5 + (17 - 5) * pulse);
      const g = Math.floor(5 + (17 - 5) * pulse);
      const b = Math.floor(5 + (17 - 5) * pulse);

      gradient.addColorStop(0, `rgb(${r}, ${g}, ${b})`);
      gradient.addColorStop(1, '#000000'); 

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };

    const drawBeams = () => {
      for (let i = 0; i < beams.length; i++) {
        const b = beams[i];
        
        // Move beam up
        b.y -= b.speed;

        // Reset if off screen (top)
        if (b.y + b.length < 0) {
          b.y = canvas.height + Math.random() * 200;
          b.x = Math.random() * canvas.width;
        }

        const headY = b.y;
        const tailY = b.y + b.length;

        // 1. Draw the trail (gradient from tail transparent to head neon orange)
        const gradient = ctx.createLinearGradient(b.x, tailY, b.x, headY);
        gradient.addColorStop(0, 'rgba(255, 106, 0, 0)');
        gradient.addColorStop(1, `rgba(255, 106, 0, ${b.opacity})`);

        ctx.beginPath();
        ctx.moveTo(b.x, tailY);
        ctx.lineTo(b.x, headY);
        ctx.strokeStyle = gradient;
        ctx.lineWidth = b.thickness;
        ctx.lineCap = 'round';
        ctx.stroke();

        // 2. Draw the core head (white/orange with glow)
        ctx.beginPath();
        ctx.arc(b.x, headY, b.thickness * 1.2, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = '#FF6A00';
        ctx.shadowBlur = 15;
        ctx.fill();

        // Reset shadow for next drawings
        ctx.shadowBlur = 0;
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      drawPulseGlow(time);
      drawGrid();
      drawBeams();

      time++;
      animationFrameId = requestAnimationFrame(draw);
    };

    window.addEventListener('resize', resize);
    resize();
    draw();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="absolute inset-0 pointer-events-none z-0"
    />
  );
}
