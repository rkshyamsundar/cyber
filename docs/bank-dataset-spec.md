# Bank Helpline Dataset Specification

## Overview

This document defines the schema and import contract for the bank helpline dataset used in the Kavach Scam Shield application. The dataset provides 24/7 helpline numbers for banks so users can report scams and get assistance.

The placeholder dataset is at `frontend/src/data/bankHelplines.placeholder.json`. When the backend is connected, data is served via `GET /api/banks/helplines`.

---

## Schema

Each entry in the dataset is a JSON object with the following fields:

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Unique identifier for the bank (lowercase, no spaces). |
| `name` | `string` | Official bank name. |
| `aliases` | `string[]` | Alternative names or abbreviations (e.g. `["SBI", "State Bank"]`). |
| `category` | `string` | Category of institution. One of: `public`, `private`, `small_finance`, `payments`, `upi_app`, `other`. |
| `helpline_247` | `string \| null` | 24-hour helpline number. May be `null` if data not yet connected. |
| `alt_numbers` | `string[]` | Additional helpline numbers (up to 3). |
| `fraud_email` | `string \| null` | Reported fraud email address, or `null`. |
| `source_url` | `string \| null` | URL where the data was sourced from, or `null`. |
| `last_verified` | `string \| null` | ISO date string (`YYYY-MM-DD`) when the entry was last verified, or `null`. |
| `needs_verification` | `boolean` | `true` if the entry needs verification by the project owner. |

### Number format rules

- Digits, spaces, and hyphens are allowed.
- Optional leading `+91` (Indian country code) or leading `1800` style toll-free numbers.
- Maximum 3 numbers per bank (one main `helpline_247`, up to 2 in `alt_numbers`).
- When `helpline_247` is `null`, the UI shows the friendly fallback state and the "Call" button is disabled.
- Example valid formats: `1800-123-4567`, `+91 12345 67890`, `1800 123 4567`, `0120-2345678`.

### How aliases work

- Aliases are alternative names used for fuzzy matching in the search/type-ahead UI.
- Each alias token is matched independently against the user's input.
- Case-insensitive matching.
- Example: For "State Bank of India" with aliases `["SBI"]`, typing "SBI" or "sbi" selects the bank.

---

## Accepted Formats

### JSON

A JSON array of bank objects conforming to the schema above. Example:

```json
[
  {
    "id": "state-bank-of-india",
    "name": "State Bank of India",
    "aliases": ["SBI"],
    "category": "public",
    "helpline_247": "1800-11-2211",
    "alt_numbers": ["1800-425-1661"],
    "fraud_email": null,
    "source_url": "https://sbi.co.in",
    "last_verified": "2024-01-15",
    "needs_verification": false
  }
]
```

### CSV

Comma-separated values with the following column order (header row required):

```
id,name,aliases,category,helpline_247,alt_numbers,fraud_email,source_url,last_verified,needs_verification
```

- `aliases` are semicolon-separated within a single cell.
- `alt_numbers` are pipe-separated within a single cell.
- `needs_verification` is `true` or `false`.

Example CSV row:

```
state-bank-of-india,State Bank of India,SBI,public,1800-11-2211,1800-425-1661,,https://sbi.co.in,2024-01-15,false
```

---

## Validation Script

A Node.js script is provided to validate bank dataset files against the schema. It reports the following issues:

- **Duplicate ids** — two or more entries with the same `id`.
- **Empty names** — `name` field is blank or missing.
- **Malformed numbers** — `helpline_247` or `alt_numbers` contain characters other than digits, spaces, hyphens, `+91`, or `1800` prefixes; or numbers do not match the expected format.
- **Missing `source_url` or `last_verified`** — either field is `null` or missing when `needs_verification` is `true`.
- **Entries still marked `needs_verification`** — any entry with `needs_verification: true` is flagged so the project owner can review and set it to `false` once data is confirmed.

### Usage

```bash
node scripts/validateBankData.js <file>
```

Where `<file>` is a path to a JSON or CSV file containing the bank dataset.

### Example output

```
Validation report for: sample-data.json

✅ 8 entries valid
❌ Duplicate ids: Punjab National Bank (id: pnb), Punjab National Bank (id: pnb)
❌ Empty name: entry with id "blank-bank"
❌ Malformed number: helpline_247 "abc-def-ghij" for id "bad-bank"
❌ Missing source_url: entry with id "no-source" still has needs_verification: true
❌ Missing last_verified: entry with id "no-date" still has needs_verification: true
⚠️  3 entries still marked needs_verification: review and set to false when confirmed
```

---

## Import Checklist (for project owner)

- [ ] Place real dataset JSON file at `frontend/src/data/bankHelplines.json` (or replace the placeholder).
- [ ] Set `VITE_USE_MOCK=false` and ensure `GET /api/banks/helplines` returns the dataset.
- [ ] Run `node scripts/validateBankData.js frontend/src/data/bankHelplines.json` — fix any reported issues.
- [ ] Set `needs_verification: false` for all entries after verification.
- [ ] Deploy and verify Call buttons work with real numbers.