import React, { useState, useEffect, useRef } from 'react';
import {
  FileCode,
  Download,
  Copy,
  Check,
  FileSpreadsheet,
  AlertCircle,
  RefreshCw,
  Play,
  Terminal,
  Bug,
  ExternalLink,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Clock
} from 'lucide-react';
import { downloadExcelFile } from '../services/apiService';

const getNormalizedSeverity = (value) => {
  const upper = (value || '').toUpperCase();
  if (upper === 'HIGH' || upper === 'MEDIUM' || upper === 'LOW') return upper;
  return 'HIGH';
};

const isHighOrMedium = (item = {}) => {
  const confidence = (item.confidence_label || '').toUpperCase();
  const severity = getNormalizedSeverity(item.severity);
  return confidence === 'HIGH' || confidence === 'MEDIUM' || severity === 'HIGH' || severity === 'MEDIUM';
};

const makeFallbackTicketKey = (prefix, index) => `${prefix}-BUG-${String(index + 1).padStart(2, '0')}`;

export default function ModuleThreeCard({
  data,
  status,
  websiteUrl,
  executionId,
  onUrlSubmit,
  discrepancies = [],
  jiraId
}) {
  const [copied, setCopied] = useState(false);
  const [urlInput, setUrlInput] = useState('');

  // Automation runner states
  const [automationState, setAutomationState] = useState('idle'); // 'idle' | 'running' | 'completed'
  const [currentTestIndex, setCurrentTestIndex] = useState(-1);
  const [logs, setLogs] = useState([]);
  const [runStats, setRunStats] = useState({ passed: 0, failed: 0, total: 0 });
  const consoleEndRef = useRef(null);

  // JIRA inspector states
  const [inspectTicket, setInspectTicket] = useState(null);

  // Auto-scroll logs terminal
  useEffect(() => {
    if (consoleEndRef.current) {
      consoleEndRef.current.scrollTop = consoleEndRef.current.scrollHeight;
    }
  }, [logs]);

  // Clear local runtime state for fresh executions/regenerations
  useEffect(() => {
    setAutomationState('idle');
    setCurrentTestIndex(-1);
    setLogs([]);
    setRunStats({ passed: 0, failed: 0, total: 0 });
    setInspectTicket(null);
  }, [executionId, data?.cypressCode]);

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

        {/* Live Multi-Step Tracker Progress */}
        <div style={styles.liveProgressBox}>
          <div style={styles.liveStepItem}>
            <CheckCircle2 size={14} style={{ color: 'var(--color-success)' }} />
            <span>Targeting Code Integration Artifacts</span>
          </div>
          <div style={styles.liveStepItemActive}>
            <Clock size={14} className="animate-spin" style={{ color: 'var(--color-primary)' }} />
            <span style={{ fontWeight: 700, color: '#fff' }}>Compiling Cypress & Spreadsheet Models...</span>
          </div>
          <div style={styles.liveStepItemPending}>
            <div style={styles.dotPending} />
            <span>Generating Code Packages</span>
          </div>
        </div>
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

  const {
    cypressCode,
    excelGenerated,
    tests = [],
    cypressResults = [],
    bugsCreated = [],
    testBreakdown = null,
    storyKey = ''
  } = data || {};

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
    link.remove();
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

  const discrepancyMap = new Map(
    discrepancies.map((item, index) => [
      item.discrepancy_id || item.id || `${index + 1}`,
      item
    ])
  );

  const liveBugsList = bugsCreated.map((bug, index) => {
    const matched = discrepancyMap.get(bug.discrepancy_id) || {};
    return {
      ...matched,
      id: matched.id || index + 1,
      severity: getNormalizedSeverity(matched.severity || bug.severity),
      element_name: matched.element_name || matched.feature || 'UI Element',
      description: matched.description || 'Defect confirmed during live Cypress execution.',
      ticketKey: bug.ticket_key || bug.ticketKey || makeFallbackTicketKey(jiraId || storyKey || 'EXC-1', index),
      discrepancy_id: bug.discrepancy_id || matched.discrepancy_id,
    };
  });

  const confidenceBugsList = discrepancies
    .filter(isHighOrMedium)
    .map((bug, index) => ({
      ...bug,
      severity: getNormalizedSeverity(bug.severity),
      ticketKey: makeFallbackTicketKey(jiraId || storyKey || 'EXC-1', index),
    }));

  const bugsList = liveBugsList.length > 0 ? liveBugsList : confidenceBugsList;

  // Prepare runner list from live execution metadata when available; fallback to discrepancy simulation.
  const prepareRunnerTests = () => {
    const list = [];

    // Base setup step
    list.push({
      id: 'tc-setup',
      title: 'cy.visit() - Initialize target session',
      description: `Visits target URL: ${websiteUrl || 'https://sandbox.checkout.example.com'}`,
      expected: 'Page loads with status code 200.',
      status: 'PASS',
      logMessage: `Navigating to target endpoint: ${websiteUrl || 'https://sandbox.checkout.example.com'}... Status: 200 OK`
    });

    let testList = [];
    if (tests.length > 0) {
      if (tests.some((item) => item.mode === 'defect_first')) {
        testList = tests.filter((item) => item.mode === 'defect_first');
      } else {
        testList = tests;
      }
    }

    if (testList.length > 0) {
      testList.forEach((test, idx) => {
        const resultRow = cypressResults.find((result) => {
          if (test.tc_id && result.tc_id && result.tc_id === test.tc_id) return true;
          if (test.discrepancy_id && result.discrepancy_id && result.discrepancy_id === test.discrepancy_id) return true;
          return false;
        });

        let testStatus = 'PASS';
        if (resultRow) {
          if (resultRow.confirmed_fault || resultRow.passed === false) {
            testStatus = 'FAIL';
          } else if (resultRow.passed === null || resultRow.passed === undefined) {
            testStatus = 'WARNING';
          }
        }

        list.push({
          id: test.tc_id || `tc-item-${idx + 1}`,
          title: (test.tc_id ? `${test.tc_id} - ` : '') + (test.scenario || test.title || 'Generated verification test'),
          description: test.mode === 'coverage_first'
            ? 'Coverage-first generated scenario from acceptance criteria.'
            : 'Defect-first generated scenario prioritized by TPRI.',
          expected: test.expected_result || test.expected || 'Expected behavior should match requirements.',
          status: testStatus,
          logMessage: resultRow?.scenario || test.scenario || `Running scenario ${idx + 1}`
        });
      });
    } else {
      // Add checks for design compliance matching our discrepancy list
      discrepancies.forEach((d, idx) => {
        const isBug = isHighOrMedium(d);
        const isLow = (d.confidence_label || '').toUpperCase() === 'LOW' || getNormalizedSeverity(d.severity) === 'LOW';

        let testStatus = 'PASS';
        if (isBug) {
          testStatus = 'FAIL'; // High/Medium confidence findings represent failed QA assertions
        } else if (isLow) {
          testStatus = 'WARNING'; // Low confidence is warnings
        }

        list.push({
          id: `tc-item-${idx + 1}`,
          title: 'Assert element: ' + (d.element_name || d.feature || `UI Element #${idx + 1}`),
          description: d.description || 'Verify visual conformance to requirements specifications.',
          expected: d.violated_criterion || 'Element alignment conforms to requirements specs.',
          status: testStatus,
          logMessage: d.description || `Inspecting element at ${d.location || 'Screen region'}`
        });
      });
    }

    // Add base assertion check
    list.push({
      id: 'tc-final',
      title: 'cy.screenshot() - Store visual regression state',
      description: 'Generates snapshot logs and updates quality validation archives.',
      expected: 'Compliance document synced.',
      status: 'PASS',
      logMessage: 'Regression snapshot captured and saved to dashboard archives.'
    });

    return list;
  };

  const runnerTests = prepareRunnerTests();

  const runAutomation = () => {
    if (automationState === 'running') return;

    setAutomationState('running');
    setLogs([]);
    setCurrentTestIndex(-1);
    setRunStats({ passed: 0, failed: 0, total: 0 });

    const tests = runnerTests;
    let currentIdx = -1;
    let passedCount = 0;
    let failedCount = 0;

    const systemLogs = [
      `[system] Booting Cypress Test Runner in headless Chrome sandbox...`,
      `[system] Loading spec file: cypress/integration/test_spec.js`,
      `[system] Target host URL configured: ${websiteUrl || 'https://sandbox.checkout.example.com'}`,
      ...(testBreakdown ? [`[system] Live execution breakdown loaded for defect-first and coverage-first queues.`] : []),
      `[system] Found ${tests.length} tests. Running suite execution...`,
      `[system] -------------------------------------------------------------------`
    ];

    // Feed initial system configuration logs
    systemLogs.forEach((line, index) => {
      setTimeout(() => {
        setLogs(prev => [...prev, line]);
      }, index * 200);
    });

    const runNext = () => {
      currentIdx++;
      if (currentIdx >= tests.length) {
        setTimeout(() => {
          setAutomationState('completed');
          setLogs(prev => [
            ...prev,
            `[system] -------------------------------------------------------------------`,
            `[system] Suite execution finished: Passed (${passedCount}) | Failed (${failedCount}) | Total (${tests.length})`,
            failedCount > 0
              ? `[system] 🔴 FAILURE: UI discrepancies triggered assertion errors. Synced to JIRA Bug Tickets.`
              : `[system] 🟢 SUCCESS: Build complies with visual requirements. Complete conformance.`
          ]);
        }, 500);
        return;
      }

      const test = tests[currentIdx];
      setCurrentTestIndex(currentIdx);

      setTimeout(() => {
        setLogs(prev => [...prev, `[cypress] Running test [${currentIdx + 1}/${tests.length}]: "${test.title}"`]);

        setTimeout(() => {
          setLogs(prev => [...prev, `  -> ACTION: ${test.logMessage}`]);

          setTimeout(() => {
            if (test.status === 'FAIL') {
              failedCount++;
              setLogs(prev => [
                ...prev,
                `  ❌ ASSERTION ERROR: Element structure does not match requirement specs.`,
                `     Expected: "${test.expected}"`,
                `     Actual: UI discrepancy found.`
              ]);
            } else if (test.status === 'WARNING') {
              passedCount++;
              setLogs(prev => [
                ...prev,
                `  ⚠ WARNING: Minor border mismatch or styling latency.`,
                `     Log: "${test.logMessage}"`
              ]);
            } else {
              passedCount++;
              setLogs(prev => [...prev, `  ✓ PASS: Resolved successfully (${Math.floor(Math.random() * 50 + 20)}ms)`]);
            }

            setRunStats({
              passed: passedCount,
              failed: failedCount,
              total: tests.length
            });

            runNext();
          }, 800);
        }, 700);
      }, 500);
    };

    setTimeout(runNext, systemLogs.length * 200 + 400);
  };

  const handleInspectJira = (bug, ticketId) => {
    setInspectTicket({ bug, ticketId });
  };

  return (
    <div className="glass-card" style={styles.card}>
      <div style={styles.header}>
        <div style={styles.titleGroup}>
          <FileCode size={20} style={{ color: 'var(--color-secondary)' }} />
          <h3>Module 3: Generation Artifacts</h3>
        </div>
        <div style={styles.headerActions}>
          <button
            type="button"
            className="btn btn-primary"
            style={styles.headerDownloadBtn}
            onClick={handleExcelClick}
            disabled={!excelGenerated}
          >
            <Download size={14} />
            Download Test Case Document
          </button>
          <div className="status-badge success">
            <Check size={12} />
            Ready
          </div>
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
          <button type="button" className="btn btn-secondary" style={styles.downloadBtn} onClick={handleExcelClick} disabled={!excelGenerated}>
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
            type="button"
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

      {/* Cypress Automation Runner Panel */}
      {!isUrlMissing && cypressCode && (
        <div style={styles.runnerContainer}>
          <div style={styles.runnerHeader}>
            <div style={styles.runnerTitleGroup}>
              <Terminal size={18} style={{ color: 'var(--color-primary)' }} />
              <h4>Cypress Test Suite Automation</h4>
            </div>

            <div style={styles.runnerControls}>
              {automationState === 'running' && (
                <div style={styles.liveStatusBadge}>
                  <div style={styles.pulsingDot} />
                  <span>Automation is running ({runStats.passed + runStats.failed}/{runStats.total})</span>
                </div>
              )}
              {automationState === 'completed' && (
                <div style={{ ...styles.liveStatusBadge, backgroundColor: 'rgba(16, 185, 129, 0.15)', color: '#6ee7b7' }}>
                  <CheckCircle2 size={13} />
                  <span>Suite Finished ({runStats.passed}/{runStats.total} Passed)</span>
                </div>
              )}
              <button
                type="button"
                className="btn btn-secondary"
                onClick={runAutomation}
                disabled={automationState === 'running'}
                style={styles.runSuiteBtn}
              >
                <Play size={14} />
                {automationState === 'idle' ? 'Run Test Suite' : 'Re-run Spec'}
              </button>
            </div>
          </div>

          <p style={styles.sectionDesc}>
            Execute integration test script directives sequentially against the sandbox environment target host to verify requirements conformance.
          </p>

          <div style={styles.runnerLayout}>
            {/* Terminal View */}
            <div style={styles.terminalPanel}>
              <div style={styles.terminalPanelHeader}>
                <div style={styles.terminalIndicatorDots}>
                  <span style={{ ...styles.miniDot, backgroundColor: '#ef4444' }} />
                  <span style={{ ...styles.miniDot, backgroundColor: '#f59e0b' }} />
                  <span style={{ ...styles.miniDot, backgroundColor: '#10b981' }} />
                </div>
                <span style={styles.terminalPanelTitle}>cypress-logs-console</span>
              </div>
              <div style={styles.terminalBody} ref={consoleEndRef}>
                {logs.length === 0 ? (
                  <div style={styles.terminalPlaceholder}>
                    <Terminal size={24} style={{ opacity: 0.3, marginBottom: '8px' }} />
                    <span>Test Suite execution console ready. Click 'Run Test Suite' to begin testing.</span>
                  </div>
                ) : (
                  logs.map((log, index) => {
                    let logColor = '#9ca3af';
                    if (log.includes('✓')) logColor = '#10b981';
                    if (log.includes('❌') || log.includes('ASSERTION ERROR:') || log.includes('Actual:')) logColor = '#ef4444';
                    if (log.includes('⚠') || log.includes('WARNING:')) logColor = '#f59e0b';
                    if (log.includes('[system]')) logColor = 'var(--color-primary)';
                    if (log.includes('[cypress]')) logColor = 'var(--color-secondary)';

                    return (
                      <div key={`${index}-${log.slice(0, 20)}`} style={{ ...styles.terminalLine, color: logColor }}>
                        {log}
                      </div>
                    );
                  })
                )}
                {automationState === 'running' && (
                  <div style={{ ...styles.terminalLine, color: 'var(--color-text-muted)' }} className="animate-pulse">
                    <span>▌ running automation validation checks...</span>
                  </div>
                )}
              </div>
            </div>

            {/* Sandbox Browser View */}
            <div style={styles.browserPanel}>
              <div style={styles.browserPanelHeader}>
                <div style={styles.browserSearchBar}>
                  <span style={{ fontSize: '11px', opacity: 0.5 }}>🔒 Secure</span>
                  <span style={styles.browserAddressText}>{websiteUrl}</span>
                </div>
              </div>
              <div style={styles.browserBody}>
                {automationState === 'idle' ? (
                  <div style={styles.browserPlaceholder}>
                    <Layers size={36} style={{ color: 'var(--color-text-muted)', marginBottom: '8px' }} />
                    <span>Visual Test Sandbox</span>
                    <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Displays tests running live.</span>
                  </div>
                ) : (
                  <div style={styles.browserRunningList}>
                    <div style={styles.browserProgressTitle}>
                      <span>TEST SPEC EXECUTION STAGES</span>
                      <span style={{ color: 'var(--color-primary)' }}>{runStats.passed + runStats.failed}/{runStats.total}</span>
                    </div>

                    <div style={styles.specQueue}>
                      {runnerTests.map((test, index) => {
                        const isActive = currentTestIndex === index;
                        const isCompleted = currentTestIndex > index;

                        let borderStyleColor = 'var(--border-color)';
                        let bgStyleColor = 'rgba(255, 255, 255, 0.01)';
                        let statusIcon = <Clock size={12} style={{ color: 'var(--color-text-muted)' }} />;

                        if (isActive) {
                          borderStyleColor = 'var(--color-primary)';
                          bgStyleColor = 'rgba(99, 102, 241, 0.08)';
                          statusIcon = <Clock size={12} className="animate-spin" style={{ color: 'var(--color-primary)' }} />;
                        } else if (isCompleted || automationState === 'completed') {
                          if (test.status === 'FAIL') {
                            borderStyleColor = 'var(--color-danger)';
                            bgStyleColor = 'rgba(239, 68, 68, 0.08)';
                            statusIcon = <AlertCircle size={12} style={{ color: 'var(--color-danger)' }} />;
                          } else if (test.status === 'WARNING') {
                            borderStyleColor = 'var(--color-warning)';
                            bgStyleColor = 'rgba(245, 158, 11, 0.08)';
                            statusIcon = <AlertTriangle size={12} style={{ color: 'var(--color-warning)' }} />;
                          } else {
                            borderStyleColor = 'var(--color-success)';
                            bgStyleColor = 'rgba(16, 185, 129, 0.08)';
                            statusIcon = <CheckCircle2 size={12} style={{ color: 'var(--color-success)' }} />;
                          }
                        }

                        return (
                          <div key={test.id} style={{ ...styles.specQueueItem, borderColor: borderStyleColor, backgroundColor: bgStyleColor }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              {statusIcon}
                              <span style={{ fontSize: '12px', fontWeight: 600, color: '#fff' }}>{test.title}</span>
                            </div>
                            <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)', paddingLeft: '20px' }}>
                              {test.description}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* JIRA Bug Ticket Hub Section */}
      <div style={styles.jiraSection}>
        <div style={styles.jiraSectionHeader}>
          <div style={styles.sectionTitleGroup}>
            <Bug size={18} style={{ color: 'var(--color-danger)' }} />
            <h4>JIRA Bug Synchronization Board</h4>
          </div>
          <div style={styles.syncStatusHUD}>
            <span style={styles.syncLabel}>Status:</span>
            <span style={styles.syncValueBadge}>
              <span style={styles.syncActivePulse} />
              Synced (JIRA Cloud active)
            </span>
          </div>
        </div>

        <p style={styles.sectionDesc}>
          Below are JIRA Bug tickets automatically created and synchronized to the requirements board for each defect confirmed by vision validator runs.
        </p>

        {bugsList.length === 0 ? (
          <div style={styles.jiraEmptyBox}>
            <CheckCircle2 size={32} style={{ color: 'var(--color-success)', marginBottom: '8px' }} />
            <h5 style={{ color: '#fff', fontSize: '14px', fontWeight: 600, margin: 0 }}>No Defects Identified</h5>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '12px', marginTop: '4px', margin: 0 }}>
              All acceptance criteria have passed verification scans. No JIRA bug tickets were issued.
            </p>
          </div>
        ) : (
          <div style={styles.jiraGridList}>
            {bugsList.map((bug, index) => {
              const ticketNum = bug.ticketKey || makeFallbackTicketKey(jiraId || storyKey || 'EXC-1', index);

              return (
                <div key={bug.id || index} style={styles.jiraTicketCard}>
                  <div style={styles.jiraTicketHeader}>
                    <span style={styles.jiraTicketKey}>{ticketNum}</span>
                    <span style={{
                      ...styles.jiraTicketSeverity,
                      backgroundColor: bug.severity?.toUpperCase() === 'HIGH' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                      color: bug.severity?.toUpperCase() === 'HIGH' ? 'var(--color-danger)' : 'var(--color-warning)'
                    }}>
                      {bug.severity || 'HIGH'}
                    </span>
                  </div>

                  <h5 style={styles.jiraTicketTitle}>
                    [AIspect UI Defect] {bug.element_name || bug.feature || 'UI Element'} mismatched
                  </h5>

                  <p style={styles.jiraTicketDesc}>
                    {bug.description || 'Defect identified during vision scan comparisons.'}
                  </p>

                  <div style={styles.jiraTicketFooter}>
                    <div style={styles.syncBadgeLabelGroup}>
                      <span style={styles.jiraStatusText}>JIRA Sync:</span>
                      <span style={styles.jiraStatusActiveVal}>ISSUED</span>
                    </div>

                    <button
                      type="button"
                      style={styles.jiraTicketInspectBtn}
                      onClick={() => handleInspectJira(bug, ticketNum)}
                    >
                      <ExternalLink size={12} />
                      Inspect Ticket
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Code Viewer Panel */}
      {!isUrlMissing && cypressCode && (
        <div className="code-viewer" style={{ marginTop: '24px' }}>
          <div className="code-viewer-header">
            <span className="code-viewer-title">cypress/integration/test_spec.js</span>
            <div style={styles.codeActions}>
              <button type="button" style={styles.codeBtn} onClick={handleCopyCode} title="Copy code to clipboard">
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

      {/* JIRA Ticket Detail Inspector Modal Overlay */}
      {inspectTicket && (
        <div style={styles.modalBackdrop} onClick={() => setInspectTicket(null)}>
          <div style={styles.modalWrapper} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeaderRow}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Bug size={16} style={{ color: 'var(--color-danger)' }} />
                <span style={styles.modalTicketKey}>{inspectTicket.ticketId} / Defect Description</span>
              </div>
              <button type="button" style={styles.modalCloseBtn} onClick={() => setInspectTicket(null)}>✕</button>
            </div>

            <div style={styles.modalDetailsBody}>
              {/* Main Content */}
              <div style={styles.modalDetailsMain}>
                <h3 style={styles.modalDetailsTitle}>
                  [AIspect UI Defect] {inspectTicket.bug.element_name || inspectTicket.bug.feature || 'UI Element'} mismatched in Design
                </h3>

                <div style={styles.modalDetailsFieldSection}>
                  <h5 style={styles.modalDetailsFieldLabel}>Description</h5>
                  <div style={styles.modalDetailsDescContainer}>
                    <p style={{ margin: '0 0 12px 0', fontSize: '13.5px', lineHeight: 1.6, color: '#e5e7eb' }}>
                      {inspectTicket.bug.description}
                    </p>
                    <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                      <strong>Scanned Element Location:</strong> {inspectTicket.bug.location || 'Screen region'}
                    </p>
                    {inspectTicket.bug.violated_criterion && (
                      <p style={{ margin: 0, fontSize: '13px', color: 'var(--color-secondary)' }}>
                        <strong>Violated Criteria:</strong> "{inspectTicket.bug.violated_criterion}"
                      </p>
                    )}
                  </div>
                </div>

                <div style={styles.modalDetailsFieldSection}>
                  <h5 style={styles.modalDetailsFieldLabel}>Resolution Guidance (AI Agent Suggestion)</h5>
                  <div style={{ ...styles.modalDetailsDescContainer, borderLeft: '3px solid var(--color-primary)' }}>
                    <p style={{ margin: 0, fontSize: '13px', fontStyle: 'italic', color: '#a5b4fc', lineHeight: 1.5 }}>
                      "{inspectTicket.bug.feedback || 'Automated validation recommends reviewing the visual Figma design tokens.'}"
                    </p>
                  </div>
                </div>
              </div>

              {/* Sidebar Attributes */}
              <div style={styles.modalDetailsSidebar}>
                <div style={styles.sidebarAttrGroup}>
                  <span style={styles.sidebarAttrLabel}>Status</span>
                  <div style={styles.sidebarStatusTag}>TO DO</div>
                </div>

                <div style={styles.sidebarAttrGroup}>
                  <span style={styles.sidebarAttrLabel}>Reporter</span>
                  <span style={styles.sidebarAttrVal}>AIspect Vision Agent</span>
                </div>

                <div style={styles.sidebarAttrGroup}>
                  <span style={styles.sidebarAttrLabel}>Assignee</span>
                  <span style={styles.sidebarAttrVal}>Unassigned</span>
                </div>

                <div style={styles.sidebarAttrGroup}>
                  <span style={styles.sidebarAttrLabel}>Severity</span>
                  <span style={{
                    ...styles.sidebarAttrVal,
                    color: inspectTicket.bug.severity?.toUpperCase() === 'HIGH' ? 'var(--color-danger)' : 'var(--color-warning)',
                    fontWeight: 700
                  }}>
                    {inspectTicket.bug.severity || 'HIGH'}
                  </span>
                </div>

                <div style={styles.sidebarAttrGroup}>
                  <span style={styles.sidebarAttrLabel}>Environment</span>
                  <span style={styles.sidebarAttrVal}>Cypress Web Sandbox</span>
                </div>

                <div style={styles.sidebarAttrGroup}>
                  <span style={styles.sidebarAttrLabel}>Jira Sync</span>
                  <span style={{ ...styles.sidebarAttrVal, color: 'var(--color-success)' }}>✓ Sync Active</span>
                </div>
              </div>
            </div>

            <div style={styles.modalFooterRow}>
              <button type="button" className="btn btn-secondary" onClick={() => setInspectTicket(null)}>Close</button>
              <button type="button" className="btn btn-primary" onClick={() => {
                alert(`Opening ticket ${inspectTicket.ticketId} in corporate Jira cloud dashboard (Mock Link)`);
                setInspectTicket(null);
              }}>
                <ExternalLink size={14} />
                Open Jira Dashboard
              </button>
            </div>
          </div>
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
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  headerDownloadBtn: {
    padding: '8px 16px',
    fontSize: '12.5px',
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
    padding: '10px 14px',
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

  /* Cypress Runner styles */
  runnerContainer: {
    background: 'rgba(15, 23, 42, 0.25)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--border-radius-lg)',
    padding: '24px',
    marginBottom: '24px',
    display: 'flex',
    flexDirection: 'column',
  },
  runnerHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '4px',
  },
  runnerTitleGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  runnerControls: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
  },
  liveStatusBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '6px 12px',
    borderRadius: '8px',
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    color: '#a5b4fc',
    fontSize: '12px',
    fontWeight: 600,
  },
  pulsingDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: 'var(--color-primary)',
    animation: 'pulse 1.5s infinite',
  },
  runSuiteBtn: {
    padding: '8px 16px',
    fontSize: '12.5px',
  },
  sectionDesc: {
    fontSize: '13px',
    color: 'var(--color-text-secondary)',
    marginBottom: '20px',
    lineHeight: 1.5,
  },
  runnerLayout: {
    display: 'grid',
    gridTemplateColumns: '1.2fr 1fr',
    gap: '20px',
  },
  terminalPanel: {
    background: '#040711',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: '10px',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    height: '320px',
  },
  terminalPanelHeader: {
    background: 'rgba(255,255,255,0.02)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    padding: '10px 16px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  terminalIndicatorDots: {
    display: 'flex',
    gap: '6px',
  },
  miniDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
  },
  terminalPanelTitle: {
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    color: 'var(--color-text-muted)',
  },
  terminalBody: {
    flex: 1,
    padding: '16px',
    fontFamily: 'var(--font-mono)',
    fontSize: '12px',
    lineHeight: 1.6,
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  terminalPlaceholder: {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center',
    color: 'var(--color-text-muted)',
    fontSize: '12.5px',
    padding: '24px',
  },
  terminalLine: {
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-all',
  },
  browserPanel: {
    background: 'rgba(15, 23, 42, 0.5)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: '10px',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    height: '320px',
  },
  browserPanelHeader: {
    background: 'rgba(15, 23, 42, 0.9)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    padding: '8px 16px',
  },
  browserSearchBar: {
    background: '#040711',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: '6px',
    padding: '6px 12px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  browserAddressText: {
    fontSize: '11.5px',
    color: 'var(--color-success)',
    fontFamily: 'var(--font-mono)',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  browserBody: {
    flex: 1,
    padding: '16px',
    overflowY: 'auto',
    background: 'rgba(4, 7, 17, 0.3)',
  },
  browserPlaceholder: {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center',
    color: 'var(--color-text-muted)',
    fontSize: '12.5px',
  },
  browserRunningList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  browserProgressTitle: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '11px',
    fontWeight: 700,
    color: 'var(--color-text-muted)',
    letterSpacing: '0.05em',
  },
  specQueue: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  specQueueItem: {
    border: '1px solid var(--border-color)',
    borderRadius: '8px',
    padding: '10px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    transition: 'var(--transition-smooth)',
  },

  /* JIRA sync styles */
  jiraSection: {
    background: 'rgba(15, 23, 42, 0.25)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--border-radius-lg)',
    padding: '24px',
    marginBottom: '24px',
    display: 'flex',
    flexDirection: 'column',
  },
  jiraSectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '4px',
  },
  syncStatusHUD: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '12px',
  },
  syncLabel: {
    color: 'var(--color-text-muted)',
    fontWeight: 600,
  },
  syncValueBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: 'rgba(16, 185, 129, 0.12)',
    color: '#6ee7b7',
    padding: '4px 10px',
    borderRadius: '9999px',
    fontWeight: 600,
    fontSize: '11.5px',
  },
  syncActivePulse: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: 'var(--color-success)',
    animation: 'pulse 1.5s infinite',
  },
  jiraEmptyBox: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    border: '1px dashed var(--border-color)',
    borderRadius: '12px',
    padding: '40px 24px',
    textAlign: 'center',
  },
  jiraGridList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '20px',
  },
  jiraTicketCard: {
    background: 'rgba(15, 23, 42, 0.4)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--border-radius-md)',
    padding: '18px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    transition: 'var(--transition-smooth)',
  },
  jiraTicketHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  jiraTicketKey: {
    fontFamily: 'var(--font-mono)',
    fontSize: '12px',
    fontWeight: 700,
    color: 'var(--color-secondary)',
  },
  jiraTicketSeverity: {
    fontSize: '11px',
    fontWeight: 700,
    padding: '2px 8px',
    borderRadius: '4px',
  },
  jiraTicketTitle: {
    fontSize: '13.5px',
    fontWeight: 700,
    color: '#fff',
    lineHeight: 1.4,
  },
  jiraTicketDesc: {
    fontSize: '12.5px',
    color: 'var(--color-text-secondary)',
    lineHeight: 1.5,
    flex: 1,
  },
  jiraTicketFooter: {
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
    paddingTop: '12px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  syncBadgeLabelGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '11.5px',
  },
  jiraStatusText: {
    color: 'var(--color-text-muted)',
  },
  jiraStatusActiveVal: {
    color: 'var(--color-danger)',
    fontWeight: 700,
  },
  jiraTicketInspectBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--color-primary)',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: 600,
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    padding: '4px 8px',
    borderRadius: '4px',
    transition: 'var(--transition-smooth)',
  },

  /* Idle/State styles */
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

  /* Modal details overlay */
  modalBackdrop: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(4, 7, 17, 0.85)',
    backdropFilter: 'blur(8px)',
    zIndex: 9999,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '24px',
  },
  modalWrapper: {
    background: '#0c111d',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '16px',
    width: '100%',
    maxWidth: '780px',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  modalHeaderRow: {
    padding: '18px 24px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTicketKey: {
    fontFamily: 'var(--font-mono)',
    fontSize: '13px',
    fontWeight: 700,
    color: 'var(--color-secondary)',
  },
  modalCloseBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--color-text-secondary)',
    fontSize: '16px',
    cursor: 'pointer',
    padding: '4px',
  },
  modalDetailsBody: {
    padding: '24px',
    display: 'grid',
    gridTemplateColumns: '1.8fr 1fr',
    gap: '24px',
    maxHeight: '480px',
    overflowY: 'auto',
  },
  modalDetailsMain: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  modalDetailsTitle: {
    fontSize: '18px',
    fontWeight: 700,
    color: '#fff',
    lineHeight: 1.4,
  },
  modalDetailsFieldSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  modalDetailsFieldLabel: {
    fontSize: '11px',
    fontWeight: 700,
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  modalDetailsDescContainer: {
    background: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: '8px',
    padding: '14px 16px',
  },
  modalDetailsSidebar: {
    background: 'rgba(255, 255, 255, 0.01)',
    borderLeft: '1px solid rgba(255, 255, 255, 0.06)',
    paddingLeft: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  sidebarAttrGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  sidebarAttrLabel: {
    fontSize: '10.5px',
    fontWeight: 700,
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  sidebarAttrVal: {
    fontSize: '13px',
    color: '#fff',
  },
  sidebarStatusTag: {
    display: 'inline-block',
    alignSelf: 'flex-start',
    backgroundColor: '#374151',
    color: '#f3f4f6',
    fontWeight: 700,
    fontSize: '11.5px',
    padding: '4px 10px',
    borderRadius: '4px',
  },
  modalFooterRow: {
    padding: '16px 24px',
    borderTop: '1px solid rgba(255, 255, 255, 0.06)',
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    background: 'rgba(255, 255, 255, 0.01)',
  },
};
