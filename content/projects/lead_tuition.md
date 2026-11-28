# Lead Tuition

Lead Tuition is a full-cycle operations and lead-management web application built for a private home-tutoring agency ([leadhometuition.com](https://leadhometuition.com/)). It replaces manual phone logs, scattered WhatsApp threads, and paper receipts with dedicated workflows for parents, tutors, and coordinators.

---

## Architecture & Workflows

### Inbound Student & Tutor Forms
Parents submit student grade, subjects, preferred timings, street address, and a GPS pin. Forms enforce client-side domain checks, disposable-email blocking, and phone regex validation. Prospective tutors submit qualifications, subjects, and resume PDFs. Python's `smtplib` and MIME engine send confirmation emails to parents and coordinator alerts.

### Admin Dispatch & Conversion
Coordinators track leads through `Pending`, `Contacted`, `Converted`, and `Archived` stages. Converting a lead creates a hashed parent account and child profile records, then links matched tutors with fee and schedule terms.

### Parent Portal
Parents manage multiple children under one household account, inspect assigned tutor profiles, update home GPS coordinates, and view digital fee vouchers and PDF-ready receipts.

### Teacher Dashboard & GPS Directions
Tutors view active student assignments, parent contacts, and schedules, launch turn-by-turn Google Maps directions directly to the student's address, and submit date-ranged leave requests.

### Conditional-Cached Messaging
Role-aware messaging between Admin, Teacher, and Parent uses HTTP conditional caching with in-memory ETags and `Last-Modified` timestamps to keep polling responsive while cutting database reads in serverless deployments.

### QR-Verified Fee Receipts
Each payment produces a sequential receipt number and a cryptographic verification token embedded in a scannable QR code so parents or auditors can verify authenticity without logging in.

---

## Technical Details

* **Dual Persistence:** Supports MongoDB Atlas (`pymongo`, `certifi`) with atomic sequence counters and PostgreSQL (`psycopg2`).
* **Serverless WSGI:** Custom `VercelPathFixMiddleware` normalizes path rewrites and `ProxyFix` headers for Vercel Serverless Functions.
* **Media Storage:** Cloudinary integration stores profile images, cropped photos, and resume PDFs off ephemeral serverless filesystems.
* **Spam Protection:** Honeypot fields, disposable email domain blacklists, and rate limiting.
* **Receipt Generation:** `Pillow` and `qrcode` for dynamic QR payment receipts.

---

## Tech Stack

* **Backend:** Python 3.9+, Flask, Werkzeug, Gunicorn
* **Databases:** MongoDB Atlas, PostgreSQL
* **Media & Mail:** Cloudinary SDK, Pillow, QRCode, `smtplib`
* **Frontend:** HTML5, CSS3, Vanilla JavaScript, Geolocation API
* **Hosting:** Vercel Serverless Functions, GitHub Actions
