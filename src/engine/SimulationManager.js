import { PhysicsEngine } from './PhysicsEngine';
import { MATERIALS } from '../data/materials';

export class SimulationManager {
  constructor(onUpdate) {
    this.engine = new PhysicsEngine();
    this.onUpdate = onUpdate;
    this.isRunning = false;
    this.mode = 'BUILD'; 
    this.lastTime = 0;
    this.frameId = null;
    this.simulatedTime = 0;
    this.timeScale = 1.0;
    
    this.buildSnapshot = null;
  }

  // --- Simulation Control ---

  setMode(newMode) {
    if (this.mode === newMode) return;
    
    if (newMode === 'SIMULATE') {
        this.saveBuildSnapshot();
        this.simulatedTime = 0;
        this.engine.nodes.forEach(n => {
            n.initialPos.copy(n.pos);
            n.oldPos.copy(n.pos);
        });
    } else {
        this.pause();
        this.restoreBuildSnapshot();
    }
    
    this.mode = newMode;
    if (this.onUpdate) this.onUpdate();
  }

  setTimeScale(scale) {
    this.timeScale = scale;
    this.engine.timeScale = scale;
  }

  step() {
    if (this.mode !== 'SIMULATE') return;
    const dt = 1/60; // Fixed step size
    this.engine.update(dt);
    this.simulatedTime += dt;
    if (this.onUpdate) this.onUpdate();
  }

  start() {
    if (this.mode !== 'SIMULATE') return;
    this.isRunning = true;
    this.lastTime = performance.now();
    this.loop();
  }

  pause() {
    this.isRunning = false;
    if (this.frameId) cancelAnimationFrame(this.frameId);
  }

  reset() {
    this.engine.reset();
    this.simulatedTime = 0;
    if (this.onUpdate) this.onUpdate();
  }

  loop() {
    if (!this.isRunning || this.mode !== 'SIMULATE') return;

    const now = performance.now();
    const dt = (now - this.lastTime) / 1000;
    this.lastTime = now;

    // Simulation step
    const step = Math.min(dt, 0.032); 
    this.engine.update(step);
    this.simulatedTime += step * this.timeScale;

    if (this.onUpdate) this.onUpdate();
    this.frameId = requestAnimationFrame(() => this.loop());
  }

  // --- CAD Operations (Modified for precision) ---

  addNode(x, y, z) {
    const exists = this.engine.nodes.find(n => 
        Math.abs(n.pos.x - x) < 0.01 && 
        Math.abs(n.pos.y - y) < 0.01 && 
        Math.abs(n.pos.z - z) < 0.01
    );
    if (exists) return exists;

    const node = this.engine.addNode(x, y, z);
    if (this.onUpdate) this.onUpdate();
    return node;
  }

  addBeam(nodeAId, nodeBId, material = MATERIALS.STEEL) {
    if (nodeAId === nodeBId) return null;
    const nodeA = this.engine.nodes.find(n => n.id === nodeAId);
    const nodeB = this.engine.nodes.find(n => n.id === nodeBId);
    if (!nodeA || !nodeB) return null;
    
    const exists = this.engine.beams.find(b => 
        (b.nodeA.id === nodeA.id && b.nodeB.id === nodeB.id) ||
        (b.nodeA.id === nodeB.id && b.nodeB.id === nodeA.id)
    );
    if (exists) return exists;

    const beam = this.engine.addBeam(nodeA, nodeB, material);
    if (this.onUpdate) this.onUpdate();
    return beam;
  }

  updateNode(id, props) {
    const node = this.engine.nodes.find(n => n.id === id);
    if (!node) return;
    
    if (props.pos) {
        node.pos.copy(props.pos);
        node.oldPos.copy(props.pos);
        node.initialPos.copy(props.pos);
    }
    if (props.constraint) node.constraint = props.constraint;
    if (props.externalForce) node.externalForce.copy(props.externalForce);
    
    if (this.onUpdate) this.onUpdate();
  }

  saveBuildSnapshot() {
    this.buildSnapshot = {
        nodes: this.engine.nodes.map(n => ({ ...n, pos: n.pos.clone(), oldPos: n.oldPos.clone(), externalForce: n.externalForce.clone() })),
        beams: this.engine.beams.map(b => ({ ...b, broken: false, stress: 0, failureState: 'ok' }))
    };
  }

  restoreBuildSnapshot() {
    if (!this.buildSnapshot) return;
    this.engine.nodes.forEach(n => {
        const snap = this.buildSnapshot.nodes.find(sn => sn.id === n.id);
        if (snap) {
            n.pos.copy(snap.pos);
            n.oldPos.copy(snap.pos);
            n.externalForce.copy(snap.externalForce);
        }
    });
    this.engine.beams.forEach(b => {
        b.broken = false;
        b.failureState = 'ok';
        b.stress = 0;
    });
    if (this.onUpdate) this.onUpdate();
  }

  getStats() {
    const activeBeams = this.engine.beams.filter(b => !b.broken);
    const maxStress = activeBeams.length > 0 ? Math.max(...activeBeams.map(b => b.stress)) : 0;
    
    return {
      nodeCount: this.engine.nodes.length,
      beamCount: this.engine.beams.length,
      maxStress,
      brokenCount: this.engine.beams.filter(b => b.broken).length,
      simulatedTime: this.simulatedTime
    };
  }
}
