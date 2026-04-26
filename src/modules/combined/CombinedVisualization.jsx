import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

function CrossSection({ results, height = 2, width = 1 }) {
  if (!results) return null;
  const { sigma_max, sigma_min, neutralAxisPos } = results;
  const N = 20;
  // Build colored cross-section rectangles
  const strips = Array.from({ length: N }, (_, i) => {
    const t = i / N;
    const stress = sigma_min + t * (sigma_max - sigma_min); // bottom to top
    const normalized = (stress - sigma_min) / (sigma_max - sigma_min + 1e-10);
    // Color: blue (compression) → green → red (tension)
    const r = Math.min(1, normalized * 2);
    const g = normalized < 0.5 ? normalized * 2 : 2 - normalized * 2;
    const b = Math.max(0, 1 - normalized * 2);
    const yPos = (t + 0.5 / N) * height - height / 2;
    return { yPos, r, g, b, stress, t };
  });

  const naY = neutralAxisPos * height - height / 2;

  return (
    <group>
      {strips.map((s, i) => (
        <mesh key={i} position={[0, s.yPos, 0]}>
          <boxGeometry args={[width, height / N - 0.01, 0.4]} />
          <meshStandardMaterial color={new THREE.Color(s.r, s.g, s.b)} />
        </mesh>
      ))}
      {/* Neutral axis line */}
      <mesh position={[0, naY, 0]}>
        <boxGeometry args={[width + 0.3, 0.03, 0.5]} />
        <meshStandardMaterial color="#ffffff" opacity={0.7} transparent />
      </mesh>
      {/* Load arrows */}
      <group position={[0, height / 2 + 0.8, 0]}>
        <mesh rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.1, 0.3, 8]} />
          <meshStandardMaterial color="#f59e0b" />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.4, 8]} />
          <meshStandardMaterial color="#f59e0b" />
        </mesh>
      </group>
    </group>
  );
}

function CombinedScene({ params, results }) {
  return (
    <>
      <ambientLight intensity={0.8} />
      <directionalLight position={[5, 5, 5]} intensity={0.8} />
      <pointLight position={[-3, 3, 3]} intensity={0.2} color="#2563eb" />
      <CrossSection results={results} />
      <OrbitControls enablePan={true} enableZoom={true} />
      <gridHelper args={[10, 10, '#cbd5e1', '#e2e8f0']} position={[0, -1.5, 0]} />
    </>
  );
}

export default function CombinedVisualization({ params, results }) {
  return (
    <div className="canvas-panel">
      <div className="canvas-toolbar">
        <span className="canvas-label">Cross-Section Stress Distribution</span>
        <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text-muted)' }}>
          White line = Neutral Axis · Blue = Compression · Red = Tension
        </span>
      </div>
      <div className="canvas-body">
        <Canvas camera={{ position: [2, 0, 5], fov: 45 }} style={{ background: '#f1f5f9' }}>
          <CombinedScene params={params} results={results} />
        </Canvas>
        {results && (
          <div className="canvas-legend">
            <div className="canvas-legend-title">Extreme Fibre Stresses</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Top σ_max</span>
                <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: results.sigma_max > 0 ? 'var(--danger)' : 'var(--accent)', fontWeight: 600 }}>
                  {(results.sigma_max / 1e6).toFixed(2)} MPa
                </span>
              </div>
              <div style={{ height: 1, background: 'var(--border)' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Bot σ_min</span>
                <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: results.sigma_min < 0 ? 'var(--accent)' : 'var(--danger)', fontWeight: 600 }}>
                  {(results.sigma_min / 1e6).toFixed(2)} MPa
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
