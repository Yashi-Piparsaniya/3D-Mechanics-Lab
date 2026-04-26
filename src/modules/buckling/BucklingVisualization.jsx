import React, { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

function ColumnMesh({ L, buckled, FoS }) {
  const meshRef = useRef();
  const t = useRef(0);
  const N = 40;
  const r = 0.12;
  const isBuckling = FoS < 1;
  const isWarning = FoS < 3 && FoS >= 1;
  const color = isBuckling ? '#ef4444' : isWarning ? '#f59e0b' : '#10b981';

  useFrame((_, delta) => { t.current += delta * (isBuckling ? 1.5 : 0.3); });

  // Build column points
  const points = Array.from({ length: N + 1 }, (_, i) => {
    const y = (i / N) * L - L / 2;
    let x = 0;
    if (buckled) {
      const amp = isBuckling ? 0.4 : 0.05;
      x = amp * Math.sin(Math.PI * (i / N));
    }
    return new THREE.Vector3(x, y, 0);
  });

  const curve = new THREE.CatmullRomCurve3(points);
  return (
    <mesh>
      <tubeGeometry args={[curve, 30, r, 8, false]} />
      <meshStandardMaterial color={color} roughness={0.3} metalness={0.7} />
    </mesh>
  );
}

function EndCondSymbol({ y, type, L }) {
  const yp = y === 'top' ? L / 2 + 0.1 : -L / 2 - 0.1;
  if (type === 'fixed') {
    return (
      <group position={[0, yp, 0]}>
        <mesh>
          <boxGeometry args={[0.6, 0.15, 0.4]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
        {[-0.2, 0, 0.2].map((x, i) => (
          <mesh key={i} position={[x, y === 'top' ? 0.15 : -0.15, 0]}>
            <coneGeometry args={[0.04, 0.18, 6]} rotation={y === 'top' ? undefined : [Math.PI, 0, 0]} />
            <meshStandardMaterial color="#374151" />
          </mesh>
        ))}
      </group>
    );
  }
  return (
    <group position={[0, yp, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <coneGeometry args={[0.18, 0.25, 3]} />
        <meshStandardMaterial color="#64748b" />
      </mesh>
    </group>
  );
}

function LoadArrow({ L, magnitude }) {
  if (!magnitude) return null;
  const yTop = L / 2 + 1.2;
  return (
    <group position={[0, yTop, 0]}>
      <mesh rotation={[0, 0, 0]}>
        <coneGeometry args={[0.1, 0.3, 8]} />
        <meshStandardMaterial color="#f59e0b" />
      </mesh>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.5, 8]} />
        <meshStandardMaterial color="#f59e0b" />
      </mesh>
    </group>
  );
}

function ColumnScene({ params, results }) {
  const { L, endCondition, P_applied_kN } = params;
  const buckled = results ? results.FoS < 3 : false;
  const FoS = results?.FoS ?? Infinity;

  const topType = endCondition === 'fixed_free' ? 'free' : endCondition === 'pinned_pinned' || endCondition === 'fixed_pinned' ? 'pin' : 'fixed';
  const botType = endCondition === 'fixed_free' || endCondition === 'fixed_pinned' || endCondition === 'fixed_fixed' ? 'fixed' : 'pin';

  return (
    <>
      <ambientLight intensity={0.8} />
      <directionalLight position={[5, 10, 5]} intensity={0.8} />
      <pointLight position={[3, 0, 4]} intensity={0.2} color="#2563eb" />
      <gridHelper args={[10, 10, '#cbd5e1', '#e2e8f0']} position={[0, -L / 2 - 0.3, 0]} />
      <ColumnMesh L={L} buckled={buckled} FoS={FoS} />
      <EndCondSymbol y="top" type={topType} L={L} />
      <EndCondSymbol y="bottom" type={botType} L={L} />
      <LoadArrow L={L} magnitude={P_applied_kN} />
      <OrbitControls enablePan={true} enableZoom={true} />
    </>
  );
}

export default function BucklingVisualization({ params, results }) {
  const isBuckling = results?.FoS < 1;
  const isWarning = results?.FoS < 3 && results?.FoS >= 1;
  return (
    <div className="canvas-panel">
      <div className="canvas-toolbar">
        <span className="canvas-label">3D Column Visualization</span>
        <span style={{ marginLeft: 'auto', fontSize: 11 }}>
          {isBuckling
            ? <span style={{ color: 'var(--danger)', fontWeight: 700 }}>⚠ Buckling Condition</span>
            : isWarning
              ? <span style={{ color: 'var(--warning)', fontWeight: 700 }}>⚠ Low Safety Margin</span>
              : <span style={{ color: 'var(--success)', fontWeight: 700 }}>✓ Column Safe</span>
          }
        </span>
      </div>
      <div className="canvas-body">
        <Canvas camera={{ position: [params.L * 0.6, 0, params.L * 0.8], fov: 45 }} style={{ background: '#f1f5f9' }}>
          <ColumnScene params={params} results={results} />
        </Canvas>
      </div>
    </div>
  );
}
