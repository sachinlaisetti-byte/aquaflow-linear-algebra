"""Numerical linear algebra solvers for AquaSolve.

Implements Gaussian Elimination with partial pivoting, Gauss-Seidel,
and Jacobi iterative methods for systems of linear equations Ax = b,
along with rank/consistency diagnostics and residual verification.
"""

from __future__ import annotations

from typing import Any
import numpy as np


def _to_float_list(arr: np.ndarray) -> list[float]:
    return [float(v) for v in arr.tolist()]


def _to_float_matrix(mat: np.ndarray) -> list[list[float]]:
    return [[float(v) for v in row] for row in mat.tolist()]


def validate_system(
    A_raw: Any,
    b_raw: Any,
    tolerance: float = 1e-6,
    max_iterations: int = 100,
) -> tuple[np.ndarray, np.ndarray]:
    """Validate and convert input matrix A and vector b to NumPy arrays."""
    if not isinstance(A_raw, list) or not isinstance(b_raw, list):
        raise ValueError("Coefficient matrix A and constants vector b must be lists.")

    n = len(A_raw)
    if n < 2 or n > 6:
        raise ValueError("System dimension n must be between 2 and 6.")

    if len(b_raw) != n:
        raise ValueError(f"Constants vector b must have length {n} to match A.")

    for i, row in enumerate(A_raw):
        if not isinstance(row, list) or len(row) != n:
            raise ValueError(f"Row {i + 1} of matrix A must have length {n}.")

    try:
        A = np.array(A_raw, dtype=float)
        b = np.array(b_raw, dtype=float)
    except (TypeError, ValueError) as exc:
        raise ValueError("All entries in A and b must be valid numbers.") from exc

    if not np.all(np.isfinite(A)) or not np.all(np.isfinite(b)):
        raise ValueError("Matrix A and vector b must contain only finite numbers.")

    if not isinstance(tolerance, (int, float)) or not np.isfinite(tolerance) or tolerance <= 0:
        raise ValueError("Tolerance must be a positive finite number.")

    if not isinstance(max_iterations, int) or max_iterations < 1 or max_iterations > 10000:
        raise ValueError("Maximum iterations must be an integer between 1 and 10000.")

    return A, b


def analyze_system(A: np.ndarray, b: np.ndarray, tol: float = 1e-10) -> dict[str, Any]:
    """Analyze rank, consistency, and diagonal dominance of Ax = b."""
    n = A.shape[0]
    augmented = np.column_stack((A, b))
    rank_A = int(np.linalg.matrix_rank(A, tol=tol))
    rank_aug = int(np.linalg.matrix_rank(augmented, tol=tol))
    det_A = float(np.linalg.det(A))

    if rank_A < rank_aug:
        solution_type = "no_solution"
        consistency = "Inconsistent system (no solution exists)"
    elif rank_A < n:
        solution_type = "infinite_solutions"
        consistency = "Consistent but rank-deficient (infinitely many solutions)"
    else:
        solution_type = "unique"
        consistency = "Consistent with a unique solution"

    # Check strict / weak diagonal dominance
    strictly_dominant = True
    weakly_dominant = True
    for i in range(n):
        diag = abs(A[i, i])
        off_diag_sum = float(np.sum(np.abs(A[i, :])) - diag)
        if diag <= off_diag_sum:
            strictly_dominant = False
        if diag < off_diag_sum:
            weakly_dominant = False

    return {
        "dimension": n,
        "rank_A": rank_A,
        "rank_augmented": rank_aug,
        "determinant": det_A,
        "solution_type": solution_type,
        "consistency": consistency,
        "strictly_diagonally_dominant": strictly_dominant,
        "weakly_diagonally_dominant": weakly_dominant,
    }


