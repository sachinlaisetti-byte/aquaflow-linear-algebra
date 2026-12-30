# AquaSolve

**Official Project Title:** Intelligent Water Distribution Network Analysis Using Numerical Methods  
**Subject:** Linear Algebra (LG4)  
**Main Topic:** System of Linear Equations and Numerical Methods  

AquaSolve is a full-stack educational engineering web application built with **React + Vite** (frontend) and **Python Flask + NumPy** (backend) to demonstrate how systems of linear equations ($Ax = b$) and numerical methods analyze simplified water distribution and pipeline-flow relationships.

## Features
- **10 Interactive Pages:** Home, Dashboard, Water Network Visualization, Input Data ($2\times 2$ to $6\times 6$), Numerical Solver, Mathematical Explanation, Results, Water Supply & Demand Analysis, Printable Report, and About Project.
- **Numerical Solvers:** Gaussian Elimination with partial pivoting & back substitution, Gauss-Seidel iterative method, and Jacobi iterative method.
- **Diagnostics & Verification:** Matrix rank & consistency analysis (unique, infinitely many, no solution), residual vector $r = Ax - b$, infinity norm $\|r\|_\infty$, and tolerance verification.
- **Default Illustrative Sample:** $x + y = 100,\; y + z = 80,\; x + z = 90 \implies x = 55,\; y = 45,\; z = 35$ (illustrative model flow units per minute).

## Setup & Run Instructions

### 1. Backend (Python Flask + NumPy)
```powershell
cd backend
uv venv .venv
uv pip install -r requirements.txt
.\.venv\Scripts\python.exe -m pytest -v
.\.venv\Scripts\python.exe app.py
```
The Flask API runs on `http://127.0.0.1:5000`.

### 2. Frontend (React + Vite)
```powershell
cd frontend
npm install
npm run dev
```
The Vite dev server runs on `http://localhost:5173` and proxies `/api` requests to `http://127.0.0.1:5000`.

## Engineering Accuracy Note
AquaSolve is an educational linear-algebra model. All flow values are illustrative model units per minute, not live municipal sensor data. Real-world hydraulic design also requires pressure/head, pipe diameter, elevation, friction losses, pumps, and nonlinear equations.
