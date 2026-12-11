---
description: Advanced guidelines for building clean, performant, and robust Python scripts.
name: python-scripting-pro
---

# Python Scripting Pro Skill

## Core Philosophy
Write idiomatic, type-hinted, and robust Python code designed for automation, pipelines, and local software tools.

## Guidelines
1. **Type Hinting**:
   - Always use rigorous type hints (`from typing import List, Dict, Optional, Any` or modern equivalents like `list`, `dict`, `int | None`).
   - Use `dataclasses` or `pydantic` models for structured data handling instead of raw dictionaries.
2. **Error Handling & Resilience**:
   - Catch specific exceptions rather than bare `except Exception:`.
   - Log errors gracefully with the `logging` module. Never rely on `print()` for production scripts.
3. **Environment & Dependencies**:
   - Manage configuration via `.env` files using `os.getenv` or `python-dotenv`.
   - Ensure you use `sys.exit(1)` when a script hits a fatal error so caller processes (like Node.js orchestrators) know the script failed.
4. **Subprocesses & Performance**:
   - Use `subprocess.run` with `check=True` and capture output via `capture_output=True` when interacting with system commands.
   - For heavy data tasks (like audio/video processing), leverage libraries wrapping C/C++ (like `faster-whisper`, `numpy`) rather than native Python loops.
5. **Formatting**:
   - Enforce PEP 8. Use `black`, `isort`, and `flake8` conventions.
