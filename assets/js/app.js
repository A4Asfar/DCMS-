/**
 * DOCUMENT MANAGEMENT SYSTEM (DMS) - CORE JAVASCRIPT
 * Designed to be simple, organized, and easy for any developer to understand.
 * Handles client-side interactivity, dynamic fields, and previews.
 */

// Shared helpers (also used by the inline page scripts)
window.DCMS = {
  // Relative path, so the app also works when served from a subfolder
  API_URL: '../backend/api/get_dispatches.php',

  escape: function (value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  },

  isDeleted: function (ref) {
    try {
      return JSON.parse(localStorage.getItem('dcms_deleted_documents') || '[]').some(function (d) {
        return (d.ref_no || '').toLowerCase() === String(ref || '').toLowerCase();
      });
    } catch (e) {
      return false;
    }
  },

  // Saved record by id (null when it is a sample record or cannot be loaded)
  loadRecord: function (id) {
    if (!id) return Promise.resolve(null);
    return fetch(window.DCMS.API_URL)
      .then(function (res) { return res.json(); })
      .then(function (data) {
        return (data.dispatches || []).find(function (d) { return d.id === id; }) || null;
      })
      .catch(function () { return null; });
  },

  // Link to an uploaded attachment (pages live in PM/)
  fileUrl: function (f) { return '../backend/uploads/' + encodeURIComponent(f.file); },

  // "?..." part of a view / edit link for a saved record
  recordQuery: function (item) {
    var query = new URLSearchParams({
      id: item.id || '',
      ref: item.ref_no || '',
      delivery: item.delivery || 'Outgoing',
      type: item.type || '',
      job: item.job_no || '',
      diary: item.file_no || item.dispatch_no || '',
      date: item.date || '',
      from: item.doc_from || item.issued_by || '',
      from_place: item.from_place || '',
      to: item.doc_to || '',
      to_place: item.to_place || '',
      subject: item.subject || '',
      sub_subject: item.sub_subject || '',
      confidential: item.confidential || ''
    });
    var hash = new URLSearchParams({ keywords: item.keywords || '' });
    return '?' + query.toString() + '#' + hash.toString();
  },

  // Adds saved records to the dashboard "Recent Correspondence" table and its counters
  prependRecent: function (tbody, items) {
    var esc = window.DCMS.escape;
    var existing = tbody.textContent;
    var stats = document.querySelectorAll('.stats-grid .stat-card .stat-value');

    items.slice().reverse().forEach(function (item) {
      if (!item.ref_no || existing.includes(item.ref_no) || window.DCMS.isDeleted(item.ref_no)) return;
      var incoming = item.delivery === 'Incoming';
      var tr = document.createElement('tr');
      tr.dataset.date = item.date || '';
      tr.innerHTML =
        '<td></td>' +
        '<td><strong>' + esc(item.ref_no) + '</strong></td>' +
        '<td><span class="badge badge-green">' + esc(item.job_no || '--') + '</span></td>' +
        '<td>' + esc(item.type || '--') + '</td>' +
        '<td><span class="badge ' + (incoming ? 'badge-incoming">Incoming' : 'badge-outgoing">Outgoing') + '</span></td>' +
        '<td>' + esc(item.doc_from || item.issued_by || '--') + '</td>' +
        '<td>' + esc(item.doc_to || '--') + '</td>' +
        '<td style="white-space: nowrap;">' + esc(item.date || '--') + '</td>' +
        '<td>' + esc(item.subject || '--') + '</td>' +
        '<td><a href="view_document.html' + esc(window.DCMS.recordQuery(item)) + '" class="action-btn" title="View Document" style="color: var(--primary);"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg></a></td>';
      tbody.insertBefore(tr, tbody.firstChild);

      if (stats.length >= 3) {
        [stats[0], stats[incoming ? 1 : 2]].forEach(function (el) {
          el.textContent = (parseInt(el.textContent, 10) || 0) + 1;
        });
      }
    });
  }
};

