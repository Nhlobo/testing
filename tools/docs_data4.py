"""Consistency pass. Applied on import. docs_data3 (entities, specs, rules) is the authority for each product;
this module aligns roles, state names, error tables, worked examples and endpoint tables to it."""
import json
from docs_data import D
from docs_data2 import X
from docs_data3 import E3

def fix(slug, pairs):
    """Replace text inside E3[slug]; fail loudly if a target string is missing."""
    flat = json.dumps(E3[slug], default=str, ensure_ascii=False)
    for a, b in pairs:
        assert a in flat, (slug, 'missing source text', a[:70])
    def walk(o):
        if isinstance(o, str):
            for a, b in pairs:
                o = o.replace(a, b)
            return o
        if isinstance(o, list): return [walk(i) for i in o]
        if isinstance(o, tuple): return tuple(walk(i) for i in o)
        if isinstance(o, dict): return {k: walk(v) for k, v in o.items()}
        return o
    E3[slug] = walk(E3[slug])

def ex(slug, title, req, res):
    D[slug]['ex'] = (title, req, res)

# ---- AI
s = 'ai-automation-platform'
fix(s, [('Role is reviewer, administrator or auditor. Scoped to one legal entity.', 'Role is reviewer, approver, workflow_admin or auditor. Scoped to one legal entity.'),
 ('Reviewer role in the document\u2019s entity. The reviewer must not be the author of any correction in this execution.', 'Reviewer or Approver in the document\u2019s entity. A Reviewer may decide up to the workflow\u2019s approval limit; above it an Approver must decide. The decider must not be the author of a correction in this execution.'),
 ('posted, held or rejected.', 'posting, posted or rejected. posting means the decision is made and the accounting system has not yet confirmed.'),
 ('received to extracted, extracted to routed, routed to posted (automatic), routed to in_review, in_review to posted, in_review to rejected, any state to failed.', 'received to extracted, extracted to routed, routed to posting (automatic, high confidence and within limit), routed to in_review, in_review to posting (approved or corrected), in_review to rejected, posting to posted, and any non-final state to failed.'),
 ('Documents above the approval limit or with a field under the confidence floor need a named reviewer. High-value documents need two distinct reviewers.', 'Documents above the approval limit or with a field under the confidence floor need a named person. Reviewers decide up to the limit. Above it an Approver decides, and above a higher threshold two distinct Approvers are needed.'),
 ('posted to in_review, rejected to posted,', 'posted to in_review, rejected to posting,')])
X[s]['states'] = 'Document and execution state: received, extracted, routed, in_review, posting, posted, rejected, failed. posted and rejected are final. A correction after posting creates a new document version and a new execution.'
X[s]['apinotes'] = dict(auth='OpenID Connect access tokens, short lived. Scopes: documents:read, documents:review, rules:write. The entity is taken from the token, never from the request body.',
 validation='outcome is approved, corrected or rejected. corrections must name an existing extracted field and are required when the outcome is corrected. Amounts are decimal strings with two places in the document currency.',
 errors=[('400', 'validation_failed', 'A field is missing or malformed.'), ('403', 'not_permitted', 'The caller may not decide on this document, or authored a correction in this execution.'), ('409', 'already_decided', 'The execution already has a decision.'), ('422', 'unknown_field', 'A correction names a field the document does not have.')])
D[s]['api'] = [('POST', '/v1/documents', 'Intake by API. Duplicate file hashes return the existing document.'), ('GET', '/v1/documents', 'List documents, filtered by state.'), ('GET', '/v1/documents/{id}', 'Read a document, its current version and extracted fields.'), ('POST', '/v1/executions/{id}/decisions', 'Record a review decision.')]
ex(s, 'POST /v1/executions/exe_5531/decisions  (Idempotency-Key: 7c1e\u2026)', {'outcome': 'corrected', 'corrections': [{'field': 'vat', 'value': '1627.83'}], 'note': 'Checked against the invoice'}, {'execution_id': 'exe_5531', 'state': 'posting', 'audit_event_id': 'aud_90211'})

# ---- ERP
s = 'erp-operations-platform'
fix(s, [('Storekeeper for the receiving site.', 'Storeman for the receiving site.'),
 ('Approver for the current step, determined by value and department. Never the requester.', 'Approver for the current step, determined by value and department. A Finance manager approves above the single-order limit. Never the requester.'),
 ('Quantities are positive. Estimates are in the base currency.', 'Quantities are positive. Estimates are in the base currency. The cost code must belong to the requisition\u2019s department.'),
 ('Draft, submitted, approved, converted or rejected. Total is derived from its lines.', 'Draft, submitted, approved, converted, rejected or cancelled. Total is derived from its lines.'),
 ('Receiving against a closed order returns 422.', 'Receiving against a closed order returns 422, and receiving more than ordered plus tolerance returns 422 without a variance reason.')])
