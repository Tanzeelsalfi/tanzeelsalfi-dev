# TruckLogs

TruckLogs is a material delivery and gate-entry logging system built for construction sites, quarries, and industrial yards to replace handwritten registers and prevent duplicate billing claims.

---

## How It Works

### Cryptographic QR Delivery Receipts
When a truck logs an entry and completes unloading, the backend generates a unique cryptographic receipt token encoded in a QR code. Each receipt verifies cleanly on scan and can only be claimed once, preventing forged or duplicated slips.

### Digital Entry & Load Register
Logs vehicle numbers, timestamps, supplier details, material types, and entry/exit status in a searchable database instead of paper books.

### Site Reporting
Provides daily summaries of incoming deliveries, truck turnaround times, and supplier totals for site managers and auditors.

---

## Tech Stack

* **Backend:** Python, Flask
* **Database:** SQLite
* **Verification:** Cryptographic token signing and QR code generation
