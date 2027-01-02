"""Capture the product design-concept screens as browser renders.

Usage: python3 tools/capture_product_concepts.py OUT_DIR
Requires Playwright with Chromium. Serves the repository root on a local port,
opens each host page under design-concepts/pages/ and saves one PNG per screen.
Desktop: 1440x900 at device scale 3. Mobile: 390x844 at device scale 3.
"""
import http.server, pathlib, socketserver, sys, threading
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
VIEWS = {
    'ai-automation-platform': ['Review workbench', 'Workflow canvas', 'Exceptions'],
    'erp-operations-platform': ['Purchase order record', 'Inventory', 'Requisitions'],
    'security-digital-trust-platform': ['Investigation workspace', 'Roles and permissions', 'Events and audit'],
    'business-intelligence-platform': ['Scenario report', 'Lineage and quality', 'Forecast'],
    'industrial-supply-chain-platform': ['Site layout', 'Maintenance calendar', 'Assets'],
    'fintech-payment-platform': ['Ledger', 'Reconciliation', 'Settlement calendar'],
    'healthcare-administration-platform': ['Calendar', 'Patients', 'Referrals'],
    'agriculture-energy-infrastructure-platform': ['Site map', 'Energy', 'Incidents'],
}

def main(out):
    out = pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
    handler = lambda *a, **k: http.server.SimpleHTTPRequestHandler(*a, directory=str(ROOT), **k)
    with socketserver.TCPServer(('127.0.0.1', 0), handler) as srv:
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        base = f'http://127.0.0.1:{srv.server_address[1]}/design-concepts/pages/'
        with sync_playwright() as p:
            b = p.chromium.launch()
            for slug, views in VIEWS.items():
                page = b.new_context(viewport={'width': 1440, 'height': 900}, device_scale_factor=3).new_page()
                page.goto(base + slug + '.html'); page.wait_for_timeout(900)
                for i, v in enumerate(views, 1):
                    page.locator('.pv-link', has_text=v).first.click(); page.wait_for_timeout(700)
                    page.screenshot(path=str(out / f'{slug}__s{i}-desktop.png'))
                page = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, is_mobile=True).new_page()
                page.goto(base + slug + '.html'); page.wait_for_timeout(900)
                page.screenshot(path=str(out / f'{slug}__s1-mobile.png'))
            b.close()
        srv.shutdown()

if __name__ == '__main__':
    main(sys.argv[1])