# add cost_code field
E3[s]['ents'] = [(n, (f + ['cost_code']) if n == 'RequisitionLine' else f, r, c, rw) for n, f, r, c, rw in E3[s]['ents']]
X[s]['states'] = 'Requisition: draft, submitted, approved, converted, rejected, cancelled. Purchase order: issued, part_received, received, closed, cancelled. closed, rejected and cancelled are final. A closed order has all lines received and no open invoice dispute.'
X[s]['apinotes'] = dict(auth='Tokens from the identity provider with department and role claims. Roles: Requester, Approver, Storeman, Procurement officer, Finance manager. Segregation of duties is checked on the server.',
 validation='Receipts cannot exceed ordered quantity plus the agreed tolerance without a variance reason. Requisition lines need a cost code that belongs to the department. Quantities are positive integers or decimals with the item\u2019s unit precision.',
 errors=[('403', 'segregation_of_duties', 'The requester cannot approve their own requisition.'), ('409', 'over_budget', 'Approval would take committed spend above the budget. An override needs a Finance manager and a reason.'), ('409', 'already_decided', 'This approval step already has an outcome.'), ('422', 'over_receipt', 'Received quantity is above the ordered quantity plus tolerance and no variance reason was given.'), ('422', 'order_closed', 'The purchase order is closed or cancelled.')])
D[s]['api'] = [('POST', '/v1/requisitions', 'Raise a requisition with lines.'), ('POST', '/v1/requisitions/{id}/approvals', 'Approve or reject the current step.'), ('GET', '/v1/budgets/{department_id}', 'Read amount, committed and available.'), ('POST', '/v1/purchase-orders/{id}/receipts', 'Record goods received.')]
ex(s, 'POST /v1/requisitions/req_2207/approvals', {'outcome': 'approved', 'comment': 'Within budget, quote attached'}, {'requisition_status': 'approved', 'next_step': None, 'budget_committed': '42800.00'})

# ---- Security
s = 'security-digital-trust-platform'
D[s]['roles'] = [r for r in D[s]['roles']]
if not any(r[0] == 'Security lead' for r in D[s]['roles']):
    D[s]['roles'].insert(2, ('Security lead', [1, 1, 1, 0, 1]))
fix(s, [('Responder or lead. Sensitive action types need a second person with the lead role.', 'Responder or Security lead. Disabling an identity or isolating a privileged account needs a second person with the Security lead role.'),
 ('Analyst, responder, lead or auditor, for their own tenant only.', 'Analyst, Responder, Security lead or Auditor, for their own tenant only.'),
 ('Closing needs a lead.', 'Resolving a high-severity case needs a Security lead.'),
 ('Open, contained, resolved or false positive. Closing needs a lead.', 'Open, triaged, contained, resolved or false_positive.'),
 ('Closing without a response record, approving your own action request, and any edit to an audit event.', 'Resolving without a response record or a stated benign reason, approving your own action request, and any edit to an audit event.'),
 ('Disabling an identity or isolating a privileged account needs a second approver. Closing a high-severity case needs a lead.', 'Disabling an identity or isolating a privileged account needs a second approver who is a Security lead. Resolving a high-severity case needs a Security lead.'),
 ('requested or approved.', 'requested (waiting for a second approver) or approved.')])
X[s]['states'] = 'Investigation: open, triaged, contained, resolved, false_positive. resolved and false_positive are final until reopened, and a reopened case returns to open with a new audit entry. Response action: requested, approved, completed, failed, expired.'
X[s]['apinotes'] = dict(auth='OAuth 2.0 with MFA-backed sessions. Scopes: investigations:read, investigations:respond, roles:write, audit:read. The tenant comes from the token and is applied to every query.',
 validation='type must be one of the listed action types. identity_id must belong to the investigation\u2019s tenant. reason is required, 10 to 500 characters. Event searches over 31 days are rejected.',
 errors=[('403', 'scope_missing', 'The token lacks the scope or role for this action.'), ('409', 'investigation_closed', 'The investigation is resolved or marked false_positive.'), ('409', 'already_contained', 'The identity is already contained.'), ('422', 'identity_not_in_tenant', 'The identity does not belong to this tenant.'), ('502', 'provider_unavailable', 'The identity provider did not confirm the action. The action stays requested and the owner is alerted.')])
D[s]['api'] = [('GET', '/v1/events', 'Search normalised security events.'), ('GET', '/v1/investigations/{id}', 'Read an investigation with its events and actions.'), ('POST', '/v1/investigations/{id}/actions', 'Request a response action.'), ('POST', '/v1/access-reviews/{id}/decisions', 'Confirm or revoke a role holder in an access review.')]
ex(s, 'POST /v1/investigations/inv_0412/actions  (Idempotency-Key: 3b9a\u2026)', {'type': 'revoke_sessions', 'identity_id': 'idn_88', 'reason': 'Impossible travel'}, {'action_id': 'act_731', 'status': 'approved', 'expires_at': '2026-02-03T14:00:00+02:00'})

