# AIspect Frontend Project Documentation

## 1. Project Overview
AIspect Frontend is a React-based web application designed to support QA automation workflows. It provides a polished dashboard for triggering a validation pipeline against a JIRA story and a deployed website URL. The interface walks users through three stages:

1. Requirement enrichment
2. UI discrepancy validation
3. QA artifact and Cypress test generation

The app is built with Vite and React 19 and is intended to work with a Python backend API while also supporting a mock mode for demos and local development.

---

## 2. Purpose of the Application
The product is meant to help QA teams and developers quickly:

- ingest a JIRA ticket
- enrich requirements into verifiable acceptance criteria
- analyze UI issues against expected design behavior
- generate test artifacts such as Cypress specs and Excel-style reports

In short, this frontend acts as a control panel and visual dashboard for the end-to-end QA validation experience.

---

## 3. Main User Experience
The application presents a two-panel dashboard:

- Left panel: input form and execution pipeline tracker
- Right panel: live results for each pipeline module

### Core workflow
1. User enters a JIRA ticket ID and a target website URL.
2. The app starts the execution pipeline.
3. Module 1 enriches the requirement details.
4. Module 2 validates UI discrepancies and produces confidence-based findings.
5. Module 3 generates Cypress automation code and downloadable test artifacts.

The UI includes toast notifications, loading states, pipeline progress, and a modular card-based display for each step.

---

## 4. Technology Stack
### Frontend
- React 19
- Vite 8
- JavaScript (ES modules)
- CSS with custom design tokens and glassmorphism styling
- Lucide React for icons

### Development Tools
- Vite development server
- ESLint-compatible linting via Oxlint
- Production build pipeline with Vite

---

## 5. Project Structure
```text
src/
  App.jsx
  main.jsx
  index.css
  assets/
  components/
    InputForm.jsx
    ModuleOneCard.jsx
    ModuleTwoCard.jsx
    ModuleThreeCard.jsx
    Navbar.jsx
    PipelineTracker.jsx
  services/
    apiService.js
```

### Key files
- [src/App.jsx](src/App.jsx): orchestrates application state and pipeline execution logic
- [src/main.jsx](src/main.jsx): boots the React app
- [src/index.css](src/index.css): global styles, layout, theme, and reusable UI classes
- [src/services/apiService.js](src/services/apiService.js): API integration and mock data logic
- [src/components/InputForm.jsx](src/components/InputForm.jsx): submission form for JIRA and website details
- [src/components/PipelineTracker.jsx](src/components/PipelineTracker.jsx): execution stepper UI
- [src/components/ModuleOneCard.jsx](src/components/ModuleOneCard.jsx): module 1 results layout
- [src/components/ModuleTwoCard.jsx](src/components/ModuleTwoCard.jsx): module 2 discrepancy analysis UI
- [src/components/ModuleThreeCard.jsx](src/components/ModuleThreeCard.jsx): module 3 artifact generation UI
- [src/components/Navbar.jsx](src/components/Navbar.jsx): app header, mock/live mode toggle, and backend URL settings

---

## 6. Application Architecture
The frontend is a single-page application (SPA) built around a central App component.

### Architectural pattern
- Parent component manages global execution state
- Child components receive props and render UI based on state
- API logic is abstracted into a service layer
- UI state is controlled locally within components where needed

### State management approach
The app uses React's built-in useState for local component state. The main app tracks:

- JIRA ID
- website URL
- loading state
- execution ID
- view mode (tabbed vs full pipeline)
- active step
- module results
- pipeline step statuses
- toasts for notifications

This is sufficient for the current scope and keeps the frontend simple and easy to understand.

---

## 7. Functional Breakdown

### 7.1 Input and Execution Trigger
The input form collected from [src/components/InputForm.jsx](src/components/InputForm.jsx) lets the user submit:

- JIRA ticket ID
- deployed website URL

When the form is submitted, the app calls the execution flow defined in [src/App.jsx](src/App.jsx).

### 7.2 Pipeline Execution Flow
The main pipeline in [src/App.jsx](src/App.jsx) performs the following:

1. calls the backend to register or start an execution
2. fetches module 1 data
3. fetches module 2 data
4. checks the conformance threshold
5. optionally triggers module 3 if module 2 passes
6. handles skipped or failed states appropriately

