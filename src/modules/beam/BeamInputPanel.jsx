import React from 'react';
import { Plus, Trash2, Info } from 'lucide-react';

let idCounter = 100;
const nextId = () => ++idCounter;

export default function BeamInputPanel({ params, setParams, loadPreset }) {
  const set = (key, val) => setParams(p => ({ ...p, [key]: val }));

  const addPointLoad = () => {
    const x = params.L / 2;
    setParams(p => ({ ...p, pointLoads: [...p.pointLoads, { id: nextId(), x, P: 10000 }] }));
  };
  const updatePL = (id, field, val) => {
    setParams(p => ({ ...p, pointLoads: p.pointLoads.map(l => l.id === id ? { ...l, [field]: Number(val) } : l) }));
  };
  const removePL = (id) => setParams(p => ({ ...p, pointLoads: p.pointLoads.filter(l => l.id !== id) }));

  const addUDL = () => {
    setParams(p => ({ ...p, udls: [...p.udls, { id: nextId(), a: 0, b: p.L, w: 5000 }] }));
  };
  const updateUDL = (id, field, val) => {
    setParams(p => ({ ...p, udls: p.udls.map(l => l.id === id ? { ...l, [field]: Number(val) } : l) }));
  };
  const removeUDL = (id) => setParams(p => ({ ...p, udls: p.udls.filter(l => l.id !== id) }));

  return (
    <div className="input-panel">
      <div className="panel-header">
        <div className="panel-title">Beam Configuration</div>
        <div className="panel-subtitle">Define geometry, supports & loads</div>
      </div>
      <div className="panel-body-scroll">
        {/* Preset */}
        <div className="field-group">
          <label className="field-label">Preset Examples</label>
          <select className="field-input" onChange={e => e.target.value && loadPreset(e.target.value)} defaultValue="">
            <option value="">— Load Preset —</option>
            <option value="bridge">Bridge Beam (SS + UDL)</option>
            <option value="cantilever">Cantilever Shelf</option>
            <option value="fixed">Fixed-Fixed Floor Beam</option>
          </select>
        </div>

        {/* Geometry */}
        <div className="section-divider">
          <span className="section-divider-label">Geometry</span>
          <div className="section-divider-line" />
        </div>
        <div className="field-group">
          <label className="field-label">Beam Length <span className="unit">m</span></label>
          <input className="field-input" type="number" min="0.1" step="0.5"
            value={params.L} onChange={e => set('L', parseFloat(e.target.value) || 1)} />
        </div>

        {/* Material */}
        <div className="section-divider">
          <span className="section-divider-label">Material & Section</span>
          <div className="section-divider-line" />
        </div>
        <div className="field-row">
          <div className="field-group">
            <label className="field-label">E <span className="unit">GPa</span></label>
            <input className="field-input" type="number" min="1"
              value={params.E_GPa} onChange={e => set('E_GPa', parseFloat(e.target.value) || 200)} />
          </div>
          <div className="field-group">
            <label className="field-label">I <span className="unit">m⁴</span></label>
            <input className="field-input" type="number" step="0.00001"
              value={params.I} onChange={e => set('I', parseFloat(e.target.value) || 0.0001)} />
          </div>
        </div>
        <div className="field-row">
          <div className="field-group">
            <label className="field-label">y <span className="unit">m</span></label>
            <input className="field-input" type="number" step="0.01"
              value={params.y} onChange={e => set('y', parseFloat(e.target.value) || 0.1)} />
          </div>
          <div className="field-group">
            <label className="field-label">σ_fail <span className="unit">MPa</span></label>
            <input className="field-input" type="number"
              value={params.failureStress_MPa} onChange={e => set('failureStress_MPa', parseFloat(e.target.value) || 250)} />
          </div>
        </div>

        {/* Support Type */}
        <div className="section-divider">
          <span className="section-divider-label">Support Conditions</span>
          <div className="section-divider-line" />
        </div>
        <div className="field-group">
          <label className="field-label">Support Type</label>
          <select className="field-input" value={params.supportType} onChange={e => set('supportType', e.target.value)}>
            <option value="simply_supported">Simply Supported (Pin-Roller)</option>
            <option value="cantilever">Cantilever (Fixed-Free)</option>
            <option value="fixed_fixed">Fixed-Fixed (Both Ends)</option>
          </select>
        </div>

        {/* Point Loads */}
        <div className="section-divider">
          <span className="section-divider-label">Point Loads</span>
          <div className="section-divider-line" />
        </div>
        <div className="load-list">
          {params.pointLoads.map((pl) => (
            <div className="load-item" key={pl.id}>
              <div className="load-item-header">
                <span className="load-item-label">↓ Point Load #{pl.id % 100}</span>
                <button className="btn btn-danger btn-sm btn-icon" onClick={() => removePL(pl.id)}><Trash2 size={11} /></button>
              </div>
              <div className="field-row">
                <div className="field-group">
                  <label className="field-label">x <span className="unit">m</span></label>
                  <input className="field-input" type="number" step="0.5" min="0" max={params.L}
                    value={pl.x} onChange={e => updatePL(pl.id, 'x', e.target.value)} />
                </div>
                <div className="field-group">
                  <label className="field-label">P <span className="unit">N</span></label>
                  <input className="field-input" type="number" step="1000"
                    value={pl.P} onChange={e => updatePL(pl.id, 'P', e.target.value)} />
                </div>
              </div>
            </div>
          ))}
          <button className="btn btn-secondary btn-full btn-sm" onClick={addPointLoad}>
            <Plus size={12} /> Add Point Load
          </button>
        </div>

        {/* UDLs */}
        <div className="section-divider">
          <span className="section-divider-label">Distributed Loads (UDL)</span>
          <div className="section-divider-line" />
        </div>
        <div className="load-list">
          {params.udls.map((udl) => (
            <div className="load-item" key={udl.id}>
              <div className="load-item-header">
                <span className="load-item-label">▤ UDL #{udl.id % 100}</span>
                <button className="btn btn-danger btn-sm btn-icon" onClick={() => removeUDL(udl.id)}><Trash2 size={11} /></button>
              </div>
              <div className="field-row-3">
                <div className="field-group">
                  <label className="field-label">a <span className="unit">m</span></label>
                  <input className="field-input" type="number" step="0.5" min="0"
                    value={udl.a} onChange={e => updateUDL(udl.id, 'a', e.target.value)} />
                </div>
                <div className="field-group">
                  <label className="field-label">b <span className="unit">m</span></label>
                  <input className="field-input" type="number" step="0.5"
                    value={udl.b} onChange={e => updateUDL(udl.id, 'b', e.target.value)} />
                </div>
                <div className="field-group">
                  <label className="field-label">w <span className="unit">N/m</span></label>
                  <input className="field-input" type="number" step="500"
                    value={udl.w} onChange={e => updateUDL(udl.id, 'w', e.target.value)} />
                </div>
              </div>
            </div>
          ))}
          <button className="btn btn-secondary btn-full btn-sm" onClick={addUDL}>
            <Plus size={12} /> Add UDL
          </button>
        </div>
      </div>
    </div>
  );
}