# ---- BI
s = 'business-intelligence-platform'
fix(s, [('Changing a metric definition needs its owner\u2019s approval and creates a new version.', 'Changing a metric definition needs its owner, a Data steward, and creates a new version.'),
 ('Any role with access to the metric\u2019s dataset. Row-level filters apply by region.', 'Executive, Analyst, Data steward or Administrator with access to the metric\u2019s dataset. Row-level filters apply by region.'),
 ('Analyst or executive.', 'Executive or Analyst.'),
 ('Each key is a known driver such as price_change. Values are range-checked.', 'Each key is a known driver: price_change_pct, volume_change_pct or cost_change_pct. Values are range-checked.'),
 ('Forecast computed from the assumptions.', 'Forecast computed from the assumptions.')])
E3[s]['api'][1]['res'].append(('summary', 'Baseline and scenario values with the method and range, in the metric\u2019s unit.'))
X[s]['states'] = 'Data load: scheduled, running, validated, failed. Dataset version: draft, checked, published. Report: draft, published, stale. A report is marked stale when its dataset is older than its schedule. Published versions are immutable.'
X[s]['apinotes'] = dict(auth='Tokens with region and business-unit claims, enforced as row-level filters in the query layer. Roles: Executive, Analyst, Data steward, Administrator.',
 validation='Scenario drivers are bounded: price_change_pct within 10 percent either way, volume_change_pct within 20 percent, cost_change_pct from 0 to 15 percent. by must be a dimension in the hierarchy.',
 errors=[('404', 'unknown_metric', 'The metric is not defined.'), ('422', 'scenario_out_of_range', 'A driver is outside its permitted range or is not a known driver.'), ('422', 'unknown_dimension', 'by names a dimension the dataset does not have.'), ('503', 'source_stale', 'The dataset is older than its schedule. Returned with a warning header when stale reads are allowed.')])
D[s]['api'] = [('GET', '/v1/metrics/{id}/values', 'Read a metric by dimension and period with its definition.'), ('GET', '/v1/metrics/{id}/lineage', 'Trace a metric to its sources.'), ('POST', '/v1/scenarios', 'Create a scenario and its forecast.')]
ex(s, 'POST /v1/scenarios  (Idempotency-Key: a41f\u2026)', {'name': 'Price up, volume down', 'assumptions': {'price_change_pct': 3, 'volume_change_pct': -2, 'cost_change_pct': 5}}, {'scenario_id': 'scn_204', 'forecast_id': 'fc_877', 'summary': {'baseline_revenue_m': 299.1, 'scenario_revenue_m': 302.0, 'unit': 'R million, excl. VAT', 'method': 'seasonal-trend (illustrative)', 'range_m': [296.4, 307.2]}})

# ---- Industrial
s = 'industrial-supply-chain-platform'
fix(s, [('Operator, inspector or planner for the site.', 'Operator, Artisan, Planner or Superintendent for the site.'),
 ('Any role at the site.', 'Any role at the site, within the user\u2019s site claims.'),
 ('Planned, in progress, awaiting parts, done or closed. Parts used are recorded against it.', 'Open, planned, in_progress, awaiting_parts, done, closed or cancelled. Parts used are recorded against it.'),
 ('planned to in_progress, in_progress to awaiting_parts and back, in_progress to done, done to closed after supervisor sign-off.', 'open to planned (a Planner schedules it), planned to in_progress, in_progress to awaiting_parts and back, in_progress to done, done to closed after Superintendent sign-off, and open or planned to cancelled.'),
 ('Work on critical assets needs a planner\u2019s approval.', 'Work on critical assets needs a Planner\u2019s approval, and spend above a limit needs a Superintendent.'),
 ('Conflicting offline edits are shown to a supervisor to resolve.', 'Conflicting offline edits are shown to a Superintendent to resolve.'),
 ('Genuine conflicts go to a supervisor', 'Genuine conflicts go to a Superintendent'),
 ('planned.', 'open. A Planner schedules it afterwards.')])
X[s]['states'] = 'Work order: open, planned, in_progress, awaiting_parts, done, closed, cancelled. Completion needs the actual hours and parts used. Asset state: running, watch, inspect, out_of_service. A sync-pending flag marks records created offline.'
X[s]['apinotes'] = dict(auth='Tokens with site and role claims. Roles: Operator, Artisan, Planner, Storeman, Superintendent. Devices also present a device certificate. Every query is limited to the user\u2019s sites.',
 validation='type must be corrective, preventive or inspection_followup. equipment_id must exist at the caller\u2019s site. description is required, up to 1 000 characters. A work order marked done needs hours and the parts used.',
 errors=[('403', 'wrong_site', 'The user has no access to this site.'), ('409', 'sync_conflict', 'The record changed on the server since the device last synced.'), ('422', 'insufficient_stock', 'Issuing the part would take stock below zero.'), ('422', 'missing_completion_data', 'Hours or parts used are missing.')])