### 7.3 Module 1: Requirement Enrichment
The first module shows:

- original requirement text
- enriched requirement text
- acceptance criteria categorized as explicit or implicit
- before/after scoring metrics

This module focuses on turning rough ticket requirements into structured, testable criteria.

### 7.4 Module 2: UI Discrepancy Validation
The second module visualizes:

- high-confidence discrepancies
- medium-confidence discrepancies
- severity-based feedback
- QA review state

It uses UI cards to present issue analysis and supports filtering across confidence levels.

### 7.5 Module 3: Test Artifact Generation
The third module is responsible for:

- generating Cypress test specifications
- preparing test case documents
- showing execution logs in a terminal-style interface
- allowing URL resets for regeneration
- exposing download and copy actions

---

## 8. API Integration Design
The service layer in [src/services/apiService.js](src/services/apiService.js) abstracts requests to the backend and supports two modes:

### Mock mode
- enabled via local storage configuration
- used for demos and local development
- returns rich simulated data for each module

### Live backend mode
- sends requests to a configured Python backend
- uses endpoints such as `/api/jobs`
- supports real polling of module status

### Configurability
The navbar allows users to:

- toggle between mock and live mode
- update the backend base URL

This makes the frontend flexible for both demo and production use.

---

## 9. UI and Styling Approach
The UI uses:

- a dark premium theme
- glass-card components
- soft gradients and shadows
- responsive layout styles
- reusable classes defined in [src/index.css](src/index.css)

The styling is mostly implemented through CSS variables and utility classes. The custom design system makes the dashboard feel polished even without a component library.

### Notable UI features
- sticky header
- animated pipeline stepper
- card-based module panels
- toast notifications
- loading spinners and progress visuals

---

## 10. Component Responsibilities

### Navbar
Responsible for:
- app branding
- mock/live backend switching
- backend URL configuration

### InputForm
Responsible for:
- collecting JIRA ticket and site URL
- form validation
- triggering the execution action

### PipelineTracker
Responsible for:
- showing execution progress across three steps
- highlighting the active step
- indicating success, failure, or skip status

### ModuleOneCard
Responsible for:
- displaying requirement enrichment results
- visualizing scoring improvement
- rendering explicit, implicit, and enriched acceptance criteria

### ModuleTwoCard
Responsible for:
- showing discrepancy analysis
- grouping findings by confidence
- supporting QA review interactions

### ModuleThreeCard
Responsible for:
- rendering generated Cypress code and artifacts
- simulating or displaying test execution logs
- enabling copy/download operations

---

## 11. Data Flow
A typical run follows this flow:

1. InputForm sends a request to App
2. App calls triggerExecution
3. App stores executionId and resets pipeline state
4. App requests module 1 status
5. App updates module 1 display and step state
6. App requests module 2 status
7. App evaluates threshold and decides whether Module 3 should run
8. App updates the dashboard with final results

This architecture is simple and clear, with data moving upward from services into the main app state and then down into presentation components.

---

## 12. Build and Run Instructions
### Install dependencies
```bash
npm install
```

### Start the development server
```bash
npm run dev
```

### Build for production
```bash
npm run build
```

### Linting
```bash
npm run lint
```

---

## 13. Verified Project Status
The project was verified by running the production build command:

```bash
npm run build
```

Result:
- Vite build completed successfully
- production assets were generated in the dist directory

This confirms that the current frontend compiles and bundles correctly.

---

## 14. Current Strengths
- Clear and polished UI
- Strong visual presentation of QA workflow stages
- Modular component-based architecture
- Good separation between UI and service logic
- Mock mode makes the app demo-friendly

---

## 15. Suggested Improvements
Potential next steps for the project include:

- add automated tests with Vitest or React Testing Library
- introduce a proper state management library if the app grows further
- connect the UI to a real backend response schema for full end-to-end validation
- improve error handling and loading edge cases
- add persisted session history for recent executions
- refactor repeated styles into a component library or theme abstraction

---

## 16. Summary
AIspect Frontend is a modern React/Vite dashboard for QA automation orchestration. It provides an interactive experience for transforming JIRA stories into enriched requirements, validating UI discrepancies, and producing automation artifacts. Its current implementation is visually rich, modular, and ready for both mock-based demos and integration with a live backend.
