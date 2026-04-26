import React, { useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';

// ── Beam mesh with stress vertex colors ───────────────────────────────────
function BeamMesh({ L, stressValues }) {
  const meshRef = useRef();
  const geo = new THREE.BoxGeometry(L, 0.3, 0.3, Math.max(1, stressValues?.length - 1 || 1), 1, 1);

  // Apply stress colors along beam length
  useEffect(() => {
    if (!meshRef.current || !stressValues?.length) return;
    const geo = meshRef.current.geometry;
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const maxS = Math.max(...stressValues.map(Math.abs), 1);
    for (let i = 0; i < pos.count; i++) {
      const xNorm = (pos.getX(i) + L / 2) / L;
      const idx = Math.min(Math.floor(xNorm * (stressValues.length - 1)), stressValues.length - 1);
      const t = Math.abs(stressValues[idx]) / maxS;
      // Blue (low) → green → yellow → red (high)
      const r = Math.min(1, t * 2);
      const g = t < 0.5 ? t * 2 : 2 - t * 2;
      const b = Math.max(0, 1 - t * 2);
      colors[i * 3] = r; colors[i * 3 + 1] = g; colors[i * 3 + 2] = b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.attributes.color.needsUpdate = true;
  }, [stressValues, L]);

  return (
    <mesh ref={meshRef} position={[0, 0, 0]}>
      <boxGeometry args={[L, 0.3, 0.3, Math.max(1, (stressValues?.length || 2) - 1), 1, 1]} />
      <meshStandardMaterial vertexColors={!!stressValues?.length} color={stressValues?.length ? undefined : '#3b82f6'} />
    </mesh>
  );
}

// ── Load arrow ────────────────────────────────────────────────────────────
function LoadArrow({ x, L, magnitude, color = '#f59e0b' }) {
  const xPos = x - L / 2;
  const scale = Math.max(0.5, Math.min(3, Math.abs(magnitude) / 50000));
  return (
    <group position={[xPos, 0.8, 0]}>
      <mesh position={[0, scale * 0.4, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.08, 0.25, 8]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 0.15 + scale * 0.4, 0]}>
        <cylinderGeometry args={[0.03, 0.03, scale * 0.8, 8]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );
}

// ── UDL visual ────────────────────────────────────────────────────────────
function UDLVisual({ a, b, L, color = '#8b5cf6' }) {
  const width = b - a;
  const cx = (a + b) / 2 - L / 2;
  const n = Math.max(2, Math.round(width * 3));
  return (
    <group>
      <mesh position={[cx, 1.1, 0]}>
        <boxGeometry args={[width, 0.04, 0.04]} />
        <meshStandardMaterial color={color} opacity={0.8} transparent />
      </mesh>
      {Array.from({ length: n }, (_, i) => {
        const xLocal = a + (i / (n - 1)) * width - L / 2;
        return (
          <group key={i} position={[xLocal, 0.9, 0]}>
            <mesh position={[0, 0, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.05, 0.18, 6]} />
              <meshStandardMaterial color={color} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

// ── Support symbols ────────────────────────────────────────────────────────
function Support({ x, L, type }) {
  const xPos = x - L / 2;
  if (type === 'pin' || type === 'roller') {
    return (
      <group position={[xPos, -0.3, 0]}>
        <mesh>
          <coneGeometry args={[0.18, 0.3, 3]} />
          <meshStandardMaterial color="#64748b" />
        </mesh>
        {type === 'roller' && (
          <mesh position={[0, -0.22, 0]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshStandardMaterial color="#64748b" />
          </mesh>
        )}
      </group>
    );
  }
  // Fixed wall
  return (
    <group position={[xPos, 0, 0]}>
      <mesh position={[-0.15, 0, 0]}>
        <boxGeometry args={[0.08, 0.8, 0.4]} />
        <meshStandardMaterial color="#475569" />
      </mesh>
      {[...Array(4)].map((_, i) => (
        <mesh key={i} position={[-0.28, -0.3 + i * 0.2, 0]} rotation={[0, 0, -Math.PI / 4]}>
          <cylinderGeometry args={[0.02, 0.02, 0.25, 4]} />
          <meshStandardMaterial color="#374151" />
        </mesh>
      ))}
    </group>
  );
}

// ── Deflection curve ───────────────────────────────────────────────────────
function DeflectionCurve({ deflection, L, maxDeflection }) {
  const scale = maxDeflection > 0 ? Math.min(2.0, 1.0 / maxDeflection) : 1;
  const points = deflection.map(p => new THREE.Vector3(p.x - L / 2, -p.delta * scale, 0));
  const curve = new THREE.CatmullRomCurve3(points);
  const tubePoints = curve.getPoints(200);
  const geo = new THREE.BufferGeometry().setFromPoints(tubePoints);
  return (
    <line geometry={geo}>
      <lineBasicMaterial color="#10b981" linewidth={2} />
    </line>
  );
}

// ── Ground plane ───────────────────────────────────────────────────────────
function Ground() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]} receiveShadow>
      <planeGeometry args={[100, 100]} />
      <meshStandardMaterial color="#0a0f1e" />
    </mesh>
  );
}

// ── Grid ───────────────────────────────────────────────────────────────────
function Grid({ L }) {
  return <gridHelper args={[Math.max(20, L * 1.5), 20, '#cbd5e1', '#e2e8f0']} position={[0, -0.9, 0]} />;
}

// ── Scene ──────────────────────────────────────────────────────────────────
function BeamScene({ params, results, showDeflection, showStress }) {
  const { L, pointLoads, udls, supportType } = params;
  const stressValues = showStress && results ? results.bmd.map(p => p.M * params.y / params.I) : [];

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 20, 10]} intensity={1} castShadow />
      <pointLight position={[0, 10, 5]} intensity={0.5} color="#3b82f6" />

      <Grid L={L} />
      <BeamMesh L={L} stressValues={stressValues} />

      {/* Supports */}
      {supportType === 'simply_supported' && (
        <>
          <Support x={0} L={L} type="pin" />
          <Support x={L} L={L} type="roller" />
        </>
      )}
      {supportType === 'cantilever' && <Support x={0} L={L} type="fixed" />}
      {supportType === 'fixed_fixed' && (
        <>
          <Support x={0} L={L} type="fixed" />
          <Support x={L} L={L} type="fixed" />
        </>
      )}

      {/* Loads */}
      {pointLoads.map(pl => (
        <LoadArrow key={pl.id} x={pl.x} L={L} magnitude={pl.P} />
      ))}
      {udls.map(udl => (
        <UDLVisual key={udl.id} a={udl.a} b={udl.b} L={L} />
      ))}

      {/* Deflection */}
      {showDeflection && results?.deflection?.length > 1 && (
        <DeflectionCurve deflection={results.deflection} L={L} maxDeflection={results.maxDeflection} />
      )}

      <OrbitControls enablePan={true} enableZoom={true} minDistance={2} maxDistance={60} />
    </>
  );
}

export default function BeamVisualization({ params, results, showDeflection, showStress }) {
  return (
    <div className="canvas-panel">
      <div className="canvas-toolbar">
        <span className="canvas-label">3D Beam Visualization</span>
        <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text-muted)' }}>
          Drag to rotate · Scroll to zoom · Right-drag to pan
        </span>
      </div>
      <div className="canvas-body">
        <Canvas
          camera={{ position: [0, 4, params.L * 0.8 || 10], fov: 45 }}
          style={{ background: '#f1f5f9' }}
          shadows
        >
          <BeamScene params={params} results={results} showDeflection={showDeflection} showStress={showStress} />
        </Canvas>
        {showStress && (
          <div className="canvas-legend">
            <div className="canvas-legend-title">Stress Heatmap</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 70, height: 8, borderRadius: 4, background: 'linear-gradient(to right, #3b82f6, #22c55e, #eab308, #ef4444)' }} />
              <span style={{ color: 'var(--text-secondary)', fontSize: 10 }}>Low → High</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
