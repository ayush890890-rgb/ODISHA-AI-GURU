import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const formulas = [
  'E=mc²', '∑xᵢ=nȳ', '∫f(x)dx', 'a²+b²=c²', 'x=(-b±√(b²-4ac))/2a', 
  'F=ma', 'H₂O', 'πr²', '∇×B=μ₀J', 'sin²θ+cos²θ=1', 'PV=nRT',
  'e=hν', 'λ=h/p', 'ΔxΔp≥h/4π', 'Gμν=8πGTμν'
];
const icons = [
  '⚛️', '🧬', '🔬', '🔭', '📐', '📊', '📈', '🚀', '💻', '🧠', 
  '🌍', '🇮🇳', '📍', '🗺️', '📡', '🛡️', '⚡', '🦾', '⛓️', '🌐',
  '🗺️', '🇮🇳', '🌏', '🌎', '🌍', '🏙️', '🏗️', '🤖', '🔋'
];

export default function AnimatedBackground() {
  const [elements, setElements] = useState([]);

  useEffect(() => {
    const newElements = [];
    
    // Add 45 formulas for extreme visibility
    for (let i = 0; i < 45; i++) {
      newElements.push({
        id: `f-${i}`,
        type: 'text',
        content: formulas[Math.floor(Math.random() * formulas.length)],
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 2 + 1.5,
        duration: Math.random() * 20 + 10,
        delay: Math.random() * -20,
        opacity: Math.random() * 0.5 + 0.2
      });
    }

    // Add 45 icons/maps/tech
    for (let i = 0; i < 45; i++) {
      newElements.push({
        id: `i-${i}`,
        type: 'icon',
        content: icons[Math.floor(Math.random() * icons.length)],
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 3 + 2,
        duration: Math.random() * 20 + 10,
        delay: Math.random() * -20,
        opacity: Math.random() * 0.5 + 0.2
      });
    }

    setElements(newElements);
  }, []);

  return (
    <div 
      style={{
        position: 'fixed',
        top: 0, left: 0, right: 0, bottom: 0,
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
        background: 'transparent'
      }}
    >
      
      {elements.map((el) => (
        <motion.div
          key={el.id}
          initial={{ 
            x: `${el.x}vw`, 
            y: `${el.y}vh`,
            opacity: 0,
            scale: 0.5,
            rotate: 0
          }}
          animate={{
            x: [`${el.x}vw`, `${(el.x + 30) % 100}vw`, `${el.x}vw`],
            y: [`${el.y}vh`, `${(el.y - 40 + 100) % 100}vh`, `${el.y}vh`],
            opacity: [0, el.opacity, el.opacity, 0],
            rotate: [0, 360],
            scale: [0.7, 1.3, 0.7]
          }}
          transition={{
            duration: el.duration,
            repeat: Infinity,
            delay: el.delay,
            ease: "easeInOut"
          }}
          style={{
            position: 'absolute',
            fontSize: `${el.size}rem`,
            color: 'var(--primary)',
            filter: 'blur(0.2px) drop-shadow(0 0 12px var(--primary))', /* Stronger glow */
            fontFamily: el.type === 'text' ? 'Orbitron, sans-serif' : 'sans-serif',
            whiteSpace: 'nowrap',
            willChange: 'transform, opacity'
          }}
        >
          {el.content}
        </motion.div>
      ))}

      {/* Adding some "laser" grid lines for high-tech feel */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: `linear-gradient(rgba(14,165,233,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(14,165,233,0.15) 1px, transparent 1px)`,
        backgroundSize: '80px 80px',
        opacity: 0.3,
        zIndex: -2
      }}></div>
    </div>
  );
}


