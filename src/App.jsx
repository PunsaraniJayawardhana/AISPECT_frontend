import React, { useState } from 'react';
import Navbar from './components/Navbar';
import InputForm from './components/InputForm';
import PipelineTracker from './components/PipelineTracker';
import ModuleOneCard from './components/ModuleOneCard';
import ModuleTwoCard from './components/ModuleTwoCard';
import ModuleThreeCard from './components/ModuleThreeCard';
import { triggerExecution, fetchModuleStatus } from './services/apiService';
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

  // Toasts
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const getToastColor = (type) => {
    if (type === 'success') return 'var(--color-success)';
    if (type === 'warning') return 'var(--color-warning)';
    if (type === 'error') return 'var(--color-danger)';
    return 'var(--color-primary)';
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
  };

  const handleExecute = async ({ jiraId: ticket, websiteUrl: url }) => {
    setJiraId(ticket);
    setWebsiteUrl(url);
    setIsLoading(true);
    resetPipelineStates();
    addToast(`Triggering execution for ticket ${ticket}...`, 'info');

    try {
      // Step 0: Register execution in backend
      const initResult = await triggerExecution(ticket, url);
      setExecutionId(initResult.executionId);
      addToast(`Execution registered! ID: ${initResult.executionId}`, 'success');

      // Step 1: Start Module 1
      updateStepStatus(0, 'running');
      setActiveStep(0);
      
      const m1Result = await fetchModuleStatus(initResult.executionId, 1, ticket, url);
      setModule1Data(m1Result);
      updateStepStatus(0, 'success', `Enriched (Score: ${m1Result.scoreAfter}%)`);
      addToast('Module 1: Requirements enriched successfully!', 'success');

      // Step 2: Start Module 2
      updateStepStatus(1, 'running');
      setActiveStep(1);

      const m2Result = await fetchModuleStatus(initResult.executionId, 2, ticket, url);
      setModule2Data(m2Result);

      const threshold = Number(initResult.threshold ?? 70);
      const isPassed = (m2Result?.score ?? 0) >= threshold;

      if (isPassed) {
        updateStepStatus(1, 'success', `Passed (Score: ${m2Result.score}%)`);
        addToast(`Module 2: Conformance score is ${m2Result.score}% (PASSED)`, 'success');

        // Step 3: Start Module 3 automatically
        setModule3Data(null);
        updateStepStatus(2, 'running');
        setActiveStep(2);

        const m3Result = await fetchModuleStatus(initResult.executionId, 3, ticket, url, threshold);
        setModule3Data(m3Result);
        updateStepStatus(2, 'success', 'Cypress & Excel Ready');
        addToast('Module 3: Test cases and Cypress files generated!', 'success');
      } else {
        updateStepStatus(1, 'failed', `Below threshold (Score: ${m2Result.score}%)`);
        addToast(`Module 2: Score ${m2Result.score}% is below threshold (${threshold}%).`, 'warning');
        setModule3Data(null);
        updateStepStatus(2, 'skipped', 'Bypassed');
        addToast('Module 3: Skipped because Module 2 did not meet the required threshold.', 'warning');
      }
    } catch (err) {
      console.error(err);
      addToast('Pipeline execution failed. Check console or URL configuration.', 'error');
      // Mark current running step as failed
      setSteps((prev) =>
        prev.map((step) => (step.status === 'running' ? { ...step, status: 'failed' } : step))
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Callback to rebuild Cypress specs if URL is updated inside Module 3 card later
  const handleUpdateWebsiteUrl = async (newUrl) => {
    if (!executionId) return;
    setWebsiteUrl(newUrl);
    setModule3Data(null);
    updateStepStatus(2, 'running');
    addToast(`Re-generating Cypress spec for: ${newUrl}`, 'info');
    
    try {
      const m3Result = await fetchModuleStatus(executionId, 3, jiraId, newUrl);
      setModule3Data(m3Result);
      updateStepStatus(2, 'success', 'Cypress & Excel Ready');
      addToast('Module 3: Regenerated Cypress specs successfully!', 'success');
    } catch (err) {
      console.error(err);
      updateStepStatus(2, 'failed', 'Regeneration Failed');
      addToast('Failed to regenerate Cypress automation code', 'error');
    }
  };

  return (
    <div className="app-container">
      <Navbar onConfigChange={(cfg) => addToast(`Switched backend config: ${cfg.useMock ? 'Mock' : 'Live'} Mode`, 'info')} />

      <main className="dashboard-grid">
        {/* Left Side: Inputs & Stepper */}
        <section style={styles.leftCol}>
          <InputForm onExecute={handleExecute} isLoading={isLoading} />
          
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
                type="button"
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
                type="button"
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
                  <ModuleOneCard data={module1Data} status={steps[0].status} />
                )}
                {activeStep === 1 && (
                  <ModuleTwoCard data={module2Data} status={steps[1].status} />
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
                  />
                )}
              </>
            ) : (
              /* Full Pipeline View: Vertically lists all cards that have started */
              <div style={styles.verticalScrollList}>
                {(steps[0].status !== 'idle' || module1Data) && (
                  <ModuleOneCard data={module1Data} status={steps[0].status} />
                )}
                {(steps[1].status !== 'idle' || module2Data) && (
                  <ModuleTwoCard data={module2Data} status={steps[1].status} />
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
                backgroundColor: getToastColor(toast.type),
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
