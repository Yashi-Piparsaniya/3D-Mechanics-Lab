import React from 'react';
import { Play, Pause, RotateCcw, FastForward, Activity, AlertTriangle, Zap } from 'lucide-react';

export const TimeControls = ({ isRunning, onToggle, onReset, timeScale, onTimeScaleChange, simulatedTime }) => {
  const formatTime = (seconds) => {
    if (seconds < 60) return `${seconds.toFixed(1)}s`;
    if (seconds < 3600) return `${(seconds / 60).toFixed(1)}m`;
    if (seconds < 86400) return `${(seconds / 3600).toFixed(1)}h`;
    return `${(seconds / 86400).toFixed(1)}d`;
  };

  return (
    <div className="panel-container" style={{ bottom: 24, left: '50%', transform: 'translateX(-50%)' }}>
      <div className="glass" style={{ padding: '12px 24px', display: 'flex', alignItems: 'center', gap: 24 }}>
        <div style={{ display: 'flex', flexColumn: 'column', gap: 4 }}>
          <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: 1 }}>Simulated Time</span>
          <span style={{ fontSize: 18, fontWeight: 700, fontFamily: 'JetBrains Mono' }}>{formatTime(simulatedTime)}</span>
        </div>

        <div style={{ width: 1, height: 32, background: 'rgba(255,255,255,0.1)' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="btn btn-ghost" onClick={onReset} title="Reset Simulation">
            <RotateCcw size={18} />
          </button>
          <button 
            className={`btn ${isRunning ? 'btn-ghost' : 'btn-primary'}`} 
            onClick={onToggle}
            style={{ width: 48, height: 48, borderRadius: '50%', padding: 0, justifyContent: 'center' }}
          >
            {isRunning ? <Pause size={24} /> : <Play size={24} style={{ marginLeft: 3 }} />}
          </button>
        </div>

        <div style={{ width: 1, height: 32, background: 'rgba(255,255,255,0.1)' }} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: 150 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)' }}>Time Compression</span>
            <span style={{ fontSize: 10, fontWeight: 600 }}>{timeScale}x</span>
          </div>
          <input 
            type="range" 
            min="0.1" 
            max="100" 
            step="0.1" 
            value={timeScale} 
            onChange={(e) => onTimeScaleChange(parseFloat(e.target.value))}
            style={{ width: '100%', cursor: 'pointer' }}
          />
        </div>
      </div>
    </div>
  );
};

export const Sidebar = ({ presets, onSelectPreset, reality, onRealityChange, stats }) => {
  return (
    <div className="panel-container" style={{ top: 24, left: 24, width: 300, bottom: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="glass" style={{ padding: 20, flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ background: 'var(--accent-primary)', padding: 8, borderRadius: 8 }}>
            <Activity size={20} color="white" />
          </div>
          <h1 style={{ fontSize: 20, fontWeight: 800, letterSpacing: -0.5 }}>RealityBreaker</h1>
        </div>

        <div>
          <h3 style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: 12 }}>Structural Presets</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {presets.map(p => (
              <button key={p.name} className="btn btn-ghost" onClick={() => onSelectPreset(p)} style={{ justifyContent: 'flex-start' }}>
                {p.name}
              </button>
            ))}
          </div>
        </div>

        <div style={{ height: 1, background: 'rgba(255,255,255,0.05)' }} />

        <div>
          <h3 style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: 12 }}>Reality Slider</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 13 }}>Gravity</span>
                <span style={{ fontSize: 13, color: 'var(--accent-primary)' }}>{reality.gravity}x</span>
              </div>
              <input 
                type="range" min="0" max="10" step="0.1" value={reality.gravity} 
                onChange={(e) => onRealityChange({ ...reality, gravity: parseFloat(e.target.value) })}
                style={{ width: '100%' }}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 13 }}>Stability (Damping)</span>
                <span style={{ fontSize: 13, color: 'var(--accent-secondary)' }}>{(reality.stability * 100).toFixed(0)}%</span>
              </div>
              <input 
                type="range" min="0.1" max="2" step="0.1" value={reality.stability} 
                onChange={(e) => onRealityChange({ ...reality, stability: parseFloat(e.target.value) })}
                style={{ width: '100%' }}
              />
            </div>
          </div>
        </div>

        <div style={{ marginTop: 'auto' }}>
            <div className="glass" style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: 12, borderRadius: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--accent-danger)', marginBottom: 4 }}>
                    <AlertTriangle size={14} />
                    <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>Failure Prediction</span>
                </div>
                <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', lineHeight: 1.4 }}>
                    {stats?.prediction || 'Structural integrity stable.'}
                </p>
                {stats?.weakestBeamId !== 'None' && (
                    <div style={{ marginTop: 8, fontSize: 10, color: 'rgba(255,255,255,0.4)' }}>
                        Weakest Point: {stats.weakestBeamId}
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};