D[s]['api'] = [('GET', '/v1/sites/{id}/assets', 'List assets and condition for a site.'), ('POST', '/v1/inspections', 'Submit an inspection result.'), ('POST', '/v1/work-orders', 'Raise a work order.'), ('GET', '/v1/assets/{id}/readings', 'Read telemetry for an asset.')]
ex(s, 'POST /v1/work-orders  (Idempotency-Key: 90be\u2026)', {'equipment_id': 'eqp_1057', 'type': 'inspection_followup', 'description': 'Belt tracking fault, third this week', 'inspection_id': 'ins_5531'}, {'work_order_id': 'wo_7731', 'priority': 'high', 'status': 'open'})

# ---- Fintech
s = 'fintech-payment-platform'
fix(s, [('Operations user. Refunds above a set value need a controller.', 'Operations analyst. Refunds above a set value need a Finance controller.'),
 ('Finance user.', 'Operations analyst or Finance controller.'),
 ('Refunds above a limit, limit changes and variance write-offs need a controller. The person who raised an item cannot approve it.', 'Refunds above a limit and variance write-offs need a Finance controller. Merchant limit changes need a Risk officer. The person who raised an item cannot approve it.'),
 ('Onboarding approved by a controller. Limits changes are audited.', 'Onboarding and limit changes are approved by a Risk officer and audited.'),
 ('The same key with a different body returns 422.', 'The same key with a different body returns 409 idempotency_conflict.'),
 ('Pending, authorised, settled, failed or refunded.', 'pending, authorised, settled, failed or refunded.')])
X[s]['states'] = 'Payment: pending, authorised, settled, failed, refunded. Reconciliation: unmatched, matched, variance, resolved. Journals are never edited; a correction is a new journal that reverses the old one. A settled payment can only be refunded, never deleted. Journals are locked at day end.'
X[s]['apinotes'] = dict(auth='Mutual TLS from the gateway for webhooks. Staff use OIDC with MFA. Scopes: payments:read, payments:refund, ledger:match, ledger:adjust. Roles: Operations analyst, Finance controller, Risk officer, Auditor.',
 validation='Amounts are integer cents with the currency stored alongside. A refund cannot exceed the settled amount minus earlier refunds. An Idempotency-Key header is required on every POST. A bank line can be matched once.',
 errors=[('409', 'idempotency_conflict', 'The same idempotency key was used with a different request body.'), ('409', 'already_matched', 'The bank line or journal is already matched.'), ('422', 'refund_exceeds_payment', 'The refund is larger than the refundable amount.'), ('423', 'period_locked', 'The journal date falls in a locked day.')])
D[s]['api'] = [('GET', '/v1/payments/{id}', 'Read a payment and its events.'), ('POST', '/v1/payments/{id}/refunds', 'Refund a settled payment.'), ('POST', '/v1/reconciliations', 'Match a bank line to a ledger entry.'), ('POST', '/v1/webhooks/gateway', 'Gateway event, deduplicated on the gateway reference.')]
ex(s, 'POST /v1/payments/pay_20418/refunds  (Idempotency-Key: e52d\u2026)', {'amount': 76040, 'reason': 'Returned goods'}, {'refund_id': 'rfd_311', 'journal_id': 'jrn_90419', 'status': 'settled'})

# ---- Healthcare
s = 'healthcare-administration-platform'
fix(s, [('Reception, practitioner, billing or administrator. Separate access per role.', 'receptionist, nurse_practitioner, practitioner or practice_manager. Separate access per role.'),
 ('Reception or practitioner at the facility. Patients booking online use a limited self-service scope.', 'Receptionist, Nurse practitioner, Practitioner or Practice manager at the facility. Patients booking online use a limited self-service scope.'),
 ('Practitioner or reception with a current treating or booking relationship. Billing sees administrative fields only.', 'Practitioner or Nurse practitioner with a treating relationship, or Receptionist or Practice manager with a booking relationship. Receptionists and Practice managers see administrative fields only.'),
 ('Optional: administrative or clinical. Clinical needs the practitioner role and consent.', 'Optional: administrative or clinical. Clinical needs the Practitioner or Nurse practitioner role and current consent. Restricted notes need a Practitioner.'),
 ('Merging two patient records and exporting records need a second authorised person.', 'Merging two patient records and exporting records need a Practice manager as the second authorised person.'),
 ('Booked, confirmed, arrived, seen, cancelled or no-show.', 'booked, confirmed, arrived, seen, cancelled or no_show.'),
 ('Sent, accepted or declined.', 'draft, sent, accepted or declined.')])
X[s]['states'] = 'Appointment: booked, confirmed, arrived, seen, cancelled, no_show. Referral: draft, sent, accepted, declined. Consent: requested, given, expired, withdrawn. A reminder is an event on a booked or confirmed appointment, not a state.'
X[s]['apinotes'] = dict(auth='OIDC single sign-on. Roles map to scopes: schedule:read, schedule:write, records:read, records:restricted, access:manage. Roles: Receptionist, Nurse practitioner, Practitioner, Practice manager. The facility comes from the token.',
 validation='Appointments cannot overlap for a practitioner; a unique index on practitioner and slot enforces it. Booking a child requires a guardian contact. Clinical fields are returned only with current consent for the stated purpose.',
 errors=[('403', 'restricted_section', 'The role cannot open this section. The attempt is logged.'), ('404', 'not_found', 'The record does not exist or belongs to another facility. The two cases look the same.'), ('409', 'slot_taken', 'Another booking took this time.'), ('422', 'consent_missing', 'Required consent is not current.'), ('422', 'guardian_required', 'A guardian contact is required for a child.')])
