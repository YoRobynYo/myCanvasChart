#!/usr/bin/env python3
"""Install the standalone ICT-2 build into the known Coinbase myCanvasChart setup."""
from __future__ import annotations

from datetime import datetime
from pathlib import Path
import argparse
import os
import shutil
import sys

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('project_root', nargs='?', default='.', help='Path to the myCanvasChart project root')
args = parser.parse_args()
package_root = Path(__file__).resolve().parent.parent
project_root = Path(args.project_root).expanduser().resolve()
main_path = project_root / 'src/main.ts'
source_overlay = package_root / 'src/ict-models/ict-2'
source_tests = package_root / 'tests/ict2'
destination_overlay = project_root / 'src/ict-models/ict-2'
destination_tests = project_root / 'tests/ict2'

if not main_path.is_file():
    sys.exit(f'Stopped: {main_path} was not found. No project files were changed.')
if not source_overlay.is_dir() or not source_tests.is_dir():
    sys.exit('Stopped: package is incomplete; expected src/ict-models/ict-2 and tests/ict2 beside this installer.')
if destination_overlay.exists() or destination_tests.exists():
    sys.exit(f'Stopped: ICT-2 source or test destination already exists. No project files were changed: {destination_overlay} / {destination_tests}')

text = main_path.read_text()
if 'new CoinbaseAdapter()' not in text:
    sys.exit('Stopped: this is not the expected Coinbase-backed main.ts. No project files were changed.')
if "createIct2Overlay" in text or "ict2-layer" in text:
    sys.exit('Stopped: ICT-2 appears to be installed already. No project files were changed.')

replacements = [
    (
        "import { createIct1Overlay } from './ict-models/ict-1/overlay.ts';\n",
        "import { createIct1Overlay } from './ict-models/ict-1/overlay.ts';\n"
        "import { createIct2Overlay } from './ict-models/ict-2/overlay.ts';\n",
        'ICT-1 import',
    ),
    (
        'let ict1LayerEnabled = false;\n',
        'let ict1LayerEnabled = false;\nlet ict2LayerEnabled = false;\n',
        'ICT-1 enabled flag',
    ),
    (
        'const ict1ContentOverlay = createIct1Overlay();\n',
        'const ict1ContentOverlay = createIct1Overlay();\n'
        'const ict2ContentOverlay = createIct2Overlay({ getTimeframe: () => chartTimeframe });\n',
        'ICT-1 overlay factory',
    ),
    (
        'const widget = new ChartWidget(container, {\n',
        "const ict2Overlay: OverlayPlugin = {\n"
        "  descriptor: { id: 'ict2-layer', name: 'ICT 2 — Previous-Day Break & Retest', layer: 'overlay' },\n"
        '  enabled: false,\n'
        '  render(ctx, context) {\n'
        '    if (!this.enabled || ![\'1h\', \'15m\', \'5m\'].includes(chartTimeframe)) return;\n'
        '    const closedBars = excludeFormingLastBar(context.data, timeframeToMs(chartTimeframe), Date.now());\n'
        '    ict2ContentOverlay.enabled = true;\n'
        '    ict2ContentOverlay.render(ctx, { ...context, data: closedBars });\n'
        '  },\n'
        '};\n\n'
        'const widget = new ChartWidget(container, {\n',
        'ChartWidget constructor',
    ),
    (
        "    chart.plugins.register({ kind: 'overlay', plugin: ict1Overlay });\n",
        "    chart.plugins.register({ kind: 'overlay', plugin: ict1Overlay });\n"
        "    chart.plugins.register({ kind: 'overlay', plugin: ict2Overlay });\n",
        'ICT-1 plugin registration',
    ),
    (
        "        {\n          label: 'ICT 4 — Candle Names & Zones',\n",
        "        {\n"
        "          label: 'ICT 2 — Previous-Day Break & Retest',\n"
        '          checked: ict2LayerEnabled,\n'
        '          onSelect: () => {\n'
        '            ict2LayerEnabled = !ict2LayerEnabled;\n'
        '            ict2Overlay.enabled = ict2LayerEnabled;\n'
        '            chart.requestRender();\n'
        '          },\n'
        '        },\n'
        "        {\n          label: 'ICT 4 — Candle Names & Zones',\n",
        'ICT-4 dropdown item',
    ),
]

updated = text
for anchor, replacement, description in replacements:
    count = updated.count(anchor)
    if count != 1:
        sys.exit(f'Stopped: expected exactly one {description} anchor, found {count}. No project files were changed.')
    updated = updated.replace(anchor, replacement, 1)

# Preserve a rollback copy before adding the files or replacing main.ts.
stamp = datetime.now().strftime('%Y%m%d-%H%M%S')
backup_path = main_path.with_name(f'main.ts.pre-ict2-{stamp}.bak')
shutil.copy2(main_path, backup_path)

try:
    destination_overlay.parent.mkdir(parents=True, exist_ok=True)
    shutil.copytree(source_overlay, destination_overlay)
    destination_tests.mkdir(parents=True, exist_ok=True)
    for test_file in source_tests.iterdir():
        if test_file.is_file():
            shutil.copy2(test_file, destination_tests / test_file.name)
    tmp_path = main_path.with_name('main.ts.ict2-tmp')
    tmp_path.write_text(updated)
    os.replace(tmp_path, main_path)
except Exception:
    # Leave the original main.ts recoverable and report the partial-copy location.
    if backup_path.exists():
        shutil.copy2(backup_path, main_path)
    sys.exit(f'Install stopped. The main.ts backup is {backup_path}. Inspect {destination_overlay} and remove it only if incomplete.')

print('ICT-2 files copied and overlay registered in src/main.ts.')
print(f'Backup created: {backup_path}')
print('Next: run npm run build. The ICT dropdown item appears as “ICT 2 — Previous-Day Break & Retest”.')
print('Use 1h, 15m, or 5m for signals. The same PDH/PDL lines are derived from the previous complete UTC day.')
