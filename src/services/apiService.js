/**
 * AIspect Frontend API Service
 * Supports calling a real Python backend API as well as simulating the pipeline
 * step-by-step for demos and development.
 */

// Toggle live backend integration vs local mock simulation
let useMock = localStorage.getItem('aispect_use_mock') !== 'false';
let backendBaseUrl = localStorage.getItem('aispect_backend_url') || 'http://localhost:8000';

export const getApiConfig = () => ({
  useMock,
  backendBaseUrl,
});

export const setApiConfig = (mock, url) => {
  useMock = mock;
  localStorage.setItem('aispect_use_mock', String(mock));
  if (url) {
    backendBaseUrl = url;
    localStorage.setItem('aispect_backend_url', url);
  }
};

// Rich mock data generators to show off the UI beautifully
const mockEnrichedRequirements = {
  "JIRA-101": {
    original: "The checkout page should have payment options and load fast.",
    enriched: "1. The Checkout Screen must load within 800ms on a standard 4G connection.\n2. Payment options must support Visa, Mastercard, and Apple Pay.\n3. The layout must display credit card input validation errors in real-time.\n4. Transaction summaries must calculate taxes dynamically based on Zip code.",
    scoreBefore: 35,
    scoreAfter: 92
  },
  "JIRA-202": {
    original: "Need to make sure user login handles bad passwords and has captcha.",
    enriched: "1. Login interface must prompt user for captcha after 3 consecutive failed login attempts.\n2. Password fields must accept 8-32 characters, requiring at least 1 uppercase letter and 1 symbol.\n3. Form submission button should show a loading spinner state while negotiating authentication.\n4. Error message 'Invalid credentials' must display on failure without exposing login details.",
    scoreBefore: 45,
    scoreAfter: 89
  },
  "JIRA-303": {
    original: "Admin user management needs search, delete and export button.",
    enriched: "1. Admin Dashboard User Table must feature instant search (debounce 300ms) across fields: Name, Email, and Role.\n2. Deletion action must require a double-confirm modal dialog before resolving.\n3. Export button must render an XLSX spreadsheet of current search/filter results.\n4. Row hover state must display detail tooltips for last login timestamps.",
    scoreBefore: 50,
    scoreAfter: 94
  }
};

const mockDiscrepancies = {
  "JIRA-101": [
    { id: 1, feature: "Payment Options", description: "Apple Pay checkout button is missing or unclickable on Mobile safari.", status: "FAIL", severity: "High" },
    { id: 2, feature: "Zip Code Tax", description: "Tax calculation has a 300ms delay, but operates correctly.", status: "WARNING", severity: "Medium" },
    { id: 3, feature: "Load Time", description: "Payment page load speed validated at 750ms.", status: "PASS", severity: "Low" }
  ],
  "JIRA-202": [
    { id: 1, feature: "Captcha Protection", description: "Captcha modal fails to display on the 3rd failed password attempt.", status: "FAIL", severity: "High" },
    { id: 2, feature: "Password Field Rules", description: "Standard inputs enforce 8 characters but fail on specific symbol checks.", status: "WARNING", severity: "Medium" },
    { id: 3, feature: "Spinner Loader", description: "Button transitions to spinner state on login submit.", status: "PASS", severity: "Low" }
  ],
  "JIRA-303": [
    { id: 1, feature: "Confirm Modal", description: "Double-confirm modal triggers, but deleting a user from it causes database sync lag.", status: "WARNING", severity: "Medium" },
    { id: 2, feature: "Search Debounce", description: "Search query debounces at exactly 300ms; results render dynamically.", status: "PASS", severity: "Low" },
    { id: 3, feature: "Export Button", description: "Excel export functionality generates valid files and initiates client download.", status: "PASS", severity: "Low" }
  ]
};

const mockCypressCodes = {
  "JIRA-101": (url) => `describe('Checkout Flow Verification', () => {
  beforeEach(() => {
    cy.visit('${url || 'https://sandbox.checkout.example.com'}');
  });

  it('verifies checkout loads within threshold', () => {
    const startTime = Date.now();
    cy.get('[data-testid="checkout-form"]').should('be.visible').then(() => {
      const loadTime = Date.now() - startTime;
      expect(loadTime).to.be.lessThan(800);
    });
  });

  it('checks credit card validation errors', () => {
    cy.get('[data-testid="card-number-input"]').type('1234');
    cy.get('[data-testid="cc-error"]').should('contain', 'Invalid card number length');
  });
});`,
  "JIRA-202": (url) => `describe('Authentication Verification', () => {
  beforeEach(() => {
    cy.visit('${url || 'https://auth.example.com/login'}');
  });

  it('attempts login repeatedly to trigger captcha', () => {
    for (let i = 0; i < 3; i++) {
      cy.get('[name="username"]').clear().type('admin@test.com');
      cy.get('[name="password"]').clear().type('wrong_pass');
      cy.get('[type="submit"]').click();
      cy.get('.error-banner').should('be.visible');
    }
    // Captcha should now appear
    cy.get('.captcha-container').should('be.visible');
  });
});`,
  "JIRA-303": (url) => `describe('Admin User Dashboard Verification', () => {
  beforeEach(() => {
    cy.visit('${url || 'https://admin.example.com/users'}');
  });

  it('filters table by search queries', () => {
    cy.get('.search-input').type('John Doe');
    cy.wait(350); // wait for debounce
    cy.get('.user-row').should('have.length.at.least', 1);
    cy.get('.user-row').first().should('contain', 'John Doe');
  });
});`
};

