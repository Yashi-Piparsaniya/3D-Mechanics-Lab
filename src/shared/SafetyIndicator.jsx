import React from 'react';

export default function SafetyIndicator({ FoS, label = 'Factor of Safety' }) {
  const isInfinity = !isFinite(FoS);
  const displayFoS = isInfinity ? '∞' : FoS.toFixed(2);
  const pct = isInfinity ? 100 : Math.min(100, (FoS / 5) * 100);
  const color = FoS >= 3 ? 'var(--success)' : FoS >= 1.5 ? 'var(--warning)' : 'var(--danger)';
  const badgeClass = FoS >= 3 ? 'safe' : FoS >= 1.5 ? 'warning' : 'danger';
  const statusText = FoS >= 3 ? 'SAFE' : FoS >= 1.5 ? 'WARNING' : 'FAILURE RISK';

  return (
    <div className="result-card" style={{ borderColor: color + '44' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <span className="result-card-label">{label}</span>
        <span className={`safety-badge ${badgeClass}`}>{statusText}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
        <span className="result-card-value" style={{ color }}>{displayFoS}</span>
        {!isInfinity && <span className="result-card-unit">/ 5.0 scale</span>}
      </div>
      <div className="safety-bar">
        <div className="safety-bar-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
        <span style={{ fontSize: 9, color: 'var(--danger)' }}>FAILURE</span>
        <span style={{ fontSize: 9, color: 'var(--warning)' }}>WARNING</span>
        <span style={{ fontSize: 9, color: 'var(--success)' }}>SAFE</span>
      </div>
    </div>
  );
}
