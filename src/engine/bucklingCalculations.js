/**
 * Column / Strut Buckling Calculation Engine
 * Euler's formula: Pcr = π²EI / (KL)²
 */

export const END_CONDITIONS = {
  fixed_free:    { K: 2.0, label: 'Fixed-Free',    description: 'One end fixed, one end free (flagpole)' },
  pinned_pinned: { K: 1.0, label: 'Pinned-Pinned', description: 'Both ends pinned (ideal column)' },
  fixed_pinned:  { K: 0.7, label: 'Fixed-Pinned',  description: 'One end fixed, one end pinned' },
  fixed_fixed:   { K: 0.5, label: 'Fixed-Fixed',   description: 'Both ends fully fixed' },
};

export function solveColumnBuckling({ L, E_GPa, I, endCondition, P_applied_kN, A }) {
  const cond = END_CONDITIONS[endCondition] || END_CONDITIONS.pinned_pinned;
  const K = cond.K;
  const E_Pa = E_GPa * 1e9;
  const P_applied = P_applied_kN * 1e3;
  const Le = K * L;
  const Pcr = (Math.PI ** 2 * E_Pa * I) / (Le ** 2);
  const FoS = P_applied > 0 ? Pcr / P_applied : Infinity;
  const sigma_cr = A > 0 ? Pcr / A : 0;
  const sigma_applied = A > 0 ? P_applied / A : 0;
  let status, statusColor;
  if (FoS >= 3) { status = 'SAFE'; statusColor = '#10b981'; }
  else if (FoS >= 1) { status = 'WARNING'; statusColor = '#f59e0b'; }
  else { status = 'BUCKLING'; statusColor = '#ef4444'; }

  const steps = [
    {
      id: 1, title: 'Identify End Conditions',
      formula: `K = ${K}  (${cond.label})`,
      explanation: cond.description + '. K accounts for end restraint.',
      value: `K = ${K}`
    },
    {
      id: 2, title: 'Effective Length',
      formula: 'L_e = K · L',
      explanation: 'Distance between inflection points of the buckled shape.',
      value: `L_e = ${K} × ${L} = ${Le.toFixed(3)} m`
    },
    {
      id: 3, title: 'Euler Critical Load',
      formula: 'P_cr = π²EI / (K·L)²',
      explanation: `E = ${E_GPa} GPa, I = ${I.toExponential(3)} m⁴, L_e = ${Le.toFixed(3)} m`,
      value: `P_cr = ${(Pcr / 1000).toFixed(2)} kN`
    },
    {
      id: 4, title: 'Factor of Safety',
      formula: 'FoS = P_cr / P_applied',
      explanation: `P_applied = ${P_applied_kN} kN, P_cr = ${(Pcr / 1000).toFixed(2)} kN`,
      value: `FoS = ${FoS === Infinity ? '∞' : FoS.toFixed(2)}`
    },
    {
      id: 5, title: 'Safety Assessment',
      formula: 'FoS ≥ 3 → Safe | 1–3 → Warning | < 1 → Buckling',
      explanation: FoS >= 3 ? 'Column is safe.' : FoS >= 1 ? 'Marginal — increase section or reduce load.' : 'CRITICAL: Column will buckle!',
      value: `Status: ${status}`
    }
  ];

  return { K, Le, Pcr, FoS, status, statusColor, sigma_cr, sigma_applied, steps, condLabel: cond.label };
}
