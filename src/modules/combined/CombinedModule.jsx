import React, { useState, useMemo } from 'react';
import CombinedInputPanel from './CombinedInputPanel';
import CombinedVisualization from './CombinedVisualization';
import CombinedResults from './CombinedResults';
import { solveCombinedLoading } from '../../engine/combinedCalculations';
import { COMBINED_PRESETS } from '../../shared/Presets';

const DEFAULT = { P_kN: 100, M_kNm: 20, A: 0.01, I: 8.33e-6, y: 0.1, failureStress_MPa: 250 };

export default function CombinedModule({ learningMode }) {
  const [params, setParams] = useState(DEFAULT);
  const loadPreset = (key) => { const p = COMBINED_PRESETS[key]; if (p) setParams({ ...DEFAULT, ...p }); };
  const results = useMemo(() => { try { return solveCombinedLoading(params); } catch { return null; } }, [params]);
  return (
    <div className="module-layout">
      <CombinedInputPanel params={params} setParams={setParams} loadPreset={loadPreset} />
      <CombinedVisualization params={params} results={results} />
      <CombinedResults results={results} params={params} learningMode={learningMode} />
    </div>
  );
}
