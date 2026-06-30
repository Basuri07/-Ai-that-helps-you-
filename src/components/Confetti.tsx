import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface ConfettiProps {
  trigger: boolean;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  angle: number;
  delay: number;
}

const COLORS = ['#6C63FF', '#5BC0EB', '#7AE582', '#FF9F1C', '#FF4D6D', '#4CC9F0', '#F72585'];

export default function Confetti({ trigger }: ConfettiProps) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (trigger) {
      const newParticles = Array.from({ length: 40 }).map((_, i) => ({
        id: Date.now() + i,
        x: 50 + (Math.random() * 20 - 10), // start around center
        y: 60 + (Math.random() * 20 - 10),
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        size: Math.random() * 8 + 6,
        angle: Math.random() * 360,
        delay: Math.random() * 0.1,
      }));
      setParticles(newParticles);

      const timer = setTimeout(() => {
        setParticles([]);
      }, 2500);

      return () => clearTimeout(timer);
    }
  }, [trigger]);

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      <AnimatePresence>
        {particles.map((p) => {
          const rad = (p.angle * Math.PI) / 180;
          const distance = Math.random() * 200 + 100;
          const targetX = Math.cos(rad) * distance;
          const targetY = Math.sin(rad) * distance - 100; // float upwards too

          return (
            <motion.div
              key={p.id}
              initial={{
                opacity: 1,
                scale: 0,
                x: `${p.x}vw`,
                y: `${p.y}vh`,
                rotate: 0,
              }}
              animate={{
                opacity: [1, 1, 0],
                scale: [0, 1.2, 0.5],
                x: `calc(${p.x}vw + ${targetX}px)`,
                y: `calc(${p.y}vh + ${targetY}px)`,
                rotate: p.angle * 2,
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 1.8,
                ease: 'easeOut',
                delay: p.delay,
              }}
              className="absolute rounded-sm"
              style={{
                width: p.size,
                height: p.size,
                backgroundColor: p.color,
                borderRadius: Math.random() > 0.5 ? '50%' : '2px',
              }}
            />
          );
        })}
      </AnimatePresence>
    </div>
  );
}
