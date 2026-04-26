import React from 'react';

export default function CombinedInputPanel({ params, setParams, loadPreset }) {
  const set = (k, v) => setParams(p => ({ ...p, [k]: v }));
  return (
    <div className="input-panel">
      <div className="panel-header">
        <div className="panel-title">Combined Loading</div>
        <div className="panel-subtitle">Axial + Bending superposition</div>
      </div>
      <div className="panel-body-scroll">
        <div className="field-group">
          <label className="field-label">Preset Examples</label>
          <select className="field-input" onChange={e => e.target.value && loadPreset(e.target.value)} defaultValue="">
            <option value="">— Load Preset —</option>
            <option value="eccentricColumn">Eccentric Column Load</option>
            <option value="frameBeam">Frame Member</option>
          </select>
        </div>

        <div className="section-divider"><span className="section-divider-label">Applied Loads</span><div className="section-divider-line" /></div>
        <div className="field-group">
          <label className="field-label">Axial Load P <span className="unit">kN</span></label>
          <input className="field-input" type="number" step="10"
            value={params.P_kN} onChange={e => set('P_kN', parseFloat(e.target.value) || 0)} />
          <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>+ = Tension / − = Compression</span>
        </div>
        <div className="field-group">
          <label className="field-label">Bending Moment M <span className="unit">kN·m</span></label>
          <input className="field-input" type="number" step="5"
            value={params.M_kNm} onChange={e => set('M_kNm', parseFloat(e.target.value) || 0)} />
        </div>

        <div className="section-divider"><span className="section-divider-label">Cross-Section Properties</span><div className="section-divider-line" /></div>
        <div className="field-row">
          <div className="field-group">
            <label className="field-label">A <span className="unit">m²</span></label>
            <input className="field-input" type="number" step="0.001"
              value={params.A} onChange={e => set('A', parseFloat(e.target.value) || 0.01)} />
          </div>
          <div className="field-group">
            <label className="field-label">I <span className="unit">m⁴</span></label>
            <input className="field-input" type="number" step="1e-7"
              value={params.I} onChange={e => set('I', parseFloat(e.target.value) || 1e-6)} />
          </div>
        </div>
        <div className="field-row">
          <div className="field-group">
            <label className="field-label">y <span className="unit">m</span></label>
            <input className="field-input" type="number" step="0.01"
              value={params.y} onChange={e => set('y', parseFloat(e.target.value) || 0.1)} />
            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Distance from NA</span>
          </div>
          <div className="field-group">
            <label className="field-label">σ_fail <span className="unit">MPa</span></label>
            <input className="field-input" type="number"
              value={params.failureStress_MPa} onChange={e => set('failureStress_MPa', parseFloat(e.target.value) || 250)} />
          </div>
        </div>

        {/* Formula reminder */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 6, padding: '10px 12px' }}>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Formula</div>
          <div className="step-formula">σ_total = P/A ± My/I</div>
          <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 6, lineHeight: 1.5 }}>
            Top fibre: σ_axial + σ_bending<br />
            Bottom fibre: σ_axial − σ_bending
          </div>
        </div>
      </div>
    </div>
  );
}
