import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useThree } from '@react-three/fiber';
import { TransformControls, Html } from '@react-three/drei';
import * as THREE from 'three';

export const CADController = ({ 
  engine, 
  mode, 
  onSelect, 
  onHover,
  selectedId, 
  simulationManager, 
  activeTool, 
  snapToGrid,
  onBeamStartChange
}) => {
  const { camera, raycaster, mouse, scene, gl } = useThree();
  const [beamStartId, setBeamStartId] = useState(null);
  const [mousePoint, setMousePoint] = useState(new THREE.Vector3());
  
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  // --- Helpers ---

  const snapValue = (val) => {
    if (!snapToGrid) return val;
    return Math.round(val);
  };

  const getMousePointOnGround = useCallback(() => {
    raycaster.setFromCamera(mouse, camera);
    const intersectPoint = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(groundPlane, intersectPoint)) {
        return new THREE.Vector3(
            snapValue(intersectPoint.x),
            snapValue(intersectPoint.y),
            snapValue(intersectPoint.z)
        );
    }
    return null;
  }, [mouse, camera, snapToGrid]);

  const getIntersectedObject = useCallback(() => {
    raycaster.setFromCamera(mouse, camera);
    const objects = [];
    scene.traverse(obj => {
        if (obj.userData?.id) objects.push(obj);
    });
    const intersects = raycaster.intersectObjects(objects);
    return intersects.length > 0 ? intersects[0] : null;
  }, [mouse, camera, scene]);

  // --- Interaction Logic ---

  const handlePointerDown = (e) => {
    if (mode !== 'BUILD') return;
    
    // Prevent interaction with UI
    if (e.target !== gl.domElement) return;

    const intersect = getIntersectedObject();
    const point = getMousePointOnGround();

    if (activeTool === 'SELECT') {
        if (intersect) {
            onSelect(intersect.object.userData.id, intersect.object.userData.type);
        } else {
            onSelect(null, null);
        }
    } else if (activeTool === 'NODE') {
        if (point && !intersect) {
            const newNode = simulationManager.addNode(point.x, point.y, point.z);
            onSelect(newNode.id, 'node');
        }
    } else if (activeTool === 'BEAM') {
        if (intersect && intersect.object.userData.type === 'node') {
            const nodeId = intersect.object.userData.id;
            if (!beamStartId) {
                setBeamStartId(nodeId);
                onBeamStartChange(nodeId);
                onSelect(nodeId, 'node');
            } else if (nodeId !== beamStartId) {
                simulationManager.addBeam(beamStartId, nodeId);
                setBeamStartId(null);
                onBeamStartChange(null);
                onSelect(null, null);
            }
        }
        // Removed the else block that was resetting beamStartId on background click
    } else if (activeTool === 'FORCE') {
        if (intersect && intersect.object.userData.type === 'node') {
            onSelect(intersect.object.userData.id, 'node');
        }
    }
  };

  const handlePointerMove = (e) => {
    if (mode !== 'BUILD') return;
    
    const point = getMousePointOnGround();
    if (point) setMousePoint(point);

    const intersect = getIntersectedObject();
    const id = intersect?.object.userData.id || null;
    onHover(id);

    // Dynamic Cursor
    if (intersect) gl.domElement.style.cursor = 'pointer';
    else if (activeTool === 'NODE') gl.domElement.style.cursor = 'crosshair';
    else gl.domElement.style.cursor = 'default';
  };

  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointermove', handlePointerMove);
    
    const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
            setBeamStartId(null);
            onBeamStartChange(null);
            onSelect(null, null);
        }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
        canvas.removeEventListener('pointerdown', handlePointerDown);
        canvas.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('keydown', handleKeyDown);
        gl.domElement.style.cursor = 'default';
    };
  }, [mode, activeTool, beamStartId, simulationManager, gl]);

  return (
    <group>
      {/* Ghost Node & Coordinates */}
      {mode === 'BUILD' && activeTool === 'NODE' && mousePoint && (
        <group position={mousePoint}>
          <mesh>
            <sphereGeometry args={[0.2, 16, 16]} />
            <meshStandardMaterial color="#3498db" transparent opacity={0.4} />
          </mesh>
          <Html position={[0.4, 0.4, 0]} center distanceFactor={10}>
            <div style={{
                background: 'rgba(0,0,0,0.8)',
                color: '#3498db',
                padding: '4px 8px',
                borderRadius: 4,
                fontSize: 9,
                fontFamily: 'monospace',
                whiteSpace: 'nowrap',
                border: '1px solid #3498db',
                pointerEvents: 'none'
            }}>
                X: {mousePoint.x.toFixed(1)} Y: {mousePoint.y.toFixed(1)} Z: {mousePoint.z.toFixed(1)}
            </div>
          </Html>
        </group>
      )}

      {/* Beam Preview */}
      {activeTool === 'BEAM' && beamStartId && mousePoint && (
        <BeamPreview startId={beamStartId} endPoint={mousePoint} engine={engine} />
      )}

      {/* Transform Gizmo */}
      {mode === 'BUILD' && activeTool === 'SELECT' && selectedId && (
        <NodeTransformHandler 
          selectedId={selectedId} 
          engine={engine} 
          simulationManager={simulationManager} 
          snapToGrid={snapToGrid}
        />
      )}
    </group>
  );
};

const NodeTransformHandler = ({ selectedId, engine, simulationManager, snapToGrid }) => {
    const node = engine.nodes.find(n => n.id === selectedId);
    if (!node) return null;

    return (
        <TransformControls 
            position={[node.pos.x, node.pos.y, node.pos.z]}
            mode="translate"
            onObjectChange={(e) => {
                const pos = e.target.object.position;
                const snapped = new THREE.Vector3(
                    snapToGrid ? Math.round(pos.x) : pos.x,
                    snapToGrid ? Math.round(pos.y) : pos.y,
                    snapToGrid ? Math.round(pos.z) : pos.z
                );
                simulationManager.updateNode(selectedId, { 
                    pos: snapped.clone(),
                    oldPos: snapped.clone(),
                    initialPos: snapped.clone()
                });
            }}
        />
    );
};

const BeamPreview = ({ startId, endPoint, engine }) => {
    const startNode = engine.nodes.find(n => n.id === startId);
    if (!startNode) return null;
    return (
        <line>
            <bufferGeometry attach="geometry" setFromPoints={[startNode.pos, endPoint]} />
            <lineBasicMaterial attach="material" color="#f1c40f" transparent opacity={0.6} linewidth={2} />
        </line>
    );
};
