import React, { useState } from 'react';
import SafetyIndicator from '../../shared/SafetyIndicator';
import StepByStep from '../../shared/StepByStep';
import { BarChart2, BookOpen, FlaskConical } from 'lucide-react';

function ResultCard({ label, value, unit, color, highlight }) {
  return (
    <div className="result-card" style={highlight ? { borderColor: 'var(--accent)', background: 'var(--accent-light)' } : color ? { borderColor: color + '44' } : {}}>
      <div className="result-card-label">{label}</div>
      <div className="result-card-value" style={highlight ? { color: 'var(--accent)' } : color ? { color } : {}}>{value}</div>
      <div className="result-card-unit">{unit}</div>
    </div>
  );
}

export default function BucklingResults({ results, params, learningMode }) {
  const [activeTab, setActiveTab] = useState('results');

  if (!results) return (
    <div className="results-panel">
      <div className="panel-header"><div className="panel-title">Results</div></div>
      <div className="panel-body-scroll"><span style={{ color: 'var(--text-muted)', fontSize: 13 }}>Enter parameters</span></div>
    </div>
  );

  const { K, Le, Pcr, FoS, status, statusColor, condLabel, steps, sigma_cr } = results;
  const barPct = Math.min(100, (params.P_applied_kN / (Pcr / 1000)) * 100);
  const badgeClass = FoS >= 3 ? 'safe' : FoS >= 1 ? 'warning' : 'danger';

  return (
    <div className="results-panel">
      <div className="panel-header">
        <div className="panel-title">Buckling Analysis</div>
        <div className="panel-subtitle">Euler critical load calculation</div>
      </div>

      <div className="panel-tabs">
        <button className={`panel-tab ${activeTab === 'results' ? 'active' : ''}`} onClick={() => setActiveTab('results')}>
          <BarChart2 size={12} style={{ display: 'inline', marginRight: 5 }} />Results
        </button>
        <button className={`panel-tab ${activeTab === 'steps' ? 'active' : ''}`} onClick={() => setActiveTab('steps')}>
          <BookOpen size={12} style={{ display: 'inline', marginRight: 5 }} />Solution Steps
        </button>
      </div>

      <div className="panel-body-scroll">
        {activeTab === 'results' && (
          <>
            {/* Status Banner */}
            <div className={`status-banner ${badgeClass}`} style={{ fontSize: 15, fontWeight: 700 }}>
              {status === 'SAFE' ? '✓' : '⚠'} {condLabel} — {status}
            </div>

            <div className="result-grid">
              <ResultCard label="Effective Length" value={Le.toFixed(3)} unit="m" />
              <ResultCard label="K Factor" value={K} unit="" />
            </div>
            <div className="result-grid">
              <ResultCard label="Critical Load P_cr" value={(Pcr / 1000).toFixed(1)} unit="kN" highlight />
              <ResultCard label="Applied Load P" value={params.P_applied_kN.toFixed(1)} unit="kN" />
            </div>
            <ResultCard label="Critical Stress σ_cr" value={(sigma_cr / 1e6).toFixed(2)} unit="MPa" />

            {/* Load comparison */}
            <div className="result-card">
              <div className="result-card-label" style={{ marginBottom: 10 }}>Applied vs Critical Load</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                <span>0 kN</span>
                <span>P_cr = {(Pcr / 1000).toFixed(1)} kN</span>
              </div>
              <div className="safety-bar">
                <div className="safety-bar-fill" style={{ width: `${barPct}%`, background: statusColor }} />
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
                P_applied = {params.P_applied_kN} kN ({barPct.toFixed(1)}% of P_cr)
              </div>
            </div>

            <SafetyIndicator FoS={FoS} label="Factor of Safety (P_cr / P)" />

            {/* Formula block */}
            <div className="formula-panel">
              <div className="formula-panel-title">📐 Euler's Formula</div>
              <div className="formula-line">P_cr = π²EI / (K·L)²</div>
              <div className="formula-line">= π² × {params.E_GPa}×10⁹ × {params.I.toExponential(2)} / ({K}×{params.L})²</div>
              <div className="formula-line result">P_cr = <strong>{(Pcr / 1000).toFixed(2)} kN</strong></div>
            </div>

            {learningMode && (
              <div style={{ background: 'var(--accent-light)', border: '1px solid rgba(37,99,235,0.2)', borderRadius: 8, padding: 12, fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                <span style={{ fontWeight: 700, color: 'var(--accent)' }}>💡 Learning Note:</span><br />
                Buckling occurs when the applied compressive load reaches the Euler critical load P_cr. A higher K value means the column is less constrained and buckles at a lower load. Always design with FoS ≥ 3.
              </div>
            )}
          </>
        )}

        {activeTab === 'steps' && steps?.length && <StepByStep steps={steps} />}
      </div>
    </div>
  );
}
