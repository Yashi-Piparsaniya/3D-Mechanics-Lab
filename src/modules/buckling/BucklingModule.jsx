import React, { useState, useMemo } from 'react';
import BucklingInputPanel from './BucklingInputPanel';
import BucklingVisualization from './BucklingVisualization';
import BucklingResults from './BucklingResults';
import { solveColumnBuckling } from '../../engine/bucklingCalculations';
import { BUCKLING_PRESETS } from '../../shared/Presets';

const DEFAULT = {
  L: 5, E_GPa: 200, I: 8.33e-6, A: 0.01,
  endCondition: 'pinned_pinned', P_applied_kN: 300, failureStress_MPa: 250
};

export default function BucklingModule({ learningMode }) {
  const [params, setParams] = useState(DEFAULT);
  const loadPreset = (key) => { const p = BUCKLING_PRESETS[key]; if (p) setParams({ ...DEFAULT, ...p }); };
  const results = useMemo(() => { try { return solveColumnBuckling(params); } catch { return null; } }, [params]);
  return (
    <div className="module-layout">
      <BucklingInputPanel params={params} setParams={setParams} loadPreset={loadPreset} />
      <BucklingVisualization params={params} results={results} />
      <BucklingResults results={results} params={params} learningMode={learningMode} />
    </div>
  );
}
