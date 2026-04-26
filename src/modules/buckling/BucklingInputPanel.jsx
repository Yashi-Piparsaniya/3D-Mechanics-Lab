import React from 'react';
import { END_CONDITIONS } from '../../engine/bucklingCalculations';

export default function BucklingInputPanel({ params, setParams, loadPreset }) {
  const set = (k, v) => setParams(p => ({ ...p, [k]: v }));
  return (
    <div className="input-panel">
      <div className="panel-header">
        <div className="panel-title">Column Configuration</div>
        <div className="panel-subtitle">Euler buckling analysis</div>
      </div>
      <div className="panel-body-scroll">
        <div className="field-group">
          <label className="field-label">Preset Examples</label>
          <select className="field-input" onChange={e => e.target.value && loadPreset(e.target.value)} defaultValue="">
            <option value="">— Load Preset —</option>
            <option value="steel_column">Steel Building Column</option>
            <option value="slender_strut">Slender Steel Strut</option>
            <option value="flagpole">Flagpole / Mast</option>
          </select>
        </div>

        <div className="section-divider"><span className="section-divider-label">Geometry</span><div className="section-divider-line" /></div>
        <div className="field-group">
          <label className="field-label">Column Length L <span className="unit">m</span></label>
          <input className="field-input" type="number" min="0.1" step="0.5"
            value={params.L} onChange={e => set('L', parseFloat(e.target.value) || 1)} />
        </div>

        <div className="section-divider"><span className="section-divider-label">End Conditions</span><div className="section-divider-line" /></div>
        <div className="field-group">
          <label className="field-label">Boundary Condition</label>
          <select className="field-input" value={params.endCondition} onChange={e => set('endCondition', e.target.value)}>
            {Object.entries(END_CONDITIONS).map(([key, { label }]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>
        {params.endCondition && (
          <div style={{ fontSize: 11, color: 'var(--text-muted)', background: 'var(--bg-card)', padding: '8px 10px', borderRadius: 6, border: '1px solid var(--border)' }}>
            K = {END_CONDITIONS[params.endCondition]?.K} — {END_CONDITIONS[params.endCondition]?.description}
          </div>
        )}

        <div className="section-divider"><span className="section-divider-label">Material & Section</span><div className="section-divider-line" /></div>
        <div className="field-row">
          <div className="field-group">
            <label className="field-label">E <span className="unit">GPa</span></label>
            <input className="field-input" type="number" min="1"
              value={params.E_GPa} onChange={e => set('E_GPa', parseFloat(e.target.value) || 200)} />
          </div>
          <div className="field-group">
            <label className="field-label">I <span className="unit">m⁴</span></label>
            <input className="field-input" type="number" step="1e-7"
              value={params.I} onChange={e => set('I', parseFloat(e.target.value) || 1e-6)} />
          </div>
        </div>
        <div className="field-row">
          <div className="field-group">
            <label className="field-label">A <span className="unit">m²</span></label>
            <input className="field-input" type="number" step="0.001"
              value={params.A} onChange={e => set('A', parseFloat(e.target.value) || 0.01)} />
          </div>
          <div className="field-group">
            <label className="field-label">σ_fail <span className="unit">MPa</span></label>
            <input className="field-input" type="number"
              value={params.failureStress_MPa} onChange={e => set('failureStress_MPa', parseFloat(e.target.value) || 250)} />
          </div>
        </div>

        <div className="section-divider"><span className="section-divider-label">Applied Load</span><div className="section-divider-line" /></div>
        <div className="field-group">
          <label className="field-label">Applied Load P <span className="unit">kN</span></label>
          <input className="field-input" type="number" step="10"
            value={params.P_applied_kN} onChange={e => set('P_applied_kN', parseFloat(e.target.value) || 0)} />
        </div>
      </div>
    </div>
  );
}
