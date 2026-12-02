# Digital Correspondence Management System (DCMS)

A modern, responsive **Digital Correspondence Management System (DCMS)** built for **National Engineering Services Pakistan (Pvt.) Limited (NESPAK) — Islamabad Office** to manage incoming and outgoing official correspondence, dispatch numbers, document archiving, multi-attachment tracking, and A4 print-ready dossiers.

**Live Demo:** [https://dcms-sepia.vercel.app](https://dcms-sepia.vercel.app)

---

## Key Features

- **Modern Split-Screen Login (`login.html`):** Clean branded portal with password visibility toggle and seamless static/PHP routing.
- **Executive Dashboard (`PM/dashboard.html`):** Live correspondence overview with paginated **Recent Correspondence** (32+ records), quick navigation cards, and instant document previews.
- **Correspondence Record Details (`PM/view_document.html`):**
  - Clean DCMS letterhead (`Islamabad Office`) with `Document Type`, `Reference Number`, `Job No.`, and `Issue Date`.
  - Visual `Document From` &rarr; `Document To` routing card with `From Place`, `To Place`, and `Incoming` / `Outgoing` direction pill.
  - Full `Subject`, `Sub-Subject`, `Keywords / Correspondence Text`, `Contracts Documents`, and prominent **Official PDF Document** viewer link.
  - **Attached Images Information** table with thumbnails, `Sort ID`, and high-resolution screen previews.
  - **1-Page A4 Print Dossier (`Ctrl + P`):** Automatically hides web navigation, buttons, and heavy image previews while printing a clean, executive-ready correspondence summary with attached file references.
- **Add & Edit Documents (`PM/add_document.html`, `PM/edit_document.html`):** Full metadata forms with live draft summary slip, multi-image upload dropzone, and optional multi-page PDF attachment support.
- **Search & Reports (`PM/view_search.html`, `PM/view_all_documents.html`, `PM/view_incoming_documents.html`, `PM/view_dispatch_report.html`):** Filter correspondence by Reference No., Job No., Delivery Direction, Section/Discipline, Project Manager, or Keyword.
- **Admin Module (`admin/`):** Manage Jobs (`add_job.html`, `view_jobs.html`) and Users (`add_user.html`, `view_users.html`).

---

## Project Structure

```text
DMS2/
├── index.html                    # Entry redirect to login.html
├── login.html                    # Branded DCMS login portal
├── login_process.php             # Local PHP login handler
├── vercel.json                   # Vercel static deployment config
├── assets/
│   ├── css/main.css              # Unified UI & A4 @media print stylesheet
│   └── js/
│       ├── app.js                # Navigation, form previews & UI helpers
│       └── mock_records.js       # 32 realistic correspondence records
├── PM/
│   ├── dashboard.html            # Project Manager workspace & recent table
│   ├── add_document.html         # Register new correspondence
│   ├── edit_document.html        # Edit metadata, replace PDF & attachments
│   ├── view_document.html        # Dossier view & A4 print layout
│   ├── view_search.html          # Multi-criteria archive search
│   ├── view_all_documents.html   # Outgoing correspondence report
│   ├── view_incoming_documents.html # Incoming correspondence list
│   ├── view_Dispatch_number.html # Generate dispatch numbers
│   ├── view_dispatch_report.html # Dispatch reports & filtering
│   ├── restore_documents.html    # Deleted correspondence recovery
│   ├── profile.html              # User profile & settings
│   └── update_document.php       # Local PHP update & file upload handler
├── admin/                        # Job & user management screens
├── images/                       # Branded visuals & sample attachments
└── DBDocs/                       # Attached PDF correspondence files
```

---

## Running Locally

You can run the project locally using PHP's built-in development server:

```powershell
cd "C:\Users\pc planet\Desktop\DMS2"
php -S localhost:8000
```

Then open [http://localhost:8000](http://localhost:8000) in your browser.

---

## Deployment (Vercel)

This repository includes `vercel.json` and static fallback routing so it deploys directly on **Vercel** with **Framework Preset: Other** and no build command or environment variables required.

---

&copy; 2026 National Engineering Services Pakistan (Pvt.) Limited. All rights reserved.
