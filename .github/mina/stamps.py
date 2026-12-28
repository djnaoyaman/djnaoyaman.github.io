"""Reapply the recorded date in a disposable build, never use the visitor clock."""
import json,subprocess
from pathlib import Path
day=json.loads(Path('site-update.json').read_text())['date']
subprocess.run(['python3','scripts/site-update-date.py','--date',day],check=True)
