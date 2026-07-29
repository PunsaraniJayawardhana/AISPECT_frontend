import React from 'react';
import { ArrowRight, Sparkles, FileText, CheckCircle, Clock } from 'lucide-react';

export default function ModuleOneCard({ data, status }) {
  if (status === 'idle') {
    return (
      <div className="glass-card" style={styles.idleCard}>
        <FileText size={36} style={styles.idleIcon} />
        <h4 style={styles.idleTitle}>Module 1: Requirement Enrichment</h4>
        <p style={styles.idleText}>Trigger the pipeline to extract and enrich the JIRA ticket requirements.</p>
      </div>
    );
  }

  if (status === 'running') {
    return (
      <div className="glass-card" style={styles.runningCard}>
        <div style={styles.spinner} className="animate-spin" />
        <h4 style={styles.runningTitle}>Module 1 processing...</h4>
        <p style={styles.runningText}>Extracting requirements from the JIRA ticket and applying AI-driven enrichment models.</p>
      </div>
    );
  }

  const { originalRequirement, enrichedRequirement, scoreBefore, scoreAfter } = data || {};
  const improvement = scoreAfter - scoreBefore;

  const getScoreColorClass = (score) => {
    if (score >= 80) return 'high';
    if (score >= 60) return 'medium';
    return 'low';
  };

  const renderEnrichedRequirement = (text) => {
    if (!text) {
      return <div className="requirement-fallback">No enrichment generated.</div>;
    }

    const lines = text.split('\n').filter((line) => line.trim() !== '');

    return (
      <div className="requirement-list">
        {lines.map((line, index) => {
          const isImplicit = line.includes('[Implicit]');
          const isExplicit = line.includes('[Explicit]');

          if (isImplicit) {
            const cleanText = line
              .replace(/^-\s*\[Implicit\]\s*/i, '')
              .replace(/^\[Implicit\]\s*/i, '')
              .trim();
            return (
              <div key={index} className="requirement-item implicit">
                <div>
                  <span className="requirement-badge implicit">
                    <Sparkles size={10} style={{ marginRight: '4px' }} />
                    Implicit (AI Enriched)
                  </span>
                </div>
                <div className="requirement-text">
                  {cleanText}
                </div>
              </div>
            );
          }

          if (isExplicit) {
            const cleanText = line
              .replace(/^-\s*\[Explicit\]\s*/i, '')
              .replace(/^\[Explicit\]\s*/i, '')
              .trim();
            return (
              <div key={index} className="requirement-item explicit">
                <div>
                  <span className="requirement-badge explicit">
                    <FileText size={10} style={{ marginRight: '4px' }} />
                    Explicit AC
                  </span>
                </div>
                <div className="requirement-text explicit">
                  {cleanText}
                </div>
              </div>
            );
          }

          // Fallback line rendering
          return (
            <div key={index} className="requirement-fallback">
              {line}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="glass-card" style={styles.card}>
      <div style={styles.header}>
        <div style={styles.titleGroup}>
          <Sparkles size={20} style={{ color: 'var(--color-secondary)' }} />
          <h3>Module 1: Requirement Enrichment Results</h3>
        </div>
        <div className="status-badge success">
          <CheckCircle size={12} />
          Complete
        </div>
      </div>

      <p style={styles.desc}>
        Requirement details extracted from the ticket have been contextualized and structured into verifiable test objectives.
      </p>

      {/* Metrics Row */}
      <div className="metrics-row">
        <div className="metric-card">
          <div className="form-label" style={{ fontSize: 11 }}>Raw Requirement Score</div>
          <div className={`metric-val ${getScoreColorClass(scoreBefore)}`}>
            {scoreBefore}%
          </div>
          <span style={styles.metricLabel}>Low specification coverage</span>
        </div>

        <div style={styles.arrowContainer}>
          <ArrowRight size={24} style={styles.arrowIcon} />
          {improvement > 0 && (
            <span style={styles.improvementBadge}>+{improvement}% Quality</span>
          )}
        </div>

        <div className="metric-card">
          <div className="form-label" style={{ fontSize: 11 }}>Enriched Requirement Score</div>
          <div className={`metric-val ${getScoreColorClass(scoreAfter)}`}>
            {scoreAfter}%
          </div>
          <span style={styles.metricLabel}>Fully testable criteria</span>
        </div>
      </div>

      {/* Comparison Grid */}
      <div className="requirement-compare">
        <div className="req-box">
          <div className="req-box-header">
            <span>Original JIRA Ticket Input</span>
            <Clock size={12} />
          </div>
          <div className="req-content" style={styles.originalText}>
            {originalRequirement || 'No requirement extracted.'}
          </div>
        </div>

        <div className="req-box" style={{ borderColor: 'rgba(99, 102, 241, 0.25)', background: 'rgba(99, 102, 241, 0.03)' }}>
          <div className="req-box-header" style={{ color: '#a5b4fc' }}>
            <span>Enriched Verifiable Specification</span>
            <Sparkles size={12} />
          </div>
          <div className="req-content" style={{ padding: 0 }}>
            {renderEnrichedRequirement(enrichedRequirement)}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  card: {
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  titleGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  desc: {
    fontSize: '13.5px',
    color: 'var(--color-text-secondary)',
    marginBottom: '20px',
  },
  arrowContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '4px',
  },
  arrowIcon: {
    color: 'var(--color-text-muted)',
  },
  improvementBadge: {
    fontSize: '11px',
    fontWeight: 700,
    color: 'var(--color-success)',
    background: 'rgba(16, 185, 129, 0.1)',
    padding: '2px 8px',
    borderRadius: '4px',
    textTransform: 'uppercase',
  },
  metricLabel: {
    fontSize: '11px',
    color: 'var(--color-text-muted)',
  },
  originalText: {
    color: 'var(--color-text-secondary)',
    fontStyle: 'italic',
  },
  enrichedText: {
    color: 'var(--color-text-primary)',
    fontWeight: 500,
  },
  /* State Screens */
  idleCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    padding: '48px 24px',
    borderStyle: 'dashed',
    background: 'transparent',
  },
  idleIcon: {
    color: 'var(--color-text-muted)',
    marginBottom: '16px',
    opacity: 0.6,
  },
  idleTitle: {
    fontSize: '16px',
    fontWeight: 700,
    marginBottom: '6px',
  },
  idleText: {
    fontSize: '13px',
    color: 'var(--color-text-muted)',
    maxWidth: '320px',
  },
  runningCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    padding: '52px 24px',
  },
  spinner: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    border: '3px solid rgba(99, 102, 241, 0.15)',
    borderTopColor: 'var(--color-primary)',
    marginBottom: '18px',
  },
  runningTitle: {
    fontSize: '16px',
    fontWeight: 700,
    color: 'var(--color-text-primary)',
    marginBottom: '6px',
  },
  runningText: {
    fontSize: '13px',
    color: 'var(--color-text-muted)',
    maxWidth: '360px',
  },
};
