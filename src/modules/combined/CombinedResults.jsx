import React, { useState } from 'react';
import SafetyIndicator from '../../shared/SafetyIndicator';
import StepByStep from '../../shared/StepByStep';
import { BarChart2, BookOpen } from 'lucide-react';

function ResultCard({ label, value, unit, color, highlight }) {
  return (
    <div className="result-card" style={highlight ? { borderColor: 'var(--accent)', background: 'var(--accent-light)' } : color ? { borderColor: color + '44' } : {}}>
      <div className="result-card-label">{label}</div>
      <div className="result-card-value" style={highlight ? { color: 'var(--accent)' } : color ? { color } : {}}>{value}</div>
      <div className="result-card-unit">{unit}</div>
    </div>
  );
}

export default function CombinedResults({ results, params, learningMode }) {
  const [activeTab, setActiveTab] = useState('results');

  if (!results) return (
    <div className="results-panel">
      <div className="panel-header"><div className="panel-title">Results</div></div>
      <div className="panel-body-scroll"><span style={{ color: 'var(--text-muted)', fontSize: 13 }}>Enter parameters</span></div>
    </div>
  );

  const { sigma_axial, sigma_bending, sigma_max, sigma_min, FoS, status, statusColor, steps } = results;
  const badgeClass = FoS >= 3 ? 'safe' : FoS >= 1.5 ? 'warning' : 'danger';

  return (
    <div className="results-panel">
      <div className="panel-header">
        <div className="panel-title">Combined Stress Analysis</div>
        <div className="panel-subtitle">σ = P/A ± My/I</div>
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
            {/* Status */}
            <div className={`status-banner ${badgeClass}`}>
              {FoS >= 3 ? '✓' : '⚠'} {status}
            </div>

            <div className="result-grid">
              <ResultCard label="Axial Stress σ_a" value={(sigma_axial / 1e6).toFixed(3)} unit="MPa" />
              <ResultCard label="Bending Stress σ_b" value={(sigma_bending / 1e6).toFixed(3)} unit="MPa (±)" />
            </div>
            <div className="result-grid">
              <ResultCard
                label="σ_max (Top Fibre)"
                value={(sigma_max / 1e6).toFixed(3)} unit="MPa"
                color={sigma_max > 0 ? 'var(--danger)' : 'var(--accent)'} highlight
              />
              <ResultCard
                label="σ_min (Bottom Fibre)"
                value={(sigma_min / 1e6).toFixed(3)} unit="MPa"
                color={sigma_min < 0 ? 'var(--accent)' : 'var(--danger)'}
              />
            </div>

            {/* Tension / Compression zones */}
            <div style={{ display: 'flex', gap: 8 }}>
              {sigma_max > 0 && (
                <div style={{ flex: 1, textAlign: 'center', background: 'var(--danger-bg)', border: '1px solid var(--danger-border)', borderRadius: 6, padding: '8px', fontSize: 12, color: 'var(--danger)', fontWeight: 600 }}>
                  TOP: TENSION
                </div>
              )}
              {sigma_min < 0 && (
                <div style={{ flex: 1, textAlign: 'center', background: 'var(--accent-light)', border: '1px solid rgba(37,99,235,0.2)', borderRadius: 6, padding: '8px', fontSize: 12, color: 'var(--accent)', fontWeight: 600 }}>
                  BOTTOM: COMPRESSION
                </div>
              )}
            </div>

            <SafetyIndicator FoS={FoS} />

            {/* Formula breakdown */}
            <div className="formula-panel">
              <div className="formula-panel-title">📐 Superposition Formula</div>
              <div className="formula-line">σ = P/A ± My/I</div>
              <div className="formula-line">σ_axial = {params.P_kN}×10³ / {params.A} = {(sigma_axial/1e6).toFixed(3)} MPa</div>
              <div className="formula-line">σ_bending = {params.M_kNm}×10³ × {params.y} / {params.I.toExponential(2)} = ±{(sigma_bending/1e6).toFixed(3)} MPa</div>
              <div className="formula-line result">
                σ_max = <strong>{(sigma_max/1e6).toFixed(3)} MPa</strong>&nbsp;·&nbsp;
                σ_min = <strong>{(sigma_min/1e6).toFixed(3)} MPa</strong>
              </div>
            </div>

            {learningMode && (
              <div style={{ background: 'var(--accent-light)', border: '1px solid rgba(37,99,235,0.2)', borderRadius: 8, padding: 12, fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                <span style={{ fontWeight: 700, color: 'var(--accent)' }}>💡 Learning Note:</span><br />
                The neutral axis is where total stress = 0. By superposition, axial stress shifts the stress distribution uniformly, while bending stress is antisymmetric about the neutral axis.
              </div>
            )}
          </>
        )}

        {activeTab === 'steps' && steps?.length && <StepByStep steps={steps} />}
      </div>
    </div>
  );
}
