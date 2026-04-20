# HR Workflow Designer Module

## Project Title:
HR Workflow Designer Module (React + React Flow)

## Goal:
Create a working prototype where an HR admin can visually design workflows (like onboarding, approvals, etc.) using a drag-and-drop interface and test them using a simulation panel.

![Workflow Designer Preview](https://img.shields.io/badge/Status-Production--Ready-success?style=for-the-badge)
![Tech Stack](https://img.shields.io/badge/React-Flow-blue?style=for-the-badge&logo=react)
![Tailwind](https://img.shields.io/badge/Tailwind-v4-38B2AC?style=for-the-badge&logo=tailwind-css)

## ✨ Core Features

### 1. Visual Canvas (React Flow)
- **Drag-and-Drop**: Palette of 5 specialized node types (Start, Task, Approval, Automated, End).
- **Interactive Connections**: Connect nodes with intuitive edge snapping.
- **Custom Renderers**: Each node type has a unique, high-fidelity UI with real-time status indicators.

### 2. Strict Validation Engine
- **Single Entry**: Only one Start Node allowed.
- **Connectivity**: Detects disconnected nodes and ensures a path from Start to End.
- **Loop Prevention**: Advanced cycle detection to prevent infinite execution loops.
- **Visual Feedback**: Real-time error/warning highlighting directly on nodes and in the console.

### 3. Simulation Console
- **Graph Traversal**: Uses BFS (Breadth-First Search) to simulate workflow execution.
- **Real-time Logs**: Detailed step-by-step execution history with timestamps.
- **Error Handling**: Detailed diagnostics for missing connections or invalid transitions.

### 4. Dynamic Node Configuration
- **Context-Aware Forms**: Right-side panel adapts to the selected node type.
- **Automated Step Logic**: Dynamic parameter fetching from a mock API (JSON-based schema).
- **Bidirectional State**: Updates to properties reflect instantly on the canvas.

### 5. Data Portability
- **JSON Import/Export**: Save and load workflows using a normalized schema version 1.0.0.

## 🛠 Tech Stack

- **Framework**: [React](https://reactjs.org/) + [Vite](https://vitejs.dev/) (TS Template)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Canvas Library**: [React Flow (@xyflow/react)](https://reactflow.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **ID Generation**: [UUID](https://github.com/uuidjs/uuid)

## 🏗️ Project Architecture & Key Decisions

### State Management (Zustand)
Used a lightweight global store to manage nodes, edges, validation state, and simulation logs. Chosen over Redux to reduce boilerplate and improve performance for real-time graph updates.

### Workflow Execution Engine
Implemented a BFS-based graph traversal engine in `src/api/simulate.ts`. The engine:
- Traverses from Start → End node
- Maintains visited state to prevent infinite loops
- Detects cycles using a visited-set strategy
- Validates connectivity and reachability before execution
- Stops execution immediately on invalid workflows and returns structured error logs

### Validation System
A centralized validation utility in `src/utils/validators.ts` enforces strict workflow rules:
- Single Start Node enforcement
- Start node must have zero incoming edges
- At least one End Node required
- No disconnected nodes allowed
- Cycle detection using graph traversal
- Real-time error mapping to nodes for UI feedback

### Dynamic Form System (Automated Node)
The Automated Node fetches action schemas from a mock API layer (`src/api`). Based on the selected action, it dynamically renders controlled form inputs with full TypeScript typing support.

### Data Serialization & Portability
Implemented bidirectional conversion:
- React Flow graph → normalized JSON schema
- JSON → React Flow graph reconstruction

The schema is versioned (v1.0.0) to support future extensibility and backward compatibility.

## 📂 Folder Structure

```text
src/
├── api/             # Mock API Layer (Simulations, Automations)
├── components/      # UI Layout (Sidebar, Toolbar, ConfigPanel, Simulation)
├── hooks/           # Custom React hooks
├── nodes/           # React Flow custom node components
├── store/           # Zustand global state (Workflow state + Actions)
├── types/           # Strict TypeScript interfaces
├── utils/           # Validation & Serialization logic
└── App.tsx          # Main entry point & layout assembly
```

## 🏃 How to Run

1. **Clone the repository** (or download the files)
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Start the development server**:
   ```bash
   npm run dev
   ```
4. **Build for production**:
   ```bash
   npm run build
   ```

## 📝 Assumptions & Trade-offs
- **Backend**: No real backend implemented. API layer uses mock async functions.
- **Persistence**: Workflows are stored in memory. Use Export JSON for persistence.
- **Mobile Support**: Optimized for desktop canvas interactions.

---
*Built for the HR Workflow Design Module Assignment.*
