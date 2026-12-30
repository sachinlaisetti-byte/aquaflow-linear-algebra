"""SQLite persistence for AquaFlow scenarios and simulation history."""

from __future__ import annotations

import json
import sqlite3
from pathlib import Path
from typing import Any

DB_PATH = Path(__file__).resolve().parent / "aquaflow.db"


def get_connection(db_path: Path = DB_PATH) -> sqlite3.Connection:
    conn = sqlite3.connect(str(db_path))
    conn.row_factory = sqlite3.Row
    return conn


def init_db(db_path: Path = DB_PATH) -> None:
    with get_connection(db_path) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS scenarios (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                description TEXT DEFAULT '',
                matrix_a TEXT NOT NULL,
                vector_b TEXT NOT NULL,
                variables TEXT NOT NULL,
                method TEXT NOT NULL,
                solution TEXT,
                residual_norm REAL,
                reservoir_capacity REAL DEFAULT 250.0,
                zones_json TEXT DEFAULT '[]',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        conn.commit()


def save_scenario(
    name: str,
    matrix_a: list[list[float]],
    vector_b: list[float],
    variables: list[str],
    method: str,
    solution: list[float] | None,
    residual_norm: float | None,
    description: str = "",
    reservoir_capacity: float = 250.0,
    zones: list[dict[str, Any]] | None = None,
    db_path: Path = DB_PATH,
) -> int:
    with get_connection(db_path) as conn:
        cur = conn.execute(
            """
            INSERT INTO scenarios (
                name, description, matrix_a, vector_b, variables,
                method, solution, residual_norm, reservoir_capacity, zones_json
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                name,
                description,
                json.dumps(matrix_a),
                json.dumps(vector_b),
                json.dumps(variables),
                method,
                json.dumps(solution) if solution is not None else None,
                residual_norm,
                reservoir_capacity,
                json.dumps(zones or []),
            ),
        )
        conn.commit()
        return int(cur.lastrowid)


def list_scenarios(limit: int = 20, db_path: Path = DB_PATH) -> list[dict[str, Any]]:
    with get_connection(db_path) as conn:
        rows = conn.execute(
            "SELECT * FROM scenarios ORDER BY id DESC LIMIT ?",
            (limit,),
        ).fetchall()
    result = []
    for r in rows:
        result.append({
            "id": r["id"],
            "name": r["name"],
            "description": r["description"],
            "A": json.loads(r["matrix_a"]),
            "b": json.loads(r["vector_b"]),
            "variables": json.loads(r["variables"]),
            "method": r["method"],
            "solution": json.loads(r["solution"]) if r["solution"] else None,
            "residual_norm": r["residual_norm"],
            "reservoir_capacity": r["reservoir_capacity"],
            "zones": json.loads(r["zones_json"]) if r["zones_json"] else [],
            "created_at": r["created_at"],
        })
    return result


def delete_scenario(scenario_id: int, db_path: Path = DB_PATH) -> bool:
    with get_connection(db_path) as conn:
        cur = conn.execute("DELETE FROM scenarios WHERE id = ?", (scenario_id,))
        conn.commit()
        return cur.rowcount > 0
