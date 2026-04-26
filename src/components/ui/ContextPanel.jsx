import React from 'react';
import { Html } from '@react-three/drei';
import { Trash2, Circle, Anchor, MapPin } from 'lucide-react';
import { MATERIALS } from '../../data/materials';
import * as THREE from 'three';

export const ContextPanel = ({ selection, simulationManager, mode }) => {
  if (!selection || !selection.id) return null;

  const { id, type } = selection;
  const isNode = type === 'node';
  const object = isNode 
    ? simulationManager.engine.nodes.find(n => n.id === id)
    : simulationManager.engine.beams.find(b => b.id === id);

  if (!object) return null;

  // Panel positioning
  const panelPos = isNode ? object.pos : new THREE.Vector3().addVectors(object.nodeA.pos, object.nodeB.pos).multiplyScalar(0.5);

  return (
    <Html position={[panelPos.x, panelPos.y + 0.8, panelPos.z]} center distanceFactor={15}>
      <div style={{
        background: 'rgba(15, 15, 15, 0.95)',
        border: '1px solid #34495e',
        padding: '12px',
        borderRadius: '8px',
        color: '#fff',
        width: 200,
        boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
        backdropFilter: 'blur(8px)',
        pointerEvents: 'auto',
        fontFamily: 'monospace'
      }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, borderBottom: '1px solid #333', pb: 8 }}>
            <span style={{ fontSize: 9, color: '#3498db', fontWeight: 800 }}>{type.toUpperCase()}</span>
            <button 
                onClick={() => isNode ? simulationManager.removeNode(id) : simulationManager.removeBeam(id)}
                style={{ background: 'transparent', border: 'none', color: '#e74c3c', cursor: 'pointer' }}
            >
                <Trash2 size={12} />
            </button>
        </div>

        {mode === 'BUILD' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {isNode ? (
                    <>
                        {/* Coordinates Box */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 4 }}>
                            <CoordinateInput label="X" value={object.pos.x} onChange={(v) => simulationManager.updateNode(id, { pos: new THREE.Vector3(v, object.pos.y, object.pos.z) })} />
                            <CoordinateInput label="Y" value={object.pos.y} onChange={(v) => simulationManager.updateNode(id, { pos: new THREE.Vector3(object.pos.x, v, object.pos.z) })} />
                            <CoordinateInput label="Z" value={object.pos.z} onChange={(v) => simulationManager.updateNode(id, { pos: new THREE.Vector3(object.pos.x, object.pos.y, v) })} />
                        </div>

                        {/* Constraints */}
                        <div style={{ display: 'flex', gap: 4 }}>
                            <ConstraintBtn active={object.constraint === 'free'} onClick={() => simulationManager.updateNode(id, { constraint: 'free' })} icon={<Circle size={14}/>} />
                            <ConstraintBtn active={object.constraint === 'fixed'} onClick={() => simulationManager.updateNode(id, { constraint: 'fixed' })} icon={<Anchor size={14}/>} />
                            <ConstraintBtn active={object.constraint === 'hinge'} onClick={() => simulationManager.updateNode(id, { constraint: 'hinge' })} icon={<MapPin size={14}/>} />
                        </div>

                        {/* Forces */}
                        <div style={{ borderTop: '1px solid #333', paddingTop: 8 }}>
                            <label style={{ fontSize: 9, color: '#3498db', fontWeight: 800, display: 'block', marginBottom: 4 }}>LOAD (N)</label>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 4 }}>
                                <CoordinateInput label="FX" value={object.externalForce.x} onChange={(v) => simulationManager.updateNode(id, { externalForce: new THREE.Vector3(v, object.externalForce.y, object.externalForce.z) })} />
                                <CoordinateInput label="FY" value={object.externalForce.y} onChange={(v) => simulationManager.updateNode(id, { externalForce: new THREE.Vector3(object.externalForce.x, v, object.externalForce.z) })} />
                                <CoordinateInput label="FZ" value={object.externalForce.z} onChange={(v) => simulationManager.updateNode(id, { externalForce: new THREE.Vector3(object.externalForce.x, object.externalForce.y, v) })} />
                            </div>
                        </div>
                    </>
                ) : (
                    <>
                        <select 
                            value={object.material.name}
                            onChange={(e) => {
                                const mat = Object.values(MATERIALS).find(m => m.name === e.target.value);
                                simulationManager.updateBeam(id, { material: mat, stiffness: mat.stiffness });
                            }}
                            style={{ background: '#000', border: '1px solid #34495e', color: '#fff', fontSize: 10, width: '100%', padding: '6px' }}
                        >
                            {Object.values(MATERIALS).map(m => <option key={m.name} value={m.name}>{m.name}</option>)}
                        </select>
                        <div>
                            <label style={{ fontSize: 8, color: '#7f8c8d' }}>STIFFNESS</label>
                            <input type="range" min="0.1" max="1" step="0.05" value={object.stiffness} onChange={(e) => simulationManager.updateBeam(id, { stiffness: parseFloat(e.target.value) })} style={{ width: '100%' }} />
                        </div>
                    </>
                )}
            </div>
        ) : (
            /* SIMULATION INSPECTION MODE */
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {isNode ? (
                    <>
                        <StatRow label="VELOCITY" value={`${object.velocity.length().toFixed(2)} m/s`} />
                        <StatRow label="EXT. FORCE" value={`${object.externalForce.length().toFixed(1)} N`} />
                    </>
                ) : (
                    <>
                        <StatRow label="STRESS" value={`${object.stress.toFixed(1)} MPa`} color={object.stress > object.material.strength * 0.8 ? '#e74c3c' : '#2ecc71'} />
                        <StatRow label="STRAIN" value={`${(object.strain * 100).toFixed(3)}%`} />
                        <StatRow label="LENGTH" value={`${object.nodeA.pos.distanceTo(object.nodeB.pos).toFixed(2)}m`} />
                    </>
                )}
            </div>
        )}
      </div>
    </Html>
  );
};

const CoordinateInput = ({ label, value, onChange }) => (
    <div>
        <label style={{ fontSize: 7, color: '#7f8c8d', display: 'block' }}>{label}</label>
        <input 
            type="number" step="0.5" value={value.toFixed(1)} 
            onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
            style={{ background: '#000', border: '1px solid #333', color: '#fff', fontSize: 9, width: '100%', padding: '2px' }}
        />
    </div>
);

const ConstraintBtn = ({ active, onClick, icon }) => (
    <button onClick={onClick} style={{ flex: 1, background: active ? '#3498db' : '#1a1a1a', border: 'none', color: '#fff', padding: '6px', cursor: 'pointer', borderRadius: '4px' }}>{icon}</button>
);

const StatRow = ({ label, value, color }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10 }}>
        <span style={{ color: '#7f8c8d' }}>{label}</span>
        <span style={{ color: color || '#fff', fontWeight: 800 }}>{value}</span>
    </div>
);
