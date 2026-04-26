import React from 'react';
import { MousePointer2, Plus, ArrowRightLeft, Play } from 'lucide-react';

export const HelpOverlay = ({ mode }) => {
  return (
    <div style={{
      position: 'fixed',
      top: 24,
      right: 24,
      background: 'rgba(0,0,0,0.85)',
      border: '1px solid #34495e',
      padding: '16px',
      borderRadius: '8px',
      color: '#fff',
      zIndex: 1000,
      width: 240,
      boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
      backdropFilter: 'blur(8px)',
      pointerEvents: 'none'
    }}>
      <div style={{ fontSize: 10, color: '#3498db', fontWeight: 900, letterSpacing: 2, marginBottom: 12 }}>
        HOW TO {mode === 'BUILD' ? 'BUILD' : 'SIMULATE'}
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {mode === 'BUILD' ? (
            <>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ background: '#2c3e50', padding: 6, borderRadius: 4 }}><Plus size={14} /></div>
                    <div style={{ fontSize: 11, color: '#ecf0f1' }}><b>Click Grid</b> to add a Node</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ background: '#2c3e50', padding: 6, borderRadius: 4 }}><ArrowRightLeft size={14} /></div>
                    <div style={{ fontSize: 11, color: '#ecf0f1' }}><b>Drag between Nodes</b> to create Beams</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ background: '#2c3e50', padding: 6, borderRadius: 4 }}><MousePointer2 size={14} /></div>
                    <div style={{ fontSize: 11, color: '#ecf0f1' }}><b>Select & Drag</b> to move nodes</div>
                </div>
            </>
        ) : (
            <>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ background: '#e74c3c', padding: 6, borderRadius: 4 }}><Play size={14} /></div>
                    <div style={{ fontSize: 11, color: '#ecf0f1' }}>Click <b>RUN</b> to start physics</div>
                </div>
                <div style={{ fontSize: 11, color: '#bdc3c7', paddingLeft: 34 }}>
                    Watch for <b>Stress Heatmap</b>:<br/>
                    Blue (OK) → Yellow → Red (CRITICAL)
                </div>
            </>
        )}
      </div>
    </div>
  );
};
