#!/bin/sh
# Regenerates product pages, previews, Work cards and documentation pages
cd "$(dirname "$0")/.." && python3 tools/build-products.py && python3 tools/build-docs.py
