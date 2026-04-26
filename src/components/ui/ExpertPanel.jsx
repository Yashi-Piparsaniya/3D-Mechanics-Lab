import React from 'react';
import { Activity, AlertCircle, TrendingDown, Layers, Target, Lightbulb, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const ExpertPanel = ({ analysis, isVisible }) => {
  if (!analysis) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          className="panel-container" 
          style={{ top: 24, right: 24, width: 400, bottom: 24, display: 'flex', flexDirection: 'column' }}
        >
          <div className="glass" style={{ 
            padding: 24, 
            flex: 1, 
            overflowY: 'auto', 
            borderLeft: '4px solid var(--accent-primary)',
            background: 'rgba(10, 10, 10, 0.85)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
              <Activity size={24} className="text-primary" style={{ color: 'var(--accent-primary)' }} />
              <div>
                <h2 style={{ fontSize: 18, fontWeight: 800, letterSpacing: -0.5 }}>CORE INTELLIGENCE</h2>
                <p style={{ fontSize: 10, opacity: 0.5, textTransform: 'uppercase' }}>Structural Diagnosis v4.2</p>
              </div>
            </div>

            <Section icon={<Target size={18} />} title="Primary Failure Point" color="var(--accent-danger)">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--accent-danger)' }}>{analysis.failure_point}</span>
                <div style={{ fontSize: 10, padding: '2px 8px', borderRadius: 4, background: 'rgba(239, 68, 68, 0.1)', color: 'var(--accent-danger)' }}>
                    {analysis.time_to_failure}
                </div>
              </div>
            </Section>

            <Section icon={<AlertCircle size={18} />} title="Expert Diagnosis">
              <p style={{ fontSize: 13, lineHeight: 1.6, opacity: 0.8 }}>{analysis.primary_cause}</p>
            </Section>

            <Section icon={<TrendingDown size={18} />} title="Failure Progression">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {analysis.failure_progression.map((stage, i) => (
                  <div key={i} style={{ display: 'flex', gap: 12 }}>
                    <div style={{ minWidth: 20, height: 20, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700 }}>
                      {i + 1}
                    </div>
                    <p style={{ fontSize: 12, opacity: 0.7, lineHeight: 1.4 }}>{stage}</p>
                  </div>
                ))}
              </div>
            </Section>

            <Section icon={<Layers size={18} />} title="Chain Reaction Analysis">
              <p style={{ fontSize: 13, opacity: 0.8, background: 'rgba(255,255,255,0.03)', padding: 12, borderRadius: 8, border: '1px solid rgba(255,255,255,0.05)' }}>
                {analysis.chain_reaction}
              </p>
            </Section>

            <Section icon={<Lightbulb size={18} />} title="Design Optimization">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {analysis.suggestions.map((s, i) => (
                  <div key={i} className="suggestion-card" style={{ padding: 12, background: 'rgba(59, 130, 246, 0.05)', borderRadius: 8, borderLeft: '2px solid var(--accent-primary)' }}>
                    <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{s.change}</div>
                    <div style={{ fontSize: 11, opacity: 0.6 }}>Impact: {s.impact}</div>
                  </div>
                ))}
              </div>
            </Section>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const Section = ({ icon, title, children, color = 'var(--accent-primary)' }) => (
  <div style={{ marginBottom: 32 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
      <div style={{ color }}>{icon}</div>
      <h3 style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, opacity: 0.6 }}>{title}</h3>
    </div>
    {children}
  </div>
);
