import React, { useState } from 'react';
import { FileCode, Download, Copy, Check, FileSpreadsheet, AlertCircle, RefreshCw } from 'lucide-react';
import { downloadExcelFile } from '../services/apiService';

export default function ModuleThreeCard({ data, status, websiteUrl, executionId, onUrlSubmit }) {
  const [copied, setCopied] = useState(false);
  const [urlInput, setUrlInput] = useState('');

  if (status === 'idle') {
    return (
      <div className="glass-card" style={styles.idleCard}>
        <FileCode size={36} style={styles.idleIcon} />
        <h4 style={styles.idleTitle}>Module 3: Code & Spreadsheet Generation</h4>
        <p style={styles.idleText}>Generates high-quality test plans in Excel and executable Cypress automation scripts based on verification specs.</p>
      </div>
    );
  }

  if (status === 'running') {
    return (
      <div className="glass-card" style={styles.runningCard}>
        <div style={styles.spinner} className="animate-spin" />
        <h4 style={styles.runningTitle}>Module 3 processing...</h4>
        <p style={styles.runningText}>Compiling test requirements, setting up selector chains, and constructing executable spec targets.</p>
      </div>
    );
  }

  if (status === 'skipped') {
    return (
      <div className="glass-card" style={styles.skippedCard}>
        <AlertCircle size={36} style={styles.skippedIcon} />
        <h4 style={styles.skippedTitle}>Module 3 Bypassed</h4>
        <p style={styles.skippedText}>
          This stage was bypassed because the quality conformance score of Module 2 fell below the required threshold.
        </p>
      </div>
    );
  }

  const { cypressCode, excelGenerated } = data || {};

  // If the website URL is missing, prompt the user to provide it to generate Cypress tests
  const isUrlMissing = !websiteUrl;

  const handleCopyCode = () => {
    if (cypressCode) {
      navigator.clipboard.writeText(cypressCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadCypress = () => {
    if (!cypressCode) return;
    const blob = new Blob([cypressCode], { type: 'text/javascript;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `cypress_test_spec.js`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExcelClick = () => {
    downloadExcelFile(executionId);
  };

  const handleUrlSubmit = (e) => {
    e.preventDefault();
    if (urlInput.trim()) {
      onUrlSubmit(urlInput.trim());
    }
  };

  return (
    <div className="glass-card" style={styles.card}>
      <div style={styles.header}>
        <div style={styles.titleGroup}>
          <FileCode size={20} style={{ color: 'var(--color-secondary)' }} />
          <h3>Module 3: Generation Artifacts</h3>
        </div>
        <div className="status-badge success">
          <Check size={12} />
          Ready
        </div>
      </div>

      <p style={styles.desc}>
        Spreadsheet reports and Cypress test specs have been compiled using requirement criteria and UI structure analysis.
      </p>

      {isUrlMissing ? (
        <div style={styles.urlWarningBox}>
          <div style={styles.warningHeader}>
            <AlertCircle size={18} style={{ color: 'var(--color-warning)' }} />
            <h4 style={{ color: '#fde68a', margin: 0, fontSize: '14px' }}>Cypress Spec Needs Deployed Website Link</h4>
          </div>
          <p style={styles.warningText}>
            A website URL is required to compile accurate Cypress navigation directives. Provide a URL below to unlock Cypress generation.
          </p>
          <form onSubmit={handleUrlSubmit} style={styles.warningForm}>
            <input
              type="text"
              className="text-input"
              style={styles.warningInput}
              placeholder="e.g. https://my-app.vercel.app"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
            />
            <button type="submit" className="btn btn-primary" style={styles.warningBtn}>
              <RefreshCw size={14} />
              Compile Spec
            </button>
          </form>
        </div>
      ) : (
        <div style={styles.urlSuccessBadge}>
          <span style={styles.successBadgeLabel}>Deployed Target URL:</span>
          <span style={styles.successBadgeVal}>{websiteUrl}</span>
        </div>
      )}

      {/* Grid for Downloads */}
      <div style={styles.artifactsGrid}>
        {/* Excel Card */}
        <div style={styles.artifactCard}>
          <div style={styles.artifactIconWrapper}>
            <FileSpreadsheet size={32} style={{ color: 'var(--color-success)' }} />
          </div>
          <div style={styles.artifactDetails}>
            <h4 style={styles.artifactName}>QA Test Cases Document</h4>
            <p style={styles.artifactType}>Excel Spreadsheet (CSV Format)</p>
            <p style={styles.artifactDesc}>Includes full step descriptions, assertions, and mapping back to JIRA requirements.</p>
          </div>
          <button className="btn btn-secondary" style={styles.downloadBtn} onClick={handleExcelClick} disabled={!excelGenerated}>
            <Download size={16} />
            Download Excel
          </button>
        </div>

        {/* Cypress Code Card */}
        <div style={{ ...styles.artifactCard, opacity: isUrlMissing ? 0.5 : 1 }}>
          <div style={styles.artifactIconWrapper}>
            <FileCode size={32} style={{ color: 'var(--color-secondary)' }} />
          </div>
          <div style={styles.artifactDetails}>
            <h4 style={styles.artifactName}>Cypress Automation Test Spec</h4>
            <p style={styles.artifactType}>JavaScript Spec (.spec.js)</p>
            <p style={styles.artifactDesc}>Executable E2E script matching structural UI parameters defined in requirements.</p>
          </div>
          <button
            className="btn btn-secondary"
            style={styles.downloadBtn}
            onClick={handleDownloadCypress}
            disabled={isUrlMissing || !cypressCode}
          >
            <Download size={16} />
            Download Spec
          </button>
        </div>
      </div>

      {/* Code Viewer Panel */}
      {!isUrlMissing && cypressCode && (
        <div className="code-viewer">
          <div className="code-viewer-header">
            <span className="code-viewer-title">cypress/integration/test_spec.js</span>
            <div style={styles.codeActions}>
              <button style={styles.codeBtn} onClick={handleCopyCode} title="Copy code to clipboard">
                {copied ? <Check size={14} style={{ color: 'var(--color-success)' }} /> : <Copy size={14} />}
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
          </div>
          <pre className="code-pre">
            <code className="code-block">{cypressCode}</code>
          </pre>
        </div>
      )}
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
  urlWarningBox: {
    background: 'rgba(245, 158, 11, 0.05)',
    border: '1px solid rgba(245, 158, 11, 0.25)',
    borderRadius: 'var(--border-radius-md)',
    padding: '16px',
    marginBottom: '24px',
  },
  warningHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '6px',
  },
  warningText: {
    fontSize: '13px',
    color: 'var(--color-text-secondary)',
    marginBottom: '12px',
    lineHeight: 1.5,
  },
  warningForm: {
    display: 'flex',
    gap: '10px',
  },
  warningInput: {
    flex: 1,
    padding: '10px 14px 10px 14px',
    fontSize: '13px',
    background: '#090d16',
  },
  warningBtn: {
    padding: '10px 16px',
    fontSize: '13px',
  },
  urlSuccessBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: 'rgba(16, 185, 129, 0.04)',
    border: '1px solid rgba(16, 185, 129, 0.25)',
    borderRadius: 'var(--border-radius-md)',
    padding: '12px 16px',
    marginBottom: '24px',
    fontSize: '13px',
  },
  successBadgeLabel: {
    color: 'var(--color-text-muted)',
    fontWeight: 600,
  },
  successBadgeVal: {
    color: 'var(--color-success)',
    fontFamily: 'var(--font-mono)',
    fontWeight: 700,
  },
  artifactsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '20px',
    marginBottom: '24px',
  },
  artifactCard: {
    background: 'rgba(15, 23, 42, 0.4)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--border-radius-md)',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  artifactIconWrapper: {
    width: '48px',
    height: '48px',
    borderRadius: '10px',
    background: 'rgba(255,255,255,0.03)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  artifactDetails: {
    flex: 1,
  },
  artifactName: {
    fontSize: '15px',
    fontWeight: 700,
    marginBottom: '2px',
  },
  artifactType: {
    fontSize: '11px',
    fontWeight: 700,
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '8px',
  },
  artifactDesc: {
    fontSize: '12.5px',
    color: 'var(--color-text-secondary)',
    lineHeight: 1.5,
  },
  downloadBtn: {
    width: '100%',
    padding: '10px',
    fontSize: '13px',
  },
  codeActions: {
    display: 'flex',
    alignItems: 'center',
  },
  codeBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--color-text-secondary)',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    cursor: 'pointer',
    fontSize: '11px',
    fontWeight: 600,
    padding: '4px 8px',
    borderRadius: '4px',
    transition: 'var(--transition-smooth)',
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
    background: 'rgba(255, 255, 255, 0.01)',
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  skippedIcon: {
    color: 'var(--color-text-muted)',
    marginBottom: '16px',
    opacity: 0.4,
  },
  skippedTitle: {
    fontSize: '16px',
    fontWeight: 700,
    color: 'var(--color-text-secondary)',
    marginBottom: '6px',
  },
  skippedText: {
    fontSize: '13px',
    color: 'var(--color-text-muted)',
    maxWidth: '320px',
  },
};
