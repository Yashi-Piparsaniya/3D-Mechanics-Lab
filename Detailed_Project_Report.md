# Detailed Project Report: 3D Structural Mechanics Lab

## 1. Introduction and Background
In the field of civil and mechanical engineering education, visualizing complex structural behaviors under various loads is a persistent challenge. Traditional methods rely heavily on 2D static diagrams and theoretical formulas, which can make it difficult for students to intuitively grasp concepts like stress distribution, deformation, and failure modes. 

The **3D Structural Mechanics Lab** addresses this gap by providing a web-based, highly interactive, real-time 3D simulation environment. It acts as a virtual laboratory where students can model structural elements (beams, columns), apply forces, and instantly see deterministic, mathematically accurate physical responses.

## 2. Project Objectives
The project is driven by two primary pillars: **Technical Excellence** and **Pedagogical Impact**.
* **Pedagogical Interactivity:** To shift the paradigm from passive learning to active problem-solving. The application includes a "Learning Mode" which guides students through step-by-step calculations, helping them understand *how* a result is achieved rather than just providing the final answer.
* **Advanced 3D Visualization:** To leverage modern WebGL capabilities to render deformations and stress heatmaps in real-time, providing immediate visual feedback to parameter changes.
* **Accessibility and Performance:** To ensure the tool is available to any student with a web browser without the need for heavy desktop CAD software installations.

## 3. Technology Stack & Architecture
The system is built as a single-page application (SPA) using a modern, performance-oriented stack.

### 3.1. Frontend Technologies
* **React 19 & Vite:** React provides the component-based architecture necessary for managing complex UI states. Vite is used as the build tool to ensure rapid development cycles via Hot Module Replacement (HMR) and optimized production bundles.
* **Three.js & React Three Fiber (R3F):** The core 3D rendering is handled by Three.js. R3F provides a declarative React API over Three.js, allowing 3D objects to be managed as React components, which seamlessly integrates the 3D canvas with the DOM UI.
* **Framer Motion:** Used to manage fluid transitions and micro-interactions within the UI, elevating the professional feel of the application.
* **Chart.js:** Utilized for rendering precise 2D engineering graphs (Shear Force Diagrams, Bending Moment Diagrams).

### 3.2. Architecture Pattern
The codebase strictly adheres to a separation of concerns:
* **The Calculation Engine (`src/engine/`):** This layer consists of pure JavaScript functions that execute deterministic physics equations. It has no knowledge of the UI or 3D rendering. It takes inputs (length, load, material properties) and returns outputs (reactions, moments, stresses).
* **The Visualization Layer (`src/components/canvas/`):** React Three Fiber components that take the output from the engine and translate it into 3D geometries, materials, and deformations.
* **The Interface Layer (`src/modules/`):** The React components that render the sidebars, input forms, buttons, and educational overlays.

## 4. Detailed Module Analysis

### 4.1. Beam Analysis Module
This module is designed to simulate flexural members under transverse loading.
* **Mathematical Model:** Calculates support reactions using equations of static equilibrium (∑Fy = 0, ∑M = 0). It computes internal shear force (V) and bending moment (M) continuously along the beam's length. 
* **Deflection Engine:** Uses Euler-Bernoulli beam theory to calculate deflection (δ) at any point x along the beam.
* **3D Visualization:** The beam's geometry is dynamically warped procedurally based on the deflection equation. A custom shader applies a heatmap texture where the color corresponds to the magnitude of bending stress (σ = M·y / I).

### 4.2. Column Buckling Module
Focuses on the stability of structural members under compressive axial loads.
* **Mathematical Model:** Implements Euler's Critical Load formula: Pcr = (π²EI) / (KL)². The system dynamically adjusts the effective length factor (K) based on user-selected boundary conditions (Pinned-Pinned, Fixed-Free, Fixed-Pinned, Fixed-Fixed).
* **Failure Visualization:** When the applied load exceeds Pcr, the 3D model snaps into its primary buckling mode shape (sine wave), providing a stark visual representation of structural instability.

### 4.3. Combined Loading Module
The most advanced module, handling complex stress states.
* **Mathematical Model:** Uses the principle of superposition to combine axial stress (σ_a = P / A) and bending stress (σ_b = M·y / I). 
* **Principal Stresses:** Calculates maximum and minimum principal stresses using plane stress transformation equations.
* **Safety Factor Calculation:** Compares the maximum calculated stress against the material's yield strength to compute the Factor of Safety (FoS), which is critical for engineering design workflows.

## 5. Educational and Pedagogical Features

### 5.1. The "Learning Mode" Pipeline
When enabled, the application stops being just an automated calculator and becomes a tutor.
* **Equation Breakdown:** Instead of just showing an end result like "Ra = 50kN", the system displays the full moment equilibrium equation demonstrating how the sum of moments leads to that result.
* **Progressive Disclosure:** Information is revealed step-by-step, mimicking how a professor would solve the problem on a whiteboard.

### 5.2. Problem Checker & Self-Evaluation
Students can perform manual calculations on paper and input their results into the application.
* The `ProblemChecker` component takes the student's input and compares it against the engine's deterministic output.
* It provides a visual pass/fail indicator and calculates the percentage error, allowing students to identify if they made a minor rounding error or a fundamental theoretical mistake.

## 6. Document Generation & Export
To support lab assignments, the application includes a report generation feature. Using `html2canvas` and `jspdf`, the application captures the current state of the 3D canvas, the 2D graphs, and the input parameters, compiling them into a professional, downloadable PDF document that students can submit to their professors.

## 7. Conclusion and Future Scope
The 3D Structural Mechanics Lab successfully delivers a state-of-the-art educational tool. By visually linking mathematical abstractions to physical behaviors, it significantly enhances the learning experience.

**Future Scope for Expansion:**
* **Dynamic Loading:** Introducing time-dependent loads (harmonic vibrations, impact loads).
* **Truss Analysis:** Adding a node-and-element builder to simulate 2D and 3D truss frameworks.
* **Finite Element Method (FEM) Integration:** Transitioning from analytical formulas to a lightweight WebAssembly-powered FEM solver for arbitrary geometries.
