# Lead Tuition

### **Home Tutoring & Educational Management System**

Lead Tuition is an enterprise-grade, full-cycle private educational management and lead-conversion platform designed specifically for home-tutoring agencies. It digitizes the entire lifecycle of private education: from inbound student lead capture and tutor job recruitment to student-teacher matching, home visit GPS navigation, digital fee receipt generation with scannable QR verification, and real-time multi-role communication.

Traditional private tutoring agencies face immense operational overhead with scattered leads across messy phone calls and WhatsApp chats, manual tutor matching, unverified paper receipts prone to loss or tampering, and fragmented communications leading to missed updates and scheduling friction. Lead Tuition solves these challenges by providing a unified, secure web ecosystem tailored for tutoring companies, academic consultancies, and private tutoring networks.

---

## System Architecture & How It Works

Instead of disjointed spreadsheets and communication tools, Lead Tuition unifies every stakeholder into dedicated, role-based workflows backed by automated pipelines.

### Inbound Funnel & Student Lead Ingestion
Parents submit student details including grade, subjects, visit timing, doorstep street address, and live GPS map pin with instant client-side domain verification, disposable email blacklisting, and regex telephone formatting. Prospective tutors apply through dedicated career forms with qualifications, subject expertise, and resume uploads. Backed by Python's smtplib and MIME engine, the system dispatches branded confirmation emails to parents and instant alert digests to academic coordinators.

### Admin Dispatch & Automated Conversion
Centralized pipeline where administrators monitor leads through active status stages (Pending, Contacted, Converted, Archived). Converting a lead with one click automatically creates a hashed parent user account and generates sibling/child profile records. Academic coordinators pair qualified instructors directly to children with custom fee structures, frequency, and scheduling notes.

### Parent Portal & Family Command Center
Parents manage multiple learners under a single household account, review assigned tutor qualifications, update doorstep GPS coordinates for easy navigation, and track complete financial history with one-click viewing of digital fee vouchers and PDF-ready receipts.

### Teacher Dashboard & Turn-by-Turn GPS
Assigned instructors view active student rosters, household addresses, parent contact numbers, and subject curricula. With one tap, tutors launch turn-by-turn Google Maps navigation directly to the student's doorstep. Instructors also submit date-ranged leave requests with live approval tracking.

### High-Efficiency Real-Time Messaging
Role-aware instant messaging connecting Admin, Teacher, and Parent. The chat engine implements conditional HTTP caching with in-memory ETags and last-modified timestamps, drastically reducing database read operations while maintaining real-time responsiveness in serverless runtimes.

### Digital Receipts & QR Verification Engine
Each payment generates a unique, tamper-proof cryptographic receipt token and sequential receipt number. Embedded scannable QR codes allow parents, administrators, or auditors to publicly verify payment authenticity, student name, and billing details without requiring a portal login.

---

## Key Technical Innovations

* ⚡ Dual-Engine Persistence: Seamlessly runs on MongoDB Atlas with atomic sequence generators or PostgreSQL via psycopg2.
* ⚡ Serverless-Ready WSGI: Custom VercelPathFixMiddleware dynamically normalizes path rewrites and handles reverse-proxy HTTPS headers (ProxyFix) for zero-cold-start deployment on Vercel.
* ⚡ Media Cloud Integration: Automatic Cloudinary integration for persistent profile photos, cropper exports, and resume PDFs when running on ephemeral/read-only serverless filesystems.
* ⚡ Anti-Spam & Multi-Layer Validation: Multi-layer defensive security including honeypot inputs, blacklisted throwaway email domains, and rate-limiting safeguards.
* ⚡ Low-Footprint Polling Cache: In-memory timestamp and ETag cache layer prevents database connection thrashing and protects database quotas under heavy chat polling.
* ⚡ Dynamic QR Verification Engine: Cryptographic payment verification token and QR code generator using Pillow and qrcode.

---

## Core Technology Stack

* 🐍 Backend: Python 3.9+, Flask, Werkzeug, Gunicorn
* 🗄️ Databases: MongoDB Atlas (pymongo, certifi) & PostgreSQL (psycopg2)
* 📄 Document & QR Processing: Pillow, QRCode, Cloudinary Python SDK
* 📧 Email Delivery: Python smtplib, MIME engine with TLS
* 🎨 Frontend: Vanilla HTML5, Semantic CSS3, Glassmorphism, FontAwesome 6, Vanilla JS & Geolocation API
* ☁️ Deployment & Cloud: Vercel Serverless Functions, GitHub Actions

---

## Why Lead Tuition?

Lead Tuition transforms traditional private tutoring operations into a modern, automated digital enterprise. By eliminating lost paper receipts, streamlining instructor-student matching, and providing tamper-proof QR payment verification, it delivers trust, operational efficiency, and a world-class educational experience to parents, teachers, and agency coordinators.
