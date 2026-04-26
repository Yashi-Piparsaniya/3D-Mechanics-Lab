# Project Report: 3D Structural Mechanics Lab

## 1. Project Overview
The **3D Structural Mechanics Lab** is a professional-grade web application designed as an interactive learning and simulation tool for engineering students. It provides a comprehensive suite of structural analysis tools wrapped in a clean, modern, light-themed interface. The primary objective of the application is to bridge the gap between theoretical structural mechanics and practical visualization, allowing users to intuitively grasp the effects of various forces and loads on different structural components.

## 2. Key Objectives
* **Pedagogical Interactivity:** Enhance student learning through an interactive "Learning Mode" that features step-by-step calculation breakdowns and a self-evaluation "Answer Checker."
* **Advanced 3D Visualization:** Utilize WebGL technologies to provide real-time, deterministic 3D rendering of structural deformation and stress heatmaps.
* **Modular Architecture:** Isolate different mechanical behaviors into distinct, easy-to-use modules (Beam Analysis, Column Buckling, Combined Loading).
* **Professional UI/UX:** Deliver a responsive, fast, and accessible user interface using modern React principles.

## 3. Technology Stack
The application is built upon a robust, modern web development stack:
* **Frontend Framework:** React 19, initialized with Vite for ultra-fast Hot Module Replacement (HMR) and optimized builds.
* **3D Rendering Engine:** Three.js integrated via `@react-three/fiber` and `@react-three/drei` for declarative 3D canvas management.
* **Animations:** Framer Motion for smooth, physics-based UI transitions.
* **Data Visualization:** Chart.js and `react-chartjs-2` for 2D graphing of shear, moment, and stress diagrams.
* **Styling & UI:** Custom CSS variables for a consistent light-theme design system, coupled with Lucide React for crisp iconography.
* **Document Generation:** `jspdf` and `html2canvas` for exporting structural analysis reports.

## 4. Core Modules

### 4.1. Beam Analysis Module
This module allows users to configure simply supported or cantilever beams. It accepts multiple input loads, including point loads and uniformly distributed loads (UDLs). 
* **Calculation Engine:** Computes support reactions, internal shear forces, bending moments, deflections, and maximum bending stress.
* **Visualization:** Renders the beam in 3D, applying exaggerated visual deflection and stress heatmaps based on real-time calculated limits.

### 4.2. Column Buckling Module
Focused on compressive axial loads, this module simulates Euler buckling.
* **Features:** Supports various column end-conditions (e.g., pinned-pinned, fixed-free) and calculates critical buckling loads and effective lengths.
* **Analysis:** Warns users when the applied load exceeds critical limits, visualizing the buckling failure mode dynamically.

### 4.3. Combined Loading Module
A more advanced simulation environment where users can subject structures to simultaneous axial, bending, and shear forces.
* **Features:** Evaluates the superposition of stresses. It calculates the principal stresses and assesses structural safety margins.

## 5. Educational Features

### 5.1. Learning Mode
A dedicated toggle that transforms the dashboard from an engineering CAD tool into an educational platform.
* **Step-by-Step Solutions:** Breaks down the deterministic calculations (e.g., static equilibrium equations) into readable, logical steps.
* **Problem Checker:** Allows students to input their own manual calculation results for reactions, maximum moments, and deflections. The system evaluates their answers against the engine's deterministic results, providing immediate feedback and error percentages.

### 5.2. Safety Indicator
A visual dial and HUD element that displays the ratio of current stress to the material's yield strength, giving an immediate understanding of the structure's safety factor.

## 6. System Architecture
The codebase is structured to enforce separation of concerns:
* **`src/engine/`**: Contains pure, deterministic JavaScript mathematical models (`beamCalculations.js`, `bucklingCalculations.js`, `StructuralExpert.js`) devoid of UI logic.
* **`src/modules/`**: Contains the React components that bind the calculation engine to the user interface (Inputs, Visualizations, Results).
* **`src/components/canvas/`**: Reusable 3D components (`CADController`, `Scene`) that handle Three.js context and rendering logic.
* **`src/shared/`**: Common UI elements like `ProblemChecker`, `SafetyIndicator`, and `Presets` to ensure consistency across modules.

## 7. Conclusion
The 3D Structural Mechanics Lab successfully modernizes structural engineering education. By combining rigorous mathematical engines with cutting-edge web 3D graphics, it offers a highly engaging, intuitive, and technically accurate environment for analyzing complex structural behaviors. The inclusion of dedicated learning workflows ensures that it serves not only as a calculator but as a comprehensive virtual laboratory for students.
