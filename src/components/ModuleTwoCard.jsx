import React, { useState } from 'react';
import { 
  Eye, 
  HelpCircle, 
  AlertCircle, 
  CheckCircle2, 
  AlertTriangle, 
  Ban, 
  ArrowUpRight, 
  Filter, 
  Layers, 
  ShieldAlert, 
  CheckSquare, 
  XSquare,
  Sparkles,
  Info,
  Clock
} from 'lucide-react';

export default function ModuleTwoCard({ data, status, customThreshold }) {
  const [activeTab, setActiveTab] = useState('ALL'); // 'ALL' | 'HIGH' | 'MEDIUM' | 'LOW'
  const [reviewedIds, setReviewedIds] = useState(new Set());

  // 1. Idle State
  if (status === 'idle') {
    return (
      <div className="glass-card" style={styles.idleCard}>
        <div style={styles.iconCircle}>
          <Eye size={32} style={styles.idleIcon} />
        </div>
        <h4 style={styles.idleTitle}>Module 2: UI Discrepancy Validation</h4>
        <p style={styles.idleText}>
          Validates static acceptance criteria against Figma design specifications over multi-pass vision runs ($N=5$) to calculate Confidence Index (CI) ratings.
        </p>
      </div>
    );
  }

  // 2. Running State - Live Pipeline Progress Tracker
  if (status === 'running') {
    return (
      <div className="glass-card" style={styles.runningCard}>
        <div style={styles.spinnerWrapper}>
          <div style={styles.spinner} className="animate-spin" />
          <Sparkles size={18} style={styles.sparkleIcon} />
        </div>

        <h4 style={styles.runningTitle}>Module 2 Pipeline Processing...</h4>
        <p style={styles.runningText}>
          Scanning UI elements, pre-classifying ACs, and executing multi-pass vision validation ($N=5$ passes).
        </p>

        {/* Live Multi-Step Tracker Progress */}
        <div style={styles.liveProgressBox}>
          <div style={styles.liveStepItem}>
            <CheckCircle2 size={14} style={{ color: 'var(--color-success)' }} />
            <span>Classifying ACs (Static vs Dynamic)</span>
          </div>
          <div style={styles.liveStepItemActive}>
            <Clock size={14} className="animate-spin" style={{ color: 'var(--color-primary)' }} />
            <span style={{ fontWeight: 700, color: '#fff' }}>Running Vision Validation (Passes 1 to 5)...</span>
          </div>
          <div style={styles.liveStepItemPending}>
            <div style={styles.dotPending} />
            <span>Computing Confidence Index & Feedback</span>
          </div>
        </div>
      </div>
    );
  }

  // 3. Skipped State (Below Threshold)
  if (status === 'skipped') {
    return (
      <div className="glass-card" style={styles.skippedCard}>
        <Ban size={36} style={styles.skippedIcon} />
        <h4 style={styles.skippedTitle}>Module 2: Pipeline Halted</h4>
        <p style={styles.skippedText}>
          The UI discrepancy score failed to meet the required threshold of <strong>{customThreshold}%</strong>. Executions for Module 3 were automatically bypassed.
        </p>
      </div>
    );
  }

  // Extract response metrics
  const { 
    score = 0, 
    threshold = customThreshold || 70, 
    discrepancies = [], 
    highConfidence = [], 
    mediumConfidence = [], 
    lowConfidence = [],
    staticACsCount = 4,
    dynamicACsCount = 2,
    nPasses = 5
  } = data || {};

  const isPassed = score >= threshold;

  // Filter items based on active tab
  const getFilteredItems = () => {
    if (activeTab === 'HIGH') return highConfidence.length > 0 ? highConfidence : discrepancies.filter(d => d.confidence_label === 'HIGH');
    if (activeTab === 'MEDIUM') return mediumConfidence.length > 0 ? mediumConfidence : discrepancies.filter(d => d.confidence_label === 'MEDIUM');
    if (activeTab === 'LOW') return lowConfidence.length > 0 ? lowConfidence : discrepancies.filter(d => d.confidence_label === 'LOW');
    return discrepancies;
  };

  const filteredItems = getFilteredItems();

  const toggleReview = (id) => {
    setReviewedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const highCount = highConfidence.length || discrepancies.filter(d => d.confidence_label === 'HIGH').length;
  const medCount = mediumConfidence.length || discrepancies.filter(d => d.confidence_label === 'MEDIUM').length;
  const lowCount = lowConfidence.length || discrepancies.filter(d => d.confidence_label === 'LOW').length;

  return (
    <div className="glass-card" style={styles.card}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.titleGroup}>
          <div style={styles.headerBadge}>
            <Eye size={18} style={{ color: 'var(--color-secondary)' }} />
          </div>
          <div>
            <h3>Module 2: UI Discrepancy Validation</h3>
            <span style={styles.subText}>Multi-pass vision analysis (N={nPasses} passes) & Confidence Index evaluation</span>
          </div>
        </div>

        <div className={`status-badge ${isPassed ? 'success' : 'failed'}`}>
          {isPassed ? <CheckCircle2 size={13} /> : <AlertCircle size={13} />}
          {isPassed ? 'Threshold Passed' : 'Threshold Failed'}
        </div>
      </div>

      {/* Metric Summary Dashboard Cards (The 3 Confidence Levels + AC Split) */}
      <div style={styles.summaryGrid}>
        {/* High Confidence Metric */}
        <div 
          style={{ 
            ...styles.summaryCard, 
            borderColor: activeTab === 'HIGH' ? 'var(--color-success)' : 'rgba(16, 185, 129, 0.25)',
            background: activeTab === 'HIGH' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(16, 185, 129, 0.05)'
          }}
          onClick={() => setActiveTab('HIGH')}
          className="clickable"
        >
          <div style={styles.summaryCardHeader}>
            <span style={{ ...styles.badgeDot, background: 'var(--color-success)' }} />
            <span style={styles.summaryTitle}>HIGH CONFIDENCE</span>
            <span className="m2-confidence-badge high" style={{ marginLeft: 'auto' }}>≥ 80%</span>
          </div>
          <div style={{ ...styles.summaryVal, color: '#34d399' }}>{highCount}</div>
          <span style={styles.summarySub}>Passed to Module 3 (Defects)</span>
        </div>

        {/* Medium Confidence Metric */}
        <div 
          style={{ 
            ...styles.summaryCard, 
            borderColor: activeTab === 'MEDIUM' ? 'var(--color-warning)' : 'rgba(245, 158, 11, 0.25)',
            background: activeTab === 'MEDIUM' ? 'rgba(245, 158, 11, 0.12)' : 'rgba(245, 158, 11, 0.05)'
          }}
          onClick={() => setActiveTab('MEDIUM')}
          className="clickable"
        >
          <div style={styles.summaryCardHeader}>
            <span style={{ ...styles.badgeDot, background: 'var(--color-warning)' }} />
            <span style={styles.summaryTitle}>MEDIUM CONFIDENCE</span>
            <span className="m2-confidence-badge medium" style={{ marginLeft: 'auto' }}>60 - 79%</span>
          </div>
          <div style={{ ...styles.summaryVal, color: '#fbbf24' }}>{medCount}</div>
          <span style={styles.summarySub}>Needs QA Human Review</span>
        </div>

        {/* Low Confidence Metric */}
        <div 
          style={{ 
            ...styles.summaryCard, 
            borderColor: activeTab === 'LOW' ? 'var(--color-text-muted)' : 'rgba(107, 114, 128, 0.25)',
            background: activeTab === 'LOW' ? 'rgba(107, 114, 128, 0.12)' : 'rgba(107, 114, 128, 0.05)'
          }}
          onClick={() => setActiveTab('LOW')}
          className="clickable"
        >
          <div style={styles.summaryCardHeader}>
            <span style={{ ...styles.badgeDot, background: 'var(--color-text-muted)' }} />
            <span style={styles.summaryTitle}>LOW / DISCARDED</span>
            <span className="m2-confidence-badge low" style={{ marginLeft: 'auto' }}>&lt; 60%</span>
          </div>
          <div style={{ ...styles.summaryVal, color: '#9ca3af' }}>{lowCount}</div>
          <span style={styles.summarySub}>Filtered Hallucinations</span>
        </div>
      </div>

      {/* Threshold Progress Gauge */}
      <div style={styles.thresholdGaugeBox}>
        <div style={styles.gaugeHeader}>
          <div>
            <span style={styles.gaugeLabel}>CONFORMANCE SCORE</span>
            <div style={{ ...styles.gaugeVal, color: isPassed ? 'var(--color-success)' : 'var(--color-danger)' }}>
              {score}%
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={styles.gaugeLabel}>REQUIRED THRESHOLD</span>
            <div style={styles.gaugeVal}>{threshold}%</div>
          </div>
        </div>

        <div className="progress-bar-container">
          <div
            style={{
              position: 'absolute',
              left: `${threshold}%`,
              top: 0,
              bottom: 0,
              width: '2px',
              backgroundColor: '#fff',
              zIndex: 3,
              boxShadow: '0 0 8px #fff'
            }}
            title={`Threshold: ${threshold}%`}
          />
          <div
            className={`progress-bar-fill ${isPassed ? 'success' : 'warning'}`}
            style={{ width: `${score}%` }}
          />
        </div>

        <div style={styles.acSplitRow}>
          <div style={styles.acPill}>
            <Layers size={13} style={{ color: 'var(--color-secondary)' }} />
            <span>Static ACs (Visually Validated): <strong>{staticACsCount}</strong></span>
          </div>
          <div style={styles.acPill}>
            <ArrowUpRight size={13} style={{ color: 'var(--color-primary)' }} />
            <span>Dynamic ACs (Deferred to M3): <strong>{dynamicACsCount}</strong></span>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="m2-filter-tabs">
        <button
          className={`m2-tab-btn ${activeTab === 'ALL' ? 'active' : ''}`}
          onClick={() => setActiveTab('ALL')}
        >
          <span>All Findings</span>
          <span className="m2-pill-count">{discrepancies.length}</span>
        </button>

        <button
          className={`m2-tab-btn ${activeTab === 'HIGH' ? 'active' : ''}`}
          onClick={() => setActiveTab('HIGH')}
        >
          <ShieldAlert size={14} style={{ color: '#34d399' }} />
          <span>High Confidence</span>
          <span className="m2-pill-count">{highCount}</span>
        </button>

        <button
          className={`m2-tab-btn ${activeTab === 'MEDIUM' ? 'active' : ''}`}
          onClick={() => setActiveTab('MEDIUM')}
        >
          <AlertTriangle size={14} style={{ color: '#fbbf24' }} />
          <span>Needs QA Review</span>
          <span className="m2-pill-count">{medCount}</span>
        </button>

        <button
          className={`m2-tab-btn ${activeTab === 'LOW' ? 'active' : ''}`}
          onClick={() => setActiveTab('LOW')}
        >
          <span>Discarded</span>
          <span className="m2-pill-count">{lowCount}</span>
        </button>
      </div>

      {/* QA Feedback Text Cards for HIGH & MEDIUM Findings */}
      <div style={styles.feedbackList}>
        {filteredItems && filteredItems.length > 0 ? (
          filteredItems.map((item, idx) => {
            const isHigh = item.confidence_label === 'HIGH';
            const isMed = item.confidence_label === 'MEDIUM';
            const accentClass = isHigh ? 'high-accent' : isMed ? 'medium-accent' : 'low-accent';
            const isReviewed = reviewedIds.has(item.id || idx);

            return (
              <div key={item.id || idx} className={`m2-feedback-card ${accentClass}`}>
                {/* Header row: Element Name, Type, Severity, Confidence Badge */}
                <div style={styles.itemHeader}>
                  <div style={styles.itemTitleGroup}>
                    <h5 style={styles.itemElementName}>
                      {item.element_name || item.feature || `UI Discrepancy #${idx + 1}`}
                    </h5>
                    <span style={styles.locationTag}>
                      📍 {item.location || 'Screen Region'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={styles.typeBadge}>
                      {item.discrepancy_type || 'UI Issue'}
                    </span>

                    <span className={`m2-confidence-badge ${item.confidence_label?.toLowerCase() || 'high'}`}>
                      {item.confidence_label || 'HIGH'} ({item.identified_in_runs || 5}/{nPasses} runs)
                    </span>
                  </div>
                </div>

                {/* Natural Language Feedback Text Block */}
                <div style={styles.feedbackBox}>
                  <div style={styles.feedbackHeaderLabel}>
                    <Info size={14} style={{ color: 'var(--color-secondary)' }} />
                    <span>AI QA FEEDBACK ANALYSIS</span>
                  </div>
                  <p style={styles.feedbackText}>
                    {item.feedback || item.description || 'No detailed feedback provided for this discrepancy.'}
                  </p>
                </div>

                {/* Violated Requirement Criterion */}
                {item.violated_criterion && (
                  <div style={styles.criterionBox}>
                    <span style={styles.criterionLabel}>VIOLATED SPECIFICATION / AC:</span>
                    <span style={styles.criterionText}>"{item.violated_criterion}"</span>
                  </div>
                )}

                {/* Footer Action Row for QA Engineer */}
                <div style={styles.itemFooter}>
                  <div style={styles.severityGroup}>
                    <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>SEVERITY:</span>
                    <span style={{ 
                      fontSize: '11px', 
                      fontWeight: 700, 
                      color: item.severity === 'HIGH' ? '#fca5a5' : item.severity === 'MEDIUM' ? '#fde68a' : '#9ca3af' 
                    }}>
                      {item.severity || 'MEDIUM'}
                    </span>
                  </div>

                  <button
                    onClick={() => toggleReview(item.id || idx)}
                    style={{
                      ...styles.reviewBtn,
                      background: isReviewed ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                      color: isReviewed ? '#6ee7b7' : 'var(--color-text-secondary)',
                      borderColor: isReviewed ? 'rgba(16, 185, 129, 0.3)' : 'var(--border-color)'
                    }}
                  >
                    {isReviewed ? <CheckSquare size={14} /> : <XSquare size={14} />}
                    <span>{isReviewed ? 'Reviewed by QA' : 'Mark as Reviewed'}</span>
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '40px 24px',
            textAlign: 'center',
            background: 'rgba(16, 185, 129, 0.04)',
            border: '1px solid rgba(16, 185, 129, 0.2)',
            borderRadius: 'var(--border-radius-md)',
          }}>
            <div style={{
              width: '52px',
              height: '52px',
              borderRadius: '50%',
              background: 'rgba(16, 185, 129, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '14px'
            }}>
              <CheckCircle2 size={28} style={{ color: '#34d399' }} />
            </div>
            <h4 style={{ fontSize: '16px', fontWeight: 700, color: '#fff', marginBottom: '6px' }}>
              {discrepancies.length === 0 ? '100% Quality Conformance Achieved!' : `No ${activeTab} Findings`}
            </h4>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', maxWidth: '420px', lineHeight: 1.6 }}>
              {discrepancies.length === 0
                ? `All ${staticACsCount} static Acceptance Criteria evaluated across ${nPasses} vision passes matched the UI design spec with 0 discrepancies.`
                : `No discrepancies match the selected "${activeTab}" filter tag.`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  card: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  headerBadge: {
    width: '38px',
    height: '38px',
    borderRadius: '10px',
    background: 'rgba(6, 182, 212, 0.1)',
    border: '1px solid rgba(6, 182, 212, 0.2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  subText: {
    fontSize: '12px',
    color: 'var(--color-text-muted)',
    marginTop: '2px',
  },
  /* Summary metric cards */
  summaryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
    gap: '14px',
  },
  summaryCard: {
    border: '1px solid',
    borderRadius: 'var(--border-radius-md)',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
  },
  summaryCardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  badgeDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
  },
  summaryTitle: {
    fontSize: '10px',
    fontWeight: 700,
    letterSpacing: '0.05em',
    color: 'var(--color-text-muted)',
  },
  summaryVal: {
    fontSize: '28px',
    fontWeight: 800,
    lineHeight: 1.1,
  },
  summarySub: {
    fontSize: '11px',
    color: 'var(--color-text-secondary)',
  },
  /* Threshold Box */
  thresholdGaugeBox: {
    background: 'rgba(15, 23, 42, 0.4)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--border-radius-md)',
    padding: '18px 20px',
  },
  gaugeHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  gaugeLabel: {
    fontSize: '10px',
    fontWeight: 700,
    color: 'var(--color-text-muted)',
    letterSpacing: '0.05em',
  },
  gaugeVal: {
    fontSize: '22px',
    fontWeight: 800,
  },
  acSplitRow: {
    display: 'flex',
    gap: '16px',
    marginTop: '12px',
    flexWrap: 'wrap',
  },
  acPill: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid var(--border-color)',
    borderRadius: '6px',
    padding: '4px 10px',
    fontSize: '12px',
    color: 'var(--color-text-secondary)',
  },
  /* Feedback list */
  feedbackList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  itemHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '12px',
    marginBottom: '12px',
    flexWrap: 'wrap',
  },
  itemTitleGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  itemElementName: {
    fontSize: '15px',
    fontWeight: 700,
    color: '#fff',
  },
  locationTag: {
    fontSize: '12px',
    color: 'var(--color-text-muted)',
  },
  typeBadge: {
    fontSize: '11px',
    fontWeight: 600,
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid var(--border-color)',
    padding: '3px 8px',
    borderRadius: '4px',
    color: 'var(--color-text-secondary)',
  },
  feedbackBox: {
    background: 'rgba(8, 12, 22, 0.6)',
    border: '1px solid rgba(255, 255, 255, 0.06)',
    borderRadius: '8px',
    padding: '14px 16px',
    marginBottom: '12px',
  },
  feedbackHeaderLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '10px',
    fontWeight: 700,
    letterSpacing: '0.05em',
    color: 'var(--color-secondary)',
    marginBottom: '6px',
  },
  feedbackText: {
    fontSize: '13.5px',
    color: 'var(--color-text-primary)',
    lineHeight: 1.55,
  },
  criterionBox: {
    fontSize: '12px',
    color: 'var(--color-text-secondary)',
    marginBottom: '14px',
    display: 'flex',
    gap: '6px',
    alignItems: 'baseline',
    flexWrap: 'wrap',
  },
  criterionLabel: {
    fontSize: '10px',
    fontWeight: 700,
    letterSpacing: '0.05em',
    color: 'var(--color-text-muted)',
  },
  criterionText: {
    fontStyle: 'italic',
    color: '#cbd5e1',
  },
  itemFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '10px',
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
  },
  severityGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  reviewBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 12px',
    borderRadius: '6px',
    border: '1px solid',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '36px',
    textAlign: 'center',
    color: 'var(--color-text-muted)',
    fontSize: '14px',
  },
  /* State Screens */
  idleCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    padding: '56px 24px',
    borderStyle: 'dashed',
    background: 'transparent',
  },
  iconCircle: {
    width: '64px',
    height: '64px',
    borderRadius: '50%',
    background: 'rgba(6, 182, 212, 0.08)',
    border: '1px solid rgba(6, 182, 212, 0.15)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '16px',
  },
  idleIcon: {
    color: 'var(--color-secondary)',
  },
  idleTitle: {
    fontSize: '18px',
    fontWeight: 700,
    marginBottom: '8px',
  },
  idleText: {
    fontSize: '13.5px',
    color: 'var(--color-text-muted)',
    maxWidth: '420px',
    lineHeight: 1.6,
  },
  runningCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    padding: '48px 24px',
  },
  spinnerWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '20px',
  },
  spinner: {
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    border: '3px solid rgba(99, 102, 241, 0.15)',
    borderTopColor: 'var(--color-primary)',
  },
  sparkleIcon: {
    position: 'absolute',
    color: 'var(--color-secondary)',
  },
  runningTitle: {
    fontSize: '17px',
    fontWeight: 700,
    color: '#fff',
    marginBottom: '6px',
  },
  runningText: {
    fontSize: '13px',
    color: 'var(--color-text-muted)',
    maxWidth: '400px',
    marginBottom: '24px',
  },
  liveProgressBox: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    background: 'rgba(15, 23, 42, 0.6)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--border-radius-md)',
    padding: '16px 20px',
    textAlign: 'left',
    width: '100%',
    maxWidth: '380px',
    fontSize: '13px',
  },
  liveStepItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    color: 'var(--color-text-secondary)',
  },
  liveStepItemActive: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    color: 'var(--color-primary)',
  },
  liveStepItemPending: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    color: 'var(--color-text-muted)',
  },
  dotPending: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: 'rgba(255, 255, 255, 0.2)',
    marginLeft: '3px',
  },
  skippedCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    padding: '48px 24px',
    background: 'rgba(239, 68, 68, 0.02)',
    borderColor: 'rgba(239, 68, 68, 0.15)',
  },
  skippedIcon: {
    color: 'var(--color-danger)',
    marginBottom: '16px',
    opacity: 0.6,
  },
  skippedTitle: {
    fontSize: '17px',
    fontWeight: 700,
    color: '#fca5a5',
    marginBottom: '6px',
  },
  skippedText: {
    fontSize: '13.5px',
    color: 'var(--color-text-secondary)',
    maxWidth: '400px',
  },
};
