import React, { useState } from 'react';
import { Play, Pause, RotateCcw, Zap, MousePointer2, Plus, ArrowRightLeft, Target, StepForward, Info, X } from 'lucide-react';

export const HUD = ({ 
    mode, setMode, isRunning, onToggle, onReset, onStep, stats, 
    activeTool, setActiveTool, snapToGrid, setSnapToGrid, 
    timeScale, setTimeScale 
}) => {
  const [showHelp, setShowHelp] = useState(false);

  return (
    <div style={{
      position: 'fixed',
      bottom: 24,
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 12
    }}>
      {/* Simulation Info */}
      {mode === 'SIMULATE' && (
        <div style={{
            background: 'rgba(0,0,0,0.85)',
            padding: '10px 20px',
            borderRadius: '8px',
            border: '1px solid #34495e',
            display: 'flex',
            gap: 24,
            fontSize: 10,
            color: '#bdc3c7',
            fontFamily: 'Orbitron',
            boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
            backdropFilter: 'blur(8px)'
        }}>
            <div>TIME: <span style={{ color: '#3498db' }}>{stats.simulatedTime.toFixed(2)}s</span></div>
            <div>NODES: {stats.nodeCount}</div>
            <div>STRESS: <span style={{ color: stats.maxStress > 500 ? '#e74c3c' : '#2ecc71' }}>{stats.maxStress.toFixed(0)} MPa</span></div>
            <div>FAILED: <span style={{ color: '#e74c3c' }}>{stats.brokenCount}</span></div>
            <div style={{ borderLeft: '1px solid #333', paddingLeft: 12 }}>
                SCALE: {timeScale.toFixed(1)}x
            </div>
        </div>
      )}

      {/* Main Bar */}
      <div style={{
        background: 'rgba(26, 26, 26, 0.95)',
        border: '1px solid #34495e',
        padding: '8px',
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
        backdropFilter: 'blur(12px)'
      }}>
        {/* Mode Selector */}
        <div style={{ display: 'flex', gap: 6, background: '#000', padding: 4, borderRadius: 8 }}>
            <button 
                onClick={() => setMode('BUILD')}
                style={{
                    background: mode === 'BUILD' ? '#3498db' : 'transparent',
                    color: '#fff',
                    border: 'none',
                    padding: '8px 16px',
                    borderRadius: 6,
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    transition: '0.2s'
                }}
            >
                <Plus size={14} /> BUILD
            </button>
            <button 
                onClick={() => setMode('SIMULATE')}
                style={{
                    background: mode === 'SIMULATE' ? '#e74c3c' : 'transparent',
                    color: '#fff',
                    border: 'none',
                    padding: '8px 16px',
                    borderRadius: 6,
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    transition: '0.2s'
                }}
            >
                <Zap size={14} /> SIMULATE
            </button>
        </div>

        {/* Tools or Sim Controls */}
        {mode === 'BUILD' ? (
            <div style={{ display: 'flex', gap: 4, paddingLeft: 8, borderLeft: '1px solid #333' }}>
                <ToolButton active={activeTool === 'SELECT'} onClick={() => setActiveTool('SELECT')} icon={<MousePointer2 size={16}/>} label="SELECT" />
                <ToolButton active={activeTool === 'NODE'} onClick={() => setActiveTool('NODE')} icon={<Plus size={16}/>} label="NODE" />
                <ToolButton active={activeTool === 'BEAM'} onClick={() => setActiveTool('BEAM')} icon={<ArrowRightLeft size={16}/>} label="BEAM" />
                <ToolButton active={activeTool === 'FORCE'} onClick={() => setActiveTool('FORCE')} icon={<Target size={16}/>} label="FORCE" />
                
                <div style={{ width: 1, height: 24, background: '#333', margin: '0 8px' }} />
                
                <button 
                    onClick={() => setSnapToGrid(!snapToGrid)}
                    style={{
                        background: snapToGrid ? 'rgba(52, 152, 219, 0.2)' : 'transparent',
                        border: `1px solid ${snapToGrid ? '#3498db' : '#333'}`,
                        color: snapToGrid ? '#3498db' : '#7f8c8d',
                        padding: '4px 8px',
                        fontSize: 9,
                        borderRadius: 4,
                        cursor: 'pointer',
                        fontWeight: 700
                    }}
                >
                    SNAP
                </button>
            </div>
        ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 8, borderLeft: '1px solid #333' }}>
                <button className="btn-game" onClick={onReset} title="Reset Simulation"><RotateCcw size={16}/></button>
                <button className="btn-game" onClick={onStep} title="Step Forward (1 Frame)"><StepForward size={16}/></button>
                <button 
                    className="btn-game" 
                    onClick={onToggle}
                    style={{ minWidth: 90, background: isRunning ? '#c0392b' : '#27ae60', borderColor: 'transparent' }}
                >
                    {isRunning ? <><Pause size={16}/> STOP</> : <><Play size={16}/> RUN</>}
                </button>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginLeft: 8 }}>
                    <label style={{ fontSize: 7, color: '#7f8c8d', fontWeight: 900 }}>TIME SCALE</label>
                    <input 
                        type="range" min="0.1" max="5" step="0.1" 
                        value={timeScale}
                        onChange={(e) => setTimeScale(parseFloat(e.target.value))}
                        style={{ width: 80 }}
                    />
                </div>
            </div>
        )}

        <div style={{ width: 1, height: 24, background: '#333', margin: '0 8px' }} />
        
        <button 
            onClick={() => setShowHelp(!showHelp)}
            style={{
                background: 'transparent',
                border: 'none',
                color: showHelp ? '#3498db' : '#7f8c8d',
                cursor: 'pointer',
                padding: 4
            }}
        >
            <Info size={18} />
        </button>
      </div>

      {/* Help Panel */}
      {showHelp && (
        <div style={{
            position: 'absolute',
            bottom: 80,
            background: 'rgba(0,0,0,0.95)',
            border: '1px solid #34495e',
            padding: '20px',
            borderRadius: '12px',
            width: 320,
            color: '#fff',
            boxShadow: '0 12px 48px rgba(0,0,0,0.7)',
            backdropFilter: 'blur(12px)'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                <h3 style={{ fontSize: 12, margin: 0, letterSpacing: 2 }}>ENGINEERING GUIDE</h3>
                <X size={16} onClick={() => setShowHelp(false)} style={{ cursor: 'pointer' }}/>
            </div>
            <div style={{ fontSize: 11, lineHeight: '1.6', color: '#bdc3c7' }}>
                <p><b>1. DESIGN:</b> Use the NODE and BEAM tools. Snap to grid for precision.</p>
                <p><b>2. LOADS:</b> Use the FORCE tool to apply weight to specific nodes.</p>
                <p><b>3. CONSTRAINTS:</b> Select a node and set it as FIXED to ground it.</p>
                <p><b>4. ANALYSIS:</b> Switch to SIMULATE. Use STEP for frame-by-frame debugging.</p>
                <p><b>5. INSPECTION:</b> Click any object during simulation to see real-time Stress & Strain.</p>
            </div>
        </div>
      )}
    </div>
  );
};

const ToolButton = ({ active, onClick, icon, label }) => (
    <button 
        onClick={onClick}
        style={{
            background: active ? '#2980b9' : 'transparent',
            color: active ? '#fff' : '#7f8c8d',
            border: 'none',
            padding: '8px 12px',
            borderRadius: 6,
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
            transition: '0.2s',
            minWidth: 50
        }}
    >
        {icon}
        <span style={{ fontSize: 8, fontWeight: 800 }}>{label}</span>
    </button>
);