D[s]['api'] = [('GET', '/v1/appointments', 'List a practitioner\u2019s appointments for a week.'), ('POST', '/v1/appointments', 'Book an appointment.'), ('POST', '/v1/appointments/{id}/arrival', 'Mark a patient as arrived.'), ('GET', '/v1/patients/{id}', 'Read a patient record, filtered by role and consent.')]
ex(s, 'POST /v1/appointments', {'practitioner_id': 'prc_a', 'patient_id': 'pat_DEMO0188', 'slot': '2026-02-04T09:00:00+02:00', 'reason': 'New visit'}, {'appointment_id': 'apt_4412', 'status': 'booked', 'reminder_at': '2026-02-03T09:00:00+02:00'})

# ---- Agriculture
s = 'agriculture-energy-infrastructure-platform'
fix(s, [('Shutting down a pump or switching a supply needs a named operator confirmation. Setting alert thresholds needs a site manager.', 'Shutting down a pump or switching a supply needs an Operations lead\u2019s confirmation. Setting alert thresholds needs an Operations lead.'),
 ('Technician assigned to the asset\u2019s site.', 'Technician or Site manager assigned to the asset\u2019s site.'),
 ('Any role at the site.', 'Any role at the site.'),
 ('An alert moves from raised to acknowledged to resolved, or from raised to auto-cleared when the reading recovers. A work order moves from open to in_progress to done.', 'An alert moves from raised to acknowledged to resolved, or from raised to auto_cleared when the reading recovers. An incident moves from open to in_repair to closed. A maintenance work order moves from open to in_progress to done.'),
 ('Open, in progress or done.', 'open, in_progress or done.'),
 ('Raised by a rule. Acknowledged by a person, then resolved. Repeated alerts are grouped.', 'Raised by a rule. State is raised, acknowledged, resolved or auto_cleared. Repeated alerts are grouped.'),
 ('A leak, outage or failure. Links to the alerts and work orders that follow.', 'A leak, outage or failure. Status is open, in_repair or closed. Links to the alerts and work orders that follow.')])
X[s]['states'] = 'Alert: raised, acknowledged, resolved, auto_cleared. Incident: open, in_repair, closed. Maintenance work order: open, in_progress, done. Sensor: online, stale, offline. A stale sensor is shown as unknown, never as its last value.'
X[s]['apinotes'] = dict(auth='Devices use individual credentials. People use OIDC with site-scoped roles: Farm hand, Site manager, Operations lead, Technician. Every query is limited to the user\u2019s sites.',
 validation='All required checks must be answered. client_id is a UUID generated on the device. Readings carry a sensor ID, value, unit and the sensor\u2019s own timestamp. Values outside the sensor\u2019s range are stored and flagged, not dropped.',
 errors=[('400', 'unit_mismatch', 'The unit does not match the sensor configuration.'), ('404', 'unknown_sensor', 'The sensor is not registered.'), ('409', 'already_acknowledged', 'Someone else acknowledged this alert.'), ('422', 'missing_required_checks', 'A required inspection check was not answered.')])
D[s]['api'] = [('GET', '/v1/sites/{id}/readings', 'Read sensor values for a site, with flagged gaps.'), ('POST', '/v1/alerts/{id}/acknowledge', 'Acknowledge an alert.'), ('POST', '/v1/inspections', 'Submit a field inspection.'), ('GET', '/v1/sites/{id}/usage', 'Water and energy use.')]
ex(s, 'POST /v1/inspections', {'asset_id': 'ast_204', 'client_id': '5f0e8c1a-2b7d-4c3e-9a10-6d2f4b8e7a11', 'items': [{'check_id': 'chk_pressure', 'result': 'fail'}, {'check_id': 'chk_seals', 'result': 'pass'}], 'photo_refs': ['ph_9921']}, {'inspection_id': 'ins_3302', 'work_order_id': 'wo_118'})

# ---- text leftovers found in review
fix('security-digital-trust-platform', [('Open, contained, resolved or false positive. Resolving a high-severity case needs a Security lead.', 'Open, triaged, contained, resolved or false_positive. Resolving a high-severity case needs a Security lead.')])
fix('healthcare-administration-platform', [('Reception, practitioners and billing see different fields.', 'Receptionists, practitioners and practice managers see different fields.')])
fix('ai-automation-platform', [('An administrator can requeue it.', 'A Workflow admin can requeue it.')])

# ---- fintech precision pass
s = 'fintech-payment-platform'
def setf(slug, ent, fn):
    E3[slug]['ents'] = [(n, fn(f) if n == ent else f, r, c, rw) for n, f, r, c, rw in E3[slug]['ents']]
