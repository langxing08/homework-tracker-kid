#!/usr/bin/env python3
"""Generate a Stitch screen from a prompt file.

Usage: python3 generate.py <prompt_file> <device_type> <out_json>
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from stitch import call_tool  # noqa: E402

PROJECT_ID = "11564338292359506401"
DESIGN_SYSTEM = "assets/414884790255980840"


def main() -> None:
    prompt_file, device, out_json = sys.argv[1], sys.argv[2], sys.argv[3]
    prompt = Path(prompt_file).read_text(encoding="utf-8")
    out = call_tool(
        "generate_screen_from_text",
        {
            "projectId": PROJECT_ID,
            "prompt": prompt,
            "deviceType": device,
            "modelId": "GEMINI_3_8_FLASH",
            "designSystem": DESIGN_SYSTEM,
        },
        timeout=900,
    )
    Path(out_json).write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(out, ensure_ascii=False)[:4000])


if __name__ == "__main__":
    main()
