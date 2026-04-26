import React, { useState, useEffect, useMemo } from 'react';
import BeamInputPanel from './BeamInputPanel';
import BeamVisualization from './BeamVisualization';
import BeamResults from './BeamResults';
import { solveBeam } from '../../engine/beamCalculations';
import { BEAM_PRESETS } from '../../shared/Presets';

const DEFAULT_STATE = {
  L: 10, E_GPa: 200, I: 0.0001, y: 0.15, failureStress_MPa: 250,
  supportType: 'simply_supported',
  pointLoads: [{ id: 1, x: 5, P: 100000 }],
  udls: [],
};

export default function BeamModule({ learningMode }) {
  const [params, setParams] = useState(DEFAULT_STATE);
  const [showDeflection, setShowDeflection] = useState(true);
  const [showStress, setShowStress] = useState(true);

  const loadPreset = (key) => {
    const p = BEAM_PRESETS[key];
    if (p) setParams({ ...DEFAULT_STATE, ...p });
  };

  const results = useMemo(() => {
    try { return solveBeam(params); }
    catch (e) { console.error(e); return null; }
  }, [params]);

  return (
    <div className="module-layout">
      <BeamInputPanel params={params} setParams={setParams} loadPreset={loadPreset} />
      <BeamVisualization params={params} results={results} showDeflection={showDeflection} showStress={showStress} />
      <BeamResults
        results={results} params={params}
        learningMode={learningMode}
        showDeflection={showDeflection} setShowDeflection={setShowDeflection}
        showStress={showStress} setShowStress={setShowStress}
      />
    </div>
  );
}
