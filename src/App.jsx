import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Columns, Layers, BookOpen, Download } from 'lucide-react';
import BeamModule from './modules/beam/BeamModule';
import BucklingModule from './modules/buckling/BucklingModule';
import CombinedModule from './modules/combined/CombinedModule';
import './index.css';

const MODULES = [
  { id: 'beam',      label: 'Beam Analysis',    icon: Activity },
  { id: 'buckling',  label: 'Column Buckling',  icon: Columns },
  { id: 'combined',  label: 'Combined Loading', icon: Layers },
];

export default function App() {
  const [activeModule, setActiveModule] = useState('beam');
  const [learningMode, setLearningMode] = useState(false);

  return (
    <div className="app-root">
      {/* Header */}
      <header className="app-header">
        <div className="app-logo">
          <div className="app-logo-icon">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <rect x="1" y="7" width="14" height="2" rx="1" fill="white"/>
              <path d="M1 9 Q8 13 15 9" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
              <circle cx="1" cy="8" r="2" fill="white" fillOpacity="0.6"/>
              <circle cx="15" cy="8" r="2" fill="white" fillOpacity="0.6"/>
            </svg>
          </div>
          <div>
            <div className="app-logo-text">Structural Mechanics Lab</div>
            <div className="app-logo-sub">3D Structural Analysis System</div>
          </div>
        </div>

        {/* Module Tabs */}
        <nav className="module-tabs">
          {MODULES.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`module-tab ${activeModule === id ? 'active' : ''}`}
              onClick={() => setActiveModule(id)}
            >
              <Icon size={12} style={{ display: 'inline', marginRight: 4 }} />
              {label}
            </button>
          ))}
        </nav>

        {/* Learning Mode Toggle */}
        <div className="header-right">
          <div className="learning-toggle" onClick={() => setLearningMode(v => !v)}>
            <BookOpen size={14} color={learningMode ? 'var(--accent)' : 'var(--text-muted)'} />
            <span style={{ color: learningMode ? 'var(--text-accent)' : 'var(--text-muted)' }}>
              Learning Mode
            </span>
            <div className={`toggle-pill ${learningMode ? 'on' : ''}`}>
              <div className="toggle-knob" />
            </div>
          </div>
        </div>
      </header>

      {/* Module Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeModule}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          style={{ flex: 1, overflow: 'hidden' }}
        >
          {activeModule === 'beam'     && <BeamModule     learningMode={learningMode} />}
          {activeModule === 'buckling' && <BucklingModule  learningMode={learningMode} />}
          {activeModule === 'combined' && <CombinedModule  learningMode={learningMode} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
