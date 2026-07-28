import React, { useState } from 'react';
import { Cpu, Settings, Sliders, ToggleLeft, ToggleRight, Wifi, WifiOff } from 'lucide-react';
import { getApiConfig, setApiConfig } from '../services/apiService';

export default function Navbar({ onConfigChange }) {
  const [config, setConfig] = useState(getApiConfig());
  const [showSettings, setShowSettings] = useState(false);
  const [tempUrl, setTempUrl] = useState(config.backendBaseUrl);

  const handleToggleMock = () => {
    const nextMock = !config.useMock;
    setApiConfig(nextMock, config.backendBaseUrl);
    const newConfig = { ...config, useMock: nextMock };
    setConfig(newConfig);
    if (onConfigChange) onConfigChange(newConfig);
  };

  const handleSaveUrl = (e) => {
    e.preventDefault();
    setApiConfig(config.useMock, tempUrl);
    const newConfig = { ...config, backendBaseUrl: tempUrl };
    setConfig(newConfig);
    setShowSettings(false);
    if (onConfigChange) onConfigChange(newConfig);
  };

  return (
    <header style={styles.header}>
      <div style={styles.brand}>
        <div style={styles.logoWrapper}>
          <Cpu size={22} style={styles.logoIcon} />
        </div>
        <span style={styles.brandName}>AIspect</span>
        <span style={styles.brandSub}>QA Automation</span>
      </div>

      <div style={styles.actions}>
        {/* Mock Mode Switcher */}
        <div style={styles.toggleContainer} onClick={handleToggleMock}>
          <span style={styles.toggleLabel}>Mock Mode</span>
          {config.useMock ? (
            <ToggleRight size={32} style={styles.toggleOn} />
          ) : (
            <ToggleLeft size={32} style={styles.toggleOff} />
          )}
        </div>

        {/* Server Connection Status */}
        <div style={styles.statusGroup}>
          {config.useMock ? (
            <div style={styles.statusBadge}>
              <Wifi size={14} style={{ color: 'var(--color-secondary)' }} />
              <span style={{ color: 'var(--color-secondary)' }}>MOCK ACTIVE</span>
            </div>
          ) : (
            <div style={styles.statusBadge}>
              <Wifi size={14} style={{ color: 'var(--color-success)' }} />
              <span style={{ color: 'var(--color-success)' }}>LIVE BACKEND</span>
            </div>
          )}
        </div>

        {/* Settings Toggle */}
        <button style={styles.settingsBtn} onClick={() => setShowSettings(!showSettings)} title="API Connection Settings">
          <Settings size={20} />
        </button>

        {showSettings && (
          <div style={styles.dropdown}>
            <h4 style={styles.dropdownTitle}>Connection Config</h4>
            <form onSubmit={handleSaveUrl} style={styles.form}>
              <div className="form-group" style={{ marginBottom: 12 }}>
                <label className="form-label" style={{ fontSize: 11 }}>Python Backend URL</label>
                <input
                  type="text"
                  className="text-input"
                  style={styles.dropdownInput}
                  value={tempUrl}
                  onChange={(e) => setTempUrl(e.target.value)}
                  placeholder="http://localhost:8000"
                />
              </div>
              <div style={styles.dropdownActions}>
                <button type="button" className="btn btn-secondary" style={styles.dropdownBtn} onClick={() => setShowSettings(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={styles.dropdownBtn}>
                  Save
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </header>
  );
}

const styles = {
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 28px',
    background: 'rgba(11, 15, 25, 0.65)',
    backdropFilter: 'blur(20px)',
    borderBottom: '1px solid var(--border-color)',
    borderRadius: '0 0 var(--border-radius-md) var(--border-radius-md)',
    position: 'sticky',
    top: 0,
    zIndex: 10,
    marginBottom: '24px',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  logoWrapper: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
    boxShadow: '0 0 12px rgba(99, 102, 241, 0.4)',
  },
  logoIcon: {
    color: '#fff',
  },
  brandName: {
    fontSize: '20px',
    fontWeight: 800,
    background: 'linear-gradient(135deg, #fff, #a5b4fc)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    letterSpacing: '-0.5px',
  },
  brandSub: {
    fontSize: '11px',
    fontWeight: 600,
    color: 'var(--color-text-muted)',
    borderLeft: '1px solid rgba(255, 255, 255, 0.15)',
    paddingLeft: '10px',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    position: 'relative',
  },
  toggleContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
    userSelect: 'none',
  },
  toggleLabel: {
    fontSize: '13px',
    fontWeight: 600,
    color: 'var(--color-text-secondary)',
  },
  toggleOn: {
    color: 'var(--color-secondary)',
  },
  toggleOff: {
    color: 'var(--color-text-muted)',
  },
  statusGroup: {
    display: 'flex',
    alignItems: 'center',
  },
  statusBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid var(--border-color)',
    borderRadius: '20px',
    padding: '6px 12px',
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '0.05em',
  },
  settingsBtn: {
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid var(--border-color)',
    color: 'var(--color-text-secondary)',
    borderRadius: '10px',
    width: '38px',
    height: '38px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
  },
  dropdown: {
    position: 'absolute',
    top: '50px',
    right: 0,
    width: '280px',
    background: '#111827',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--border-radius-md)',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  dropdownTitle: {
    fontSize: '13px',
    fontWeight: 700,
    textTransform: 'uppercase',
    color: 'var(--color-text-primary)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
    paddingBottom: '8px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  dropdownInput: {
    padding: '8px 12px',
    fontSize: '13px',
    background: '#090d16',
  },
  dropdownActions: {
    display: 'flex',
    gap: '8px',
    marginTop: '6px',
  },
  dropdownBtn: {
    flex: 1,
    padding: '8px 12px',
    fontSize: '12px',
    borderRadius: '6px',
  },
};
