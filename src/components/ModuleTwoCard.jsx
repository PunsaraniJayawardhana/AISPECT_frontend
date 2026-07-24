import React from 'react';
import { Eye, HelpCircle, AlertCircle, CheckCircle, Ban, ArrowUpRight } from 'lucide-react';

export default function ModuleTwoCard({ data, status, customThreshold }) {
  if (status === 'idle') {
    return (
      <div className="glass-card" style={styles.idleCard}>
        <Eye size={36} style={styles.idleIcon} />
        <h4 style={styles.idleTitle}>Module 2: UI Discrepancy Validation</h4>
        <p style={styles.idleText}>Validates discrepancies between requirement specifications and current user interfaces.</p>
      </div>
    );
  }

  if (status === 'running') {
    return (
      <div className="glass-card" style={styles.runningCard}>
        <div style={styles.spinner} className="animate-spin" />
        <h4 style={styles.runningTitle}>Module 2 processing...</h4>
        <p style={styles.runningText}>Scanning UI extraction targets and matching mock discrepancies against specification targets.</p>
      </div>
    );
  }

  if (status === 'skipped') {
    return (
      <div className="glass-card" style={styles.skippedCard}>
        <Ban size={36} style={styles.skippedIcon} />
        <h4 style={styles.skippedTitle}>Module 2: Pipeline Halted</h4>
        <p style={styles.skippedText}>
          The discrepancy score failed to meet the required threshold of <strong>{customThreshold}%</strong>. Executions for Module 3 are disabled.
        </p>
      </div>
    );
  }

  const { score, threshold, discrepancies } = data || {};
  const isPassed = score >= threshold;

  const getSeverityStyle = (severity) => {
    switch (severity.toLowerCase()) {
      case 'high': return { color: '#fca5a5', background: 'rgba(239, 68, 68, 0.12)' };
      case 'medium': return { color: '#fde68a', background: 'rgba(245, 158, 11, 0.12)' };
      default: return { color: '#9ca3af', background: 'rgba(156, 163, 175, 0.12)' };
    }
  };

  const getStatusBadgeClass = (s) => {
    if (s === 'PASS') return 'status-badge success';
    if (s === 'WARNING') return 'status-badge idle';
    return 'status-badge failed';
  };

  return (
    <div className="glass-card" style={styles.card}>
      <div style={styles.header}>
        <div style={styles.titleGroup}>
          <Eye size={20} style={{ color: 'var(--color-secondary)' }} />
          <h3>Module 2: UI Discrepancy Validation Results</h3>
        </div>
        <div className={`status-badge ${isPassed ? 'success' : 'failed'}`}>
          {isPassed ? <CheckCircle size={12} /> : <AlertCircle size={12} />}
          {isPassed ? 'Threshold Pass' : 'Threshold Fail'}
        </div>
      </div>

      <p style={styles.desc}>
        Validating UI extraction mappings against requirements database to measure conformance and locate potential issues.
      </p>

      {/* Threshold Comparison Section */}
      <div style={styles.thresholdBox}>
        <div style={styles.thresholdBoxHeader}>
          <div>
            <span style={styles.boxLabel}>MODULE 2 SCORE</span>
            <div style={{ ...styles.boxValue, color: isPassed ? 'var(--color-success)' : 'var(--color-danger)' }}>
              {score}%
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={styles.boxLabel}>REQUIRED THRESHOLD</span>
            <div style={styles.boxValue}>
              {threshold}%
            </div>
          </div>
        </div>

        <div className="progress-bar-container">
          {/* Threshold indicator line */}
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

        <div style={styles.thresholdStatus}>
          {isPassed ? (
            <div style={{ color: 'var(--color-success)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ArrowUpRight size={14} />
              <span>Score is above threshold. Advancing to Module 3 documents generation.</span>
            </div>
          ) : (
            <div style={{ color: 'var(--color-danger)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Ban size={14} />
              <span>Score failed threshold validation. Module 3 steps skipped.</span>
            </div>
          )}
        </div>
      </div>

      {/* Discrepancies Table */}
      <div style={{ overflowX: 'auto' }}>
        <table className="discrepancy-table">
          <thead>
            <tr>
              <th>Feature ID</th>
              <th>Target Feature</th>
              <th>Extracted Discrepancy</th>
              <th>Severity</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {discrepancies && discrepancies.length > 0 ? (
              discrepancies.map((d) => (
                <tr key={d.id}>
                  <td style={{ fontWeight: 600, color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>
                    #{d.id}
                  </td>
                  <td style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>
                    {d.feature}
                  </td>
                  <td>{d.description}</td>
                  <td>
                    <span style={{ ...styles.severityBadge, ...getSeverityStyle(d.severity) }}>
                      {d.severity}
                    </span>
                  </td>
                  <td>
                    <span className={getStatusBadgeClass(d.status)}>
                      {d.status}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" style={styles.noData}>No discrepancy alerts matching specs.</td>
              </tr>
            )}
          </tbody>
        </table>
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
  thresholdBox: {
    background: 'rgba(15, 23, 42, 0.4)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--border-radius-md)',
    padding: '20px',
    marginBottom: '24px',
  },
  thresholdBoxHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  boxLabel: {
    fontSize: '10px',
    fontWeight: 700,
    color: 'var(--color-text-muted)',
    letterSpacing: '0.05em',
  },
  boxValue: {
    fontSize: '24px',
    fontWeight: 800,
  },
  thresholdStatus: {
    fontSize: '12px',
    fontWeight: 600,
    marginTop: '10px',
  },
  severityBadge: {
    display: 'inline-block',
    padding: '3px 8px',
    borderRadius: '4px',
    fontSize: '11px',
    fontWeight: 700,
    textTransform: 'uppercase',
  },
  noData: {
    textAlign: 'center',
    color: 'var(--color-text-muted)',
    padding: '20px 0',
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
    fontSize: '16px',
    fontWeight: 700,
    color: '#fca5a5',
    marginBottom: '6px',
  },
  skippedText: {
    fontSize: '13px',
    color: 'var(--color-text-secondary)',
    maxWidth: '380px',
  },
};
