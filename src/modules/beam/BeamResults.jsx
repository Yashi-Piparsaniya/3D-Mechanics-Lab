import React, { useRef, useState } from 'react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import SafetyIndicator from '../../shared/SafetyIndicator';
import StepByStep from '../../shared/StepByStep';
import ProblemChecker from '../../shared/ProblemChecker';
import { Eye, EyeOff, FileDown, BarChart2, BookOpen, FlaskConical } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const makeChartOpts = (label) => ({
  responsive: true, maintainAspectRatio: false,
  animation: { duration: 150 },
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#fff',
      titleColor: '#0f172a',
      bodyColor: '#475569',
      borderColor: '#e2e8f0',
      borderWidth: 1,
      padding: 8,
      callbacks: { label: ctx => `${label}: ${Number(ctx.raw).toFixed(2)}` }
    }
  },
  scales: {
    x: { display: false },
    y: {
      grid: { color: '#f1f5f9', lineWidth: 1 },
      border: { color: '#e2e8f0', dash: [3, 3] },
      ticks: { color: '#94a3b8', font: { size: 10, family: 'JetBrains Mono' }, maxTicksLimit: 5 },
    }
  },
  elements: { point: { radius: 0 }, line: { tension: 0.3, borderWidth: 2 } }
});

function ResultCard({ label, value, unit, highlight, color }) {
  return (
    <div className="result-card" style={highlight ? { borderColor: 'var(--accent)', background: 'var(--accent-light)' } : color ? { borderColor: color + '44' } : {}}>
      <div className="result-card-label">{label}</div>
      <div className="result-card-value" style={highlight ? { color: 'var(--accent)' } : color ? { color } : {}}>{value}</div>
      <div className="result-card-unit">{unit}</div>
    </div>
  );
}

function ToggleBtn({ on, onToggle, label }) {
  return (
    <button className={`btn btn-sm ${on ? 'btn-primary' : 'btn-secondary'}`} onClick={onToggle}
      style={{ fontSize: 11, padding: '4px 10px' }}>
      {on ? <Eye size={11} /> : <EyeOff size={11} />} {label}
    </button>
  );
}

// Formula breakdown panel that dynamically substitutes values
function FormulaBreakdown({ results, params }) {
  if (!results) return null;
  const { maxMoment, sigma_max, R_A, maxDeflection } = results;
  const { E_GPa, I, y, L } = params;
  return (
    <div className="formula-panel">
      <div className="formula-panel-title">📐 Formula Substitution</div>
      <div className="formula-line">σ = M·y / I</div>
      <div className="formula-line">
        σ = ({(maxMoment/1000).toFixed(2)} kN·m × {y} m) / {I.toExponential(2)} m⁴
      </div>
      <div className="formula-line result">
        σ_max = <strong>{(sigma_max/1e6).toFixed(3)} MPa</strong>
      </div>
    </div>
  );
}

