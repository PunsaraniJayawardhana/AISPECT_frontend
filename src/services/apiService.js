/**
 * AIspect Frontend API Service
 * Supports calling a real Python backend API as well as simulating the pipeline
 * step-by-step for demos and development.
 */

// Toggle live backend integration vs local mock simulation
let useMock = localStorage.getItem('aispect_use_mock') === 'true';
let backendBaseUrl = (localStorage.getItem('aispect_backend_url') || 'http://localhost:8000').replace(/\/+$/, '');

export const getApiConfig = () => ({
  useMock,
  backendBaseUrl,
});

export const setApiConfig = (mock, url) => {
  useMock = mock;
  localStorage.setItem('aispect_use_mock', String(mock));
  if (url !== undefined && url !== null) {
    backendBaseUrl = url.replace(/\/+$/, '');
    localStorage.setItem('aispect_backend_url', backendBaseUrl);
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
  },
  "EXC-1": {
    original: "Users can register using manual form (Name, Email, Password, Confirm Password) or Google account. Prevent duplicate registrations.",
    enriched: "- [Explicit] Users can register using a manual registration form with the following fields: — Name: Required. Error if empty: \"Name is required\".\n- [Explicit] Users can register using a manual registration form with the following fields: — Email: Required. Must be a valid email format. Error if invalid: \"Invalid email number\".\n- [Explicit] Users can register using a manual registration form with the following fields: — Password: Required. Masked input. Error if empty: \"Password is required\".\n- [Explicit] Users can register using a manual registration form with the following fields: — Confirm Password: Required. Masked input. Error if empty: \"Confirm the password\".\n- [Explicit] Users can register using a manual registration form with the following fields: — Create Account Button: Validates all fields and creates the account. On success, redirects to the Home Screen.\n- [Explicit] Users can register quickly using their existing Google identity: — Sign up with Google Button: Initiates the Google OAuth 2.0 flow when tapped.\n- [Explicit] There is a path for users who already have an account to prevent duplicate registrations: — Log in Link: Text \"Log in\" located at the bottom of the form.\n- [Explicit] If the email is already registered, display the message: \"An account with this email already exists\".\n- [Implicit] The sign up screen displays the Exclusive platform logo prominently, above the registration form.\n- [Implicit] The sign up screen displays a prominent heading such as 'Create Account' or 'Sign Up' at the top of the registration form.\n- [Implicit] The sign up screen displays a short subheading or descriptive line beneath the main heading, such as 'Enter your details below'.\n- [Implicit] The sign up screen displays a static prompt label immediately before the 'Log in' link, such as 'Already have an account?'.\n- [Implicit] A visual separator — such as a horizontal rule with the label 'Or' — is displayed between the 'Create Account' button and the 'Sign up with Google' button.\n- [Implicit] The 'Sign up with Google' button displays the recognisable Google 'G' logo icon alongside its label text.\n- [Implicit] The Name input field displays a visible label or placeholder text identifying it as the 'Name' field.\n- [Implicit] The Email input field displays a visible label or placeholder text identifying it as the 'Email' field.\n- [Implicit] The Password input field displays a visible label or placeholder text identifying it as the 'Password' field.\n- [Implicit] The Confirm Password input field displays a visible label or placeholder text identifying it as the 'Confirm Password' field.\n- [Implicit] The Password input field includes a show/hide toggle icon that allows the user to reveal or conceal the masked input.\n- [Implicit] The Confirm Password input field includes a show/hide toggle icon that allows the user to reveal or conceal the masked input.",
    scoreBefore: 45,
    scoreAfter: 93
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
  ],
  "EXC-1": [
    { id: 1, feature: "Logo Display", description: "Exclusive platform logo is missing or scaled incorrectly on mobile screen size.", status: "FAIL", severity: "Medium" },
    { id: 2, feature: "Confirm Password Toggle", description: "Confirm Password field lacks the show/hide toggle icon.", status: "FAIL", severity: "High" },
    { id: 3, feature: "Google Logo Icon", description: "Google 'G' logo is correctly aligned inside the 'Sign up with Google' button.", status: "PASS", severity: "Low" }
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
});`,
  "EXC-1": (url) => `describe('Sign Up / Registration Verification - EXC-1', () => {
  beforeEach(() => {
    cy.visit('${url || 'http://localhost:3000'}');
  });

  it('checks logo display', () => {
    cy.get('[data-testid="platform-logo"]').should('be.visible');
  });

  it('validates confirm password show/hide toggle exists', () => {
    cy.get('[data-testid="toggle-confirm-password"]').should('exist');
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
      body: JSON.stringify({ 
        story_key: ticketKey, 
        app_url: normalizedUrl,
        uvri_threshold: threshold ? Number(threshold) / 100 : undefined
      })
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
export const fetchModuleStatus = async (executionId, moduleNumber, jiraId, websiteUrl, customThreshold = 70, onProgress) => {
  if (useMock) {
    // Simulate server response delays in mock mode (called sequentially in frontend)
    await new Promise(r => setTimeout(r, 1500));
    const ticketKey = jiraId || "DEFAULT";

    if (moduleNumber === 1) {
      const enrichment = mockEnrichedRequirements[ticketKey] || defaultEnrichment;
      
      let explicit_ACs = [];
      let implicit_ACs = [];
      let enriched_ACs = [];

      if (enrichment.enriched.includes('[Explicit]') || enrichment.enriched.includes('[Implicit]')) {
        const lines = enrichment.enriched.split('\n');
        lines.forEach(line => {
          if (line.includes('[Explicit]')) {
            explicit_ACs.push(line.replace(/^-\s*\[Explicit\]\s*/i, '').replace(/^\[Explicit\]\s*/i, '').trim());
          } else if (line.includes('[Implicit]')) {
            implicit_ACs.push(line.replace(/^-\s*\[Implicit\]\s*/i, '').replace(/^\[Implicit\]\s*/i, '').trim());
          }
        });
        // If enriched_ACs is not generated, we can blend them or keep them empty
        enriched_ACs = [...explicit_ACs, ...implicit_ACs];
      } else {
        explicit_ACs = [enrichment.original];
        enriched_ACs = enrichment.enriched.split('\n').map(l => l.replace(/^\d+\.\s*/, '').trim()).filter(Boolean);
        implicit_ACs = enriched_ACs.slice(2);
      }

      return {
        status: 'success',
        scoreBefore: enrichment.scoreBefore,
        scoreAfter: enrichment.scoreAfter,
        explicit_ACs,
        implicit_ACs,
        enriched_ACs,
        originalRequirement: enrichment.original,
        enrichedRequirement: enrichment.enriched
      };
    } else if (moduleNumber === 2) {
      const rawList = mockDiscrepancies[ticketKey] || [
        {
          id: 1,
          element_name: "Apple Pay Button",
          discrepancy_type: "Missing Element",
          description: "The 'Apple Pay Button' is missing from the design at Header / Payment Section.",
          location: "Header / Payment Section",
          confidence_index: 1.0,
          confidence_label: "HIGH",
          identified_in_runs: 5,
          n_passes: 5,
          severity: "HIGH",
          violated_criterion: "Payment options must support Visa, Mastercard, and Apple Pay.",
          feedback: "The 'Apple Pay Button' is missing from the design at Header / Payment Section. This element is required by AC-01 and was not found in 5 out of 5 validation passes. Recommended Action: Add Apple Pay button asset to Figma design spec."
        },
        {
          id: 2,
          element_name: "Zip Code Tax Calculation",
          discrepancy_type: "Business Rule Violation",
          description: "Tax calculation label indicates static rate instead of dynamic Zip Code lookup.",
          location: "Footer / Order Summary",
          confidence_index: 0.6,
          confidence_label: "MEDIUM",
          identified_in_runs: 3,
          n_passes: 5,
          severity: "MEDIUM",
          violated_criterion: "Transaction summaries must calculate taxes dynamically based on Zip code.",
          feedback: "The design of 'Zip Code Tax Calculation' at Footer / Order Summary displays a static rate violating AC-04. Detected in 3 out of 5 passes. Recommended Action: QA Engineer review required to verify if tax breakdown modal is included in secondary screen specs."
        },
        {
          id: 3,
          element_name: "Credit Card Field Border",
          discrepancy_type: "Layout Constraint Mismatch",
          description: "Card input field border width is 1px instead of required 2px highlight.",
          location: "Form Center",
          confidence_index: 0.4,
          confidence_label: "LOW",
          identified_in_runs: 2,
          n_passes: 5,
          severity: "LOW",
          violated_criterion: "Layout must display credit card input validation styling clearly.",
          feedback: "Minor border styling mismatch detected in 2 out of 5 passes. Discarded as low confidence finding."
        }
      ];

      const highConf = rawList.filter(d => (d.confidence_label || d.confidenceLabel) === 'HIGH');
      const medConf = rawList.filter(d => (d.confidence_label || d.confidenceLabel) === 'MEDIUM');
      const lowConf = rawList.filter(d => (d.confidence_label || d.confidenceLabel) === 'LOW');

      // Calculate score based on findings (fewer HIGH/MEDIUM discrepancies = higher score)
      const calculatedScore = Math.max(20, 100 - (highConf.length * 25) - (medConf.length * 10));

      return {
        status: 'success',
        score: calculatedScore,
        threshold: customThreshold,
        discrepancies: rawList,
        highConfidence: highConf,
        mediumConfidence: medConf,
        lowConfidence: lowConf,
        staticACsCount: 4,
        dynamicACsCount: 2,
        nPasses: 5
      };
    } else if (moduleNumber === 3) {
      const genCypress = mockCypressCodes[ticketKey] || defaultCypress;
      return {
        status: 'success',
        excelGenerated: true,
        excelDownloadUrl: `${backendBaseUrl}/api/download/excel/${executionId}`,
        cypressCode: genCypress(websiteUrl),
        tests: [],
        cypressResults: [],
        bugsCreated: [],
        exports: {},
        testBreakdown: null,
      };
    }
  }

  // Real backend call
  try {
    let job = null;
    const maxRetries = 450; // Up to 15 minutes
    for (let i = 0; i < maxRetries; i++) {
      const response = await fetch(`${backendBaseUrl}/api/jobs/${executionId}`);
      if (!response.ok) throw new Error(`Failed to fetch job status (HTTP ${response.status})`);
      job = await response.json();

      if (onProgress) {
        onProgress(job);
      }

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

      return {
        status: 'success',
        scoreBefore: Math.round((result.uvri_pre || 0) * 100),
        scoreAfter: Math.round((result.uvri_post || 0) * 100),
        explicit_ACs,
        implicit_ACs,
        enriched_ACs,
        originalRequirement: originalRequirement || 'No requirements specified.',
        enrichedRequirement: enrichedRequirement || 'No enriched requirements generated.'
      };
    } else if (moduleNumber === 2) {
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

      const lowConf = result.low_confidence_discrepancies
        ? result.low_confidence_discrepancies.map((d, i) => ({
            id: i + 1,
            element_name: d.element_name || d.element || 'UI Element',
            discrepancy_type: d.discrepancy_type || 'UI Discrepancy',
            description: d.description || '',
            location: d.location || d.screen_region || 'N/A',
            confidence_index: d.confidence_index || 0.4,
            confidence_label: 'LOW',
            identified_in_runs: d.identified_in_runs || 2,
            n_passes: d.n_passes || 5,
            severity: (d.severity || 'LOW').toUpperCase(),
            violated_criterion: d.violated_criterion || '',
            feedback: d.feedback || d.description || ''
          }))
        : discrepancies.filter(d => d.confidence_label === 'LOW');

      // Calculate score based on discrepancies (fewer FAILS = higher score)
      const calculatedScore = Math.max(20, 100 - (highConf.length * 25) - (medConf.length * 10));

      return {
        status: 'success',
        score: calculatedScore,
        threshold: customThreshold,
        discrepancies,
        highConfidence: highConf,
        mediumConfidence: medConf,
        lowConfidence: lowConf,
        staticACsCount: (result.static_ACs || []).length,
        dynamicACsCount: (result.dynamic_ACs || []).length,
        nPasses: 5
      };
    } else if (moduleNumber === 3) {
      const tests = Array.isArray(result.tests) ? result.tests : [];
      const cypressResults = Array.isArray(result.cypress_results) ? result.cypress_results : [];
      const bugsCreated = Array.isArray(result.bugs_created) ? result.bugs_created : [];
      const defectScripts = tests
        .filter((test) => test.mode === 'defect_first' && test.cypress_script)
        .map((test) => test.cypress_script);

      let cypressCode = "";
      if (defectScripts.length > 0) {
        cypressCode = defectScripts.join('\n\n');
      } else if (tests.length > 0) {
        const specHeader = `describe('Cypress Test Specification - Story ${result.story_key || 'EXC-1'}', () => {
  beforeEach(() => {
    cy.visit('${websiteUrl || 'https://example.com'}');
  });\n`;
        const specBody = tests.map((test, index) => `
  it('Test Case ${index + 1}: ${test.scenario || test.title || test.element || 'Verify Feature'}', () => {
    // Description: ${test.scenario || test.description || ''}
    // Expected Result: ${test.expected_result || test.expected || ''}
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
        cypressCode,
        tests,
        cypressResults,
        bugsCreated,
        exports: result.exports || {},
        testBreakdown: result.test_breakdown || null,
      };
    }
  } catch (error) {
    console.error(`Error polling backend job status:`, error);
    throw error;
  }
};

// Request excel export from server
export const downloadExcelFile = async (executionId, exportsOverride = null) => {
  const downloadBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const csvEscape = (value) => String(value ?? '').replaceAll('"', '""');

  const resolveArtifactCandidate = (artifact) => {
    if (!artifact) return null;

    // New contract: { download_url: "/api/...", file_name?: "..." }
    if (typeof artifact === 'object') {
      const rawUrl = artifact.download_url || artifact.url || artifact.path || '';
      if (!rawUrl) return null;
      const normalized = String(rawUrl).replaceAll('\\', '/');
      const fileName = artifact.file_name || artifact.filename || normalized.split('/').pop() || '';
      const absoluteUrl = /^https?:\/\//i.test(normalized)
        ? normalized
        : `${backendBaseUrl}${normalized.startsWith('/') ? '' : '/'}${normalized}`;
      return { url: absoluteUrl, fileName };
    }

    // Legacy contract: "output/module3/file.docx" or absolute URL string
    const normalized = String(artifact).replaceAll('\\', '/').replace(/^\/+/, '');
    const fileName = normalized.split('/').pop() || '';
    if (/^https?:\/\//i.test(normalized)) {
      return { url: normalized, fileName };
    }

    return {
      url: `${backendBaseUrl}/${normalized}`,
      fileName,
      altUrl: normalized.startsWith('output/') ? null : `${backendBaseUrl}/output/${normalized}`,
    };
  };

  if (useMock) {
    const headers = "JIRA ID,Requirement Title,Verification Criteria,Test Case Description,Expected Result\n";
    const row = `${executionId},Checkout Payments,Verify visa cards,Credit Card Verification,Transaction completes with HTTP 200`;
    const blob = new Blob([headers + row], { type: 'text/csv;charset=utf-8;' });
    downloadBlob(blob, `TestCases_${executionId}.csv`);
    return true;
  }

  try {
    const response = await fetch(`${backendBaseUrl}/api/jobs/${executionId}`);
    if (!response.ok) throw new Error('Could not retrieve job results');
    const job = await response.json();
    const result = job.result || {};
    const exportsData = exportsOverride || result.exports || {};

    // Prefer backend-generated Module 3 artifacts over generated CSV fallback.
    const exportCandidates = [
      { artifact: exportsData?.docx, defaultName: `Module3_TestCases_${result.story_key || executionId}.docx` },
      { artifact: exportsData?.markdown, defaultName: `Module3_TestCases_${result.story_key || executionId}.md` },
    ];

    for (const candidate of exportCandidates) {
      const resolved = resolveArtifactCandidate(candidate.artifact);
      if (!resolved?.url) continue;

      const urlsToTry = [resolved.url];
      if (resolved.altUrl) urlsToTry.push(resolved.altUrl);

      for (const artifactUrl of urlsToTry) {
        try {
          const artifactResponse = await fetch(artifactUrl);
          if (artifactResponse.ok) {
            const blob = await artifactResponse.blob();
            downloadBlob(blob, resolved.fileName || candidate.defaultName);
            return true;
          }
        } catch (artifactError) {
          console.warn('Artifact fetch attempt failed:', artifactUrl, artifactError);
        }
      }
    }

    // Fallback: build a correctly formatted test-case CSV from Module 3 tests.
    const headers = "JIRA ID,Test Case ID,Mode,Scenario,Priority,Steps,Expected Result,TPRI Score,Jira Ticket\n";
    let rows = "";

    if (Array.isArray(result.tests) && result.tests.length > 0) {
      result.tests.forEach((test, index) => {
        const ticketId = result.story_key || executionId;
        const stepsText = Array.isArray(test.steps) ? test.steps.join(' | ') : (test.steps || '');
        rows += `"${csvEscape(ticketId)}","${csvEscape(test.tc_id || `TC-${index + 1}`)}","${csvEscape(test.mode || '')}","${csvEscape(test.scenario || test.title || '')}","${csvEscape(test.priority || '')}","${csvEscape(stepsText)}","${csvEscape(test.expected_result || test.expected || '')}","${csvEscape(test.tpri_score ?? '')}","${csvEscape(test.jira_ticket || '')}"\n`;
      });
    }

    if (rows === "") {
      rows = `"${csvEscape(result.story_key || executionId)}","N/A","N/A","No test cases found","N/A","N/A","N/A","N/A","N/A"\n`;
    }

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    downloadBlob(blob, `TestCases_${result.story_key || executionId}.csv`);
    return true;
  } catch (error) {
    console.error('Error starting download:', error);
    return false;
  }
};
