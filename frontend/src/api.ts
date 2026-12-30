import type { SavedScenario, SolveResult, SolverMethod, ZoneItem } from './types';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export async function fetchSamples() {
  const res = await fetch(`${API_BASE}/sample`);
  if (!res.ok) throw new Error('Failed to load sample presets');
  return res.json();
}

export async function solveLinearSystem(params: {
  A: number[][];
  b: number[];
  method: SolverMethod;
  tolerance: number;
  max_iterations: number;
}): Promise<SolveResult> {
  const res = await fetch(`${API_BASE}/solve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Solver request failed');
  return data;
}

export async function analyzeSupplyDemand(zones: ZoneItem[]) {
  const res = await fetch(`${API_BASE}/supply-demand`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ zones }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Supply-demand analysis failed');
  return data;
}

export async function fetchScenarios(): Promise<SavedScenario[]> {
  const res = await fetch(`${API_BASE}/scenarios`);
  if (!res.ok) throw new Error('Failed to load saved scenarios');
  const data = await res.json();
  return data.scenarios || [];
}

export async function saveScenario(payload: {
  name: string;
  description?: string;
  A: number[][];
  b: number[];
  variables: string[];
  method: SolverMethod;
  solution: number[] | null;
  residual_norm: number | null;
  reservoir_capacity: number;
  zones: ZoneItem[];
}) {
  const res = await fetch(`${API_BASE}/scenarios`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to save scenario');
  return data;
}

export async function deleteScenario(id: number) {
  const res = await fetch(`${API_BASE}/scenarios/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete scenario');
  return res.json();
}
