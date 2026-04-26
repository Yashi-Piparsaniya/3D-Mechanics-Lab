import React, { useState } from 'react';
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';

export default function ProblemChecker({ results }) {
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState({});

  const fields = [
    { key: 'R_A', label: 'Reaction R_A', unit: 'kN', actual: results?.R_A != null ? results.R_A / 1000 : null },
    { key: 'maxMoment', label: 'Max Bending Moment', unit: 'kN·m', actual: results?.maxMoment != null ? results.maxMoment / 1000 : null },
    { key: 'sigma_max', label: 'Max Bending Stress', unit: 'MPa', actual: results?.sigma_max != null ? results.sigma_max / 1e6 : null },
    { key: 'maxDeflection', label: 'Max Deflection', unit: 'mm', actual: results?.maxDeflection != null ? results.maxDeflection * 1000 : null },
  ].filter(f => f.actual !== null);

  const check = (key, actual) => {
    const userVal = parseFloat(answers[key]);
    if (isNaN(userVal)) return;
    const error = Math.abs((userVal - actual) / actual) * 100;
    setChecked(prev => ({ ...prev, [key]: { error, correct: error < 5 } }));
  };

  return (
    <div className="checker-section">
      <div className="checker-title">🧪 Problem Checker — Enter Your Answers</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {fields.map(({ key, label, unit, actual }) => (
          <div key={key}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <span style={{ fontSize: 11, color: 'var(--text-secondary)', flex: 1 }}>{label}</span>
              <span className="field-label"><span className="unit">{unit}</span></span>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                className="field-input"
                style={{ flex: 1, padding: '6px 8px', fontSize: 12 }}
                placeholder={`Your answer in ${unit}`}
                value={answers[key] || ''}
                onChange={e => {
                  setAnswers(prev => ({ ...prev, [key]: e.target.value }));
                  setChecked(prev => { const n = { ...prev }; delete n[key]; return n; });
                }}
                type="number"
              />
              <button className="btn btn-secondary btn-sm" onClick={() => check(key, actual)}>
                Check
              </button>
            </div>
            {checked[key] && (
              <div className={`checker-result ${checked[key].correct ? 'correct' : 'incorrect'}`}>
                {checked[key].correct
                  ? <><CheckCircle size={13} /> Correct! ({checked[key].error.toFixed(1)}% error)</>
                  : <><XCircle size={13} /> Incorrect — error: {checked[key].error.toFixed(1)}%. Actual: {actual.toFixed(3)} {unit}</>
                }
              </div>
            )}
            {checked[key] && !checked[key].correct && (
              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4, paddingLeft: 4 }}>
                <AlertCircle size={10} style={{ display: 'inline', marginRight: 3 }} />
                Hint: Check the step-by-step solution above for this calculation.
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
