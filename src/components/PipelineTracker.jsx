import React from 'react';
import { Check, Loader, AlertTriangle, Play, HelpCircle } from 'lucide-react';

export default function PipelineTracker({ steps, activeStep, onStepClick }) {
  const getStepStatusClass = (status, index) => {
    if (index === activeStep) return 'step-item active';
    if (status === 'success') return 'step-item completed';
    return 'step-item';
  };

  const renderIcon = (status, index) => {
    if (status === 'running') {
      return <Loader size={18} className="animate-spin" style={{ color: 'var(--color-primary)' }} />;
    }
    if (status === 'success') {
      return <Check size={18} />;
    }
    if (status === 'failed') {
      return <AlertTriangle size={18} style={{ color: 'var(--color-danger)' }} />;
    }
    if (status === 'skipped') {
      return <HelpCircle size={18} style={{ color: 'var(--color-text-muted)' }} />;
    }
    if (index === activeStep) {
      return <Play size={14} fill="currentColor" style={{ marginLeft: 2 }} />;
    }
    return <span>{index + 1}</span>;
  };

  return (
    <div className="glass-card" style={styles.card}>
      <h3 style={styles.title}>Execution Pipeline</h3>
      <p style={styles.subtitle}>Track progress across test modules</p>

      <div className="pipeline-stepper" style={styles.stepper}>
        {steps.map((step, idx) => (
          <div
            key={step.id}
            className={getStepStatusClass(step.status, idx)}
            onClick={() => onStepClick(idx)}
            style={{
              ...styles.step,
              opacity: step.status === 'idle' && idx !== activeStep ? 0.6 : 1,
            }}
          >
            <div className="step-indicator" style={styles.indicator}>
              {renderIcon(step.status, idx)}
            </div>
            <div className="step-info">
              <span className="step-title" style={styles.stepTitle}>
                {step.name}
              </span>
              <span className="step-desc">
                {step.status === 'idle' && 'Waiting to start...'}
                {step.status === 'running' && 'Analyzing data...'}
                {step.status === 'success' && (step.resultSummary || 'Finished successfully')}
                {step.status === 'failed' && 'Execution halted'}
                {step.status === 'skipped' && 'Bypassed (below threshold)'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  card: {
    display: 'flex',
    flexDirection: 'column',
    padding: '24px',
  },
  title: {
    fontSize: '18px',
    marginBottom: '4px',
  },
  subtitle: {
    fontSize: '13px',
    color: 'var(--color-text-muted)',
    marginBottom: '28px',
  },
  stepper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '32px',
  },
  step: {
    userSelect: 'none',
  },
  indicator: {
    transition: 'var(--transition-smooth)',
  },
  stepTitle: {
    fontSize: '14px',
    fontWeight: 700,
  },
};
