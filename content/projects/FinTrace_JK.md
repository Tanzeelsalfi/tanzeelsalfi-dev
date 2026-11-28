# FinTrace JK

FinTrace JK is a personal financial analytics tool built for J&K Bank customers. It parses static PDF bank statements into a local SQLite database with transaction search, category filters, and spending charts.

---

## Implemented Features

* Automatic extraction of transactions from multiple J&K Bank PDF statements
* Unified keyword search across months or years of statement history
* Filtering by date range, amount, transaction type, and category
* Monthly income vs. expense summaries and category breakdowns via Chart.js
* Custom notes, payment grouping, and CSV export
* Automatic indexing when new statement PDFs are added

---

## Tech Stack

* **Backend:** Python, Flask, PDF extraction
* **Database:** SQLite
* **Frontend:** HTML, CSS, JavaScript, Chart.js