setf(s, 'Payment', lambda f: ['id PK', 'invoice_id FK (nullable)', 'kind', 'refund_of FK (nullable)', 'method', 'amount_cents', 'status'])
setf(s, 'Invoice', lambda f: ['id PK', 'merchant_id FK', 'number UNIQUE', 'total_cents', 'status'])
setf(s, 'Settlement', lambda f: ['id PK', 'merchant_id FK', 'period', 'total_cents', 'paid_at'])
setf(s, 'Journal', lambda f: ['id PK', 'payment_id FK (nullable)', 'posted_at', 'reverses FK (nullable)'])
setf(s, 'JournalLine', lambda f: ['id PK', 'journal_id FK', 'account_id FK', 'debit_cents', 'credit_cents'])
setf(s, 'Transaction', lambda f: ['id PK', 'settlement_id FK', 'reference UNIQUE', 'amount_cents', 'state'])
setf(s, 'Reconciliation', lambda f: ['id PK', 'bank_line_ref UNIQUE', 'journal_id FK', 'variance_cents', 'state'])
fix(s, [('Matched, variance or exception. A variance needs an owner and a reason.', 'unmatched, matched, variance or resolved. A variance needs an owner and a reason. bank_line_ref identifies a line in the imported statement.'),
 ('Amount is a fixed-point integer in cents.', 'Amounts are integer cents. A refund is a Payment of kind refund that points to the original through refund_of.'),
 ('refund_id', 'refund_payment_id'), ('The refund.', 'The refund, recorded as a Payment of kind refund.'),
 ('bank_line_id', 'bank_line_ref'), ('Each bank line can be matched once.', 'Each statement line can be matched once.'),
 ('reconciliation_id', 'reconciliation_id'),
 ('Amount difference in cents, or 0.', 'Difference in cents, or 0.')])
D[s]['ex'] = ('POST /v1/payments/pay_20418/refunds  (Idempotency-Key: e52d\u2026)', {'amount': 76040, 'reason': 'Returned goods'}, {'refund_payment_id': 'pay_20431', 'journal_id': 'jrn_90419', 'status': 'settled'})
X[s]['boundary'] = 'Operations analysts see payments and can match. Only Finance controllers can post adjustments or approve large refunds. Only Risk officers change merchant limits. Card data never enters the platform.'
X[s]['apinotes']['validation'] = 'Amounts are integer cents with the currency stored alongside. A refund cannot exceed the settled amount minus earlier refunds. An Idempotency-Key header is required on every client POST. The gateway webhook has no such header and is deduplicated on the gateway reference. A statement line can be matched once.'
X[s]['apinotes']['auth'] = 'Webhooks: signature verification and a source allow-list, with mutual TLS where the gateway supports it. Staff use OIDC with MFA. Scopes: payments:read, payments:refund, ledger:match, ledger:adjust. Roles: Operations analyst, Finance controller, Risk officer, Auditor.'
D[s]['security'] = [t.replace('which keeps the platform out of card-data scope.', 'which is intended to keep the platform out of card-data scope. That position must be confirmed with the gateway and a qualified assessor.') for t in D[s]['security']]
# agriculture: client_id on Inspection
setf('agriculture-energy-infrastructure-platform', 'Inspection', lambda f: ['id PK', 'asset_id FK', 'client_id UNIQUE', 'checklist', 'result', 'photo_ref'])

# ---- healthcare role clarity
s = 'healthcare-administration-platform'
D[s]['roles'] = [(r, ([v[0], v[1], v[2], (1 if r == 'Practitioner' else 0), v[4]])) for r, v in D[s]['roles']]
D[s]['rolenote'] = 'Receptionists and practice managers open administrative fields only. Clinical fields need a treating role (Practitioner or Nurse practitioner) and current consent. Restricted notes are limited to Practitioners.'
setf(s, 'Patient', lambda f: f + ['guardian_contact_enc (nullable)'])
D['business-intelligence-platform']['rolenote'] = 'Row-level filters by region and business unit apply to every role, including Administrator.'
D['security-digital-trust-platform']['rolenote'] = 'Every action by every role is written to the audit log. Analysts can request but not perform sensitive response actions.'
D['fintech-payment-platform']['rolenote'] = 'The person who raises a refund or adjustment cannot approve it, whatever their role.'

# ---- review pass 2: contradictions found by reading the generated text
def rep_list(lst, a, b):
    out = [t.replace(a, b) for t in lst]; assert out != lst, a; return out
def wf_label(slug, old, new):
    nodes = X[slug]['wf']['nodes']; hit = False; out = []
    for n in nodes:
        if n[1] == old: n = (n[0], new) + tuple(n[2:]); hit = True
        out.append(n)
    assert hit, (slug, old); X[slug]['wf']['nodes'] = out

