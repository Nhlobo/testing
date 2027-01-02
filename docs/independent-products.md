# Independent product repositories

The Mapengo Innovations website introduces the eight products. Each product is to be built, tested and deployed on its own. No repository has been created yet: creating one from the build environment was refused by an automatic safety check, and no product has been moved, so none is described here as existing.

## Repositories to create

Create each as an empty repository under the `Nhlobo` account, public or private as the owner decides, with no template files.

| # | Product | Repository name | Status in `products.json` |
| --- | --- | --- | --- |
| 1 | Enterprise AI and Intelligent Automation Platform | `mapengo-flow` | concept |
| 2 | ERP and Business Operations Platform | `mapengo-erp` | concept |
| 3 | Cybersecurity and Digital Trust Platform | `mapengo-trust` | concept |
| 4 | Business Intelligence and Predictive Analytics Platform | `mapengo-insight` | concept |
| 5 | Industrial, Mining and Supply Chain Management Platform | `mapengo-operations` | concept |
| 6 | Financial Technology and Payment Management Platform | `mapengo-pay` | concept |
| 7 | Healthcare and Medical Technology Platform | `mapengo-clinic` | concept |
| 8 | Smart Agriculture, Energy and Infrastructure Platform | `mapengo-field` | concept |

The names match the product names shown in each concept interface.

GitHub steps: open github.com/new, enter the name, choose the visibility, leave "Add a README", ".gitignore" and "license" unticked, click Create repository. Repeat eight times, then give the build session access to the new repositories.

## Architecture direction per product

Decided from each product's records in `work/data/products.json`. Nothing below is implemented.

| Product | Suggested stack | Reason |
| --- | --- | --- |
| Flow | TypeScript web app, Python workers, PostgreSQL, object storage, queue | Document processing is queue-shaped and model access sits behind an interface. |
| ERP | TypeScript full-stack app, PostgreSQL | Relational, transactional, many roles. |
| Trust | TypeScript app, PostgreSQL, append-only audit store | Audit integrity and access control come first. |
| Insight | Python or TypeScript API, PostgreSQL, a charting library such as Apache ECharts | Analytical queries and charts. |
| Operations | TypeScript app, PostgreSQL, offline-tolerant client | Site conditions, dense tables. |
| Pay | TypeScript app, PostgreSQL with double-entry ledger, provider sandbox only | Ledger correctness; real money only after provider and compliance work. |
| Clinic | TypeScript app, PostgreSQL, field-level access control | Privacy, consent and role visibility. |
| Field | TypeScript app, time-series storage, map library with open tiles | Readings and site views; real sensor data only once connected. |

All choices use free and open-source tooling. No paid service, template or key is required.

## Documentation every repository should carry

Overview, purpose and users, functional scope, architecture, modules, data model, security and access control, API documentation where relevant, local setup, environment variables (names only), testing, deployment, known limitations and roadmap. The existing `work/products/<slug>-docs.html` pages are the starting material.

## Before any product is implemented

1. Create the eight repositories.
2. Move the matching screens from `design-concepts/` into each repository as the design reference, then remove them here.
3. Implement, test and deploy one product at a time.
4. When a product has a verified public deployment, set its `links.live`, change its status, and add a "View Solution" button that opens the deployment in a new tab with `rel="noopener noreferrer"`. Not before.