export default function BeamResults({ results, params, learningMode, showDeflection, setShowDeflection, showStress, setShowStress }) {
  const [activeTab, setActiveTab] = useState('results');
  const panelRef = useRef();

  const exportPDF = async () => {
    if (!panelRef.current) return;
    const canvas = await html2canvas(panelRef.current, { backgroundColor: '#ffffff', scale: 2 });
    const pdf = new jsPDF('p', 'mm', 'a4');
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 10, 10, 190, 0);
    pdf.save('beam-analysis-report.pdf');
  };

  if (!results) return (
    <div className="results-panel">
      <div className="panel-header">
        <div className="panel-title">Results</div>
        <div className="panel-subtitle">Enter parameters in the left panel</div>
      </div>
      <div className="panel-body-scroll" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>No data yet</span>
      </div>
    </div>
  );

  const { R_A, R_B, M_A, maxMoment, sigma_max, FoS, maxDeflection, sfd, bmd, steps } = results;
  const labels = sfd.map((_, i) => i);

  const sfdData = {
    labels,
    datasets: [{
      data: sfd.map(p => p.V / 1000),
      borderColor: '#2563eb',
      fill: { target: 'origin', above: 'rgba(37,99,235,0.08)', below: 'rgba(239,68,68,0.08)' },
      backgroundColor: 'rgba(37,99,235,0.08)'
    }]
  };
  const bmdData = {
    labels,
    datasets: [{
      data: bmd.map(p => p.M / 1000),
      borderColor: '#d97706',
      fill: { target: 'origin', above: 'rgba(217,119,6,0.08)', below: 'rgba(217,119,6,0.08)' }
    }]
  };

  return (
    <div className="results-panel" ref={panelRef}>
      {/* Header */}
      <div className="panel-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div className="panel-title">Analysis Results</div>
            <div className="panel-subtitle">Real-time structural analysis</div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <ToggleBtn on={showStress} onToggle={() => setShowStress(v => !v)} label="Stress" />
            <ToggleBtn on={showDeflection} onToggle={() => setShowDeflection(v => !v)} label="Defl." />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="panel-tabs">
        <button className={`panel-tab ${activeTab === 'results' ? 'active' : ''}`} onClick={() => setActiveTab('results')}>
          <BarChart2 size={12} style={{ display: 'inline', marginRight: 5 }} />Results
        </button>
        <button className={`panel-tab ${activeTab === 'steps' ? 'active' : ''}`} onClick={() => setActiveTab('steps')}>
          <BookOpen size={12} style={{ display: 'inline', marginRight: 5 }} />Solution Steps
        </button>
        <button className={`panel-tab ${activeTab === 'check' ? 'active' : ''}`} onClick={() => setActiveTab('check')}>
          <FlaskConical size={12} style={{ display: 'inline', marginRight: 5 }} />Check Answers
        </button>
      </div>

      <div className="panel-body-scroll">
        {/* ── RESULTS TAB ── */}
        {activeTab === 'results' && (
          <>
            {/* Reaction forces */}
            <div className="result-grid">
              <ResultCard label="Reaction R_A" value={(R_A / 1000).toFixed(2)} unit="kN ↑" />
              {params.supportType === 'cantilever'
                ? <ResultCard label="Moment M_A" value={(M_A / 1000).toFixed(2)} unit="kN·m" />
                : <ResultCard label="Reaction R_B" value={(R_B / 1000).toFixed(2)} unit="kN ↑" />
              }
            </div>
            <div className="result-grid">
              <ResultCard label="Max Bending Moment" value={(maxMoment / 1000).toFixed(2)} unit="kN·m" highlight />
              <ResultCard label="Max Bending Stress" value={(sigma_max / 1e6).toFixed(2)} unit="MPa" highlight />
            </div>
            <ResultCard label="Max Deflection" value={(maxDeflection * 1000).toFixed(3)} unit="mm" />

            <SafetyIndicator FoS={FoS} />

            {/* Formula substitution */}
            <FormulaBreakdown results={results} params={params} />

            {/* SFD */}
            <div>
              <div className="chart-title sfd">Shear Force Diagram (kN)</div>
              <div className="chart-container" style={{ background: '#fff', borderRadius: 8, border: '1px solid var(--border)', padding: '8px' }}>
                <Line data={sfdData} options={makeChartOpts('V')} />
              </div>
            </div>

            {/* BMD */}
            <div>
              <div className="chart-title bmd">Bending Moment Diagram (kN·m)</div>
              <div className="chart-container" style={{ background: '#fff', borderRadius: 8, border: '1px solid var(--border)', padding: '8px' }}>
                <Line data={bmdData} options={makeChartOpts('M')} />
              </div>
            </div>

            {learningMode && (
              <div style={{ background: 'var(--accent-light)', border: '1px solid rgba(37,99,235,0.2)', borderRadius: 8, padding: 12, fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                <span style={{ fontWeight: 700, color: 'var(--accent)' }}>💡 Learning Note:</span><br />
                Maximum bending moment occurs where shear force = 0. The critical stress location is at the extreme fibre (distance y from neutral axis) at the maximum moment position.
              </div>
            )}

            <button className="export-btn" onClick={exportPDF}>
              <FileDown size={13} /> Export Results as PDF
            </button>
          </>
        )}

        {/* ── STEPS TAB ── */}
        {activeTab === 'steps' && (
          <>
            {steps?.length
              ? <StepByStep steps={steps} />
              : <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>No steps available</span>
            }
          </>
        )}

        {/* ── CHECK ANSWERS TAB ── */}
        {activeTab === 'check' && (
          <ProblemChecker results={results} />
        )}
      </div>
    </div>
  );
}