def compute_verification(A: np.ndarray, b: np.ndarray, x: np.ndarray, tolerance: float) -> dict[str, Any]:
    """Compute residual r = Ax - b, infinity norm, L2 norm, and tolerance check."""
    r = A @ x - b
    inf_norm = float(np.linalg.norm(r, ord=np.inf))
    l2_norm = float(np.linalg.norm(r, ord=2))
    return {
        "residual_vector": _to_float_list(r),
        "infinity_norm": inf_norm,
        "l2_norm": l2_norm,
        "within_tolerance": bool(inf_norm <= tolerance),
    }


def gaussian_elimination(A: np.ndarray, b: np.ndarray, tolerance: float = 1e-6) -> dict[str, Any]:
    """Solve Ax = b using Gaussian Elimination with partial pivoting and back substitution."""
    n = A.shape[0]
    aug = np.column_stack((A.copy(), b.copy())).astype(float)
    steps: list[dict[str, Any]] = []

    steps.append({
        "stage": "initial",
        "description": "Initial augmented matrix [A | b]",
        "matrix": _to_float_matrix(aug),
    })

    for col in range(n):
        # Partial pivoting
        pivot_row = int(np.argmax(np.abs(aug[col:, col]))) + col
        if abs(aug[pivot_row, col]) < 1e-12:
            continue

        if pivot_row != col:
            aug[[col, pivot_row]] = aug[[pivot_row, col]]
            steps.append({
                "stage": "pivot",
                "description": f"Swap Row {col + 1} and Row {pivot_row + 1} for partial pivoting",
                "matrix": _to_float_matrix(aug),
            })

        pivot_val = aug[col, col]
        for row in range(col + 1, n):
            if abs(aug[row, col]) < 1e-15:
                continue
            factor = aug[row, col] / pivot_val
            aug[row, col:] = aug[row, col:] - factor * aug[col, col:]
            aug[row, col] = 0.0
            steps.append({
                "stage": "elimination",
                "description": f"R{row + 1} <- R{row + 1} - ({factor:.4g}) * R{col + 1}",
                "matrix": _to_float_matrix(aug),
            })

    analysis = analyze_system(A, b)
    if analysis["solution_type"] != "unique":
        return {
            "success": False,
            "method": "gaussian",
            "method_name": "Gaussian Elimination (Partial Pivoting)",
            "solution": None,
            "analysis": analysis,
            "steps": steps,
            "verification": None,
            "message": f"Cannot compute unique solution: {analysis['consistency']}.",
        }

    # Back substitution
    x = np.zeros(n, dtype=float)
    back_steps: list[str] = []
    for i in range(n - 1, -1, -1):
        rhs = aug[i, n] - float(np.dot(aug[i, i + 1:n], x[i + 1:n]))
        x[i] = rhs / aug[i, i]
        back_steps.append(f"x{i + 1} = ({rhs:.4g}) / ({aug[i, i]:.4g}) = {x[i]:.6g}")

    steps.append({
        "stage": "back_substitution",
        "description": "Back substitution from upper-triangular matrix",
        "back_substitution_steps": back_steps,
        "matrix": _to_float_matrix(aug),
    })

    verification = compute_verification(A, b, x, tolerance)
    return {
        "success": True,
        "method": "gaussian",
        "method_name": "Gaussian Elimination (Partial Pivoting)",
        "solution": _to_float_list(x),
        "analysis": analysis,
        "steps": steps,
        "verification": verification,
        "message": "Unique solution found using Gaussian Elimination with partial pivoting.",
    }


