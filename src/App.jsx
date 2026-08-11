import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import InputForm from './components/InputForm';
import PipelineTracker from './components/PipelineTracker';
import ModuleOneCard from './components/ModuleOneCard';
import ModuleTwoCard from './components/ModuleTwoCard';
import ModuleThreeCard from './components/ModuleThreeCard';
import { triggerExecution, fetchModuleStatus, fetchActiveThreshold } from './services/apiService';
import { FileText } from 'lucide-react';

export default function App() {
  const [jiraId, setJiraId] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [executionId, setExecutionId] = useState(null);

  // Tab control: 'tabbed' (shows active step) vs 'full' (shows all active modules in vertical order)
  const [viewMode, setViewMode] = useState('tabbed');
  const [activeStep, setActiveStep] = useState(0);

  // Module response states
  const [module1Data, setModule1Data] = useState(null);
  const [module2Data, setModule2Data] = useState(null);
  const [module3Data, setModule3Data] = useState(null);

  // Active Threshold
  const [activeThreshold, setActiveThreshold] = useState(72.1);

  const loadThreshold = async () => {
    const thresh = await fetchActiveThreshold();
    setActiveThreshold(thresh);
  };

  // Toasts
  const [toasts, setToasts] = useState([]);
  const [pipelineError, setPipelineError] = useState(null);

  const addToast = (message, type = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Pipeline execution tracking states
  const [steps, setSteps] = useState([
    { id: 1, name: "Module 1: Requirement Enrichment", status: "idle", resultSummary: "" },
    { id: 2, name: "Module 2: UI Discrepancy Validation", status: "idle", resultSummary: "" },
    { id: 3, name: "Module 3: QA Artifacts Generation", status: "idle", resultSummary: "" }
  ]);

  const updateStepStatus = (index, status, resultSummary = "") => {
    setSteps((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], status, resultSummary };
      return copy;
    });
  };

  const resetPipelineStates = () => {
    setSteps([
      { id: 1, name: "Module 1: Requirement Enrichment", status: "idle", resultSummary: "" },
      { id: 2, name: "Module 2: UI Discrepancy Validation", status: "idle", resultSummary: "" },
      { id: 3, name: "Module 3: QA Artifacts Generation", status: "idle", resultSummary: "" }
    ]);
    setModule1Data(null);
    setModule2Data(null);
    setModule3Data(null);
    setExecutionId(null);
    setPipelineError(null);
  };

  // On mount, auto-recover running execution if browser reloaded or hot-rebuild happened
  useEffect(() => {
    loadThreshold();
    const savedId = localStorage.getItem('aispect_active_execution_id');
    const savedJira = localStorage.getItem('aispect_active_jira_id');
    const savedUrl = localStorage.getItem('aispect_active_website_url');
    const savedThreshold = localStorage.getItem('aispect_active_uvri_threshold');
    if (savedId) {
      resumeExecution(savedId, savedJira, savedUrl, savedThreshold ? Number(savedThreshold) : 50);
    }
  }, []);

  const runPipeline = async (execId, ticket, url) => {
    setIsLoading(true);
    setExecutionId(execId);
    setJiraId(ticket);
    setWebsiteUrl(url);

    // Save to localStorage so we can recover on refresh
    localStorage.setItem('aispect_active_execution_id', execId);
    localStorage.setItem('aispect_active_jira_id', ticket);
    localStorage.setItem('aispect_active_website_url', url);

    try {
      const handleProgress = (jobState) => {
        const step = jobState.current_step;
        const result = jobState.result || {};

        if (['module2_started', 'module2_passes_complete', 'module2_done'].includes(step)) {
          updateStepStatus(0, 'success', 'Enriched');
          updateStepStatus(1, 'running');
          setActiveStep(1);
        } else if ([
          'generating_tests',
          'tests_generated',
          'running_cypress',
          'cypress_done',
          'creating_bug_ticket',
          'module3_done'
        ].includes(step)) {
          updateStepStatus(0, 'success', 'Enriched');
          updateStepStatus(1, 'success', 'Discrepancies Analyzed');
          updateStepStatus(2, 'running');
          setActiveStep(2);
        }

        // Dynamically extract and set Module 1 data if available
        if (result.explicit_ACs || result.enriched_ACs || result.rejected) {
          const explicit_ACs = result.explicit_ACs || [];
          const implicit_ACs = result.implicit_ACs || [];
          const enriched_ACs = result.enriched_ACs || [];
          const originalRequirement = explicit_ACs.join('\n');
          const enrichedRequirement = enriched_ACs.length > 0
            ? enriched_ACs.join('\n')
            : [
              ...explicit_ACs.map((ac) => `- [Explicit] ${ac}`),
              ...implicit_ACs.map((ac) => `- [Implicit] ${ac}`)
            ].join('\n');

          setModule1Data({
            status: 'success',
            rejected: result.rejected || false,
            reason: result.reason || '',
            threshold: result.threshold !== undefined ? result.threshold : null,
            scoreBefore: Math.round((result.uvri_pre || 0) * 100),
            scoreAfter: Math.round((result.uvri_post || 0) * 100),
            explicit_ACs,
            implicit_ACs,
            enriched_ACs,
            originalRequirement: originalRequirement || 'No requirements specified.',
            enrichedRequirement: enrichedRequirement || 'No enriched requirements generated.'
          });
        }

        // Dynamically extract and set Module 2 data if available
        if (result.all_discrepancies || result.verified_discrepancies || result.high_confidence_discrepancies) {
          const rawDiscrepancies = result.all_discrepancies || result.verified_discrepancies || [];
          const discrepancies = rawDiscrepancies.map((d, index) => {
            const ci = d.confidence_index !== undefined ? d.confidence_index : 1.0;
            const label = d.confidence_label || (ci >= 0.8 ? 'HIGH' : ci >= 0.6 ? 'MEDIUM' : 'LOW');
            return {
              id: index + 1,
              element_name: d.element_name || d.element || d.feature || `UI Element #${index + 1}`,
              discrepancy_type: d.discrepancy_type || 'UI Discrepancy',
              description: d.description || d.message || "Discrepancy found during UI analysis.",
              location: d.location || d.screen_region || 'Screen Region',
              confidence_index: ci,
              confidence_label: label,
              identified_in_runs: d.identified_in_runs !== undefined ? d.identified_in_runs : 5,
              n_passes: d.n_passes || 5,
              severity: (d.severity || 'MEDIUM').toUpperCase(),
              violated_criterion: d.violated_criterion || d.requirement_id || '',
              feedback: d.feedback || `${d.description || 'Discrepancy detected.'} (Confidence: ${label}, ${d.identified_in_runs || 5}/5 passes)`
            };
          });

          const highConf = result.high_confidence_discrepancies
            ? result.high_confidence_discrepancies.map((d, i) => ({
              id: i + 1,
              element_name: d.element_name || d.element || 'UI Element',
              discrepancy_type: d.discrepancy_type || 'UI Discrepancy',
              description: d.description || '',
              location: d.location || d.screen_region || 'N/A',
              confidence_index: d.confidence_index || 1.0,
              confidence_label: 'HIGH',
              identified_in_runs: d.identified_in_runs || 5,
              n_passes: d.n_passes || 5,
              severity: (d.severity || 'HIGH').toUpperCase(),
              violated_criterion: d.violated_criterion || '',
              feedback: d.feedback || d.description || ''
            }))
            : discrepancies.filter(d => d.confidence_label === 'HIGH');

          const medConf = result.medium_confidence_discrepancies
            ? result.medium_confidence_discrepancies.map((d, i) => ({
              id: i + 1,
              element_name: d.element_name || d.element || 'UI Element',
              discrepancy_type: d.discrepancy_type || 'UI Discrepancy',
              description: d.description || '',
              location: d.location || d.screen_region || 'N/A',
              confidence_index: d.confidence_index || 0.6,
              confidence_label: 'MEDIUM',
              identified_in_runs: d.identified_in_runs || 3,
              n_passes: d.n_passes || 5,
              severity: (d.severity || 'MEDIUM').toUpperCase(),
              violated_criterion: d.violated_criterion || '',
              feedback: d.feedback || d.description || ''
            }))
            : discrepancies.filter(d => d.confidence_label === 'MEDIUM');

          const lowConf = discrepancies.filter(d => d.confidence_label === 'LOW');

          setModule2Data({
            status: 'success',
            score: Math.max(20, 100 - (highConf.length * 25) - (medConf.length * 10)),
            threshold: 70,
            discrepancies,
            highConfidence: highConf,
            mediumConfidence: medConf,
            lowConfidence: lowConf,
            staticACsCount: result.static_count || 4,
            dynamicACsCount: result.dynamic_count || 2,
            nPasses: 5
          });
        }
      };

      // Step 1: Start Module 1
      updateStepStatus(0, 'running');
      setActiveStep(0);

      const m1Result = await fetchModuleStatus(execId, 1, ticket, url, activeThreshold, handleProgress);
      setModule1Data(m1Result);

      if (m1Result.rejected) {
        const displayThreshold = m1Result.threshold !== null && m1Result.threshold !== undefined
          ? Math.round(m1Result.threshold * 1000) / 10
          : activeThreshold;
        updateStepStatus(0, 'skipped', `Rejected (Score: ${m1Result.scoreBefore}% < ${displayThreshold}%)`);
        updateStepStatus(1, 'idle');
        updateStepStatus(2, 'idle');
        addToast('Ticket rejected: UVRI score is below threshold', 'warning');
        localStorage.removeItem('aispect_active_execution_id');
        localStorage.removeItem('aispect_active_jira_id');
        localStorage.removeItem('aispect_active_website_url');
        setIsLoading(false);
        return;
      }

      updateStepStatus(0, 'success', `Enriched (Score: ${m1Result.scoreAfter}%)`);
      addToast('Module 1: Requirements enriched successfully!', 'success');

      // Step 2: Start Module 2
      updateStepStatus(1, 'running');
      setActiveStep(1);

      const m2Result = await fetchModuleStatus(execId, 2, ticket, url);
      setModule2Data(m2Result);
      updateStepStatus(1, 'success', `Discrepancies Analyzed`);
      addToast(`Module 2: UI Discrepancy Analysis complete`, 'success');

      // Step 3: Start Module 3 automatically
      updateStepStatus(2, 'running');
      setActiveStep(2);

      const m3Result = await fetchModuleStatus(execId, 3, ticket, url);
      setModule3Data(m3Result);
      updateStepStatus(2, 'success', 'Cypress & Excel Ready');
      addToast('Module 3: Test cases and Cypress files generated!', 'success');

      // Clean up localStorage on successful completion
      localStorage.removeItem('aispect_active_execution_id');
      localStorage.removeItem('aispect_active_jira_id');
      localStorage.removeItem('aispect_active_website_url');
    } catch (err) {
      console.error(err);
      setPipelineError(err.message || String(err));
      addToast('Pipeline execution failed. Check console or URL configuration.', 'error');
      setSteps((prev) =>
        prev.map((step) => (step.status === 'running' ? { ...step, status: 'failed' } : step))
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleExecute = async ({ jiraId: ticket, websiteUrl: url }) => {
    resetPipelineStates();
    addToast(`Triggering execution for ticket ${ticket}...`, 'info');

    try {
      // Step 0: Register execution in backend
      const initResult = await triggerExecution(ticket, url);
      addToast(`Execution registered! ID: ${initResult.executionId}`, 'success');
      await runPipeline(initResult.executionId, ticket, url);
    } catch (err) {
      console.error(err);
      setPipelineError(err.message || String(err));
      addToast('Failed to start execution.', 'error');
      setIsLoading(false);
    }
  };

  const resumeExecution = async (execId, ticket, url) => {
    addToast(`Resuming execution tracking for ID: ${execId}`, 'info');
    await runPipeline(execId, ticket, url);
  };

  // Callback to rebuild Cypress specs if URL is updated inside Module 3 card later
  const handleUpdateWebsiteUrl = async (newUrl) => {
    if (!executionId) return;
    setWebsiteUrl(newUrl);
    updateStepStatus(2, 'running');
    addToast(`Re-generating Cypress spec for: ${newUrl}`, 'info');

    try {
      const m3Result = await fetchModuleStatus(executionId, 3, jiraId, newUrl);
      setModule3Data(m3Result);
      updateStepStatus(2, 'success', 'Cypress & Excel Ready');
      addToast('Module 3: Regenerated Cypress specs successfully!', 'success');
    } catch (err) {
      updateStepStatus(2, 'failed', 'Regeneration Failed');
      addToast('Failed to regenerate Cypress automation code', 'error');
    }
  };

  return (
    <div className="app-container">
      <Navbar onConfigChange={(cfg) => {
        addToast(`Switched backend config: ${cfg.useMock ? 'Mock' : 'Live'} Mode`, 'info');
        loadThreshold();
      }} />

      <main className="dashboard-grid">
        {/* Left Side: Inputs & Stepper */}
        <section style={styles.leftCol}>
          <InputForm onExecute={handleExecute} isLoading={isLoading} activeThreshold={activeThreshold} />

          <PipelineTracker
            steps={steps}
            activeStep={activeStep}
            onStepClick={(idx) => {
              if (steps[idx].status !== 'idle') {
                setActiveStep(idx);
                setViewMode('tabbed');
              }
            }}
          />
        </section>

        {/* Right Side: Execution Outputs */}
        <section style={styles.rightCol}>
          {/* Dashboard Panel Header */}
          <div style={styles.panelHeader}>
            <div style={styles.panelTitle}>
              <h2>QA Validation Board</h2>
              <span style={styles.panelSubtitle}>
                {executionId ? `Execution Ref: ${executionId}` : 'Select a ticket to begin validation'}
              </span>
            </div>

            {/* View Mode Controller */}
            <div style={styles.modeToggle}>
              <button
                style={{
                  ...styles.toggleBtn,
                  background: viewMode === 'tabbed' ? 'rgba(255,255,255,0.06)' : 'transparent',
                  color: viewMode === 'tabbed' ? '#fff' : 'var(--color-text-secondary)',
                }}
                onClick={() => setViewMode('tabbed')}
              >
                Active Step
              </button>
              <button
                style={{
                  ...styles.toggleBtn,
                  background: viewMode === 'full' ? 'rgba(255,255,255,0.06)' : 'transparent',
                  color: viewMode === 'full' ? '#fff' : 'var(--color-text-secondary)',
                }}
                onClick={() => setViewMode('full')}
              >
                Full Pipeline
              </button>
            </div>
          </div>

          <div className="detail-view-container">
            {viewMode === 'tabbed' ? (
              /* Tabbed View: Displays active module details */
              <>
                {activeStep === 0 && (
                  <ModuleOneCard data={module1Data} status={steps[0].status} pipelineError={pipelineError} />
                )}
                {activeStep === 1 && (
                  <ModuleTwoCard data={module2Data} status={steps[1].status} pipelineError={pipelineError} />
                )}
                {activeStep === 2 && (
                  <ModuleThreeCard
                    data={module3Data}
                    status={steps[2].status}
                    websiteUrl={websiteUrl}
                    executionId={executionId}
                    onUrlSubmit={handleUpdateWebsiteUrl}
                    discrepancies={module2Data?.discrepancies || []}
                    jiraId={jiraId}
                    pipelineError={pipelineError}
                  />
                )}
              </>
            ) : (
              /* Full Pipeline View: Vertically lists all cards that have started */
              <div style={styles.verticalScrollList}>
                {(steps[0].status !== 'idle' || module1Data) && (
                  <ModuleOneCard data={module1Data} status={steps[0].status} pipelineError={pipelineError} />
                )}
                {(steps[1].status !== 'idle' || module2Data) && (
                  <ModuleTwoCard data={module2Data} status={steps[1].status} pipelineError={pipelineError} />
                )}
                {(steps[2].status !== 'idle' || module3Data) && (
                  <ModuleThreeCard
                    data={module3Data}
                    status={steps[2].status}
                    websiteUrl={websiteUrl}
                    executionId={executionId}
                    onUrlSubmit={handleUpdateWebsiteUrl}
                    discrepancies={module2Data?.discrepancies || []}
                    jiraId={jiraId}
                    pipelineError={pipelineError}
                  />
                )}

                {steps[0].status === 'idle' && (
                  <div className="glass-card" style={styles.emptyBoard}>
                    <FileText size={48} style={{ color: 'var(--color-text-muted)', marginBottom: 12, opacity: 0.5 }} />
                    <h3>No Active Execution</h3>
                    <p style={{ maxWidth: 300, textAlign: 'center', marginTop: 6, fontSize: '13px' }}>
                      Enter a JIRA ticket on the left pane and run the validation pipeline to display metrics.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Toast Notification HUD */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast">
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor:
                  toast.type === 'success'
                    ? 'var(--color-success)'
                    : toast.type === 'warning'
                      ? 'var(--color-warning)'
                      : toast.type === 'error'
                        ? 'var(--color-danger)'
                        : 'var(--color-primary)',
              }}
            />
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  leftCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  rightCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  panelHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--border-radius-md)',
    padding: '16px 20px',
  },
  panelTitle: {
    display: 'flex',
    flexDirection: 'column',
  },
  panelSubtitle: {
    fontSize: '12px',
    color: 'var(--color-text-muted)',
    marginTop: '2px',
  },
  modeToggle: {
    display: 'flex',
    background: 'rgba(15, 23, 42, 0.8)',
    border: '1px solid var(--border-color)',
    borderRadius: '8px',
    padding: '4px',
  },
  toggleBtn: {
    border: 'none',
    padding: '6px 14px',
    fontSize: '12px',
    fontWeight: 700,
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
  },
  verticalScrollList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '28px',
  },
  emptyBoard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '64px 24px',
    borderStyle: 'dashed',
    background: 'transparent',
  },
};
