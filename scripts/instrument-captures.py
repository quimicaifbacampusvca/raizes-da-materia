"""Instrument existing capture sites without changing scenario names or app code."""
from pathlib import Path
files = (
    "visual.spec.ts", "history.audit.ts", "play-modes.audit.ts",
    "manual-layout.audit.ts", "inventory.audit.ts", "encounter-chamber.spec.ts",
    "domain-atlas.spec.ts", "accessibility.spec.ts", "arena-mobile.spec.ts",
)
for name in files:
    path = Path("tests") / name
    source = path.read_text()
    count = source.count("page.screenshot(")
    if not count:
        raise SystemExit(f"Sem chamadas de captura: {name}")
    path.write_text("import {captureSettled} from './capture-settled'\n" +
                    source.replace("page.screenshot(", "captureSettled(page,"))
    print(f"{name}: {count} locais instrumentados")
