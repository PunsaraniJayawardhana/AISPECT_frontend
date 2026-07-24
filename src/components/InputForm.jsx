import React, { useState } from 'react';
import { Play, Ticket, Globe, Percent, AlertCircle } from 'lucide-react';

export default function InputForm({ onExecute, isLoading }) {
  const [jiraId, setJiraId] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [threshold, setThreshold] = useState(70);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!jiraId.trim()) {
      setError('JIRA Ticket Number is required');
      return;
    }
    setError('');
    onExecute({ jiraId: jiraId.trim(), websiteUrl: websiteUrl.trim(), threshold });
  };

  return (
    <div className="glass-card" style={styles.card}>
      <h3 style={styles.title}>Start Test Execution</h3>
      <p style={styles.subtitle}>Trigger automated requirement extraction and UI discrepancy analysis.</p>

      {error && (
        <div style={styles.errorAlert}>
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} style={styles.form}>
        <div className="form-group">
          <label className="form-label">JIRA Ticket ID</label>
          <div className="input-wrapper">
            <Ticket className="input-icon" size={18} />
            <input
              type="text"
              className="text-input"
              value={jiraId}
              onChange={(e) => setJiraId(e.target.value)}
              placeholder="e.g. JIRA-101, JIRA-202, JIRA-303"
              disabled={isLoading}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Deployed Website URL</label>
          <div className="input-wrapper">
            <Globe className="input-icon" size={18} />
            <input
              type="text"
              className="text-input"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="e.g. https://example.com/checkout"
              disabled={isLoading}
            />
          </div>
        </div>

        <div className="form-group">
          <div style={styles.thresholdHeader}>
            <label className="form-label">UI Discrepancy Threshold</label>
            <span style={styles.thresholdVal}>{threshold}%</span>
          </div>
          <div style={styles.sliderContainer}>
            <Percent size={16} style={styles.sliderIcon} />
            <input
              type="range"
              min="30"
              max="95"
              step="5"
              style={styles.slider}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              disabled={isLoading}
            />
          </div>
          <span style={styles.thresholdHelp}>
            Module 3 runs only if Module 2 score matches or exceeds this threshold.
          </span>
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          style={styles.submitBtn}
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <div style={styles.spinner} className="animate-spin" />
              Executing Pipeline...
            </>
          ) : (
            <>
              <Play size={18} fill="currentColor" />
              Trigger Execution
            </>
          )}
        </button>
      </form>
    </div>
  );
}

const styles = {
  card: {
    display: 'flex',
    flexDirection: 'column',
  },
  title: {
    fontSize: '18px',
    marginBottom: '6px',
  },
  subtitle: {
    fontSize: '13px',
    color: 'var(--color-text-muted)',
    marginBottom: '24px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  thresholdHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  thresholdVal: {
    fontSize: '14px',
    fontWeight: 700,
    color: 'var(--color-secondary)',
  },
  sliderContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    background: 'rgba(15, 23, 42, 0.6)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--border-radius-md)',
    padding: '8px 16px',
  },
  sliderIcon: {
    color: 'var(--color-text-muted)',
  },
  slider: {
    flex: 1,
    height: '6px',
    WebkitAppearance: 'none',
    appearance: 'none',
    background: 'rgba(255,255,255,0.1)',
    borderRadius: '3px',
    outline: 'none',
    cursor: 'pointer',
  },
  thresholdHelp: {
    fontSize: '11px',
    color: 'var(--color-text-muted)',
    fontStyle: 'italic',
  },
  submitBtn: {
    marginTop: '12px',
    width: '100%',
    height: '46px',
  },
  errorAlert: {
    background: 'rgba(239, 68, 68, 0.12)',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    color: '#fca5a5',
    padding: '12px 16px',
    borderRadius: 'var(--border-radius-md)',
    fontSize: '13px',
    fontWeight: 500,
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '16px',
  },
  spinner: {
    width: '18px',
    height: '18px',
    borderRadius: '50%',
    border: '2px solid rgba(255,255,255,0.3)',
    borderTopColor: '#fff',
  },
};
