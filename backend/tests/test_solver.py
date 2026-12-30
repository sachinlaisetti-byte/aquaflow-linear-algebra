"""Unit and integration tests for AquaSolve numerical solvers and Flask API."""

from __future__ import annotations

import sys
from pathlib import Path
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import app
from solver import solve_system


SAMPLE_A = [[1, 1, 0], [0, 1, 1], [1, 0, 1]]
SAMPLE_B = [100, 80, 90]


def test_default_sample_gaussian():
    res = solve_system(SAMPLE_A, SAMPLE_B, method="gaussian", tolerance=1e-6)
    assert res["success"] is True
    assert res["analysis"]["solution_type"] == "unique"
    assert res["solution"] == pytest.approx([55.0, 45.0, 35.0], abs=1e-6)
    assert res["verification"]["within_tolerance"] is True
    assert res["verification"]["infinity_norm"] < 1e-9


def test_diagonally_dominant_gauss_seidel_and_jacobi():
    A = [
        [10, -1, 2, 0],
        [-1, 11, -1, 3],
        [2, -1, 10, -1],
        [0, 3, -1, 8],
    ]
    b = [60, 250, -110, 150]
    gs = solve_system(A, b, method="gauss_seidel", tolerance=1e-6, max_iterations=100)
    jc = solve_system(A, b, method="jacobi", tolerance=1e-6, max_iterations=100)
    ge = solve_system(A, b, method="gaussian", tolerance=1e-6)

    assert gs["success"] is True
    assert gs["converged"] is True
    assert jc["success"] is True
    assert jc["converged"] is True
    assert gs["solution"] == pytest.approx(ge["solution"], abs=1e-5)
    assert jc["solution"] == pytest.approx(ge["solution"], abs=1e-5)


def test_dimensions_2_to_6():
    for n in range(2, 7):
        A = [[1.0 if i == j else 0.1 for j in range(n)] for i in range(n)]
        b = [float(i + 1) * 10.0 for i in range(n)]
        res = solve_system(A, b, method="gaussian")
        assert res["success"] is True
        assert len(res["solution"]) == n
        assert res["verification"]["within_tolerance"] is True


def test_singular_infinite_solutions():
    A = [[1, 1, 1], [0, 2, 1], [1, 3, 2]]
    b = [100, 60, 160]
    res = solve_system(A, b, method="gaussian")
    assert res["success"] is False
    assert res["analysis"]["solution_type"] == "infinite_solutions"


def test_inconsistent_no_solution():
    A = [[1, 1], [1, 1]]
    b = [100, 140]
    res = solve_system(A, b, method="gaussian")
    assert res["success"] is False
    assert res["analysis"]["solution_type"] == "no_solution"


def test_iterative_non_convergence():
    # Non-diagonally dominant matrix where Jacobi/Gauss-Seidel diverges
    A = [[1, 5], [5, 1]]
    b = [10, 10]
    res = solve_system(A, b, method="jacobi", tolerance=1e-6, max_iterations=15)
    assert res["success"] is False
    assert res["converged"] is False


def test_invalid_inputs():
    with pytest.raises(ValueError):
        solve_system([[1]], [1])  # n < 2
    with pytest.raises(ValueError):
        solve_system([[1, 2], [3, 4]], [1])  # mismatched b
    with pytest.raises(ValueError):
        solve_system([[1, 2], [3, 4]], [1, 2], tolerance=-1)


def test_api_endpoints():
    client = app.test_client()

    r_health = client.get("/api/health")
    assert r_health.status_code == 200
    assert r_health.get_json()["status"] == "ok"

    r_sample = client.get("/api/sample")
    assert r_sample.status_code == 200
    assert r_sample.get_json()["default"]["expected_solution"] == [55, 45, 35]

    r_solve = client.post(
        "/api/solve",
        json={"A": SAMPLE_A, "b": SAMPLE_B, "method": "gaussian", "tolerance": 1e-6},
    )
    assert r_solve.status_code == 200
    assert r_solve.get_json()["solution"] == pytest.approx([55.0, 45.0, 35.0], abs=1e-6)

    r_sd = client.post(
        "/api/supply-demand",
        json={
            "zones": [
                {"name": "Zone A", "supply": 55, "demand": 50},
                {"name": "Zone B", "supply": 45, "demand": 0},
            ]
        },
    )
    assert r_sd.status_code == 200
    sd_data = r_sd.get_json()
    assert sd_data["zones"][0]["surplus"] == 5.0
    assert sd_data["zones"][0]["percentage_satisfied"] == pytest.approx(110.0)
    assert sd_data["zones"][1]["percentage_satisfied"] is None

    r_sd_neg = client.post(
        "/api/supply-demand",
        json={"zones": [{"name": "Zone A", "supply": -5, "demand": 10}]},
    )
    assert r_sd_neg.status_code == 400

    # SQLite scenario persistence
    r_save = client.post(
        "/api/scenarios",
        json={
            "name": "Test 3x3 Scenario",
            "A": SAMPLE_A,
            "b": SAMPLE_B,
            "variables": ["x", "y", "z"],
            "method": "gaussian",
            "solution": [55, 45, 35],
            "residual_norm": 0.0,
        },
    )
    assert r_save.status_code == 201
    sid = r_save.get_json()["id"]

    r_list = client.get("/api/scenarios")
    assert r_list.status_code == 200
    assert any(s["id"] == sid for s in r_list.get_json()["scenarios"])

    r_del = client.delete(f"/api/scenarios/{sid}")
    assert r_del.status_code == 200