s = 'security-digital-trust-platform'
D[s]['flow'] = rep_list(D[s]['flow'], 'Case closed with notes', 'Case resolved with notes')
X[s]['tests5'] = [(a, b.replace('Alert to contained to closed', 'Alert to contained to resolved')) for a, b in X[s]['tests5']]
wf_label(s, 'Close as benign', 'Mark false positive')

s = 'erp-operations-platform'
X[s]['tests5'] = [(a, b.replace('Requisition through to paid, including a partial receipt.', 'Requisition through approval, order, a partial then a full receipt, and the invoice match result passed to accounting.')) for a, b in X[s]['tests5']]
wf_label(s, 'Pay', 'Release for payment')
X[s]['states'] += ' Invoice matching and payment run in the accounting package; this platform records the three-way match result and releases the order for payment.'

s = 'industrial-supply-chain-platform'
fix(s, [('starting work on equipment that is out of service without a lock-out record.', 'starting work on an asset marked out_of_service without a Superintendent\u2019s override.'),
 ('State changes, lock-outs, sign-offs and stock adjustments', 'State changes, overrides, sign-offs and stock adjustments'),
 ('Checklist results are stored per item. A failed item can raise a work order.', 'Checklist results are stored per item. A failed item can raise a work order. Statutory inspection records cannot be edited, only superseded by a new inspection.')])
D[s]['limits'] = D[s]['limits'] + ['Fleet and logistics are described at product level only; the reference data model has no vehicle or shipment entities.']

s = 'fintech-payment-platform'
wf_label(s, 'Controller reviews', 'Finance controller reviews')
D[s]['ex'] = (D[s]['ex'][0], D[s]['ex'][1], dict(D[s]['ex'][2], environment='test'))

s = 'healthcare-administration-platform'
X[s]['tests5'] = [(a, b.replace('Appointments across daylight-free month ends, children with guardian consent.', 'Appointments at month and year ends, slots at opening and closing times, and children with guardian consent.')) for a, b in X[s]['tests5']]
D[s]['limits'] = [t.replace('Clinical records are out of scope.', 'Clinical content, coding and decision support are out of scope. Clinical documents appear in the model only as protected stored references.') for t in D[s]['limits']]
X[s]['deploy'] = X[s]['deploy'].replace('hosted in a South African region with', 'hosted in a South African region, subject to confirming the client\u2019s residency obligations, with')
D[s]['security'] = rep_list(D[s]['security'], 'and handled under POPIA.', 'and handled with POPIA in mind. A review by a qualified adviser is needed before any real use.')

s = 'agriculture-energy-infrastructure-platform'
fix(s, [('Shutting down a pump or switching a supply needs an Operations lead\u2019s confirmation. Setting alert thresholds needs an Operations lead.', 'Setting alert thresholds needs an Operations lead. The platform does not control equipment, so any shutdown is done on site by a person and recorded afterwards.')])
D[s]['limits'] = D[s]['limits'] + ['Crop and production tracking is described at product level only; the reference data model covers sites, assets, sensors, resource use, inspections and alerts.']

# ---- Phase 5.2: line-by-line review fixes (all eight documents read in full)
import json as _json
MISSES = []
def fixall(slug, pairs):
    for a, b in pairs:
        hit = False
        for store in (D, X, E3):
            if slug in store:
                j = _json.dumps(store[slug], ensure_ascii=False)
                if a in j:
                    store[slug] = _json.loads(j.replace(a, b)); hit = True
        if not hit: MISSES.append((slug, a[:90]))
Q = '\u2019'

