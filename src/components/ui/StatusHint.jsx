import React from 'react';

const HINTS = {
  'SELECT': 'Click to select or drag arrows to move.',
  'NODE': 'Click grid intersection to place new node.',
  'BEAM': 'Click a node to start... Click another to connect.',
  'FORCE': 'Select a node to assign vertical load.'
};

export const StatusHint = ({ tool, beamStartId }) => {
  let message = HINTS[tool] || '';
  if (tool === 'BEAM' && beamStartId) {
    message = 'Select target node to complete beam.';
  }

  return (
    <div style={{
      position: 'fixed',
      bottom: 90,
      left: '50%',
      transform: 'translateX(-50%)',
      color: '#3498db',
      fontSize: 10,
      fontWeight: 800,
      letterSpacing: 1,
      textTransform: 'uppercase',
      pointerEvents: 'none',
      background: 'rgba(0,0,0,0.4)',
      padding: '4px 12px',
      borderRadius: '20px',
      backdropFilter: 'blur(4px)',
      border: '1px solid rgba(52, 152, 219, 0.2)'
    }}>
      {message}
    </div>
  );
};
