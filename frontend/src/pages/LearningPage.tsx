import { BookOpen } from 'lucide-react';

const TOPICS = [
  ['Linear Equations', 'a₁x₁ + a₂x₂ + ... + aₙxₙ = b', 'Represents flow conservation at a single pipeline junction.'],
  ['System of Linear Equations', 'Ax = b', 'Models multiple interconnected junctions and pipelines simultaneously.'],
  ['Matrix Representation', 'A ∈ ℝⁿˣⁿ, x, b ∈ ℝⁿ', 'Organizes coefficients and flow constraints for numerical computation.'],
  ['Coefficient Matrix (A)', 'A = [aᵢⱼ]', 'Stores the pipeline connection weights for each unknown flow.'],
  ['Augmented Matrix [A|b]', '[A | b]', 'Combines A and b for row reduction in Gaussian Elimination.'],
  ['Elementary Row Operations', 'Swap, Scale, Row-Add', 'Transforms [A|b] into upper-triangular form without changing solutions.'],
  ['Gaussian Elimination', 'Partial Pivoting + Forward Elim.', 'Direct solver that reduces [A|b] to echelon form.'],
  ['Back Substitution', 'xᵢ = (bᵢ - Σ aᵢⱼxⱼ) / aᵢᵢ', 'Computes unknowns from bottom row to top row.'],
  ['Gauss-Seidel Method', 'xᵢ⁽ᵏ⁺¹⁾ uses latest x₁..xᵢ₋₁', 'Iterative solver that updates values in-place for faster convergence.'],
  ['Jacobi Method', 'xᵢ⁽ᵏ⁺¹⁾ uses only x⁽ᵏ⁾', 'Iterative solver updating all variables simultaneously.'],
  ['Matrix Rank', 'rank(A), rank([A|b])', 'Determines if the system has unique, infinite, or no solutions.'],
  ['Consistency', 'rank(A) = rank([A|b])', 'Ensures pipeline equations do not contradict each other.'],
  ['Residual Calculation', 'r = Ax - b', 'Measures how closely the computed solution satisfies Ax = b.'],
  ['Numerical Error', '||r||∞ = max |rᵢ|', 'Infinity norm quantifies the worst-case equation error.'],
  ['Convergence', '||x⁽ᵏ⁺¹⁾ - x⁽ᵏ⁾||∞ < ε', 'Guarantees iterative methods stop within configured tolerance.'],
];

export default function LearningPage() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
      <h3 className="font-bold text-[#0a192f] flex items-center gap-2 mb-4">
        <BookOpen className="w-5 h-5 text-sky-600" /> Mathematical Learning Center (15 Core Topics)
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {TOPICS.map(([title, formula, app]) => (
          <div key={title} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <h4 className="font-bold text-sm text-[#0a192f]">{title}</h4>
            <div className="font-mono text-xs text-sky-700 bg-white px-2 py-1 rounded border border-slate-200 inline-block">
              {formula}
            </div>
            <p className="text-xs text-slate-600">{app}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
