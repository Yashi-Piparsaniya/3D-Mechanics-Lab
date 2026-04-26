import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

export const RadialDial = ({ label, value, min, max, onChange, color = 'var(--amber)' }) => {
  const dialRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  // Map value to -135deg to 135deg (270 degree span)
  const angle = ((value - min) / (max - min)) * 270 - 135;

  const handleMouseDown = (e) => {
    setIsDragging(true);
    updateDial(e);
  };

  const updateDial = (e) => {
    if (!dialRef.current) return;

    const rect = dialRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const dx = e.clientX - centerX;
    const dy = e.clientY - centerY;
    
    // Calculate angle in degrees
    let newAngle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
    
    // Normalize to -135 to 135 range
    if (newAngle < -180) newAngle += 360;
    if (newAngle > 180) newAngle -= 360;
    
    // Clamp to the 270 degree arc
    const clampedAngle = Math.max(-135, Math.min(135, newAngle));
    const newValue = ((clampedAngle + 135) / 270) * (max - min) + min;
    
    onChange(newValue);
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isDragging) return;
      updateDial(e);
    };

    const handleMouseUp = () => setIsDragging(false);

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, min, max, onChange]);

  return (
    <div className="dial-container" ref={dialRef} onMouseDown={handleMouseDown} style={{ cursor: 'pointer' }}>
      <svg width="140" height="140" viewBox="0 0 160 160" style={{ overflow: 'visible' }}>
        {/* Background Track */}
        <path
          d="M 40 120 A 60 60 0 1 1 120 120"
          fill="none"
          stroke="rgba(0,0,0,0.05)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        
        {/* Active Track */}
        <motion.path
          d="M 40 120 A 60 60 0 1 1 120 120"
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray="282.7"
          animate={{ strokeDashoffset: 282.7 - (angle + 135) / 270 * 282.7 }}
          transition={{ type: 'spring', damping: 20, stiffness: 150 }}
        />

        {/* Dial Knob - Using CSS transform for better reliability */}
        <g 
          style={{ 
            transform: `rotate(${angle}deg)`, 
            transformOrigin: '80px 80px',
            transition: 'transform 0.1s ease-out'
          }}
        >
          <circle cx="80" cy="80" r="45" fill="#ffffff" stroke="rgba(0,0,0,0.1)" strokeWidth="1" />
          <line x1="80" y1="45" x2="80" y2="30" stroke={color} strokeWidth="3" strokeLinecap="round" />
          <circle cx="80" cy="40" r="5" fill={color} />
        </g>

        {/* Ticks */}
        {[...Array(11)].map((_, i) => {
          const tickAngle = (i / 10) * 270 - 135;
          const rad = (tickAngle - 90) * (Math.PI / 180);
          const isHigh = i === 0 || i === 5 || i === 10;
          return (
            <line
              key={i}
              x1={80 + Math.cos(rad) * 65}
              y1={80 + Math.sin(rad) * 65}
              x2={80 + Math.cos(rad) * (isHigh ? 75 : 70)}
              y2={80 + Math.sin(rad) * (isHigh ? 75 : 70)}
              stroke="rgba(0,0,0,0.15)"
              strokeWidth={isHigh ? 2 : 1}
            />
          );
        })}
      </svg>
      
      <div className="dial-value" style={{ bottom: 10 }}>
        {value.toFixed(2)}
      </div>
      
      <div style={{ position: 'absolute', top: 50, fontSize: 9, fontWeight: 800, textTransform: 'uppercase', opacity: 0.6, letterSpacing: 2, color: '#000' }}>
        {label}
      </div>
    </div>
  );
};