fixall('ai-automation-platform', [
 ('Items stuck in extracting for over 15 minutes', 'Items stuck in received for over 15 minutes'),
 ('A reviewer cannot approve their own correction.', 'Above the approval limit, a reviewer cannot approve their own correction; an Approver decides.'),
 ('The decider must not be the author of a correction in this execution.', 'Above the approval limit, the decider must not be the author of a correction in this execution.'),
 ('The caller may not decide on this document, or authored a correction in this execution.', 'The caller may not decide on this document, or authored a correction in this execution above the approval limit.'),
 ('A decision writes to the database and the audit log in one transaction.', 'A decision and its audit event commit in one PostgreSQL transaction, because the audit log is a table in the same database.'),
])
fixall('erp-operations-platform', [
 ('Storeman for the receiving site.', 'Storeman or Procurement officer for the receiving site.'),
 ('Required when any quantity differs from the order.', 'Required when any line exceeds the outstanding quantity plus tolerance.'),
 ('Receiving more than ordered needs a reason.', 'Receiving more than the outstanding quantity plus tolerance needs a reason. The delivery note is unique per supplier.'),
 ('Created only from an approved requisition. Lines are copied, then locked.', 'Created only from an approved requisition. Lines are copied, then locked. invoice_match (pending, matched or disputed) holds the result received from the accounting package. version supports optimistic concurrency.'),
 ('Reporting store', 'Reporting replica'),
])
fixall('security-digital-trust-platform', [
 ('isolate_account, revoke_sessions, require_mfa or disable_identity. Required.', 'isolate_device, revoke_sessions, require_password_reset or disable_identity. Required.'),
 ('Disabling an identity or isolating a privileged account needs a second person with the Security lead role.', 'Disabling an identity, or isolating a device of a privileged account, needs a second person with the Security lead role.'),
 ('Disabling an identity or isolating a privileged account needs a second approver who is a Security lead.', 'Disabling an identity, or isolating a device of a privileged account, needs a second approver who is a Security lead.'),
 ('Isolating an account needs approval for sensitive types.', 'Disabling an identity, or isolating a device of a privileged account, needs approval.'),
 ('Must belong to the same tenant as the investigation.', 'Must belong to the same tenant as the investigation. isolate_device applies to every device registered to that identity.'),
 ('Analysts can request but not perform sensitive response actions.', 'Analysts cannot request response actions; they hand the case to a Responder.'),
 ('Append-only, time-partitioned. Raw payload kept separately from the normalised row.', 'Append-only, time-partitioned. Raw payload kept separately from the normalised row. The primary key includes at because the table is partitioned by day. investigation_id is set when correlation groups the event into a case.'),
])
fixall('business-intelligence-platform', [
 ('302.0', '301.9'),
 ('A load moves from scheduled to running to validated to published, or to failed. A dataset version is draft, checked, then published.', 'A load moves from scheduled to running to validated, or to failed. Publication applies to the dataset version: draft, checked, then published.'),
 ('The dataset is older than its schedule. Returned with a warning header when stale reads are allowed.', 'The dataset is older than its schedule and stale reads are not allowed. Where stale reads are allowed, the response is 200 with a stale flag and a warning header.'),
 ('Pinned to a dataset version, so a past report can be reproduced.', 'Pinned to a dataset version, so a past report can be reproduced. metric_ids lists the metrics used; a full design would normalise it into a join table.'),
])
fixall('industrial-supply-chain-platform', [
 ('Tag is unique per site. Status follows the work orders.', 'A tagged component of an asset. The pair (site_id, tag) is unique. Status follows its work orders; the asset state is rolled up from its equipment by rule.'),
 ('Parts used are recorded against it.', 'Hours and parts used are recorded in work-order lines (not shown). One work order per failed inspection item.'),
 ('Checklist results are stored per item.', 'Checklist results are stored per item. Safety-related inspections also need a countersignature.'),
 ('Issuing the part would take stock below zero.', 'Recording the parts used would take stock below zero.'),
])
D['industrial-supply-chain-platform']['api'] = list(D['industrial-supply-chain-platform']['api']) + [['PATCH', '/v1/work-orders/{id}', 'Change status. Completion needs hours and the parts used.']]
D['industrial-supply-chain-platform']['rolenote'] = 'Contractors are external users with no row above. They can read and update only the work orders assigned to them, within their site.'
fixall('agriculture-energy-infrastructure-platform', [
 ('A silent sensor or gateway raises its own alert after a set period.', 'A silent sensor or gateway raises its own alert after a set period. An alert not acknowledged within 30 minutes is escalated to the Operations lead.'),
 ('Links to the alerts and work orders that follow.', 'Alerts and work orders reference it through incident_id.'),
 ('Created from an inspection or an alert.', 'Created from an inspection or an incident.'),
])

def fields(slug, ent, new):
    for e in E3[slug]['ents']:
        if e[0] == ent:
            e[1] = new; return
    MISSES.append((slug, 'entity ' + ent))
fields('erp-operations-platform', 'PurchaseOrder', ['id PK','supplier_id FK','requisition_id FK','status','invoice_match','version','total'])
fields('erp-operations-platform', 'GoodsReceipt', ['id PK','po_id FK','received_by','received_at','delivery_note','variance'])
fields('security-digital-trust-platform', 'SecurityEvent', ['id PK','at (part of PK)','tenant_id FK','identity_id','device_id','investigation_id FK','kind'])
fields('security-digital-trust-platform', 'Investigation', ['id PK','tenant_id FK','owner_id','status','severity'])
fields('security-digital-trust-platform', 'ResponseAction', ['id PK','investigation_id FK','identity_id FK','type','status','requested_by','approved_by'])
fields('business-intelligence-platform', 'Forecast', ['id PK','metric_id FK','scenario_id FK','method','horizon','range'])
fields('industrial-supply-chain-platform', 'Equipment', ['id PK','asset_id FK','site_id FK','tag','status','hours'])
fields('industrial-supply-chain-platform', 'WorkOrder', ['id PK','equipment_id FK','inspection_id FK','type','status','priority'])
fields('industrial-supply-chain-platform', 'Inspection', ['id PK','equipment_id FK','checklist','result','signed_by','at'])
fields('agriculture-energy-infrastructure-platform', 'Alert', ['id PK','reading_id FK','incident_id FK','rule','level','state'])
fields('agriculture-energy-infrastructure-platform', 'MaintenanceWorkOrder', ['id PK','asset_id FK','incident_id FK','status','due','assigned_to'])
assert not MISSES, MISSES
