# Design concept sources

These files are the source of the product design-concept screens shown on the Work page. They are small, dependency-free front-end mock-ups with synthetic data. They are not applications, they are not linked from the company website, and `robots.txt` asks search engines not to index this directory.

Purpose: to render the screens in `assets/img/products/` and to serve as the design reference when each product gets its own repository. They should move into those repositories, and be removed from this one, once the repositories exist.

Layout:

- `pv/core.js`: shared shell, table, tabs and formatting helpers.
- `pv/<product>.js` and `pv/<product>-x.js`: the screens for each product.
- `pv/pv.css`: styles for the mock-ups.
- `pages/<slug>.html`: one host page per product.

To regenerate the screens, serve the repository root with any static server, open `design-concepts/pages/<slug>.html` in a browser at 1440 x 900 with a device scale factor of 3, select each screen named in `work/data/products.json`, and capture it. `tools/capture_product_concepts.py` automates this.

Every figure in these files is synthetic. Nothing here connects to a backend, a payment service, a clinical system or a sensor.
