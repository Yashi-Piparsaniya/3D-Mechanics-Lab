/** Preset configurations for each module */

export const BEAM_PRESETS = {
  bridge: {
    label: 'Bridge Beam (SS)',
    L: 20, E_GPa: 200, I: 0.0004, y: 0.3, failureStress_MPa: 250,
    supportType: 'simply_supported',
    pointLoads: [{ id: 1, x: 10, P: 500000 }],
    udls: [{ id: 1, a: 0, b: 20, w: 15000 }]
  },
  cantilever: {
    label: 'Cantilever Shelf',
    L: 3, E_GPa: 200, I: 8.33e-6, y: 0.1, failureStress_MPa: 250,
    supportType: 'cantilever',
    pointLoads: [{ id: 1, x: 3, P: 5000 }],
    udls: []
  },
  fixed: {
    label: 'Fixed-Fixed Floor Beam',
    L: 8, E_GPa: 200, I: 0.0001, y: 0.15, failureStress_MPa: 250,
    supportType: 'fixed_fixed',
    pointLoads: [{ id: 1, x: 4, P: 100000 }],
    udls: [{ id: 1, a: 0, b: 8, w: 20000 }]
  }
};

export const BUCKLING_PRESETS = {
  steel_column: {
    label: 'Steel Building Column',
    L: 5, E_GPa: 200, I: 8.33e-6, A: 0.01,
    endCondition: 'fixed_pinned', P_applied_kN: 500
  },
  slender_strut: {
    label: 'Slender Steel Strut',
    L: 3, E_GPa: 200, I: 1e-7, A: 0.001,
    endCondition: 'pinned_pinned', P_applied_kN: 20
  },
  flagpole: {
    label: 'Flagpole / Mast',
    L: 10, E_GPa: 70, I: 5e-6, A: 0.005,
    endCondition: 'fixed_free', P_applied_kN: 50
  }
};

export const COMBINED_PRESETS = {
  eccentricColumn: {
    label: 'Eccentric Column Load',
    P_kN: 200, M_kNm: 20, A: 0.01, I: 8.33e-6, y: 0.1, failureStress_MPa: 250
  },
  frameBeam: {
    label: 'Frame Member',
    P_kN: 50, M_kNm: 30, A: 0.005, I: 5e-6, y: 0.08, failureStress_MPa: 250
  }
};
