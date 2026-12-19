"""Ensure imports inside backend/tests resolve strictly against backend/."""

import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) != sys.path[0]:
    sys.path.insert(0, str(BACKEND_DIR))
