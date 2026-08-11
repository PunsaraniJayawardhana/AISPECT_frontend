import React, { useState } from 'react';
import { ArrowRight, Sparkles, FileText, CheckCircle, Clock, Layers, AlertCircle } from 'lucide-react';

export default function ModuleOneCard({ data, status, pipelineError }) {
  const [activeTab, setActiveTab] = useState('enriched');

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

  if (status === 'failed' && !(pipelineError && pipelineError.includes('Rejected:'))) {
    return (
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', border: '1px solid rgba(239, 68, 68, 0.2)', background: 'rgba(239, 68, 68, 0.03)' }}>
        <AlertCircle size={36} style={{ color: 'var(--color-danger)', marginBottom: 12 }} />
        <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: 6 }}>Module 1 Execution Failed</h4>
        <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', textAlign: 'center', maxWidth: 450, lineHeight: 1.5 }}>
          {pipelineError || 'An error occurred during requirement enrichment.'}
        </p>
      </div>
    );
  }

  if (status === 'skipped' || (data && data.rejected) || (pipelineError && pipelineError.includes('Rejected:'))) {
    // Extract scoreBefore from data or error message (e.g. "Pre-UVRI score (35%)")
    const errorScoreMatch = pipelineError ? pipelineError.match(/score\s*\((\d+)\s*%\)/i) : null;
    const scoreVal = data?.scoreBefore || (errorScoreMatch ? Number(errorScoreMatch[1]) : 0);

    // Extract threshold from data or error message (e.g. "threshold (50%)")
    const errorThresholdMatch = pipelineError ? pipelineError.match(/threshold\s*\((\d+(?:\.\d+)?)\s*%\)/i) : null;
    const thresholdVal = data?.threshold !== null && data?.threshold !== undefined
      ? Math.round(data.threshold * 1000) / 10
      : (errorThresholdMatch ? Number(errorThresholdMatch[1]) : 72.1);

    const marginVal = Math.round((scoreVal - thresholdVal) * 10) / 10;

    return (
      <div className="glass-card" style={styles.rejectedCard}>
        <div style={styles.rejectedHeader}>
          <div style={styles.titleGroup}>
            <AlertCircle size={22} style={{ color: '#f97316' }} />
            <h3 style={{ color: '#f97316' }}>Quality Gate Rejected</h3>
          </div>
          <div className="status-badge warning" style={{ background: 'rgba(249, 115, 22, 0.15)', color: '#fdba74', border: '1px solid rgba(249, 115, 22, 0.3)' }}>
            Halted
          </div>
        </div>

        <p style={styles.desc}>
          The input user story failed the automated quality gate. The pre-enrichment UVRI score is below the active readiness threshold required to proceed.
        </p>

        {/* Rejection Metrics Row */}
        <div className="metrics-row" style={{ margin: '24px 0', gap: '16px' }}>
          <div className="metric-card" style={{ border: '1px solid rgba(255,255,255,0.05)', flex: 1 }}>
            <div className="form-label" style={{ fontSize: 11 }}>Pre-UVRI Quality Score</div>
            <div className="metric-val low" style={{ color: '#ef4444' }}>
              {scoreVal}%
            </div>
            <span style={styles.metricLabel}>Insufficient coverage</span>
          </div>

          <div style={styles.arrowContainer}>
            <ArrowRight size={24} style={styles.arrowIcon} />
            <span style={{ ...styles.improvementBadge, background: 'rgba(239, 68, 68, 0.15)', color: '#fca5a5', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
              Gate Blocked
            </span>
          </div>

          <div className="metric-card" style={{ border: '1px solid rgba(255,255,255,0.05)', flex: 1 }}>
            <div className="form-label" style={{ fontSize: 11 }}>Required Gate Threshold</div>
            <div className="metric-val" style={{ color: '#38bdf8' }}>
              {thresholdVal}%
            </div>
            <span style={styles.metricLabel}>Minimum readiness bar</span>
          </div>
        </div>

        {/* Margin Notice */}
        <div style={{
          background: 'rgba(239, 68, 68, 0.08)',
          border: '1px solid rgba(239, 68, 68, 0.15)',
          borderRadius: 'var(--border-radius-md)',
          padding: '14px 20px',
          marginBottom: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)', fontWeight: 500 }}>
            Quality Score Margin:
          </span>
          <span style={{ fontSize: '15px', color: '#fca5a5', fontWeight: 700 }}>
            {marginVal}% (Below Bar)
          </span>
        </div>

        {/* Warning callout with details */}
        <div style={{
          background: 'rgba(249, 115, 22, 0.05)',
          borderLeft: '4px solid #f97316',
          borderRadius: '4px',
          padding: '16px 20px',
          marginBottom: '28px',
        }}>
          <h4 style={{ fontSize: '13px', fontWeight: 700, color: '#f97316', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
            Action Required
          </h4>
          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: 1.5, margin: 0 }}>
            Acceptance criteria likely lack coverage, specificity, or testability. Please revise the user story's description or manual acceptance criteria in JIRA to include specific layouts, user actions, or error handlers before re-submitting.
          </p>
        </div>

        {/* Expandable Original requirement */}
        <div className="req-box" style={{ width: '100%' }}>
          <div className="req-box-header">
            <span>Processed JIRA Ticket Input</span>
            <Clock size={12} />
          </div>
          <div className="req-content" style={styles.originalText}>
            {data?.originalRequirement || 'No requirements text extracted.'}
          </div>
        </div>
      </div>
    );
  }

  const {
    originalRequirement,
    enrichedRequirement,
    scoreBefore,
    scoreAfter,
    explicit_ACs = [],
    implicit_ACs = [],
    enriched_ACs = []
  } = data || {};
  const improvement = scoreAfter - scoreBefore;

  const getScoreColorClass = (score) => {
    if (score >= 80) return 'high';
    if (score >= 60) return 'medium';
    return 'low';
  };

  // Fallback parsing if backend returned them combined or old cached data is used
  let finalExplicit = [...explicit_ACs];
  let finalImplicit = [...implicit_ACs];
  let finalEnriched = [...enriched_ACs];

  if (finalExplicit.length === 0 && finalImplicit.length === 0 && finalEnriched.length === 0) {
    if (enrichedRequirement) {
      const lines = enrichedRequirement.split('\n').filter(Boolean);
      lines.forEach((line) => {
        if (line.includes('[Explicit]')) {
          finalExplicit.push(line.replace(/^-\s*\[Explicit\]\s*/i, '').replace(/^\[Explicit\]\s*/i, '').trim());
        } else if (line.includes('[Implicit]')) {
          finalImplicit.push(line.replace(/^-\s*\[Implicit\]\s*/i, '').replace(/^\[Implicit\]\s*/i, '').trim());
        } else {
          const cleaned = line.replace(/^\d+\.\s*/, '').trim();
          if (cleaned) finalEnriched.push(cleaned);
        }
      });
      if (finalEnriched.length === 0) {
        finalEnriched = [...finalExplicit, ...finalImplicit];
      }
    } else if (originalRequirement) {
      finalExplicit = [originalRequirement];
      finalEnriched = [originalRequirement];
    }
  }

  // Ensure enriched has everything if empty
  if (finalEnriched.length === 0 && (finalExplicit.length > 0 || finalImplicit.length > 0)) {
    finalEnriched = [...finalExplicit, ...finalImplicit];
  }

  const renderSelectedACList = () => {
    let listToRender = [];
    let type = 'enriched';

    if (activeTab === 'explicit') {
      listToRender = finalExplicit;
      type = 'explicit';
    } else if (activeTab === 'implicit') {
      listToRender = finalImplicit;
      type = 'implicit';
    } else {
      listToRender = finalEnriched;
      type = 'enriched';
    }

    if (listToRender.length === 0) {
      return <div className="requirement-fallback" style={{ padding: '20px', textAlign: 'center', color: 'var(--color-text-muted)' }}>No criteria found in this category.</div>;
    }

    return (
      <div className="requirement-list">
        {listToRender.map((text, index) => (
          <div key={index} className={`requirement-item ${type}`}>
            <div>
              <span className={`requirement-badge ${type}`}>
                {type === 'explicit' && (
                  <>
                    <FileText size={10} style={{ marginRight: '4px' }} />
                    Explicit AC
                  </>
                )}
                {type === 'implicit' && (
                  <>
                    <Sparkles size={10} style={{ marginRight: '4px' }} />
                    Implicit (AI Enriched)
                  </>
                )}
                {type === 'enriched' && (
                  <>
                    <Layers size={10} style={{ marginRight: '4px' }} />
                    Enriched AC
                  </>
                )}
              </span>
            </div>
            <div className="requirement-text">
              {text}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const getTabBtnStyle = (tabName) => {
    const isActive = activeTab === tabName;
    if (!isActive) {
      return styles.tabBtn;
    }

    let activeBg = 'rgba(99, 102, 241, 0.25)';
    let activeBorder = 'rgba(99, 102, 241, 0.40)';
    let activeShadow = 'rgba(99, 102, 241, 0.15)';

    if (tabName === 'implicit') {
      activeBg = 'rgba(6, 182, 212, 0.25)';
      activeBorder = 'rgba(6, 182, 212, 0.40)';
      activeShadow = 'rgba(6, 182, 212, 0.15)';
    } else if (tabName === 'enriched') {
      activeBg = 'rgba(168, 85, 247, 0.25)';
      activeBorder = 'rgba(168, 85, 247, 0.40)';
      activeShadow = 'rgba(168, 85, 247, 0.15)';
    }

    return {
      ...styles.tabBtn,
      fontWeight: '700',
      color: '#fff',
      background: activeBg,
      border: `1px solid ${activeBorder}`,
      boxShadow: `0 2px 10px ${activeShadow}`,
    };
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

        <div className="req-box" style={{ borderColor: 'rgba(99, 102, 241, 0.25)', background: 'rgba(99, 102, 241, 0.03)', display: 'flex', flexDirection: 'column' }}>
          <div className="req-box-header" style={{ color: '#a5b4fc', display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'stretch', marginBottom: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <span>Enriched Verifiable Specification</span>
              <Sparkles size={12} />
            </div>
            <div className="ac-tabs" style={styles.tabContainer}>
              <button 
                type="button"
                style={getTabBtnStyle('explicit')} 
                onClick={() => setActiveTab('explicit')}
              >
                Explicit ({finalExplicit.length})
              </button>
              <button 
                type="button"
                style={getTabBtnStyle('implicit')} 
                onClick={() => setActiveTab('implicit')}
              >
                Implicit ({finalImplicit.length})
              </button>
              <button 
                type="button"
                style={getTabBtnStyle('enriched')} 
                onClick={() => setActiveTab('enriched')}
              >
                Enriched ({finalEnriched.length})
              </button>
            </div>
          </div>
          <div className="req-content" style={{ padding: 0 }}>
            {renderSelectedACList()}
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
  tabContainer: {
    display: 'flex',
    gap: '6px',
    background: 'rgba(255, 255, 255, 0.03)',
    padding: '4px',
    borderRadius: '8px',
    border: '1px solid rgba(255, 255, 255, 0.05)',
  },
  tabBtn: {
    flex: 1,
    padding: '6px 12px',
    fontSize: '11px',
    fontWeight: '600',
    color: 'var(--color-text-secondary)',
    background: 'transparent',
    border: '1px solid transparent',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
    textAlign: 'center',
    outline: 'none',
  },
  rejectedCard: {
    display: 'flex',
    flexDirection: 'column',
    border: '1px solid rgba(249, 115, 22, 0.25)',
    background: 'rgba(249, 115, 22, 0.02)',
  },
  rejectedHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '14px',
    paddingBottom: '14px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
  },
};
