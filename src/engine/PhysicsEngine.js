import * as THREE from 'three';

export class PhysicsEngine {
  constructor() {
    this.nodes = [];
    this.beams = [];
    this.gravity = new THREE.Vector3(0, -9.81, 0);
    this.isGravityEnabled = true;
    this.timeScale = 1.0;
    this.subSteps = 15; // Increased for engineering stability
    this.damping = 0.98; // Global velocity damping
  }

  addNode(x, y, z, constraint = 'free') {
    const node = {
      id: Math.random().toString(36).substr(2, 9),
      pos: new THREE.Vector3(x, y, z),
      oldPos: new THREE.Vector3(x, y, z),
      initialPos: new THREE.Vector3(x, y, z),
      externalForce: new THREE.Vector3(0, 0, 0),
      constraint,
      mass: 1.0,
      velocity: new THREE.Vector3(0, 0, 0)
    };
    this.nodes.push(node);
    return node;
  }

  addBeam(nodeA, nodeB, material) {
    const beam = {
      id: Math.random().toString(36).substr(2, 9),
      nodeA,
      nodeB,
      restLength: nodeA.pos.distanceTo(nodeB.pos),
      material,
      stiffness: material.stiffness,
      stress: 0,
      strain: 0,
      broken: false,
      failureTimer: 0, // 0 = ok, >0 = failing
      failureState: 'ok' // 'ok', 'failing', 'broken'
    };
    this.beams.push(beam);
    return beam;
  }

  clear() {
    this.nodes = [];
    this.beams = [];
  }

  update(dt) {
    if (dt === 0) return;
    const scaledDt = dt * this.timeScale;
    const subDt = scaledDt / this.subSteps;
    const subDtSq = subDt * subDt;

    for (let s = 0; s < this.subSteps; s++) {
      // 1. Force Integration (Verlet)
      this.nodes.forEach(node => {
        if (node.constraint === 'fixed' || node.constraint === 'hinge') {
            node.oldPos.copy(node.pos);
            node.velocity.set(0, 0, 0);
            return;
        }

        const acc = new THREE.Vector3(0, 0, 0);
        acc.add(node.externalForce.clone().divideScalar(node.mass));
        if (this.isGravityEnabled) acc.add(this.gravity);

        // Verlet: pos = pos + (pos - oldPos) + acc * dt^2
        const velocity = node.pos.clone().sub(node.oldPos).multiplyScalar(this.damping);
        node.oldPos.copy(node.pos);
        node.pos.add(velocity);
        node.pos.add(acc.multiplyScalar(subDtSq));
        
        // Update helper velocity for inspection
        node.velocity.copy(velocity).divideScalar(subDt);
      });

      // 2. Constraint Solving (Beams)
      this.beams.forEach(beam => {
        if (beam.failureState === 'broken') return;

        const nodeA = beam.nodeA;
        const nodeB = beam.nodeB;

        const delta = nodeB.pos.clone().sub(nodeA.pos);
        const currentLength = delta.length();
        if (currentLength === 0) return;

        const diff = (currentLength - beam.restLength) / currentLength;
        const correction = delta.multiplyScalar(diff * beam.stiffness * 0.5);

        if (nodeA.constraint === 'free') nodeA.pos.add(correction);
        if (nodeB.constraint === 'free') nodeB.pos.sub(correction);

        // Calculate Stress & Strain
        beam.strain = (currentLength - beam.restLength) / beam.restLength;
        beam.stress = Math.abs(beam.strain) * beam.stiffness * 10000;

        // 3. Failure System (Explainable)
        if (beam.stress > beam.material.strength && beam.failureState === 'ok') {
            beam.failureState = 'failing';
            beam.failureTimer = 0.5; // 0.5 seconds delay before snapping
        }

        if (beam.failureState === 'failing') {
            beam.failureTimer -= subDt;
            if (beam.failureTimer <= 0) {
                beam.failureState = 'broken';
                beam.broken = true;
            }
        }
      });

      // 4. Ground Collision
      this.nodes.forEach(node => {
          if (node.pos.y < 0) {
              node.pos.y = 0;
              if (node.oldPos.y < 0) node.oldPos.y = 0;
          }
      });
    }
  }

  reset() {
    this.nodes.forEach(node => {
      node.pos.copy(node.initialPos);
      node.oldPos.copy(node.initialPos);
      node.velocity.set(0, 0, 0);
    });
    this.beams.forEach(beam => {
      beam.broken = false;
      beam.failureState = 'ok';
      beam.failureTimer = 0;
      beam.stress = 0;
      beam.strain = 0;
    });
  }
}
