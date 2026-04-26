import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';

export default function StepByStep({ steps }) {
  const [expanded, setExpanded] = useState(new Set([1]));
  const toggle = (id) => setExpanded(prev => {
    const s = new Set(prev);
    s.has(id) ? s.delete(id) : s.add(id);
    return s;
  });

  return (
    <div className="solver-steps">
      {steps.map(step => (
        <div key={step.id} className="solver-step">
          <div className="solver-step-header" onClick={() => toggle(step.id)}>
            <div className="step-num">{step.id}</div>
            <span className="step-title">{step.title}</span>
            {expanded.has(step.id)
              ? <ChevronDown size={14} color="var(--text-muted)" />
              : <ChevronRight size={14} color="var(--text-muted)" />
            }
          </div>
          {expanded.has(step.id) && (
            <div className="step-body fade-in">
              <div className="step-formula">{step.formula}</div>
              <p className="step-explanation">{step.explanation}</p>
              <div className="step-value">→ {step.value}</div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
