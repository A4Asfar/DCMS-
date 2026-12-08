/**
 * Shared Mock Correspondence Dataset (32 Realistic NESPAK DCMS Records)
 * Automatically populates Search Documents, Outgoing Report, and Incoming Documents
 * for both local PHP server and static Vercel deployment.
 */
(function () {
  // Sample documents below are always dated today, so the dashboard list is never empty
  const now = new Date();
  const TODAY = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map(n => String(n).padStart(2, '0')).join('-');

  const DCMS_RECORDS = [
    { ref: 'NESPAK/INFRA/2026/27', job: '1001', diary: 'D-432', sec: 'Civil', dir: 'Outgoing', type: 'Letter', date: TODAY, pm: 'Engr. Mukhtar Ahmad', from: 'Project Manager (NESPAK)', to: 'Ministry of Works, Islamabad', subject: 'Submission of Revised Work Schedule - Package 1' },
    { ref: 'NHA/ENG/2026/540', job: '1002', diary: 'D-433', sec: 'Highways', dir: 'Incoming', type: 'Memo', date: TODAY, pm: 'Engr. Salman Raza', from: 'National Highway Authority (NHA)', to: 'Head of Highway Section', subject: 'Site Visit Schedule for Pavement Inspection' },
    { ref: 'WASA/LHR/2026/512', job: '1003', diary: 'D-434', sec: 'Mechanical', dir: 'Incoming', type: 'Fax', date: TODAY, pm: 'Engr. Tariq Mahmood', from: 'WASA Engineering Wing, Lahore', to: 'Chief Mechanical Engineer', subject: 'Pump Delivery Confirmation' },
    { ref: 'NESPAK/JH/2026/130', job: '99', diary: 'D-435', sec: 'Electrical', dir: 'Outgoing', type: 'Email', date: TODAY, pm: 'Engr. Mukhtar Ahmad', from: 'Principal Electrical Engineer', to: 'IESCO Planning & Design', subject: 'Load Demand Clarification - Jinnah Hall' },
    { ref: '156/321/JZ/01/056', job: '99', diary: '546', sec: 'Civil', dir: 'Incoming', date: '2026-11-03', pm: 'Engr. Mukhtar Ahmad', from: 'Jahan zaib, RE', to: 'Salman Shahid', subject: 'Sludge Tank - Revised Drawing No. AR-02 (Rev.A) Jinnah Hall Islamabad' },
    { ref: 'NESPAK/INFRA/2026/01', job: '1001', diary: 'D-401', sec: 'Civil', dir: 'Outgoing', date: '2026-11-25', pm: 'Engr. Mukhtar Ahmad', from: 'Project Manager (NESPAK)', to: 'Ministry of Works, Islamabad', subject: 'Quarterly Project Progress Report - Section B Infrastructure Works' },
    { ref: 'GOV/WORKS/IN-992', job: '1002', diary: 'D-402', sec: 'Highways', dir: 'Incoming', date: '2026-11-25', pm: 'Engr. Salman Raza', from: 'Planning Commission, Islamabad', to: 'Highway Head, NESPAK', subject: 'Approval Notice for Revised Environmental Impact Assessment' },
    { ref: 'NESPAK/CONF/2026/09', job: '1003', diary: 'D-403', sec: 'Admin', dir: 'Outgoing', date: '2026-11-25', pm: 'Engr. Tariq Mahmood', from: 'General Manager (NESPAK)', to: 'Secretary, Ministry of Communications', subject: 'Tender Evaluation & Commercial Bid Summary for Contract PK-3', conf: true },
    { ref: 'NESPAK/ELEC/2026/44', job: '1001', diary: 'D-404', sec: 'Electrical', dir: 'Incoming', date: '2026-11-24', pm: 'Engr. Mukhtar Ahmad', from: 'WAPDA Authority, Lahore', to: 'Lead Electrical Engr', subject: 'Substation Grid Connection Approval Memo' },
    { ref: 'WAPDA/HYDRO/2026/88', job: '1003', diary: 'D-405', sec: 'Electrical', dir: 'Incoming', date: '2026-11-24', pm: 'Engr. Tariq Mahmood', from: 'WAPDA Procurement Wing, Lahore', to: 'Project Director, NESPAK', subject: 'Transmission Line Right-of-Way Clearance Guidelines' },
    { ref: 'NHA/ENG/2026/512', job: '1002', diary: 'D-406', sec: 'Highways', dir: 'Incoming', date: '2026-11-23', pm: 'Engr. Salman Raza', from: 'National Highway Authority (NHA)', to: 'Resident Engineer, Islamabad', subject: 'Environmental & Social Management Plan Compliance Query' },
    { ref: 'NESPAK/HWY/2026/18', job: '1002', diary: 'D-407', sec: 'Highways', dir: 'Outgoing', date: '2026-11-23', pm: 'Engr. Salman Raza', from: 'Head of Highway Section', to: 'Chief Engineer, NHA', subject: 'Contract Variation Notice & Technical Addendum No. 4' },
    { ref: 'MOF/DEV/2026/104', job: '1003', diary: 'D-408', sec: 'Admin', dir: 'Incoming', date: '2026-11-22', pm: 'Engr. Tariq Mahmood', from: 'Ministry of Finance, Islamabad', to: 'Accounts Officer, NESPAK', subject: 'Budgetary Release & Quarterly Disbursement Schedule', conf: true },
    { ref: 'NESPAK/WATER/2026/44', job: '1003', diary: 'D-409', sec: 'Mechanical', dir: 'Outgoing', date: '2026-11-22', pm: 'Engr. Tariq Mahmood', from: 'Chief Mechanical Engineer', to: 'CDA Water Directorate', subject: 'Pump Station Commissioning & Hydrostatic Test Protocol' },
    { ref: 'CDA/BLDG/2026/310', job: '99', diary: 'D-410', sec: 'Civil', dir: 'Incoming', date: '2026-11-21', pm: 'Engr. Mukhtar Ahmad', from: 'Directorate of Works, CDA', to: 'Jahan zaib, Resident Engineer', subject: 'Basement Waterproofing Membrane Inspection Clearance' },
    { ref: 'NESPAK/JH/2026/112', job: '99', diary: 'D-411', sec: 'Civil', dir: 'Outgoing', date: '2026-11-21', pm: 'Engr. Mukhtar Ahmad', from: 'Salman Shahid, PM', to: 'M/s ACES Designers, Islamabad', subject: 'Structural Reinforcement Shop Drawings Review - Pour 42' },
    { ref: 'NESPAK/MECH/2026/71', job: '1001', diary: 'D-412', sec: 'Mechanical', dir: 'Outgoing', date: '2026-11-20', pm: 'Engr. Mukhtar Ahmad', from: 'Lead HVAC Engineer', to: 'Project Director, Infrastructure', subject: 'Chiller Plant Ducting & Chilled Water Piping BoQ Revision' },
    { ref: 'FWO/SITE/2026/209', job: '1002', diary: 'D-413', sec: 'Highways', dir: 'Incoming', date: '2026-11-20', pm: 'Engr. Salman Raza', from: 'Frontier Works Organization (FWO)', to: 'Head of Highway Section', subject: 'Asphalt Wearing Course Mix Design & Marshall Stability Results' },
    { ref: 'NESPAK/ADM/2026/055', job: '1001', diary: 'D-414', sec: 'Admin', dir: 'Outgoing', date: '2026-11-19', pm: 'Engr. Mukhtar Ahmad', from: 'HR & Admin Manager, Islamabad', to: 'All Project Managers', subject: 'Updated SOP for Digital Correspondence Archiving (DCMS)', conf: true },
    { ref: 'IESCO/GRID/2026/618', job: '99', diary: 'D-415', sec: 'Electrical', dir: 'Incoming', date: '2026-11-19', pm: 'Engr. Mukhtar Ahmad', from: 'IESCO Planning & Design', to: 'Salman Shahid, PM', subject: '11kV Dual Feeder Connection Load Demand Notice - Jinnah Hall' },
    { ref: 'NESPAK/CIVIL/2026/83', job: '1001', diary: 'D-416', sec: 'Civil', dir: 'Outgoing', date: '2026-11-18', pm: 'Engr. Mukhtar Ahmad', from: 'Senior Structural Engineer', to: 'Resident Engineer, Package-1', subject: 'Core Test Compression Strength Report for Pier P-14' },
    { ref: 'PEDO/HYDRO/2026/19', job: '1003', diary: 'D-417', sec: 'Mechanical', dir: 'Incoming', date: '2026-11-18', pm: 'Engr. Tariq Mahmood', from: 'PEDO Technical Cell, Peshawar', to: 'General Manager (NESPAK)', subject: 'Turbine Intake Trash Rack Fabrication Drawing Comments' },
    { ref: 'NESPAK/WTP/2026/94', job: '1003', diary: 'D-418', sec: 'Civil', dir: 'Outgoing', date: '2026-11-17', pm: 'Engr. Tariq Mahmood', from: 'Project Manager, Water', to: 'WASA Rawalpindi', subject: 'Rapid Sand Filter Media Specification & Sieve Analysis Approval' },
    { ref: 'EPA/ISB/2026/402', job: '99', diary: 'D-419', sec: 'Admin', dir: 'Incoming', date: '2026-11-17', pm: 'Engr. Mukhtar Ahmad', from: 'Pak-EPA Islamabad', to: 'Project Director, Jinnah Hall', subject: 'Quarterly Ambient Air & Noise Monitoring Compliance Certificate' },
    { ref: 'NESPAK/HWY/2026/27', job: '1002', diary: 'D-420', sec: 'Highways', dir: 'Outgoing', date: '2026-11-16', pm: 'Engr. Salman Raza', from: 'Engr. Salman Raza, PM', to: 'NHA Regional Office, Lahore', subject: 'Interim Payment Certificate (IPC-14) Verification & Forwarding' },
    { ref: 'NLC/CONST/2026/145', job: '1001', diary: 'D-421', sec: 'Civil', dir: 'Incoming', date: '2026-11-16', pm: 'Engr. Mukhtar Ahmad', from: 'National Logistics Cell (NLC)', to: 'Project Manager (NESPAK)', subject: 'Extension of Time (EOT) Claim Submission for Flyover Ramp-B', conf: true },
    { ref: 'NESPAK/ELEC/2026/61', job: '99', diary: 'D-422', sec: 'Electrical', dir: 'Outgoing', date: '2026-11-15', pm: 'Engr. Mukhtar Ahmad', from: 'Principal Electrical Engineer', to: 'CDA E&M Wing, Islamabad', subject: 'Fire Alarm & BMS Integration Schematics Submission' },
    { ref: 'SNGPL/IND/2026/77', job: '1003', diary: 'D-423', sec: 'Mechanical', dir: 'Incoming', date: '2026-11-14', pm: 'Engr. Tariq Mahmood', from: 'SNGPL Engineering Dept', to: 'Chief Mechanical Engineer', subject: 'High Pressure Gas Line Relocation NOC - Sector G-13' },
    { ref: 'NESPAK/INFRA/2026/19', job: '1001', diary: 'D-424', sec: 'Civil', dir: 'Outgoing', date: '2026-11-14', pm: 'Engr. Mukhtar Ahmad', from: 'Engr. Mukhtar Ahmad, PM', to: 'Ministry of Planning, Islamabad', subject: 'Monthly Physical & Financial Progress Dashboard - October 2026' },
    { ref: 'CWD/KPK/2026/331', job: '1002', diary: 'D-425', sec: 'Highways', dir: 'Incoming', date: '2026-11-13', pm: 'Engr. Salman Raza', from: 'C&W Department, Peshawar', to: 'Head of Highway Section', subject: 'Bridge Bearing Pad Elastomeric Testing Lab Results' },
    { ref: 'NESPAK/MEMO/2026/1306', job: '1001', diary: 'D-426', sec: 'Admin', dir: 'Outgoing', date: '2026-11-13', pm: 'Engr. Mukhtar Ahmad', from: 'General Manager, Islamabad', to: 'All Project Managers & Section Heads', subject: 'Correspondence with Stakeholders, Clients & Sub-Consultants SOP', conf: true },
    { ref: 'NESPAK/MECH/2026/89', job: '99', diary: 'D-427', sec: 'Mechanical', dir: 'Outgoing', date: '2026-11-12', pm: 'Engr. Mukhtar Ahmad', from: 'Senior Plumbing Engineer', to: 'Jahan zaib, Resident Engineer', subject: 'Clarification on Basement Sump & Sludge Tank Pipe Routing' },
    { ref: 'ACES/ARCH/2026/215', job: '99', diary: 'D-428', sec: 'Civil', dir: 'Incoming', date: '2026-11-11', pm: 'Engr. Mukhtar Ahmad', from: 'M/s ACES Architects, Islamabad', to: 'Salman Shahid, PM', subject: 'Revised Architectural Detail Drawing AR-02 (Rev.B) Valet Zone' },
    { ref: 'NESPAK/QA/2026/102', job: '1002', diary: 'D-429', sec: 'Civil', dir: 'Outgoing', date: '2026-11-10', pm: 'Engr. Salman Raza', from: 'QA/QC Manager, NESPAK', to: 'Resident Engineer, Package-2', subject: 'Non-Conformance Report (NCR-08) Closure & Concrete Cure Audit' },
    { ref: 'WASA/LHR/2026/490', job: '1003', diary: 'D-430', sec: 'Mechanical', dir: 'Incoming', date: '2026-11-09', pm: 'Engr. Tariq Mahmood', from: 'WASA Engineering Wing, Lahore', to: 'Engr. Tariq Mahmood, PM', subject: 'SCADA Telemetry Panel Factory Acceptance Test (FAT) Schedule' },
    { ref: 'NESPAK/ADM/2026/048', job: '1001', diary: 'D-431', sec: 'Admin', dir: 'Outgoing', date: '2026-11-08', pm: 'Engr. Mukhtar Ahmad', from: 'Contract Specialist, NESPAK', to: 'Legal Advisor, Head Office', subject: 'Sub-Consultancy Agreement Renewal & Performance Bond Verification' }
  ];

  function buildQuery(r) {
    return new URLSearchParams({
      delivery: r.dir,
      type: r.type || 'Letter',
      ref: r.ref,
      job: r.job,
      diary: r.diary,
      date: r.date,
      from: r.from,
      to: r.to,
      subject: r.subject
    }).toString();
  }

  // Documents moved to Restore Documents are left out of every list and count
  const STORAGE_KEY = 'dcms_deleted_documents';

  function readDeleted() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch (e) {
      return [];
    }
  }

  const deletedRefs = readDeleted().map(d => (d.ref_no || '').toLowerCase());
  const RECORDS = DCMS_RECORDS.filter(r => !deletedRefs.includes(r.ref.toLowerCase()));

  // Delete button on the Outgoing Report
  window.dcmsDeleteOutgoing = function (link) {
    const row = link.closest('tr');
    const ref = row.querySelector('strong').textContent.trim();
    if (!confirm('Are you sure you want to delete ' + ref + '? You can restore it later from Restore Documents.')) return;

    const r = DCMS_RECORDS.find(x => x.ref === ref) || { ref: ref };
    const deleted = readDeleted();
    deleted.unshift({
      ref_no: r.ref, job_no: r.job, diary_no: r.diary, section: r.sec, date: r.date,
      issued_by: r.from, issued_to: r.to, subject: r.subject,
      deleted_at: new Date().toLocaleString()
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(deleted));

    const tbody = row.parentNode;
    row.remove();
    const rows = tbody.querySelectorAll('tr');
    rows.forEach((tr, i) => { tr.cells[0].textContent = i + 1; });
    document.querySelectorAll('.badge').forEach(badge => {
      if (badge.textContent.includes('Total Outgoing')) badge.textContent = 'Total Outgoing Records: ' + rows.length;
    });
  };

  // 1. Populate Search Documents (#searchResultsTable)
  const searchTbody = document.querySelector('#searchResultsTable tbody');
  if (searchTbody) {
    searchTbody.querySelectorAll('.search-data-row').forEach(function (el) { el.remove(); });

    RECORDS.forEach(function (r, i) {
      const q = buildQuery(r);
      const tr = document.createElement('tr');
      tr.className = 'search-data-row';
      tr.setAttribute('data-ref', r.ref.toLowerCase());
      tr.setAttribute('data-job', r.job);
      tr.setAttribute('data-sec', r.sec.toLowerCase());
      tr.setAttribute('data-dir', r.dir.toLowerCase());
      tr.setAttribute('data-pm', r.pm.toLowerCase());
      tr.setAttribute('data-subject', r.subject.toLowerCase());
      tr.setAttribute('data-record', JSON.stringify({
        ref_no: r.ref, job_no: r.job, diary_no: r.diary, section: r.sec, date: r.date,
        issued_by: r.from, issued_to: r.to, subject: r.subject
      }));
      const confBadge = r.conf
        ? '<span class="badge badge-confidential" style="display: block; margin-top: 4px; width: fit-content; font-size: 10.5px;">Confidential</span>'
        : '<span class="badge" style="display: block; margin-top: 4px; width: fit-content; font-size: 10.5px; background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1;">Standard</span>';
      tr.innerHTML =
        '<td>' + (i + 1) + '</td>' +
        '<td><strong style="color: var(--primary);">' + r.ref + '</strong>' + confBadge + '</td>' +
        '<td><span class="badge badge-green">' + r.job + '</span></td>' +
        '<td>' + (r.type || 'Letter') + '</td>' +
        '<td>' + r.dir + '</td>' +
        '<td>' + r.from + '</td>' +
        '<td>' + r.to + '</td>' +
        '<td>' + r.date + '</td>' +
        '<td>' + r.subject + '</td>' +
        '<td style="text-align: center; white-space: nowrap;">' +
          '<div style="display: inline-flex; align-items: center; gap: 6px;">' +
            '<a href="view_document.html?' + q + '" class="action-btn" title="View Document" style="color: var(--primary);">' +
              '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>' +
            '</a>' +
            '<a href="edit_document.html?' + q + '" class="action-btn" title="Edit Document" style="color: #0284c7;">' +
              '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>' +
            '</a>' +
            '<button type="button" class="action-btn" title="Delete Document" onclick="deleteSearchRow(this)" style="color: #dc2626; background: transparent; border: none; cursor: pointer;">' +
              '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>' +
            '</button>' +
          '</div>' +
        '</td>';
      searchTbody.appendChild(tr);
    });
  }

  // 2. Populate Outgoing Report (#documentsTable on view_all_documents.html)
  const outTbody = document.querySelector('#documentsTable tbody');
  if (outTbody) {
    const outRows = RECORDS.filter(r => r.dir === 'Outgoing');
    outTbody.innerHTML = '';
    outRows.forEach(function (r, i) {
      const q = buildQuery(r);
      const tr = document.createElement('tr');
      tr.innerHTML =
        '<td>' + (i + 1) + '</td>' +
        '<td><strong>' + r.ref + '</strong><span class="badge badge-outgoing" style="display: block; margin-top: 4px; width: fit-content;">Outgoing</span></td>' +
        '<td>' + r.diary + '</td>' +
        '<td>' + r.date + '</td>' +
        '<td><span class="badge" style="background:#f1f5f9; color:#334155;">' + r.job + '</span></td>' +
        '<td>' + r.from + '</td>' +
        '<td>' + r.to + '</td>' +
        '<td>' + r.subject + '</td>' +
        '<td style="text-align: center;"><div class="table-actions" style="justify-content: center;">' +
          '<a href="view_document.html?' + q + '" class="action-btn" title="View Document" style="color: var(--primary);"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg></a>' +
          '<a href="edit_document.html?' + q + '" class="action-btn" title="Edit Document" style="color: #0284c7;"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg></a>' +
          '<a href="javascript:void(0)" onclick="dcmsDeleteOutgoing(this)" class="action-btn" title="Delete Document" style="color: #dc2626;"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg></a>' +
        '</div></td>';
      outTbody.appendChild(tr);
    });
    const outBadge = document.querySelector('.badge-outgoing');
    if (outBadge && outBadge.textContent.includes('Total Outgoing')) {
      outBadge.textContent = 'Total Outgoing Records: ' + outRows.length;
    }
  }

  // 3. Populate Incoming Documents (view_incoming_documents.html)
  const inTable = document.querySelector('table.custom-table:not(#documentsTable):not(#searchResultsTable)');
  if (inTable && window.location.pathname.includes('view_incoming_documents')) {
    const inTbody = inTable.querySelector('tbody');
    const inRows = RECORDS.filter(r => r.dir === 'Incoming');
    if (inTbody) {
      inTbody.innerHTML = '';
      inRows.forEach(function (r, i) {
        const q = buildQuery(r);
        const tr = document.createElement('tr');
        tr.innerHTML =
          '<td>' + (i + 1) + '</td>' +
          '<td><strong>' + r.ref + '</strong><span class="badge badge-incoming" style="display: block; margin-top: 4px; width: fit-content;">Incoming</span></td>' +
          '<td>' + r.diary + '</td>' +
          '<td>' + r.date + '</td>' +
          '<td><span class="badge" style="background:#f1f5f9; color:#334155;">' + r.job + '</span></td>' +
          '<td>' + r.from + '</td>' +
          '<td>' + r.subject + '</td>' +
          '<td style="text-align: center;"><div class="table-actions" style="justify-content: center;">' +
            '<a href="view_document.html?' + q + '" class="action-btn" title="View Document" style="color: var(--primary);"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg></a>' +
            '<a href="edit_document.html?' + q + '" class="action-btn" title="Edit Document" style="color: #0284c7;"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg></a>' +
          '</div></td>';
        inTbody.appendChild(tr);
      });
      const inBadge = document.querySelector('.badge-incoming');
      if (inBadge && inBadge.textContent.includes('Total Incoming')) {
        inBadge.textContent = 'Total Incoming Records: ' + inRows.length;
      }
    }
  }

  // 4. Populate Dashboard Recent Correspondence (#recentDocsTbody on dashboard.html) & Dynamic Stat Counts
  const recentTbody = document.getElementById('recentDocsTbody');
  if (recentTbody) {
    recentTbody.innerHTML = '';
    RECORDS.forEach(function (r) {
      const q = buildQuery(r);
      const isOut = r.dir === 'Outgoing';
      const badgeCls = isOut ? 'badge-outgoing' : 'badge-incoming';
      const tr = document.createElement('tr');
      tr.dataset.date = r.date;
      tr.innerHTML =
        '<td></td>' +
        '<td><strong>' + r.ref + '</strong></td>' +
        '<td><span class="badge badge-green">' + r.job + '</span></td>' +
        '<td>' + (r.type || 'Letter') + '</td>' +
        '<td><span class="badge ' + badgeCls + '">' + r.dir + '</span></td>' +
        '<td>' + r.from + '</td>' +
        '<td>' + r.to + '</td>' +
        '<td style="white-space: nowrap;">' + r.date + '</td>' +
        '<td>' + r.subject + '</td>' +
        '<td><a href="view_document.html?' + q + '" class="action-btn" title="View Document" style="color: var(--primary);"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg></a></td>';
      recentTbody.appendChild(tr);
    });

    // Update Dashboard KPI stat cards with real Total / Incoming / Outgoing counts
    const totalCount = RECORDS.length;
    const inCount = RECORDS.filter(r => r.dir === 'Incoming').length;
    const outCount = RECORDS.filter(r => r.dir === 'Outgoing').length;
    const statCards = document.querySelectorAll('.stats-grid .stat-card');
    if (statCards.length >= 3) {
      const v0 = statCards[0].querySelector('.stat-value');
      const l0 = statCards[0].querySelector('.stat-label');
      if (l0) l0.textContent = 'Total Documents';
      if (v0) v0.textContent = totalCount;

      const v1 = statCards[1].querySelector('.stat-value');
      if (v1) v1.textContent = inCount;

      const v2 = statCards[2].querySelector('.stat-value');
      if (v2) v2.textContent = outCount;
    }
  }
})();
