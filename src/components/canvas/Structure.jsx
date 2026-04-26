import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const DISPLACEMENT_SCALE = 1.8; // Exaggerate deformation for readability

const getVisualPosition = (node, mode) => {
    if (mode !== 'SIMULATE') return node.pos;
    // Exaggerated displacement: initial + (current - initial) * scale
    const displacement = node.pos.clone().sub(node.initialPos);
    return node.initialPos.clone().add(displacement.multiplyScalar(DISPLACEMENT_SCALE));
};

const Beam = ({ beam, mode, isSelected, isHovered }) => {
  const meshRef = useRef();

  useFrame((state) => {
    if (!meshRef.current) return;

    const { nodeA, nodeB, broken, stress, material, failureState } = beam;
    if (broken || failureState === 'broken') {
        meshRef.current.visible = false;
        return;
    }
    meshRef.current.visible = true;

    const posA = getVisualPosition(nodeA, mode);
    const posB = getVisualPosition(nodeB, mode);
    
    const direction = new THREE.Vector3().subVectors(posB, posA);
    const length = direction.length();
    const center = new THREE.Vector3().addVectors(posA, posB).multiplyScalar(0.5);

    meshRef.current.position.copy(center);
    meshRef.current.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize());
    
    // Thickness Logic
    const stressRatio = Math.min(stress / material.strength, 1.5);
    let baseThickness = isSelected ? 0.22 : (isHovered ? 0.15 : 0.08);
    const thickness = baseThickness + (stressRatio * 0.25);
    meshRef.current.scale.set(thickness, length, thickness);

    // Stress Coloring & Failure Flicker
    let color = new THREE.Color(isSelected ? '#3498db' : (isHovered ? '#5dade2' : '#ecf0f1'));
    
    if (mode === 'SIMULATE') {
        const t = Math.min(stressRatio, 1);
        // Gradient: Blue -> Yellow -> Red
        if (t < 0.5) {
            color.set('#3498db').lerp(new THREE.Color('#f1c40f'), t * 2);
        } else {
            color.set('#f1c40f').lerp(new THREE.Color('#e74c3c'), (t - 0.5) * 2);
        }

        // Failure State Feedback
        if (failureState === 'failing') {
            const flicker = Math.sin(state.clock.elapsedTime * 30) * 0.5 + 0.5;
            color.lerp(new THREE.Color('#ff0000'), flicker);
        }
    }
    
    meshRef.current.material.color.copy(color);
    
    // Pulse effect for high stress
    const pulse = mode === 'SIMULATE' && stressRatio > 0.8 ? Math.sin(state.clock.elapsedTime * 10) * 0.2 + 0.8 : 1.0;
    meshRef.current.material.emissive.copy(color).multiplyScalar(isSelected ? 0.8 : (mode === 'SIMULATE' ? stressRatio * 0.5 * pulse : (isHovered ? 0.3 : 0)));
  });

  return (
    <mesh ref={meshRef} userData={{ id: beam.id, type: 'beam' }} castShadow receiveShadow>
      <cylinderGeometry args={[1, 1, 1, 8]} />
      <meshStandardMaterial metalness={0.7} roughness={0.3} />
    </mesh>
  );
};

const Node = ({ node, mode, isSelected, isHovered }) => {
  const meshRef = useRef();
  const arrowRef = useRef();

  useFrame(() => {
    if (!meshRef.current) return;
    meshRef.current.position.copy(getVisualPosition(node, mode));

    if (arrowRef.current) {
        const forceMag = node.externalForce.length();
        if (forceMag > 0.1) {
            arrowRef.current.visible = true;
            arrowRef.current.setDirection(node.externalForce.clone().normalize());
            arrowRef.current.setLength(forceMag * 0.08, 0.4, 0.15);
        } else {
            arrowRef.current.visible = false;
        }
    }
  });

  const baseColor = node.constraint === 'fixed' ? '#e67e22' : (node.constraint === 'hinge' ? '#f1c40f' : '#bdc3c7');
  const color = isSelected ? '#3498db' : (isHovered ? '#5dade2' : baseColor);

  return (
    <group>
        <mesh ref={meshRef} userData={{ id: node.id, type: 'node' }} castShadow>
            {node.constraint === 'fixed' ? (
                <boxGeometry args={[isSelected || isHovered ? 0.6 : 0.5, isSelected || isHovered ? 0.6 : 0.5, isSelected || isHovered ? 0.6 : 0.5]} />
            ) : (
                <sphereGeometry args={[isSelected ? 0.35 : (isHovered ? 0.28 : 0.2), 16, 16]} />
            )}
            <meshStandardMaterial 
                color={color} 
                metalness={0.8} 
                emissive={color} 
                emissiveIntensity={isSelected ? 0.8 : (isHovered ? 0.4 : 0)} 
            />
        </mesh>
        
        {/* Force Visualizer (Only visible if external force applied) */}
        <primitive 
            object={new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 0), 1, 0xff3e3e)} 
            ref={arrowRef}
            visible={false}
        />
    </group>
  );
};

export const Structure = ({ engine, mode, selection, hoveredId }) => {
  return (
    <group>
      {engine.beams.map((beam) => (
        <Beam key={beam.id} beam={beam} mode={mode} isSelected={selection?.id === beam.id} isHovered={hoveredId === beam.id} />
      ))}
      {engine.nodes.map((node) => (
        <Node key={node.id} node={node} mode={mode} isSelected={selection?.id === node.id} isHovered={hoveredId === node.id} />
      ))}
    </group>
  );
};
