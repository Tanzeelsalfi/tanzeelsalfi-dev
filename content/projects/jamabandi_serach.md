# ZameenIQ JK

ZameenIQ JK is a document extraction and search application built for Jammu & Kashmir Jamabandi land records. It turns multi-page government PDF records into a structured, searchable local database.

---

## Problem

Jamabandi records are published as large PDF files that are slow to browse page-by-page. Looking up specific landholders, plot numbers, or historical mutations manually takes a long time and cannot be queried across records easily.

---

## How It Works

### Automated Jamabandi Retrieval
Handles portal requests and authentication steps to fetch Jamabandi PDF files cleanly.

### Structured PDF Extraction
Parses complex tables and multilingual text from Jamabandi documents into normalized database fields rather than leaving them trapped in raw PDF pages.

### Multi-Field Search
Once indexed, records can be queried immediately by:

* Owner name
* Khasra number
* Khata number
* Khewat number
* Cultivator name
* Land type and mutation notes

### Local Archive & Hierarchy View
Processed records are cached in a persistent local database so documents do not need to be re-parsed on subsequent searches. An ownership hierarchy view maps the relationship between Khewat, Khata, and Khasra entries, and records can be exported for offline use.

---

## Tech Stack

* **Processing:** Python PDF table extraction & text normalization
* **Storage & Search:** Persistent indexed database
* **UI:** Search filters, hierarchy visualization, offline export
