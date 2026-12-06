#!/usr/bin/env python3
"""Generate one platform-specific bilingual installation-guide PDF."""

from __future__ import annotations

import argparse
import importlib.util
from pathlib import Path


MODULE_PATH = Path(__file__).with_name("package-distribution.py")
SPEC = importlib.util.spec_from_file_location("package_distribution", MODULE_PATH)
if not SPEC or not SPEC.loader:
    raise RuntimeError(f"Unable to load packaging generator: {MODULE_PATH}")
package_distribution = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(package_distribution)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--version", required=True)
    parser.add_argument("--product-name", required=True)
    parser.add_argument("--artifact-stem", required=True)
    parser.add_argument("--platform", choices=["arm64", "intel", "windows"], required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()

    package_distribution.configure_release(args.version, args.product_name, args.artifact_stem)
    spec = package_distribution.PLATFORMS[args.platform]
    args.output.parent.mkdir(parents=True, exist_ok=True)
    package_distribution.generate_pdf(args.output, spec, spec["installer"])
    print(f"Generated {args.output} ({args.platform}, {args.version})")


if __name__ == "__main__":
    main()
