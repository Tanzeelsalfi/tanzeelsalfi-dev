# PinDNDL

PinDNDL is a bulk Pinterest archiver that takes a username or profile URL, collects public pin images concurrently, organizes them by account folder, and exports a ZIP archive.

---

## How It Works

* **Profile Discovery:** Scans a Pinterest username or profile URL to collect public pin image URLs without manual clicking.
* **Concurrent Downloads:** Pulls multiple original-resolution images in parallel to cut down download times on large collections.
* **Live Progress:** Tracks scanned pins, completed downloads, skipped items, and failures in real time.
* **Folder & ZIP Export:** Sorts saved images into per-account directories and packages the collection into a single downloadable ZIP file.

---

## Tech Stack

* **Backend:** Automated scraping, concurrent download worker pool, ZIP packaging
* **Frontend:** Browser status and download interface
