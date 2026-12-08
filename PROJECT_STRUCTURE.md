# DCMS — Digital Correspondence Management System (NESPAK)

Clean, modular folder structure for easy presentation and maintenance.

---

## 📁 Frontend vs. Mock Backend Organization (Handover Guide)

The repository keeps a flat web root so static hosting (Vercel) and local PHP (`localhost:8000`) work without path rewrites:

### 1. Frontend (UI Pages, Styles & Client Logic)
- `index.html`, `login.html`, `home.html` — Entry & Split-Screen Login
- `PM/` — Project Manager & Correspondence UI (`dashboard.html`, `view_Dispatch_number.html`, `add_document.html`, `edit_document.html`, `view_document.html`, `view_dispatch_report.html`, `view_incoming_documents.html`, `view_all_documents.html`, `view_search.html`, `restore_documents.html`, `profile.html`, `change_password.html`)
- `admin/` — Jobs & Users Directory UI (`add_job.html`, `view_jobs.html`, `add_user.html`, `view_users.html`)
- `assets/css/main.css` — Unified DCMS Emerald Design System & Responsive Grid
- `assets/js/app.js` — Client-side state (`localStorage` fallback), live verification/summary cards, GM gate, and API sync
- `images/` — Branded visuals & sample scans

### 2. Mock Backend & Storage (PHP Handlers + JSON Data)
- `api/get_dispatches.php` — JSON endpoint for saved dispatches & auto-increment dispatch numbers
- `data/dispatches.json`, `data/document_record.json` — Local JSON mock database files
- `login_process.php`, `save_document.php` — Root authentication & document registration PHP handlers
- `PM/save_dispatch.php` — Dispatch form PHP handler
- `admin/save_job.php`, `admin/save_user.php` — Job & user PHP handlers
- `uploads/`, `DBDocs/` — Uploaded attachments & sample documents

## 📁 Top-Level Directory Overview

```text
DMS2/
├── index.html                  # Entry point (redirects to login)
├── login.html                  # Main Split-Screen Login Page
├── home.html                   # Alternate Login Alias
├── login_process.php           # Authentication Handler
├── save_document.php           # Document Registration Backend
│
├── PM/                         # Project Manager & Correspondence Screens
│   ├── dashboard.html          # Main DCMS Dashboard (KPIs, 9 Quick Links, Paginated Recent Table)
│   ├── view_Dispatch_number.html # Official Diary / Dispatch No. Generator & GM Approval Gate
│   ├── add_document.html       # Register New Document (Incoming / Outgoing + Attachments)
│   ├── edit_document.html      # Edit Existing Correspondence
│   ├── view_document.html      # Executive Document Dossier & Attachment Preview
│   ├── view_dispatch_report.html # Dispatch Report (Filters, Presets, Print View)
│   ├── view_incoming_documents.html # Incoming Correspondence Report
│   ├── view_all_documents.html # Outgoing Correspondence / All Documents Report
│   ├── view_search.html        # Search Archives (Filters + View / Edit / Delete)
│   ├── restore_documents.html  # Trash & Recovery (Restore Deleted Documents)
│   ├── profile.html            # User Profile & Password Management
│   ├── change_password.html    # Password Update Screen
│   └── save_dispatch.php       # Dispatch Form Backend Handler
│
├── admin/                      # Jobs & System User Administration
│   ├── add_job.html            # Add New Project Job
│   ├── view_jobs.html          # View / Search Project Jobs Directory
│   ├── save_job.php            # Save Job Backend
│   ├── add_user.html           # Add New System User & Role
│   ├── view_users.html         # View / Search System Users Directory
│   └── save_user.php           # Save User Backend
│
├── api/                        # Backend JSON Endpoints
│   └── get_dispatches.php      # Fetches saved dispatches & next auto-increment number
│
├── assets/                     # Shared Frontend Resources
│   ├── css/main.css            # Unified DCMS Emerald Design System & Responsive Styles
│   └── js/app.js               # Shared UI Logic, GM Gate, Live Verification & API Sync
│
├── data/                       # Local JSON / File Data Storage
├── images/                     # Branded Visuals & Sample Scans
├── uploads/                    # Uploaded Scanned Images & PDFs
└── _legacy/                    # Archived Unused Legacy Assets (safe to ignore/delete)
```

---

## 🧭 Key User Flows (For Quick Explanation)

1. **Authentication (`login.html` → `PM/dashboard.html`)**:
   - Split-screen login page with zero scrolling, NESPAK DCMS visual on the right, and company copyright footer at bottom center.
2. **Dashboard (`PM/dashboard.html`)**:
   - Top KPI cards, 9 Quick Action cards arranged in 3×3 grid, and full-width **Recent Correspondence** table with row-limit selector (`5`, `10`, `25`, `50`, `All`), page numbers, and Minimize/Expand toggle.
3. **Dispatch & Document Lifecycle (`PM/`)**:
   - **Generate Dispatch No.** (`view_Dispatch_number.html`): Reserves `DCMS-2026-DISP-XXXX` with GM/Head approval check and live verification summary.
   - **Register New Document** (`add_document.html`): Logs incoming/outgoing correspondence with scanned images & PDFs.
   - **Search Archives** (`view_search.html`): Filter by Reference No., Job No., Delivery Direction, Section, or Keyword; supports View, Edit, and Delete.
   - **Restore Documents** (`restore_documents.html`): Recovers any deleted documents back into the registry.
4. **Directory Management (`admin/`)**:
   - Manage project jobs (`add_job.html`, `view_jobs.html`) and system users (`add_user.html`, `view_users.html`), with direct **Dashboard** navigation on every page.
