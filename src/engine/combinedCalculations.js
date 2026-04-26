/**
 * Combined Loading Calculation Engine
 * σ = P/A ± My/I (superposition of axial + bending stress)
 */

export function solveCombinedLoading({ P_kN, M_kNm, A, I, y, failureStress_MPa }) {
  const P = P_kN * 1e3;
  const M = M_kNm * 1e3;
  const failureStress = failureStress_MPa * 1e6;

  const sigma_axial = P / A;
  const sigma_bending = M * y / I;
  const sigma_max = sigma_axial + sigma_bending;
  const sigma_min = sigma_axial - sigma_bending;

  const sigma_abs_max = Math.max(Math.abs(sigma_max), Math.abs(sigma_min));
  const FoS = sigma_abs_max > 0 ? failureStress / sigma_abs_max : Infinity;

  let status, statusColor;
  if (FoS >= 3) { status = 'SAFE'; statusColor = '#10b981'; }
  else if (FoS >= 1.5) { status = 'WARNING'; statusColor = '#f59e0b'; }
  else { status = 'FAILURE RISK'; statusColor = '#ef4444'; }

  const steps = [
    {
      id: 1, title: 'Axial Stress',
      formula: 'σ_axial = P / A',
      explanation: `Direct stress due to axial load P = ${P_kN} kN over cross-sectional area A = ${A.toExponential(3)} m².`,
      value: `σ_axial = ${(sigma_axial / 1e6).toFixed(3)} MPa`
    },
    {
      id: 2, title: 'Bending Stress',
      formula: 'σ_bending = M·y / I',
      explanation: `Bending stress at extreme fibre. M = ${M_kNm} kN·m, y = ${y} m, I = ${I.toExponential(3)} m⁴.`,
      value: `σ_bending = ±${(sigma_bending / 1e6).toFixed(3)} MPa`
    },
    {
      id: 3, title: 'Superposition',
      formula: 'σ_total = σ_axial ± σ_bending',
      explanation: 'Add algebraically. Top fibre gets axial + bending; bottom fibre gets axial − bending.',
      value: `σ_max = ${(sigma_max / 1e6).toFixed(3)} MPa | σ_min = ${(sigma_min / 1e6).toFixed(3)} MPa`
    },
    {
      id: 4, title: 'Factor of Safety',
      formula: 'FoS = σ_failure / |σ_max|',
      explanation: `Failure stress = ${failureStress_MPa} MPa. Max actual stress = ${(sigma_abs_max / 1e6).toFixed(3)} MPa.`,
      value: `FoS = ${FoS === Infinity ? '∞' : FoS.toFixed(2)} → ${status}`
    }
  ];

  // Stress distribution: linear from sigma_min (bottom) to sigma_max (top)
  const distribution = Array.from({ length: 21 }, (_, i) => {
    const t = i / 20; // 0 = bottom, 1 = top
    return { position: t, stress: (sigma_min + t * (sigma_max - sigma_min)) / 1e6 };
  });

  const neutralAxisPos = sigma_max !== sigma_min
    ? -sigma_min / (sigma_max - sigma_min)
    : 0.5;

  return { sigma_axial, sigma_bending, sigma_max, sigma_min, sigma_abs_max, FoS, status, statusColor, steps, distribution, neutralAxisPos };
}
