"""Flask REST API for AquaSolve: Intelligent Water Distribution Network Analysis."""

from __future__ import annotations

import os
import time
from typing import Any
from flask import Flask, jsonify, request
from flask_cors import CORS

from database import delete_scenario, init_db, list_scenarios, save_scenario
from solver import solve_system

app = Flask(__name__)
CORS(app)
init_db()

DEFAULT_SAMPLE = {
    "id": "default_3x3",
    "name": "3-Pipe Junction Balance (Default)",
    "description": (
        "Illustrative 3-variable pipeline flow-conservation model: "
        "x + y = 100, y + z = 80, x + z = 90 (flow units/min)."
    ),
    "variables": ["x", "y", "z"],
    "A": [
        [1, 1, 0],
        [0, 1, 1],
        [1, 0, 1],
    ],
    "b": [100, 80, 90],
    "expected_solution": [55, 45, 35],
    "note": "Illustrative model flow units per minute, not actual measured municipal data.",
}

SAMPLE_PRESETS = [
    DEFAULT_SAMPLE,
    {
        "id": "diagonally_dominant_4x4",
        "name": "4-Zone Diagonally Dominant Network",
        "description": "4-variable diagonally dominant system ideal for Gauss-Seidel and Jacobi convergence.",
        "variables": ["x1", "x2", "x3", "x4"],
        "A": [
            [10, -1, 2, 0],
            [-1, 11, -1, 3],
            [2, -1, 10, -1],
            [0, 3, -1, 8],
        ],
        "b": [60, 250, -110, 150],
        "note": "Illustrative model flow units per minute.",
    },
    {
        "id": "two_by_two",
        "name": "2-Pipe Main Split",
        "description": "Simple 2-variable main pipeline split.",
        "variables": ["x1", "x2"],
        "A": [
            [1, 1],
            [2, -1],
        ],
        "b": [120, 30],
        "note": "Illustrative model flow units per minute.",
    },
    {
        "id": "singular_dependent",
        "name": "Dependent Equations (Infinite Solutions)",
        "description": "Row 3 is the sum of Row 1 and Row 2 (rank-deficient).",
        "variables": ["x1", "x2", "x3"],
        "A": [
            [1, 1, 1],
            [0, 2, 1],
            [1, 3, 2],
        ],
        "b": [100, 60, 160],
        "note": "Demonstrates rank deficiency and infinitely many solutions.",
    },
    {
        "id": "inconsistent_system",
        "name": "Inconsistent System (No Solution)",
        "description": "Contradictory flow constraints: x + y = 100 and x + y = 140.",
        "variables": ["x1", "x2"],
        "A": [
            [1, 1],
            [1, 1],
        ],
        "b": [100, 140],
        "note": "Demonstrates rank(A) < rank([A|b]) inconsistency detection.",
    },
]


@app.get("/api/health")
def health() -> Any:
    return jsonify({"status": "ok", "service": "AquaSolve API"})


@app.get("/api/sample")
def get_sample() -> Any:
    return jsonify({
        "default": DEFAULT_SAMPLE,
        "presets": SAMPLE_PRESETS,
    })


@app.post("/api/solve")
def api_solve() -> Any:
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Request body must be a JSON object."}), 400

    A_raw = payload.get("A")
    b_raw = payload.get("b")
    method = payload.get("method", "gaussian")
    tolerance = payload.get("tolerance", 1e-6)
    max_iterations = payload.get("max_iterations", 100)
    initial_guess = payload.get("initial_guess")

    try:
        t0 = time.perf_counter()
        result = solve_system(
            A_raw=A_raw,
            b_raw=b_raw,
            method=method,
            tolerance=float(tolerance),
            max_iterations=int(max_iterations),
            initial_guess=initial_guess,
        )
        result["duration_ms"] = round((time.perf_counter() - t0) * 1000.0, 3)
        return jsonify(result), 200
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    except Exception as exc:
        return jsonify({"error": f"Unexpected solver error: {exc}"}), 500


@app.post("/api/supply-demand")
def api_supply_demand() -> Any:
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Request body must be a JSON object."}), 400

    zones = payload.get("zones")
    if not isinstance(zones, list) or len(zones) == 0:
        return jsonify({"error": "Please provide a non-empty list of zones."}), 400

    results = []
    total_supply = 0.0
    total_demand = 0.0

    for idx, zone in enumerate(zones):
        if not isinstance(zone, dict):
            return jsonify({"error": f"Zone {idx + 1} must be an object."}), 400

        name = str(zone.get("name", f"Zone {idx + 1}")).strip() or f"Zone {idx + 1}"
        try:
            supply = float(zone.get("supply", 0))
            demand = float(zone.get("demand", 0))
        except (TypeError, ValueError):
            return jsonify({"error": f"Zone '{name}' has invalid numeric supply or demand."}), 400

        if supply < 0 or demand < 0:
            return jsonify({"error": f"Zone '{name}' cannot have negative supply or demand."}), 400

        surplus = supply - demand
        if demand > 0:
            pct_satisfied: float | None = (supply / demand) * 100.0
        else:
            pct_satisfied = None

        status = "Balanced"
        if surplus > 1e-9:
            status = "Surplus"
        elif surplus < -1e-9:
            status = "Shortage"

        total_supply += supply
        total_demand += demand
        results.append({
            "name": name,
            "supply": supply,
            "demand": demand,
            "surplus": surplus,
            "shortage": max(0.0, -surplus),
            "percentage_satisfied": pct_satisfied,
            "status": status,
        })

    overall_surplus = total_supply - total_demand
    overall_pct = (total_supply / total_demand) * 100.0 if total_demand > 0 else None

    return jsonify({
        "zones": results,
        "summary": {
            "total_supply": total_supply,
            "total_demand": total_demand,
            "overall_surplus": overall_surplus,
            "overall_percentage_satisfied": overall_pct,
        },
        "note": "Comparison is based on user-entered illustrative model values.",
    }), 200


@app.get("/api/scenarios")
def get_scenarios() -> Any:
    return jsonify({"scenarios": list_scenarios()}), 200


@app.post("/api/scenarios")
def create_scenario() -> Any:
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Request body must be a JSON object."}), 400
    name = str(payload.get("name", "")).strip() or "Untitled Scenario"
    A = payload.get("A")
    b = payload.get("b")
    variables = payload.get("variables", [])
    method = str(payload.get("method", "gaussian"))
    solution = payload.get("solution")
    residual_norm = payload.get("residual_norm")
    description = str(payload.get("description", ""))
    reservoir_capacity = float(payload.get("reservoir_capacity", 250.0))
    zones = payload.get("zones", [])
    if not isinstance(A, list) or not isinstance(b, list):
        return jsonify({"error": "Matrix A and vector b are required."}), 400
    scenario_id = save_scenario(
        name=name,
        matrix_a=A,
        vector_b=b,
        variables=variables,
        method=method,
        solution=solution,
        residual_norm=residual_norm,
        description=description,
        reservoir_capacity=reservoir_capacity,
        zones=zones,
    )
    return jsonify({"id": scenario_id, "message": "Scenario saved to SQLite."}), 201


@app.delete("/api/scenarios/<int:scenario_id>")
def remove_scenario(scenario_id: int) -> Any:
    deleted = delete_scenario(scenario_id)
    if not deleted:
        return jsonify({"error": "Scenario not found."}), 404
    return jsonify({"message": "Scenario deleted."}), 200


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)