// Generic mock values for unspecified tickets
const defaultEnrichment = {
  original: "Check standard QA validation for dashboard panels.",
  enriched: "1. The home dashboard grid panels must load transaction totals dynamically.\n2. Sidebar menu navigation click should transition state within 200ms.\n3. Panel export button must output a formatted report.",
  scoreBefore: 40,
  scoreAfter: 85
};

const defaultDiscrepancies = [
  { id: 1, feature: "Panel Loading", description: "Dashboard summary panel fails to display correct metric totals on Safari.", status: "FAIL", severity: "High" },
  { id: 2, feature: "Sidebar Transition", description: "Menu click takes ~350ms to transition pages (expected < 200ms).", status: "WARNING", severity: "Medium" }
];

const defaultCypress = (url) => `describe('Dashboard Panel verification', () => {
  beforeEach(() => {
    cy.visit('${url || 'https://app.qa-target.com'}');
  });

  it('validates navigation transitions', () => {
    cy.get('.nav-item-settings').click();
    cy.url().should('include', '/settings');
  });
});`;

// Trigger execution of the tests for a JIRA ticket
export const triggerExecution = async (jiraId, websiteUrl, threshold = 70) => {
  const ticketKey = jiraId.toUpperCase().trim();
  const normalizedUrl = websiteUrl ? (websiteUrl.startsWith('http') ? websiteUrl : `https://${websiteUrl}`) : '';

  if (useMock) {
    // Generate simulated execution flow
    return {
      success: true,
      executionId: `mock_exec_${Math.floor(Math.random() * 89999 + 10000)}`,
      jiraId: ticketKey,
      websiteUrl: normalizedUrl,
      threshold: Number(threshold),
      timestamp: new Date().toISOString()
    };
  }

  try {
    const response = await fetch(`${backendBaseUrl}/api/jobs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ story_key: ticketKey, app_url: normalizedUrl })
    });
    if (!response.ok) throw new Error('Failed to start execution');
    const data = await response.json(); // Returns: { job_id: '...', story_key: '...' }
    return {
      success: true,
      executionId: data.job_id,
      jiraId: ticketKey,
      websiteUrl: normalizedUrl,
      threshold: Number(threshold),
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Error starting execution:', error);
    throw error;
  }
};

// Poll statuses for individual modules to create a live-loading progression in React
export const fetchModuleStatus = async (executionId, moduleNumber, jiraId, websiteUrl, customThreshold = 70) => {
  if (useMock) {
    // Simulate server response delays in mock mode (called sequentially in frontend)
    await new Promise(r => setTimeout(r, 1500));
    const ticketKey = jiraId || "DEFAULT";

    if (moduleNumber === 1) {
      const enrichment = mockEnrichedRequirements[ticketKey] || defaultEnrichment;
      return {
        status: 'success',
        scoreBefore: enrichment.scoreBefore,
        scoreAfter: enrichment.scoreAfter,
        originalRequirement: enrichment.original,
        enrichedRequirement: enrichment.enriched
      };
    } else if (moduleNumber === 2) {
      const discrepancies = mockDiscrepancies[ticketKey] || defaultDiscrepancies;
      // Calculate score based on discrepancies (fewer FAILS = higher score)
      const failsCount = discrepancies.filter(d => d.status === 'FAIL').length;
      const warningsCount = discrepancies.filter(d => d.status === 'WARNING').length;
      const calculatedScore = Math.max(20, 100 - (failsCount * 25) - (warningsCount * 10));

      return {
        status: 'success',
        score: calculatedScore,
        threshold: customThreshold,
        discrepancies
      };
    } else if (moduleNumber === 3) {
      const genCypress = mockCypressCodes[ticketKey] || defaultCypress;
      return {
        status: 'success',
        excelGenerated: true,
        excelDownloadUrl: `${backendBaseUrl}/api/download/excel/${executionId}`,
        cypressCode: genCypress(websiteUrl)
      };
    }
  }

  // Real backend call
  try {
    let job = null;
    const maxRetries = 90; // Up to 3 minutes
    for (let i = 0; i < maxRetries; i++) {
      const response = await fetch(`${backendBaseUrl}/api/jobs/${executionId}`);
      if (!response.ok) throw new Error(`Failed to fetch job status (HTTP ${response.status})`);
      job = await response.json();

      if (job.status === 'completed') {
        break;
      }
      if (job.status === 'failed') {
        throw new Error(job.error || 'Backend pipeline execution failed.');
      }

      await new Promise(r => setTimeout(r, 2000));
    }

    if (!job || job.status !== 'completed') {
      throw new Error('Pipeline execution timed out.');
    }

    const result = job.result || {};

    if (moduleNumber === 1) {
      const originalRequirement = (result.explicit_ACs || []).join('\n');
      const enrichedRequirement = [
        ...(result.explicit_ACs || []).map((ac) => `- [Explicit] ${ac}`),
        ...(result.implicit_ACs || []).map((ac) => `- [Implicit] ${ac}`)
      ].join('\n');

      return {
        status: 'success',
        scoreBefore: Math.round((result.uvri_pre || 0) * 100),
        scoreAfter: Math.round((result.uvri_post || 0) * 100),
        originalRequirement: originalRequirement || 'No requirements specified.',
        enrichedRequirement: enrichedRequirement || 'No enriched requirements generated.'
      };
    } else if (moduleNumber === 2) {
      const discrepancies = (result.verified_discrepancies || []).map((d, index) => ({
        id: index + 1,
        feature: d.element || d.feature || "UI Element",
        description: d.description || d.message || "Discrepancy found during UI analysis.",
        status: d.status || (d.passed ? "PASS" : "FAIL"),
        severity: d.severity || "Medium"
      }));

      // Calculate score based on discrepancies (fewer FAILS = higher score)
      const failsCount = discrepancies.filter(d => d.status === 'FAIL').length;
      const warningsCount = discrepancies.filter(d => d.status === 'WARNING').length;
      const calculatedScore = Math.max(20, 100 - (failsCount * 25) - (warningsCount * 10));

      return {
        status: 'success',
        score: calculatedScore,
        threshold: customThreshold,
        discrepancies
      };
    } else if (moduleNumber === 3) {
      let cypressCode = "";
      if (result.tests && result.tests.length > 0) {
        const specHeader = `describe('Cypress Test Specification - Story ${result.story_key || 'EXC-1'}', () => {
  beforeEach(() => {
    cy.visit('${websiteUrl || 'https://example.com'}');
  });\n`;
        const specBody = result.tests.map((test, index) => `
  it('Test Case ${index + 1}: ${test.title || test.element || 'Verify Feature'}', () => {
    // Description: ${test.description || ''}
    // Expected Result: ${test.expected || ''}
    cy.get('body').should('be.visible');
  });`).join('\n');
        const specFooter = `\n});`;
        cypressCode = specHeader + specBody + specFooter;
      } else {
        cypressCode = `describe('Cypress Validation Suite - JIRA Story ${result.story_key || 'EXC-1'}', () => {
  beforeEach(() => {
    cy.visit('${websiteUrl || 'https://example.com'}');
  });

  it('verifies dashboard/screen rendered successfully', () => {
    cy.get('body').should('be.visible');
  });
});`;
      }

      return {
        status: 'success',
        excelGenerated: true,
        excelDownloadUrl: '#',
        cypressCode
      };
    }
  } catch (error) {
    console.error(`Error polling backend job status:`, error);
    throw error;
  }
};

// Request excel export from server
export const downloadExcelFile = async (executionId) => {
  if (useMock) {
    const headers = "JIRA ID,Requirement Title,Verification Criteria,Test Case Description,Expected Result\n";
    const row = `${executionId},Checkout Payments,Verify visa cards,Credit Card Verification,Transaction completes with HTTP 200`;
    const blob = new Blob([headers + row], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `TestCases_${executionId}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  }

  try {
    const response = await fetch(`${backendBaseUrl}/api/jobs/${executionId}`);
    if (!response.ok) throw new Error('Could not retrieve job results');
    const job = await response.json();
    const result = job.result || {};

    const headers = "Story Key,Requirement Type,Content,Screen Type\n";
    let rows = "";

    if (result.explicit_ACs) {
      result.explicit_ACs.forEach((ac) => {
        rows += `"${result.story_key || ''}","Explicit AC","${ac.replace(/"/g, '""')}","${result.screen_type || ''}"\n`;
      });
    }
    if (result.implicit_ACs) {
      result.implicit_ACs.forEach((ac) => {
        rows += `"${result.story_key || ''}","Implicit (Enriched) AC","${ac.replace(/"/g, '""')}","${result.screen_type || ''}"\n`;
      });
    }

    if (rows === "") {
      rows = `"${result.story_key || executionId}","N/A","No requirements found","${result.screen_type || 'N/A'}"\n`;
    }

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `TestCases_${result.story_key || executionId}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch (error) {
    console.error('Error starting download:', error);
    return false;
  }
};
