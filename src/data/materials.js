export const MATERIALS = {
  STEEL: { stiffness: 0.9, strength: 1000, fatigueRate: 0.001, color: '#94a3b8', name: 'Industrial Steel' },
  CONCRETE: { stiffness: 0.7, strength: 500, fatigueRate: 0.005, color: '#cbd5e1', name: 'Reinforced Concrete' },
  GLASS: { stiffness: 0.95, strength: 50, fatigueRate: 0.1, color: '#e2e8f0', name: 'Brittle Glass' },
  RUBBER: { stiffness: 0.05, strength: 2000, fatigueRate: 0.0001, color: '#1e293b', name: 'Synthetic Rubber' },
  TITANIUM: { stiffness: 0.85, strength: 3000, fatigueRate: 0.0005, color: '#f8fafc', name: 'Aero Titanium' }
};

export const PRESETS = [
  {
    name: 'Simple Bridge',
    material: MATERIALS.STEEL,
    nodes: [
      { x: -5, y: 0, z: 0, fixed: true },
      { x: 5, y: 0, z: 0, fixed: true },
      { x: -2.5, y: 2, z: 0 },
      { x: 2.5, y: 2, z: 0 },
      { x: 0, y: 4, z: 0 },
    ],
    beams: [
      [0, 2], [1, 3], [2, 4], [3, 4], [2, 3], [0, 1]
    ]
  },
  {
    name: 'Suspension Bridge',
    material: MATERIALS.STEEL,
    nodes: [
      { x: -10, y: 0, z: -1, fixed: true }, { x: -10, y: 0, z: 1, fixed: true },
      { x: -10, y: 5, z: -1 }, { x: -10, y: 5, z: 1 },
      { x: -10, y: 10, z: 0 },
      { x: 10, y: 0, z: -1, fixed: true }, { x: 10, y: 0, z: 1, fixed: true },
      { x: 10, y: 5, z: -1 }, { x: 10, y: 5, z: 1 },
      { x: 10, y: 10, z: 0 },
      { x: -8, y: 0, z: 0 }, { x: -4, y: 0, z: 0 }, { x: 0, y: 0, z: 0 },
      { x: 4, y: 0, z: 0 }, { x: 8, y: 0, z: 0 },
      { x: -18, y: 0, z: 0, fixed: true }, { x: 18, y: 0, z: 0, fixed: true },
    ],
    beams: [
      [0, 2], [1, 3], [2, 4], [3, 4],
      [5, 7], [6, 8], [7, 9], [8, 9],
      [15, 4], [4, 12], [12, 9], [9, 16],
      [15, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 16],
      [10, 4], [11, 4], [12, 12], [13, 9], [14, 9]
    ]
  },
  {
    name: 'Glass Everest',
    material: MATERIALS.GLASS,
    nodes: [
        { x: -10, y: 0, z: -10, fixed: true }, { x: 10, y: 0, z: -10, fixed: true },
        { x: 10, y: 0, z: 10, fixed: true }, { x: -10, y: 0, z: 10, fixed: true },
        { x: -5, y: 5, z: -5 }, { x: 5, y: 5, z: -5 },
        { x: 5, y: 5, z: 5 }, { x: -5, y: 5, z: 5 },
        { x: 0, y: 15, z: 0 }
    ],
    beams: [
        [0, 4], [1, 5], [2, 6], [3, 7], [4, 5], [5, 6], [6, 7], [7, 4],
        [4, 8], [5, 8], [6, 8], [7, 8], [0, 1], [1, 2], [2, 3], [3, 0]
    ]
  },
  {
    name: '1000-Floor Tower',
    material: MATERIALS.CONCRETE,
    nodes: [
        { x: -2, y: 0, z: -2, fixed: true }, { x: 2, y: 0, z: -2, fixed: true },
        { x: 2, y: 0, z: 2, fixed: true }, { x: -2, y: 0, z: 2, fixed: true },
        { x: -2, y: 10, z: -2 }, { x: 2, y: 10, z: -2 },
        { x: 2, y: 10, z: 2 }, { x: -2, y: 10, z: 2 },
        { x: -2, y: 20, z: -2 }, { x: 2, y: 20, z: -2 },
        { x: 2, y: 20, z: 2 }, { x: -2, y: 20, z: 2 },
        { x: 0, y: 35, z: 0 }
    ],
    beams: [
        [0, 4], [1, 5], [2, 6], [3, 7], [4, 8], [5, 9], [6, 10], [7, 11],
        [8, 12], [9, 12], [10, 12], [11, 12],
        [4, 5], [5, 6], [6, 7], [7, 4], [8, 9], [9, 10], [10, 11], [11, 8]
    ]
  },
  {
    name: 'Rubber Bridge',
    material: MATERIALS.RUBBER,
    nodes: [
        { x: -10, y: 2, z: 0, fixed: true }, { x: 10, y: 2, z: 0, fixed: true },
        { x: -5, y: 2, z: 0 }, { x: 0, y: 2, z: 0 }, { x: 5, y: 2, z: 0 }
    ],
    beams: [
        [0, 2], [2, 3], [3, 4], [4, 1]
    ]
  }
];