def _prepare_iterative_system(A: np.ndarray, b: np.ndarray) -> tuple[np.ndarray, np.ndarray, list[str]]:
    """Attempt row reordering if any diagonal entry is zero."""
    n = A.shape[0]
    A_work = A.copy()
    b_work = b.copy()
    notes: list[str] = []

    if np.all(np.abs(np.diag(A_work)) > 1e-12):
        return A_work, b_work, notes

    # Try greedy row swap to eliminate zero diagonals
    used = set()
    perm = [-1] * n
    for col in range(n):
        candidates = [r for r in range(n) if r not in used and abs(A_work[r, col]) > 1e-12]
        if not candidates:
            raise ValueError(
                "Zero diagonal element encountered and cannot be removed by row reordering. "
                "Iterative methods (Gauss-Seidel / Jacobi) require non-zero diagonal entries."
            )
        best = max(candidates, key=lambda r: abs(A_work[r, col]))
        perm[col] = best
        used.add(best)

    A_work = A_work[perm, :]
    b_work = b_work[perm]
    notes.append("Rows were reordered to ensure non-zero diagonal entries.")
    return A_work, b_work, notes


def gauss_seidel(
    A: np.ndarray,
    b: np.ndarray,
    tolerance: float = 1e-6,
    max_iterations: int = 100,
    initial_guess: list[float] | None = None,
) -> dict[str, Any]:
    """Solve Ax = b using the Gauss-Seidel iterative method."""
    analysis = analyze_system(A, b)
    if analysis["solution_type"] != "unique":
        return {
            "success": False,
            "method": "gauss_seidel",
            "method_name": "Gauss-Seidel Iterative Method",
            "solution": None,
            "analysis": analysis,
            "iterations": [],
            "converged": False,
            "iteration_count": 0,
            "verification": None,
            "message": f"System does not have a unique solution: {analysis['consistency']}.",
        }

    try:
        A_work, b_work, notes = _prepare_iterative_system(A, b)
    except ValueError as exc:
        return {
            "success": False,
            "method": "gauss_seidel",
            "method_name": "Gauss-Seidel Iterative Method",
            "solution": None,
            "analysis": analysis,
            "iterations": [],
            "converged": False,
            "iteration_count": 0,
            "verification": None,
            "message": str(exc),
        }

    n = A_work.shape[0]
    x = np.zeros(n, dtype=float) if initial_guess is None else np.array(initial_guess, dtype=float)
    if x.shape != (n,):
        raise ValueError(f"Initial guess must have length {n}.")

    history: list[dict[str, Any]] = []
    converged = False

    for k in range(1, max_iterations + 1):
        x_old = x.copy()
        for i in range(n):
            s1 = float(np.dot(A_work[i, :i], x[:i]))
            s2 = float(np.dot(A_work[i, i + 1:], x_old[i + 1:]))
            x[i] = (b_work[i] - s1 - s2) / A_work[i, i]

        if not np.all(np.isfinite(x)) or np.linalg.norm(x, ord=np.inf) > 1e12:
            return {
                "success": False,
                "method": "gauss_seidel",
                "method_name": "Gauss-Seidel Iterative Method",
                "solution": None,
                "analysis": analysis,
                "iterations": history,
                "converged": False,
                "iteration_count": k,
                "verification": None,
                "notes": notes,
                "message": "Gauss-Seidel diverged (values grew without bound). Try Gaussian Elimination or reorder/scale equations.",
            }

        step_diff = float(np.linalg.norm(x - x_old, ord=np.inf))
        res_norm = float(np.linalg.norm(A @ x - b, ord=np.inf))
        history.append({
            "iteration": k,
            "x": _to_float_list(x),
            "step_error": step_diff,
            "residual_norm": res_norm,
        })

        if step_diff <= tolerance and res_norm <= tolerance:
            converged = True
            break

    verification = compute_verification(A, b, x, tolerance)
    return {
        "success": converged,
        "method": "gauss_seidel",
        "method_name": "Gauss-Seidel Iterative Method",
        "solution": _to_float_list(x),
        "analysis": analysis,
        "iterations": history,
        "converged": converged,
        "iteration_count": len(history),
        "verification": verification,
        "notes": notes,
        "message": (
            f"Converged in {len(history)} iterations within tolerance {tolerance}."
            if converged
            else f"Did not converge within {max_iterations} iterations (final residual norm: {verification['infinity_norm']:.3e})."
        ),
    }