document.addEventListener('DOMContentLoaded', function () {
  // 0. UPGRADE ALL STANDARD FORM DROPDOWNS TO CUSTOM CORPORATE SELECTS
  (function initCustomSelects() {
    var selects = document.querySelectorAll('select.form-control');
    selects.forEach(function (sel) {
      if (sel.id === 'recentRowsSelect' || sel.id === 'entriesSelect' || sel.dataset.customized === '1') return;
      sel.dataset.customized = '1';

      // Clean leading/trailing dashes from empty placeholder options
      Array.prototype.forEach.call(sel.options, function (opt) {
        if (opt.value === '') {
          var cleaned = opt.textContent.replace(/^[\s\-–—]+|[\s\-–—]+$/g, '').trim();
          if (cleaned) opt.textContent = cleaned;
        }
      });

      var wrap = document.createElement('div');
      wrap.className = 'dcms-select-wrap';
      if (sel.closest('.form-grid .col-12')) {
        wrap.style.maxWidth = '440px';
      }

      sel.parentNode.insertBefore(wrap, sel);
      wrap.appendChild(sel);
      sel.classList.add('dcms-select-native');

      var trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'dcms-select-trigger';

      var labelSpan = document.createElement('span');
      labelSpan.style.cssText = 'overflow:hidden; text-overflow:ellipsis; white-space:nowrap;';
      trigger.appendChild(labelSpan);

      var arrowSpan = document.createElement('span');
      arrowSpan.className = 'dcms-select-arrow';
      arrowSpan.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>';
      trigger.appendChild(arrowSpan);
      wrap.appendChild(trigger);

      var menu = document.createElement('div');
      menu.className = 'dcms-select-menu';

      var searchInput = null;
      if (sel.options.length > 6) {
        var searchBox = document.createElement('div');
        searchBox.className = 'dcms-select-search';
        searchInput = document.createElement('input');
        searchInput.type = 'text';
        searchInput.placeholder = 'Type to filter...';
        searchBox.appendChild(searchInput);
        menu.appendChild(searchBox);
      }

      var list = document.createElement('div');
      list.className = 'dcms-select-list';
      menu.appendChild(list);
      wrap.appendChild(menu);

      function syncDisplay() {
        var selectedOpt = sel.options[sel.selectedIndex] || sel.options[0];
        var txt = selectedOpt ? selectedOpt.textContent : 'Select...';
        labelSpan.textContent = txt;
        if (!selectedOpt || selectedOpt.value === '') {
          trigger.classList.add('is-placeholder');
        } else {
          trigger.classList.remove('is-placeholder');
        }

        var items = list.querySelectorAll('.dcms-select-item');
        items.forEach(function (item) {
          if (item.dataset.value === sel.value) {
            item.classList.add('is-selected');
          } else {
            item.classList.remove('is-selected');
          }
        });
      }

      function buildOptions(filterText) {
        var q = (filterText || '').toLowerCase().trim();
        list.innerHTML = '';
        Array.prototype.forEach.call(sel.options, function (opt) {
          if (q && opt.value !== '' && opt.textContent.toLowerCase().indexOf(q) === -1) return;
          var item = document.createElement('div');
          item.className = 'dcms-select-item' + (opt.value === '' ? ' is-placeholder-opt' : '') + (opt.value === sel.value ? ' is-selected' : '');
          item.dataset.value = opt.value;

          var txtSpan = document.createElement('span');
          txtSpan.textContent = opt.textContent;
          item.appendChild(txtSpan);

          if (opt.value === sel.value && opt.value !== '') {
            var chk = document.createElement('span');
            chk.innerHTML = '&#10003;';
            item.appendChild(chk);
          }

          item.addEventListener('click', function (e) {
            e.stopPropagation();
            sel.value = opt.value;
            wrap.classList.remove('is-open');
            sel.dispatchEvent(new Event('change', { bubbles: true }));
            syncDisplay();
            buildOptions('');
            if (searchInput) searchInput.value = '';
          });

          list.appendChild(item);
        });
      }

      trigger.addEventListener('click', function (e) {
        e.stopPropagation();
        var wasOpen = wrap.classList.contains('is-open');
        document.querySelectorAll('.dcms-select-wrap.is-open').forEach(function (w) {
          w.classList.remove('is-open');
        });
        if (!wasOpen) {
          wrap.classList.add('is-open');
          if (searchInput) {
            searchInput.value = '';
            buildOptions('');
            setTimeout(function () { searchInput.focus(); }, 20);
          }
        }
      });

      if (searchInput) {
        searchInput.addEventListener('click', function (e) { e.stopPropagation(); });
        searchInput.addEventListener('input', function () {
          buildOptions(searchInput.value);
        });
      }

      sel.addEventListener('change', function () {
        syncDisplay();
        buildOptions(searchInput ? searchInput.value : '');
      });

      if (sel.form) {
        sel.form.addEventListener('reset', function () {
          setTimeout(function () {
            syncDisplay();
            buildOptions('');
          }, 10);
        });
      }

      buildOptions('');
      syncDisplay();
    });

    document.addEventListener('click', function () {
      document.querySelectorAll('.dcms-select-wrap.is-open').forEach(function (w) {
        w.classList.remove('is-open');
      });
    });
  })();

  // 1. MOBILE NAVIGATION TOGGLE
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const navMenu = document.getElementById('navMenu');

  if (hamburgerBtn && navMenu) {
    hamburgerBtn.addEventListener('click', function () {
      navMenu.classList.toggle('open');
    });
  }

  // 2. LIVE IMAGE UPLOAD PREVIEW
  const fileInput = document.getElementById('file');
  const previewContainer = document.getElementById('imagePreviewContainer');

  if (fileInput && previewContainer) {
    fileInput.addEventListener('change', function () {
      previewContainer.innerHTML = ''; // clear old previews
      const files = this.files;

      if (files && files.length > 0) {
        previewContainer.style.display = 'grid';

        Array.from(files).forEach((file, index) => {
          if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = function (e) {
              const card = document.createElement('div');
              card.className = 'preview-card';
              card.innerHTML = `<img src="${e.target.result}" alt="Preview ${index + 1}" title="${window.DCMS.escape(file.name)}">`;
              previewContainer.appendChild(card);
            };
            reader.readAsDataURL(file);
          }
        });
      } else {
        previewContainer.style.display = 'none';
      }
    });
  }

  // 3. DYNAMIC RECIPIENT ROWS (DISPATCH PAGE)
  const addRecipientBtn = document.getElementById('addRecipientBtn');
  const removeRecipientBtn = document.getElementById('removeRecipientBtn');
  const recipientGroup = document.getElementById('recipientGroup');
  let recipientCount = 1;

  function syncRecipientLabels() {
    if (!recipientGroup) return;
    const rows = recipientGroup.querySelectorAll('.recipient-row');
    const total = rows.length;

    rows.forEach((row, idx) => {
      const num = idx + 1;
      const docLabel = row.querySelector('.col-6:first-child .form-label');
      const placeLabel = row.querySelector('.col-6:last-child .form-label');
      const docInput = row.querySelector('.col-6:first-child input');
      const placeSelect = row.querySelector('.col-6:last-child select');

      if (total === 1) {
        if (docLabel) docLabel.textContent = 'Document To:';
        if (placeLabel) placeLabel.textContent = 'Place To (City):';
      } else {
        if (docLabel) docLabel.textContent = `Document To #${num}:`;
        if (placeLabel) placeLabel.textContent = `Place To #${num}:`;
      }

      if (docInput) {
        docInput.name = `doc_to${num}`;
        docInput.id = `doc_to${num}`;
      }
      if (placeSelect) {
        placeSelect.name = `to_place${num}`;
        placeSelect.id = `to_place${num}`;
      }
      row.id = `recipientRow_${num}`;
    });
    recipientCount = total;
  }

  if (addRecipientBtn && recipientGroup) {
    addRecipientBtn.addEventListener('click', function () {
      recipientCount++;
      const row = document.createElement('div');
      row.className = 'form-grid recipient-row';
      row.id = `recipientRow_${recipientCount}`;
      row.style.marginTop = '12px';
      row.innerHTML = `
        <div class="col-6 form-group">
          <label class="form-label required">Document To #${recipientCount}:</label>
          <input name="doc_to${recipientCount}" id="doc_to${recipientCount}" type="text" class="form-control" placeholder="Recipient Name / Department" required>
        </div>
        <div class="col-6 form-group">
          <label class="form-label required">Place To #${recipientCount}:</label>
          <select name="to_place${recipientCount}" id="to_place${recipientCount}" class="form-control" required>
            <option value="">-- Select City --</option>
            <option value="Islamabad">Islamabad</option>
            <option value="Lahore">Lahore</option>
            <option value="Karachi">Karachi</option>
            <option value="Peshawar">Peshawar</option>
            <option value="Quetta">Quetta</option>
          </select>
        </div>
      `;
      recipientGroup.appendChild(row);
      syncRecipientLabels();
    });
  }

  if (removeRecipientBtn && recipientGroup) {
    removeRecipientBtn.addEventListener('click', function () {
      const rows = recipientGroup.querySelectorAll('.recipient-row');
      if (rows.length > 1) {
        rows[rows.length - 1].remove();
        syncRecipientLabels();
      } else {
        alert('At least one recipient is required.');
      }
    });
  }

  // Initialize recipient row labels on page load
  if (recipientGroup) {
    syncRecipientLabels();
  }

  // 4. GM/HEAD CONSULTATION GATE (YES REQUIRED TO ISSUE DISPATCH #)
  const sharedGMSelect = document.getElementById('SharedGM');
  const gmModal = document.getElementById('gmConsultationModal');
  const gmModalClose = document.getElementById('closeGmModalBtn');
  const dispatchForm = document.getElementById('dispatchForm');
  const dispatchSubmitBtn = document.getElementById('dispatchSubmitBtn');
  const gmGateWarning = document.getElementById('gmGateWarning');

  function syncDispatchGate() {
    if (!sharedGMSelect) return;
    const isApproved = sharedGMSelect.value === '1';

    if (dispatchSubmitBtn) {
      dispatchSubmitBtn.disabled = !isApproved;
      dispatchSubmitBtn.style.opacity = isApproved ? '1' : '0.55';
      dispatchSubmitBtn.style.cursor = isApproved ? 'pointer' : 'not-allowed';
    }
    if (gmGateWarning) {
      gmGateWarning.style.display = isApproved ? 'none' : 'flex';
    }
  }

  if (sharedGMSelect) {
    syncDispatchGate();
    sharedGMSelect.addEventListener('change', syncDispatchGate);
  }

  // GM POLICY POPUP: once closed it stays closed while the user remains on the dispatch
  // screen (refresh, Save, Edit); visiting any other screen brings it back next time
  const GM_SEEN_KEY = 'dcms_gm_popup_closed';
  if (!document.getElementById('dispatchForm')) {
    sessionStorage.removeItem(GM_SEEN_KEY);
  } else if (gmModal) {
    // Close button, acknowledge button or a click outside the card
    gmModal.addEventListener('click', function (e) {
      if (e.target === gmModal || e.target.closest('button')) sessionStorage.setItem(GM_SEEN_KEY, '1');
    });
    if (!sessionStorage.getItem(GM_SEEN_KEY)) {
      setTimeout(function () {
        gmModal.classList.add('active');
      }, 250);
    }
  }

  if (dispatchForm && sharedGMSelect) {
    dispatchForm.addEventListener('submit', function (e) {
      if (sharedGMSelect.value !== '1') {
        e.preventDefault();
        if (gmModal) gmModal.classList.add('active');
        sharedGMSelect.focus();
      }
    });
  }

  if (gmModalClose && gmModal) {
    gmModalClose.addEventListener('click', function () {
      gmModal.classList.remove('active');
    });
  }

  // Close modal when clicking outside modal-card
  if (gmModal) {
    gmModal.addEventListener('click', function (e) {
      if (e.target === gmModal) {
        gmModal.classList.remove('active');
      }
    });
  }

  // 5. PASSWORD VISIBILITY TOGGLE HELPER
  const togglePassBtns = document.querySelectorAll('.toggle-password');
  togglePassBtns.forEach(btn => {
    btn.addEventListener('click', function () {
      const targetId = this.getAttribute('data-target');
      const input = document.getElementById(targetId);
      if (input) {
        if (input.type === 'password') {
          input.type = 'text';
          this.textContent = 'Hide';
        } else {
          input.type = 'password';
          this.textContent = 'Show';
        }
      }
    });
  });

  // 6. SIMPLE CLIENT-SIDE SEARCH FILTER FOR TABLES
  const tableSearchInput = document.getElementById('tableSearchInput');
  if (tableSearchInput) {
    tableSearchInput.addEventListener('keyup', function () {
      const query = this.value.toLowerCase();
      const rows = document.querySelectorAll('.custom-table tbody tr');
      rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(query) ? '' : 'none';
      });
    });
  }

  // 7. LIVE DOCUMENT PREVIEW SLIP (ADD_DOCUMENT.HTML & EDIT_DOCUMENT.HTML)
  const editForm = document.getElementById('editForm');
  const docForm = document.getElementById('documentForm') || editForm;
  const liveRef = document.getElementById('livePreviewRef');
  if (docForm && liveRef) {
    const refInput = document.getElementById('ref_no');
    const jobInput = document.getElementById('job_no');
    const deliveryInput = document.getElementById('Delivery');
    const typeInput = document.getElementById('type');
    const confInput = document.getElementById('confidential');
    const senderInput = document.getElementById('doc_from');
    const fromPlaceInput = document.getElementById('from_place');
    const recipientInput = document.getElementById('doc_to');
    const toPlaceInput = document.getElementById('to_place');
    const yearInput = document.getElementById('year');
    const monthInput = document.getElementById('month');
    const dayInput = document.getElementById('day');
    const diaryInput = document.getElementById('File_No');
    const subjectInput = document.getElementById('subject');
    const subSubjectInput = document.getElementById('sub_subject');
    const keywordsInput = document.getElementById('keywords');
    const fileScanInput = document.getElementById('file');
    const filePdfInput = document.getElementById('file_pdf');

    const previewJob = document.getElementById('livePreviewJob');
    const previewDir = document.getElementById('livePreviewDirection');
    const previewType = document.getElementById('livePreviewType');
    const previewConf = document.getElementById('livePreviewConf');
    const previewSender = document.getElementById('livePreviewSender');
    const previewRecipient = document.getElementById('livePreviewRecipient');
    const previewDate = document.getElementById('livePreviewDate');
    const previewDiary = document.getElementById('livePreviewDiary');
    const previewSub = document.getElementById('livePreviewSubject');
    const previewSubSubject = document.getElementById('livePreviewSubSubject');
    const previewKeywords = document.getElementById('livePreviewKeywords');
    const previewAttach = document.getElementById('livePreviewAttach');
    const badgeStatus = document.getElementById('liveBadgeStatus');

    function setPreviewText(el, value, placeholder) {
      if (!el) return;
      if (value) {
        el.textContent = value;
        el.style.fontStyle = 'normal';
        el.style.color = 'var(--navy)';
      } else {
        el.textContent = placeholder;
        el.style.fontStyle = 'italic';
        el.style.color = 'var(--slate-600)';
      }
    }

    function updateLiveSummary() {
      // 1. Reference
      const r = refInput ? refInput.value.trim() : '';
      liveRef.textContent = r || 'Not specified yet';
      liveRef.style.color = r ? 'var(--primary)' : 'var(--navy)';
      liveRef.style.fontWeight = r ? '700' : '400';
      liveRef.style.fontSize = r ? '15px' : '13px';

      // 2. Job Number
      const j = jobInput ? jobInput.value : '';
      if (previewJob) {
        previewJob.textContent = j ? `Job: ${j}` : 'Job: --';
        previewJob.style.background = j ? 'var(--primary-light)' : '#e2e8f0';
        previewJob.style.color = j ? 'var(--primary)' : '#334155';
      }

      // 3. Delivery Direction
      const d = deliveryInput ? deliveryInput.value : '';
      if (previewDir) {
        previewDir.textContent = d ? d : 'Delivery: --';
        previewDir.style.background = (d === 'Incoming') ? '#e0f2fe' : (d === 'Outgoing' ? '#fee2e2' : '#f1f5f9');
        previewDir.style.color = (d === 'Incoming') ? '#0369a1' : (d === 'Outgoing' ? '#991b1b' : '#475569');
      }

      // 4. Type
      const t = typeInput ? typeInput.value : '';
      if (previewType) {
        previewType.textContent = t ? t : 'Type: --';
      }

      // 5. Confidential
      const c = confInput ? confInput.value : '0';
      if (previewConf) {
        previewConf.style.display = (c === '1') ? 'inline-block' : 'none';
      }

      // 6. Sender
      const s = senderInput ? senderInput.value.trim() : '';
      const sp = fromPlaceInput ? fromPlaceInput.value : '';
      if (previewSender) {
        previewSender.textContent = s ? (sp && sp !== 'All' ? `${s} (${sp})` : s) : '--';
      }

      // 7. Recipient
      const rec = recipientInput ? recipientInput.value.trim() : '';
      const rp = toPlaceInput ? toPlaceInput.value : '';
      if (previewRecipient) {
        previewRecipient.textContent = rec ? (rp && rp !== 'All' ? `${rec} (${rp})` : rec) : '--';
      }

      // 8. Date
      const yr = yearInput ? yearInput.value.trim() : '';
      const mo = monthInput ? monthInput.value.trim() : '';
      const dy = dayInput ? dayInput.value.trim() : '';
      if (previewDate) {
        previewDate.textContent = (yr && mo && dy) ? `${yr}-${mo}-${dy}` : '--';
      }

      // 9. Diary Number
      const df = diaryInput ? diaryInput.value.trim() : '';
      if (previewDiary) {
        previewDiary.textContent = df || '--';
      }

      // 10. Subject, Sub-Subject & Keywords
      setPreviewText(previewSub, subjectInput ? subjectInput.value.trim() : '', 'Type subject to preview draft summary...');
      setPreviewText(previewSubSubject, subSubjectInput ? subSubjectInput.value.trim() : '', 'Optional sub-subject or project title...');
      setPreviewText(previewKeywords, keywordsInput ? keywordsInput.value.trim() : '', 'Type keywords or correspondence text to preview...');

      // 11. Attachments
      const scanCount = (fileScanInput && fileScanInput.files) ? fileScanInput.files.length : 0;
      const pdfCount = (filePdfInput && filePdfInput.files) ? filePdfInput.files.length : 0;
      if (previewAttach) {
        if (scanCount > 0 || pdfCount > 0) {
          const parts = [];
          if (scanCount > 0) parts.push(`${scanCount} Image${scanCount > 1 ? 's' : ''}`);
          if (pdfCount > 0) parts.push(`${pdfCount} PDF${pdfCount > 1 ? 's' : ''}`);
          previewAttach.textContent = parts.join(' + ');
          previewAttach.style.color = 'var(--primary)';
        } else {
          previewAttach.textContent = editForm ? 'No new files selected' : 'No attachments selected';
          previewAttach.style.color = 'var(--slate-600)';
        }
      }

      // 12. Overall status badge
      if (badgeStatus) {
        badgeStatus.innerHTML = r 
          ? '<span class="pulse-dot"></span>' + (editForm ? 'Ready to Update' : 'Ready to Register') 
          : '<span class="pulse-dot-amber"></span>Draft Slip';
        badgeStatus.style.background = r ? 'var(--primary-light)' : '#fef3c7';
        badgeStatus.style.color = r ? 'var(--primary)' : '#b45309';
      }
    }

    // Attach real-time input listeners
    docForm.addEventListener('input', updateLiveSummary);
    docForm.addEventListener('change', updateLiveSummary);
    docForm.addEventListener('reset', () => setTimeout(updateLiveSummary, 0));
    if (fileScanInput) fileScanInput.addEventListener('change', updateLiveSummary);
    if (filePdfInput) filePdfInput.addEventListener('change', updateLiveSummary);
    updateLiveSummary();
  }

  // 8. LIVE DISPATCH VERIFICATION SLIP (VIEW_DISPATCH_NUMBER.HTML)
  const dForm = document.getElementById('dispatchForm');
  const liveDispRef = document.getElementById('liveDispRef');
  if (dForm && liveDispRef) {
    const dispRefInput = document.getElementById('ref_no');
    const dispGmSelect = document.getElementById('SharedGM');
    const dispJobSelect = document.getElementById('job_no');
    const dispTypeSelect = document.getElementById('type');
    const dispConfCheck = document.getElementById('confidential');
    const dispSubText = document.getElementById('subject');
    const dispRemarksText = document.getElementById('sub_subject');
    const dispScanInput = document.getElementById('file');
    const dispPdfInput = document.getElementById('file_pdf');

    const liveJob = document.getElementById('liveDispJob');
    const liveType = document.getElementById('liveDispType');
    const liveConf = document.getElementById('liveDispConf');
    const liveGmBox = document.getElementById('liveDispGmBox');
    const liveGmText = document.getElementById('liveDispGmText');
    const liveCount = document.getElementById('liveDispRecipientsCount');
    const livePrimary = document.getElementById('liveDispPrimaryTo');
    const liveSub = document.getElementById('liveDispSubject');
    const liveRemarks = document.getElementById('liveDispRemarks');
    const liveAttach = document.getElementById('liveDispAttach');
    const liveBadge = document.getElementById('liveDispBadge');

    function updateLiveDispatchSlip() {
      // 1. Reference
      const r = dispRefInput ? dispRefInput.value.trim() : '';
      liveDispRef.textContent = r || 'Not specified';
      liveDispRef.style.color = r ? 'var(--primary)' : 'var(--navy)';
      liveDispRef.style.fontWeight = r ? '700' : '400';
      liveDispRef.style.fontSize = r ? '14.5px' : '13px';

      // 2. Job Number
      const j = dispJobSelect ? dispJobSelect.value : '';
      if (liveJob) {
        liveJob.textContent = j ? `Job: ${j}` : 'Job: --';
        liveJob.style.background = j ? 'var(--primary-light)' : '#e2e8f0';
        liveJob.style.color = j ? 'var(--primary)' : '#334155';
      }

      // 3. Document Type
      const t = dispTypeSelect ? dispTypeSelect.value : '';
      if (liveType) {
        liveType.textContent = t ? t : 'Type: --';
      }

      // 4. Confidential Flag
      const isConf = dispConfCheck && dispConfCheck.checked;
      if (liveConf) {
        liveConf.style.display = isConf ? 'inline-block' : 'none';
      }

      // 5. GM Gate Status
      const isGmYes = dispGmSelect && dispGmSelect.value === '1';
      if (liveGmBox && liveGmText) {
        if (isGmYes) {
          liveGmBox.style.background = '#ecfdf5';
          liveGmBox.style.borderColor = '#a7f3d0';
          liveGmText.style.color = '#065f46';
          liveGmText.innerHTML = '&#10003; GM / Head Informed Verified (Dispatch Unlocked)';
        } else {
          liveGmBox.style.background = '#fff1f2';
          liveGmBox.style.borderColor = '#fecdd3';
          liveGmText.style.color = '#9f1239';
          liveGmText.innerHTML = '&#10007; Action Required: Select "Yes &mdash; GM / Head Informed"';
        }
      }

      // 6. Recipients Count & Primary Recipient
      const count = document.querySelectorAll('.recipient-row').length || 1;
      if (liveCount) {
        liveCount.textContent = `${count} Recipient${count > 1 ? 's' : ''}`;
      }
      const primInput = document.querySelector('input[name="doc_to"]') || document.querySelector('input[name="doc_to1"]');
      const prim = primInput ? primInput.value.trim() : '';
      if (livePrimary) {
        livePrimary.textContent = prim || '--';
      }

      // 7. Subject & Remarks
      const s = dispSubText ? dispSubText.value.trim() : '';
      if (liveSub) {
        if (s) {
          liveSub.textContent = s;
          liveSub.style.fontStyle = 'normal';
          liveSub.style.color = 'var(--navy)';
        } else {
          liveSub.textContent = 'Enter subject to verify outgoing dispatch...';
          liveSub.style.fontStyle = 'italic';
          liveSub.style.color = 'var(--slate-600)';
        }
      }
      const rem = dispRemarksText ? dispRemarksText.value.trim() : '';
      if (liveRemarks) {
        if (rem) {
          liveRemarks.textContent = rem;
          liveRemarks.style.fontStyle = 'normal';
          liveRemarks.style.color = 'var(--navy)';
        } else {
          liveRemarks.textContent = 'Optional remarks or notes...';
          liveRemarks.style.fontStyle = 'italic';
          liveRemarks.style.color = 'var(--slate-600)';
        }
      }

      // 8. Attachments
      const scanCount = (dispScanInput && dispScanInput.files) ? dispScanInput.files.length : 0;
      const pdfCount = (dispPdfInput && dispPdfInput.files) ? dispPdfInput.files.length : 0;
      if (liveAttach) {
        if (scanCount > 0 || pdfCount > 0) {
          const parts = [];
          if (scanCount > 0) parts.push(`${scanCount} Scanned File${scanCount > 1 ? 's' : ''}`);
          if (pdfCount > 0) parts.push(`${pdfCount} PDF${pdfCount > 1 ? 's' : ''}`);
          liveAttach.textContent = parts.join(' + ');
          liveAttach.style.color = 'var(--primary)';
        } else {
          liveAttach.textContent = 'No scanned files attached';
          liveAttach.style.color = 'var(--slate-600)';
        }
      }

      // 9. Overall Dispatch Badge
      if (liveBadge) {
        if (isGmYes && r) {
          liveBadge.innerHTML = '<span class="pulse-dot"></span>Ready to Issue';
          liveBadge.style.background = 'var(--primary-light)';
          liveBadge.style.color = 'var(--primary)';
        } else if (!isGmYes) {
          liveBadge.innerHTML = '<span class="pulse-dot-red"></span>Locked (GM / Head Pending)';
          liveBadge.style.background = '#fee2e2';
          liveBadge.style.color = 'var(--danger)';
        } else {
          liveBadge.innerHTML = '<span class="pulse-dot-amber"></span>Drafting';
          liveBadge.style.background = '#fef3c7';
          liveBadge.style.color = '#b45309';
        }
      }
    }

    dForm.addEventListener('input', updateLiveDispatchSlip);
    dForm.addEventListener('change', updateLiveDispatchSlip);
    if (dispScanInput) dispScanInput.addEventListener('change', updateLiveDispatchSlip);
    if (dispPdfInput) dispPdfInput.addEventListener('change', updateLiveDispatchSlip);
    if (addRecipientBtn) addRecipientBtn.addEventListener('click', () => setTimeout(updateLiveDispatchSlip, 60));
    if (removeRecipientBtn) removeRecipientBtn.addEventListener('click', () => setTimeout(updateLiveDispatchSlip, 60));
    updateLiveDispatchSlip();
  }

  // 10. SAVED DOCUMENTS ON THE OUTGOING AND INCOMING LISTS
  const isIncomingPage = window.location.pathname.includes('view_incoming_documents');
  const docsTable = isIncomingPage
    ? document.querySelector('table.custom-table')
    : document.getElementById('documentsTable');

  if (docsTable) {
    fetch(window.DCMS.API_URL)
      .then(res => res.json())
      .then(data => {
        const tbody = docsTable.querySelector('tbody');
        if (!tbody || !data || !data.dispatches) return;

        const esc = window.DCMS.escape;
        const existingText = tbody.textContent;
        const direction = isIncomingPage ? 'Incoming' : 'Outgoing';

        data.dispatches.slice().reverse().forEach(item => {
          if ((item.delivery || 'Outgoing') !== direction) return;
          if (!item.ref_no || existingText.includes(item.ref_no) || window.DCMS.isDeleted(item.ref_no)) return;

          const query = esc(window.DCMS.recordQuery(item));
          const confidential = item.confidential === 'confidential' ? '<span class="badge badge-confidential">Confidential</span>' : '';
          const sender = isIncomingPage ? item.doc_from : item.issued_by;
          const recipientCell = isIncomingPage ? '' : `<td>${esc(item.doc_to || '--')}, ${esc(item.to_place || 'Islamabad')}</td>`;

          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td></td>
            <td>
              <strong>${esc(item.ref_no)}</strong>
              <div style="display: flex; gap: 4px; margin-top: 4px; flex-wrap: wrap;">
                <span class="badge badge-${direction.toLowerCase()}">${direction}</span>
                ${confidential}
              </div>
            </td>
            <td>${esc((isIncomingPage && item.file_no) || item.dispatch_no)}</td>
            <td>${esc(item.date)}</td>
            <td><span class="badge" style="background:#f1f5f9; color:#334155;">${esc(item.job_no || '1001')}</span></td>
            <td>${esc(sender || '--')}</td>
            ${recipientCell}
            <td>${esc(item.subject || 'Correspondence Note')}</td>
            <td style="text-align: center;">
              <div class="table-actions" style="justify-content: center;">
                <a href="view_document.html${query}" class="action-btn" title="View Document" style="color: var(--primary);"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg></a>
                <a href="edit_document.html${query}" class="action-btn" title="Edit Document" style="color: #0284c7;"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg></a>
              </div>
            </td>
          `;
          tbody.insertBefore(tr, tbody.firstChild);
        });

        // Re-index row numbers and refresh the total badge
        const rows = tbody.querySelectorAll('tr');
        rows.forEach((row, i) => { row.cells[0].textContent = i + 1; });
        document.querySelectorAll('.badge').forEach(badge => {
          if (badge.textContent.includes('Total ' + direction)) {
            badge.textContent = `Total ${direction} Records: ${rows.length}`;
          }
        });
      })
      .catch(err => console.log('Docs API info:', err));
  }

  // 11. SAVED DOCUMENTS ON THE DASHBOARD
  const recentDocsTbody = document.getElementById('recentDocsTbody');
  if (recentDocsTbody) {
    fetch(window.DCMS.API_URL)
      .then(res => res.json())
      .then(data => {
        if (data && data.dispatches) window.DCMS.prependRecent(recentDocsTbody, data.dispatches);
      })
      .catch(err => console.log('Dashboard API info:', err));
  }

  // 6. DYNAMIC ROLE-BASED TAGLINE HANDLER FOR PROFILE SCREEN
  const roleTagline = document.getElementById('userRoleTagline');
  if (roleTagline) {
    const urlParams = new URLSearchParams(window.location.search);
    const roleParam = (urlParams.get('role') || localStorage.getItem('dms_user_role') || sessionStorage.getItem('dms_user_role') || '').toLowerCase();
    
    if (roleParam.includes('gm') || roleParam.includes('head')) {
      roleTagline.innerHTML = 'Active Role: <strong style="color: var(--navy);">GM / Section Head</strong> &bull; Executive correspondence oversight, policy compliance &amp; dispatch approvals';
    } else if (roleParam.includes('admin')) {
      roleTagline.innerHTML = 'Active Role: <strong style="color: var(--navy);">System Administrator</strong> &bull; Central user management, security policies &amp; archival audit control';
    } else {
      // Default / Project Manager session
      roleTagline.innerHTML = 'Active Role: <strong style="color: var(--navy);">Project Manager</strong> &bull; Operational correspondence routing, dispatch generation &amp; central archival custody';
    }
  }
});

// Clicking the banner logo opens the dashboard (login screens have none, so they reload)
document.addEventListener('click', function (e) {
  if (!e.target.closest('.dms-banner-brand > div:first-child')) return;
  var home = document.querySelector('a.brand-wrapper[href$="dashboard.html"]');
  if (home) window.location.href = home.href; else window.location.reload();
});

// The signed-in user. The real backend will supply this; for now it follows the login ID typed on the login screen.
window.DCMS.currentUser = function () {
  var users = {
    'mukhtar.ahmad': ['Engr. Mukhtar Ahmad', 'Project Manager', 'Civil Engineering'],
    'tariq.mahmood': ['Engr. Tariq Mahmood', 'GM / Head', 'Infrastructure'],
    'ayesha.siddiqui': ['Ms. Ayesha Siddiqui', 'Admin / Supervisor', 'Admin & Coordination'],
    'salman.raza': ['Engr. Salman Raza', 'Project Manager', 'Highways'],
    'kamran.iqbal': ['Mr. Kamran Iqbal', 'Dispatch Clerk', 'Central Registry']
  };
  var id = '';
  try { id = localStorage.getItem('dcms_login_id') || ''; } catch (e) {}
  id = id || 'mukhtar.ahmad';
  var u = users[id.toLowerCase()] || [id, 'System User', '--'];
  return { id: id, name: u[0], role: u[1], section: u[2] };
};

document.addEventListener('submit', function (e) {
  if (e.target.id !== 'loginForm') return;
  var field = e.target.querySelector('input[type="text"]');
  try { if (field && field.value.trim()) localStorage.setItem('dcms_login_id', field.value.trim()); } catch (err) {}
}, true);

// STATIC HOSTING (Vercel) cannot run PHP, so a form POST ends in "405 This page isn't working".
// There the saved documents are kept in this browser instead; a PHP server is not affected.
(function () {
  if (!/\.vercel\.app$/.test(window.location.hostname)) return;

  var KEY = 'dcms_saved_documents';
  var saved = [];
  try { saved = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
  // Every page reads saved documents through API_URL
  window.DCMS.API_URL = 'data:application/json,' + encodeURIComponent(JSON.stringify({ dispatches: saved }));

  function pad(n, width) { return String(n).padStart(width || 2, '0'); }

  function buildRecord(data, prefix) {
    function get(name) { return String(data.get(name) || '').trim(); }
    var now = new Date();
    var lastSeq = saved.reduce(function (max, d) {
      return Math.max(max, /^\d+$/.test(d.dispatch_no) ? Number(d.dispatch_no) : 0);
    }, 100);
    var recipients = [];
    for (var i = 1; i <= 50; i++) {
      if (get('doc_to' + i)) recipients.push({ doc_to: get('doc_to' + i), to_place: get('to_place' + i) });
    }
    var first = recipients[0] || { doc_to: get('doc_to'), to_place: get('to_place') };
    return {
      id: prefix + now.getTime(),
      dispatch_no: String(lastSeq + 1),
      ref_no: get('ref_no'), job_no: get('job_no'), access: get('access'), type: get('type'),
      delivery: get('Delivery') || 'Outgoing', file_no: get('File_No'),
      doc_from: get('doc_from'), from_place: get('from_place') || 'Islamabad',
      doc_to: first.doc_to, to_place: first.to_place, recipients: recipients,
      subject: get('subject'), sub_subject: get('sub_subject'), keywords: get('keywords'),
      confidential: get('confidential') && get('confidential') !== '0' ? 'confidential' : 'standard',
      shared_gm: get('SharedGM') || '1', issued_by: 'Engr. Mukhtar Ahmad',
      date: get('year')
        ? get('year') + '-' + pad(get('month')) + '-' + pad(get('day'))
        : now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate())
    };
  }

  document.addEventListener('submit', function (e) {
    // defaultPrevented: the page's own validation or search handler already took over
    if (e.defaultPrevented) return;
    var form = e.target;
    // getAttribute, because a field named "id" or "action" would shadow the form property
    var action = (form.getAttribute('action') || '').split('/').pop();
    var data = new FormData(form);
    var target = {
      'update_password.php': 'dashboard.html',
      'save_job.php': 'view_jobs.html',
      'save_user.php': 'view_users.html'
    }[action];

    if (action === 'generate_dispatch.php' || action === 'save_document.php') {
      var isDispatch = action === 'generate_dispatch.php';
      var record = buildRecord(data, isDispatch ? 'disp_' : 'doc_');
      var editId = isDispatch ? data.get('id') : '';
      var index = saved.findIndex(function (d) { return d.id === editId; });
      if (index > -1) {
        // Editing keeps the number and date already issued
        ['id', 'dispatch_no', 'date'].forEach(function (key) { record[key] = saved[index][key]; });
        saved[index] = record;
      } else {
        saved.unshift(record);
      }
      try {
        localStorage.setItem(KEY, JSON.stringify(saved));
      } catch (err) {
        e.preventDefault();
        window.DCMS.showResult(false, 'The record could not be saved in this browser.');
        return;
      }
      target = isDispatch
        ? 'view_Dispatch_number.html?' + new URLSearchParams({ issued: record.dispatch_no, ref: record.ref_no, updated: index > -1 ? '1' : '0' })
        : (record.delivery === 'Incoming' ? 'view_incoming_documents.html' : 'view_all_documents.html') + '?saved=1';
    } else if (action === 'update_document.php') {
      var r = buildRecord(data, 'doc_');
      var editedAt = saved.findIndex(function (d) { return d.id === data.get('id'); });
      if (editedAt > -1) {
        // A saved record keeps its id, number and attachments; only the edited values change
        var old = saved[editedAt];
        r = Object.assign({}, old, r, { id: old.id, dispatch_no: old.dispatch_no, files: old.files });
        saved[editedAt] = r;
        try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (err) {
          e.preventDefault();
          window.DCMS.showResult(false, 'The record could not be saved in this browser.');
          return;
        }
      }
      target = 'view_document.html?' + new URLSearchParams({
        updated: '1', id: editedAt > -1 ? r.id : '', ref: r.ref_no, job: r.job_no, diary: r.file_no, type: r.type, delivery: r.delivery,
        from: r.doc_from, from_place: r.from_place, to: r.doc_to, to_place: r.to_place,
        contracts: data.get('contracts') || '', confidential: data.get('confidential') || '',
        subject: r.subject, sub_subject: r.sub_subject, date: r.date
      }) + '#' + new URLSearchParams({ keywords: r.keywords });
    }

    if (!target) return;
    e.preventDefault();
    window.location.href = target;
  });
})();

// SAVE RESULT POPUP (Add Dispatch No. and Add Document)
window.DCMS.showResult = function (ok, message) {
  var overlay = document.createElement('div');
  overlay.className = 'modal-overlay active';
  overlay.id = 'saveResultPopup';
  overlay.innerHTML =
    '<div class="modal-card" role="alertdialog" style="max-width: 380px; text-align: center; padding: 28px 24px;">' +
      '<div style="width: 56px; height: 56px; margin: 0 auto 14px; border-radius: 50%; font-size: 28px; font-weight: 800; line-height: 56px; ' +
        (ok ? 'background: #d1fae5; color: #059669;">&#10003;' : 'background: #fee2e2; color: #dc2626;">&#10007;') + '</div>' +
      '<div style="font-size: 19px; font-weight: 800; color: var(--navy); margin-bottom: 6px;">' + (ok ? 'Success' : 'Failed') + '</div>' +
      '<div style="font-size: 14px; color: #475569; margin-bottom: 20px;">' + window.DCMS.escape(message) + '</div>' +
      '<button type="button" class="btn btn-primary" style="min-width: 110px; justify-content: center;">OK</button>' +
    '</div>';
  overlay.addEventListener('click', function (e) {
    if (e.target === overlay || e.target.closest('button')) overlay.remove();
  });
  document.body.appendChild(overlay);
  overlay.querySelector('button').focus();
};

// Success: the save handler sends the browser back with ?issued= or ?saved=1
(function () {
  // Read now, before the page's own script clears the address bar
  var params = new URLSearchParams(window.location.search);
  var issued = params.get('issued');
  if (!issued && params.get('saved') !== '1') return;
  var message = issued
    ? 'Dispatch No. ' + issued + (params.get('updated') === '1' ? ' updated successfully.' : ' saved successfully.')
    : 'Document saved successfully.';
  if (params.get('filefail') === '1') message += ' Some attachments could not be uploaded.';

  document.addEventListener('DOMContentLoaded', function () {
    window.DCMS.showResult(true, message);
    // A refresh must not show the popup again
    if (!issued) window.history.replaceState({}, document.title, window.location.pathname);
  });
})();

// Failure: send the form in the background, so a failed save keeps everything typed
document.addEventListener('submit', function (e) {
  if (e.defaultPrevented) return;
  var form = e.target;
  var action = form.getAttribute('action') || '';
  if (!/(generate_dispatch|save_document)\.php$/.test(action)) return;
  e.preventDefault();

  var buttons = form.querySelectorAll('[type="submit"]');
  var setBusy = function (busy) { buttons.forEach(function (b) { b.disabled = busy; }); };
  var data = new FormData(form);
  setBusy(true);

  fetch(action, { method: 'POST', body: data })
    .then(function (res) {
      if (!res.ok || !/[?&](issued|saved)=/.test(res.url)) throw new Error('not saved');
      window.location.href = res.url;
    })
    .catch(function () {
      setBusy(false);
      window.DCMS.showResult(false, 'The record was not saved. Please try again.');
    });
});
