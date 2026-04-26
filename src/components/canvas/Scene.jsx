import React, { useRef, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, Sky, Grid } from '@react-three/drei';
import * as THREE from 'three';
import { Structure } from './Structure';
import { CADController } from './CADController';
import { ContextPanel } from '../ui/ContextPanel';

const CameraController = ({ selectedId, engine }) => {
    const { camera, controls } = useThree();
    
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key.toLowerCase() === 'f' && selectedId && controls) {
                const node = engine.nodes.find(n => n.id === selectedId);
                const beam = engine.beams.find(b => b.id === selectedId);
                let target = new THREE.Vector3();
                
                if (node) target.copy(node.pos);
                else if (beam) target.addVectors(beam.nodeA.pos, beam.nodeB.pos).multiplyScalar(0.5);
                
                controls.setTarget(target.x, target.y, target.z, true);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedId, engine, controls]);

    return null;
};

export const Scene = ({ 
  engine, 
  mode, 
  selection, 
  hoveredId,
  onSelect, 
  onHover,
  simulationManager, 
  activeTool, 
  snapToGrid,
  onBeamStartChange
}) => {
  return (
    <div style={{ width: '100%', height: '100%', background: '#0a0a0a' }}>
      <Canvas shadows dpr={[1, 2]} gl={{ antialias: true }}>
        <PerspectiveCamera makeDefault position={[12, 12, 12]} fov={40} />
        
        {/* Improved Controls */}
        <OrbitControls 
            makeDefault 
            minPolarAngle={0} 
            maxPolarAngle={Math.PI / 1.8} 
            enabled={!selection || activeTool !== 'SELECT'} 
            enableDamping
            dampingFactor={0.06}
            rotateSpeed={0.8}
            zoomSpeed={1.2}
            mouseButtons={{
                LEFT: activeTool === 'SELECT' ? null : THREE.MOUSE.ROTATE,
                MIDDLE: THREE.MOUSE.PAN,
                RIGHT: THREE.MOUSE.ROTATE
            }}
        />

        <CameraController selectedId={selection?.id} engine={engine} />
        
        <Sky sunPosition={[100, 20, 100]} />
        <ambientLight intensity={0.5} />
        <directionalLight 
            position={[10, 20, 10]} 
            intensity={1.2} 
            castShadow 
            shadow-mapSize={[2048, 2048]}
        />

        {/* Engineering Grid */}
        <Grid 
            infiniteGrid 
            fadeDistance={60} 
            fadeStrength={5} 
            cellSize={1} 
            sectionSize={5} 
            sectionColor="#34495e" 
            cellColor="#1a2a3a" 
        />

        <Structure engine={engine} mode={mode} selection={selection} hoveredId={hoveredId} />

        <CADController 
            engine={engine} 
            mode={mode} 
            onSelect={onSelect} 
            onHover={onHover}
            selectedId={selection?.id} 
            simulationManager={simulationManager} 
            activeTool={activeTool}
            snapToGrid={snapToGrid}
            onBeamStartChange={onBeamStartChange}
        />

        <ContextPanel 
            selection={selection} 
            simulationManager={simulationManager} 
            mode={mode}
        />

        <Environment preset="city" />
      </Canvas>
    </div>
  );
};
