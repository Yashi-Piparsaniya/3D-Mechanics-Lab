import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

export const TimeTimeline = ({ simulatedTime, timeScale, maxTime = 3600, stressHistory = [] }) => {
  const progress = (simulatedTime % maxTime) / maxTime;

  // Generate a mock stress path based on history
  const pathData = useMemo(() => {
    if (stressHistory.length < 2) return "";
    const width = 1000;
    const height = 40;
    return stressHistory.map((val, i) => {
      const x = (i / (stressHistory.length - 1)) * width;
      const y = height - (val * height);
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');
  }, [stressHistory]);

  const formatTime = (seconds) => {
    const d = Math.floor(seconds / 86400);
    const h = Math.floor((seconds % 86400) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = (seconds % 60).toFixed(1);
    return `${d}D ${h}H ${m}M ${s}S`;
  };

  return (
    <div className="timeline-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', gap: 24, alignItems: 'flex-end' }}>
          <div>
            <div style={{ fontSize: 9, opacity: 0.4, textTransform: 'uppercase', marginBottom: 4 }}>Simulated Epoch</div>
            <div style={{ fontSize: 24, fontWeight: 800, fontFamily: 'var(--mono)', color: 'var(--amber)' }}>
              {formatTime(simulatedTime)}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 9, opacity: 0.4, textTransform: 'uppercase', marginBottom: 4 }}>Compression</div>
            <div style={{ fontSize: 14, fontWeight: 600, fontFamily: 'var(--mono)' }}>{timeScale.toFixed(1)}X</div>
          </div>
        </div>
        
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 9, opacity: 0.4, textTransform: 'uppercase', marginBottom: 4 }}>Sensor Status</div>
          <div style={{ fontSize: 10, color: 'var(--amber)', fontWeight: 700 }}>ACTIVE // HIGH_FIDELITY</div>
        </div>
      </div>

      <div className="timeline-scrubber">
        {/* Stress Peaks Overlay */}
        <svg width="100%" height="40" viewBox="0 0 1000 40" preserveAspectRatio="none" style={{ position: 'absolute', bottom: 4 }}>
          <path d={pathData} fill="none" stroke="var(--amber)" strokeWidth="1" opacity="0.3" />
          <path d={pathData} fill="url(#grad)" opacity="0.1" />
          <defs>
            <linearGradient id="grad" x1="0" y2="1">
              <stop offset="0%" stopColor="var(--amber)" />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
          </defs>
        </svg>

        {/* Progress Bar */}
        <motion.div 
          style={{ 
            position: 'absolute', 
            top: 0, 
            left: 0, 
            height: '100%', 
            width: `${progress * 100}%`, 
            background: 'var(--amber)',
            boxShadow: '0 0 15px var(--amber)'
          }} 
        />
        
        {/* Scrubber Head */}
        <motion.div
          style={{
            position: 'absolute',
            top: -10,
            left: `${progress * 100}%`,
            width: 2,
            height: 30,
            background: 'white',
            zIndex: 2,
            boxShadow: '0 0 10px white'
          }}
        />
      </div>
    </div>
  );
};