def jacobi(
    A: np.ndarray,
    b: np.ndarray,
    tolerance: float = 1e-6,
    max_iterations: int = 100,
    initial_guess: list[float] | None = None,
) -> dict[str, Any]:
    """Solve Ax = b using the Jacobi iterative method."""
    analysis = analyze_system(A, b)
    if analysis["solution_type"] != "unique":
        return {
            "success": False,
            "method": "jacobi",
            "method_name": "Jacobi Iterative Method",
            "solution": None,
            "analysis": analysis,
            "iterations": [],
            "converged": False,
            "iteration_count": 0,
            "verification": None,
            "message": f"System does not have a unique solution: {analysis['consistency']}.",
        }

    try:
        A_work, b_work, notes = _prepare_iterative_system(A, b)
    except ValueError as exc:
        return {
            "success": False,
            "method": "jacobi",
            "method_name": "Jacobi Iterative Method",
            "solution": None,
            "analysis": analysis,
            "iterations": [],
            "converged": False,
            "iteration_count": 0,
            "verification": None,
            "message": str(exc),
        }

    n = A_work.shape[0]
    x = np.zeros(n, dtype=float) if initial_guess is None else np.array(initial_guess, dtype=float)
    if x.shape != (n,):
        raise ValueError(f"Initial guess must have length {n}.")

    diag = np.diag(A_work)
    R = A_work - np.diagflat(diag)
    history: list[dict[str, Any]] = []
    converged = False

    for k in range(1, max_iterations + 1):
        x_new = (b_work - R @ x) / diag

        if not np.all(np.isfinite(x_new)) or np.linalg.norm(x_new, ord=np.inf) > 1e12:
            return {
                "success": False,
                "method": "jacobi",
                "method_name": "Jacobi Iterative Method",
                "solution": None,
                "analysis": analysis,
                "iterations": history,
                "converged": False,
                "iteration_count": k,
                "verification": None,
                "notes": notes,
                "message": "Jacobi method diverged (values grew without bound). Try Gaussian Elimination.",
            }

        step_diff = float(np.linalg.norm(x_new - x, ord=np.inf))
        res_norm = float(np.linalg.norm(A @ x_new - b, ord=np.inf))
        x = x_new

        history.append({
            "iteration": k,
            "x": _to_float_list(x),
            "step_error": step_diff,
            "residual_norm": res_norm,
        })

        if step_diff <= tolerance and res_norm <= tolerance:
            converged = True
            break

    verification = compute_verification(A, b, x, tolerance)
    return {
        "success": converged,
        "method": "jacobi",
        "method_name": "Jacobi Iterative Method",
        "solution": _to_float_list(x),
        "analysis": analysis,
        "iterations": history,
        "converged": converged,
        "iteration_count": len(history),
        "verification": verification,
        "notes": notes,
        "message": (
            f"Converged in {len(history)} iterations within tolerance {tolerance}."
            if converged
            else f"Did not converge within {max_iterations} iterations (final residual norm: {verification['infinity_norm']:.3e})."
        ),
    }


def solve_system(
    A_raw: Any,
    b_raw: Any,
    method: str = "gaussian",
    tolerance: float = 1e-6,
    max_iterations: int = 100,
    initial_guess: list[float] | None = None,
) -> dict[str, Any]:
    """Validate and solve Ax = b using the requested numerical method."""
    A, b = validate_system(A_raw, b_raw, tolerance=tolerance, max_iterations=max_iterations)

    if method == "gaussian":
        return gaussian_elimination(A, b, tolerance=tolerance)
    if method == "gauss_seidel":
        return gauss_seidel(A, b, tolerance=tolerance, max_iterations=max_iterations, initial_guess=initial_guess)
    if method == "jacobi":
        return jacobi(A, b, tolerance=tolerance, max_iterations=max_iterations, initial_guess=initial_guess)

    raise ValueError("Unsupported method. Choose 'gaussian', 'gauss_seidel', or 'jacobi'.")

