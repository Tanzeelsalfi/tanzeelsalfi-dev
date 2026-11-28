# VeriLens AI

VeriLens AI is a browser-based image forensics utility that checks uploaded photographs for signs of editing, cloning, filter passes, metadata stripping, or synthetic generation.

---

## Analysis Checks

* **Manipulation & Cloning Inspection:** Scans pixel and compression artifacts for signs of compositing, object removal, or retouching.
* **Filter & Enhancement Detection:** Checks for sharpening, denoising, HDR processing, and color-grading passes.
* **File & Metadata Inspection:** Reads embedded file headers and structural characteristics to spot re-encoding or metadata tampering.
* **Batch Processing:** Accepts multiple uploaded images together and produces an authenticity breakdown per file.
* **Temporary Processing:** Uploaded files are deleted immediately after analysis completes.

---

## Tech Stack

* **Analysis:** Computer vision / forensic artifact checks
* **Processing:** Batch server-side pipeline with temporary storage cleanup
