export type SolverMethod = 'gaussian' | 'gauss_seidel' | 'jacobi';

export interface ZoneItem {
  name: string;
  supply: number;
  demand: number;
}

export interface SolveAnalysis {
  dimension: number;
  rank_A: number;
  rank_augmented: number;
  determinant: number;
  solution_type: 'unique' | 'infinite_solutions' | 'no_solution';
  consistency: string;
  strictly_diagonally_dominant: boolean;
  weakly_diagonally_dominant: boolean;
}

export interface SolveVerification {
  residual_vector: number[];
  infinity_norm: number;
  l2_norm: number;
  within_tolerance: boolean;
}

export interface EliminationStep {
  stage: string;
  description: string;
  matrix: number[][];
  back_substitution_steps?: string[];
}

export interface IterationPoint {
  iteration: number;
  x: number[];
  step_error: number;
  residual_norm: number;
}

export interface SolveResult {
  success: boolean;
  method: SolverMethod;
  method_name: string;
  solution: number[] | null;
  analysis: SolveAnalysis;
  steps?: EliminationStep[];
  iterations?: IterationPoint[];
  converged?: boolean;
  iteration_count?: number;
  verification: SolveVerification | null;
  duration_ms?: number;
  notes?: string[];
  message: string;
}

export interface SamplePreset {
  id: string;
  name: string;
  description: string;
  variables: string[];
  A: number[][];
  b: number[];
  expected_solution?: number[];
  note: string;
}

export interface SavedScenario {
  id: number;
  name: string;
  description: string;
  A: number[][];
  b: number[];
  variables: string[];
  method: SolverMethod;
  solution: number[] | null;
  residual_norm: number | null;
  reservoir_capacity: number;
  zones: ZoneItem[];
  created_at: string;
}
