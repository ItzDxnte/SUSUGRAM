(() => {
    "use strict";

    // =====================================================
    // STORAGE KEYS (SHARED WITH SUSUGRAM PAGES)
    // =====================================================
    const GATE_PASS_KEY = "susu_admin_gate_pass_v1";
    const ADMIN_SESSION_KEY = "susu_admin_unlocked_v1";

    const APPS_LIST_KEY = "susu_admin_applications_v1";
    const SINGLE_APP_KEY = "susuApplicationRecordV1";
    const INBOX_MSGS_KEY = "susu_official_inbox_by_ref_v1";
    const BELL_UNREAD_KEY = "susu_applicant_bell_unread_v1";
    const HOME_NOTIF_KEY = "susugram_home_notification";

    const PROFILE_STATS_KEY = "susu_profile_stats_v1";
    const DIRECTORY_ROLES_KEY = "susu_directory_roles_v1";
    const TAKEN_GROUPS_KEY = "susu_directory_taken_groups_v1";
    const LIKES_KEY = "susugram_feed_likes_v1";
    const COMMENTS_KEY = "susugram_feed_comments_v1";
    const VISITS_KEY = "susu_site_visits_v1";
    const LOGS_KEY = "susu_admin_activity_logs_v1";

    // Obfuscated credential check (never stored as plain text)
    const EXPECTED_NAME_CODES = [
        68, 97, 110, 116, 101, 82, 97, 110, 103, 32, 64, 115, 32, 74, 107, 97, 121
    ];
    const EXPECTED_PASS_CODES = [
        83, 101, 111, 117, 108, 105, 101, 115, 70, 97, 118,
        68, 97, 110, 116, 101, 77, 111, 114, 101, 116, 116, 105
    ];

    function matchesCodes(str, codes) {
        if (str.length !== codes.length) return false;
        for (let i = 0; i < codes.length; i++) {
            if (str.charCodeAt(i) !== codes[i]) return false;
        }
        return true;
    }


    const $ = (id) => document.getElementById(id);

    // =====================================================
    // STEP 3 -> STEP 4 -> STEP 5 GATE FLOW
    // =====================================================
    function hasValidFeedGatePass() {
        try {
            const raw = sessionStorage.getItem(GATE_PASS_KEY);
            if (!raw) return false;
            const parsed = JSON.parse(raw);
            return Boolean(parsed && parsed.expiresAt && Date.now() <= parsed.expiresAt);
        } catch {
            return false;
        }
    }

    function isSessionUnlocked() {
        try {
            return sessionStorage.getItem(ADMIN_SESSION_KEY) === "true";
        } catch {
            return false;
        }
    }

    

    let selectedAppId = null;
    let editingMessageIndex = null;

    function enforceEntryGate() {
        if (isSessionUnlocked()) {
            showAdminShell();
            return;
        }

        if (!hasValidFeedGatePass()) {
            window.location.replace("feed.html");
            return;
        }

        $("authGate").hidden = false;
    }

        async function syncAllFromCloud() {
        const cloud = window.SUSU_CLOUD;
        if (!cloud) return;
        try {
                    await Promise.all([
            cloud.fetchGlobalStats(),
            cloud.fetchCloudApplications(),
            cloud.fetchCloudDirectoryRoles(),
                        cloud.fetchCloudTakenGroups ? cloud.fetchCloudTakenGroups() : Promise.resolve([]),
            cloud.fetchCloudLikes(),
            cloud.fetchAllCloudComments(),
            cloud.fetchCloudActivityLogs()
        ]);

            renderAllAdmin();
            if (selectedAppId) {
                openApplicationDetail(selectedAppId);
            }
        } catch (err) {
            console.warn("Admin cloud sync warning:", err);
        }
    }

      function showAdminShell() {
      $("authGate").hidden = true;
      $("decoyOverlay").hidden = true;
      $("adminShell").hidden = false;
      renderAllAdmin();
      syncAllFromCloud();
  }



    $("exitToFeedBtn").addEventListener("click", () => {
        window.location.href = "feed.html";
    });

      $("adminLoginForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const enteredName = $("adminNameInput").value.trim();
        const enteredPass = $("adminPassInput").value.trim();
        const errEl = $("authError");

        if (!enteredName || !enteredPass) {
            errEl.textContent = "Please enter both Admin Name and Password.";
            errEl.hidden = false;
            return;
        }

        if (
            !matchesCodes(enteredName, EXPECTED_NAME_CODES) ||
            !matchesCodes(enteredPass, EXPECTED_PASS_CODES)
        ) {
            errEl.textContent = "Verification failed. Check your Admin Name and Password.";
            errEl.hidden = false;
            return;
        }

        errEl.hidden = true;
        // Step 5: Show decoy "DENIED" modal; clicking the word "DENIED" unlocks the panel
        $("decoyOverlay").hidden = false;
    });


    $("decoyDismissBtn").addEventListener("click", () => {
        $("decoyOverlay").hidden = true;
    });

    $("deniedTriggerWord").addEventListener("click", (e) => {
        e.stopPropagation();
        sessionStorage.removeItem(GATE_PASS_KEY);
        sessionStorage.setItem(ADMIN_SESSION_KEY, "true");
        addActivityLog("Admin Session", "Unlocked Admin Panel via checkpoint 5.");
        showAdminShell();
    });

    $("lockAdminBtn").addEventListener("click", () => {
        sessionStorage.removeItem(ADMIN_SESSION_KEY);
        window.location.href = "feed.html";
    });

    // =====================================================
    // STORAGE HELPERS & ACTIVITY LOG
    // =====================================================
    function readJSON(key, fallback) {
        try {
            const v = JSON.parse(localStorage.getItem(key) || "null");
            return v ?? fallback;
        } catch {
            return fallback;
        }
    }

    function writeJSON(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    function recordVisitOnce() {
        const visits = Number(localStorage.getItem(VISITS_KEY) || "0");
        if (!sessionStorage.getItem("susu_counted_visit")) {
            localStorage.setItem(VISITS_KEY, String(visits + 1));
            sessionStorage.setItem("susu_counted_visit", "1");
        }
    }

        function addActivityLog(action, details) {
        const logs = readJSON(LOGS_KEY, []);
        const entry = {
            id: "log-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
            action,
            details,
            at: new Date().toISOString()
        };
        logs.unshift(entry);
        writeJSON(LOGS_KEY, logs.slice(0, 200));

        if (window.SUSU_CLOUD && window.SUSU_CLOUD.pushCloudActivityLog) {
            window.SUSU_CLOUD.pushCloudActivityLog(entry).catch(() => {});
        }
    }


    function getApplications() {
        const list = readJSON(APPS_LIST_KEY, []);
        const single = readJSON(SINGLE_APP_KEY, null);

        if (single && single.reference && !list.some((a) => a.reference === single.reference)) {
            list.unshift({
                id: single.reference,
                reference: single.reference,
                                rpName: (single.answers?.preferredName || "").trim() || "Applicant",
                role: (single.answers?.intendedRole || "").trim()
                    || (single.answers?.alternativeRoles || "").trim()
                    || (single.answers?.placement === "Student" ? "Student" : "Not specified"),
                placement: single.answers?.placement || "Student",
                whatsapp: single.answers?.phoneNumber || "",
                status: "pending",
                letterSent: false,
                submittedAt: single.submittedAt || new Date().toISOString(),
                history: [{ text: "Submitted application", at: single.submittedAt || new Date().toISOString() }]
            });
            writeJSON(APPS_LIST_KEY, list);
        }
        return list;
    }

    function saveApplications(list) {
        writeJSON(APPS_LIST_KEY, list);
    }

    function getInboxMessagesMap() {
        return readJSON(INBOX_MSGS_KEY, {});
    }

    function saveInboxMessagesMap(map) {
        writeJSON(INBOX_MSGS_KEY, map);
    }

    function triggerBellOneForApplicant(refId) {
        const unreadMap = readJSON(BELL_UNREAD_KEY, {});
        unreadMap[refId] = true;
        writeJSON(BELL_UNREAD_KEY, unreadMap);
        localStorage.setItem(HOME_NOTIF_KEY, "unread");
    }

    // =====================================================
    // TABS NAVIGATION
    // =====================================================
    document.querySelectorAll(".admin-tab").forEach((tab) => {
        tab.addEventListener("click", () => {
            document.querySelectorAll(".admin-tab").forEach((t) => t.classList.remove("active"));
            document.querySelectorAll(".admin-section").forEach((s) => s.classList.remove("active"));
            tab.classList.add("active");
            $("sec-" + tab.dataset.section).classList.add("active");
        });
    });

    // =====================================================
    // 1. INSIGHTS & PROFILE STATS
    // =====================================================
    function renderOverview() {
        const apps = getApplications();
        const visits = Number(localStorage.getItem(VISITS_KEY) || "0");
        const approved = apps.filter((a) => a.status === "approved").length;
        const pending = apps.filter((a) => a.status === "pending").length;

        $("metricVisits").textContent = String(visits);
        $("metricAppsTotal").textContent = String(apps.length);
        $("metricAppsApproved").textContent = String(approved);
            $("metricAppsPending").textContent = String(pending);
    const vpApproved = apps.filter((a) => {
        const p = a.placement || a.answers?.placement || "";
        return a.status === "approved" && p === "Vice-Principal";
    }).length;
    if ($("unsentBadge")) {
        const unsentCount = apps.filter((a) => a.status === "approved" && !a.letterSent).length;
        $("unsentBadge").textContent = `${unsentCount} pending · VP: ${vpApproved}/2`;
    }


        const unsent = apps.filter((a) => a.status === "approved" && !a.letterSent);
        $("unsentBadge").textContent = `${unsent.length} pending`;

        const unsentBox = $("unsentLettersList");
        unsentBox.replaceChildren();

        if (!unsent.length) {
            unsentBox.innerHTML = `<div class="item-card"><span class="item-meta">All approved applicants have received their acceptance letter.</span></div>`;
        } else {
            unsent.forEach((app) => {
                const card = document.createElement("div");
                card.className = "item-card";
                card.innerHTML = `
                    <div class="item-top">
                        <span class="item-title">${escapeHtml(app.rpName)} (${escapeHtml(app.reference)})</span>
                        <span class="status-pill status-correction">Letter Not Sent</span>
                    </div>
                    <span class="item-meta">Role: ${escapeHtml(app.role)} · Approved, awaiting Inbox acceptance letter.</span>
                `;
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "btn-approve";
                btn.textContent = "Open in Official Inbox";
                btn.addEventListener("click", () => {
                    jumpToInboxForApplicant(app.reference, true);
                });
                card.appendChild(btn);
                unsentBox.appendChild(card);
            });
        }

        const stats = readJSON(PROFILE_STATS_KEY, { followers: 150, following: 5 });
        $("profileFollowersInput").value = stats.followers ?? 150;
        $("profileFollowingInput").value = stats.following ?? 5;
    }

        $("saveProfileStatsBtn").addEventListener("click", async () => {
        const followers = Math.max(0, Number($("profileFollowersInput").value) || 0);
        const following = Math.max(0, Number($("profileFollowingInput").value) || 0);
        writeJSON(PROFILE_STATS_KEY, { followers, following });
        addActivityLog("Profile Stats", `Updated followers to ${followers} and following to ${following}.`);
        $("profileStatsFeedback").textContent = `Saved: ${followers} followers · ${following} following.`;

        if (window.SUSU_CLOUD && window.SUSU_CLOUD.saveCloudProfileStats) {
            try {
                await window.SUSU_CLOUD.saveCloudProfileStats(followers, following);
                $("profileStatsFeedback").textContent = `Synced to cloud: ${followers} followers · ${following} following.`;
            } catch (err) {
                console.warn("Cloud profile stats sync failed:", err);
            }
        }
    });


    // =====================================================
    // 2. APPLICATIONS CONTROL + SEARCH + HISTORY
    // =====================================================
    function renderApplications() {
        const query = ($("appSearchInput").value || "").trim().toLowerCase();
        const statusFilter = $("appStatusFilter").value;
        const apps = getApplications();

        const filtered = apps.filter((a) => {
            const matchesStatus = statusFilter === "all" || a.status === statusFilter;
            const hay = `${a.rpName} ${a.reference} ${a.role} ${a.placement} ${a.whatsapp}`.toLowerCase();
            return matchesStatus && (!query || hay.includes(query));
        });

        $("appSearchCount").textContent = `${filtered.length} shown`;
        const listEl = $("applicationsList");
        listEl.replaceChildren();

        if (!filtered.length) {
            listEl.innerHTML = `<div class="item-card"><span class="item-meta">No matching applications found.</span></div>`;
            return;
        }

        filtered.forEach((app) => {
            const card = document.createElement("div");
            card.className = "item-card";
            card.innerHTML = `
                <div class="item-top">
                    <span class="item-title">${escapeHtml(app.rpName)}</span>
                    <span class="status-pill status-${app.status}">${escapeHtml(app.status)}</span>
                </div>
                <span class="item-meta">Ref: <strong>${escapeHtml(app.reference)}</strong> · Role: ${escapeHtml(app.role)} · ${escapeHtml(app.placement)}</span>
            `;

            const row = document.createElement("div");
            row.className = "action-row";

            const openBtn = document.createElement("button");
            openBtn.type = "button";
            openBtn.className = "btn-chip";
            openBtn.textContent = "Inspect & Decide";
            openBtn.addEventListener("click", () => openApplicationDetail(app.reference));

            const copyBtn = document.createElement("button");
            copyBtn.type = "button";
            copyBtn.className = "btn-chip";
            copyBtn.textContent = "Copy Ref ID";
            copyBtn.addEventListener("click", async () => {
                try {
                    await navigator.clipboard.writeText(app.reference);
                    copyBtn.textContent = "Copied!";
                    setTimeout(() => { copyBtn.textContent = "Copy Ref ID"; }, 1200);
                } catch {
                    prompt("Reference ID:", app.reference);
                }
            });

            row.append(openBtn, copyBtn);
            card.appendChild(row);
            listEl.appendChild(card);
        });
    }

    function openApplicationDetail(refId) {
        const app = getApplications().find((a) => a.reference === refId);
        if (!app) return;

        selectedAppId = refId;
        $("applicationDetailCard").hidden = false;
        $("detailApplicantName").textContent = `${app.rpName} — ${app.reference}`;
        $("decisionReasonInput").value = "";

        $("applicationDetailBody").innerHTML = `
            <div class="detail-row"><strong>RP Name:</strong> ${escapeHtml(app.rpName)}</div>
            <div class="detail-row"><strong>Reference ID:</strong> ${escapeHtml(app.reference)}</div>
            <div class="detail-row"><strong>Placement:</strong> ${escapeHtml(app.placement)}</div>
            <div class="detail-row"><strong>Intended Role:</strong> ${escapeHtml(app.role)}</div>
            <div class="detail-row"><strong>WhatsApp:</strong> ${escapeHtml(app.whatsapp || "Not provided")}</div>
            <div class="detail-row"><strong>Status:</strong> <span class="status-pill status-${app.status}">${escapeHtml(app.status)}</span></div>
            <div class="detail-row"><strong>Acceptance Letter Sent:</strong> ${app.letterSent ? "Yes" : "No"}</div>
        `;

        const histEl = $("applicationHistoryList");
        histEl.replaceChildren();
        (app.history || []).forEach((h) => {
            const li = document.createElement("li");
            li.textContent = `${new Date(h.at).toLocaleString()} — ${h.text}`;
            histEl.appendChild(li);
        });
    }

    function applyApplicationDecision(newStatus) {
        if (!selectedAppId) return;
        const reason = ($("decisionReasonInput").value || "").trim();
        const apps = getApplications();
        const idx = apps.findIndex((a) => a.reference === selectedAppId);
        if (idx === -1) return;

        const target = apps[idx];
        target.status = newStatus;
        target.history = target.history || [];
        target.history.push({
            text: `Marked as ${newStatus}${reason ? " — Reason: " + reason : ""}`,
            at: new Date().toISOString()
        });

                saveApplications(apps);
        if (window.SUSU_CLOUD && window.SUSU_CLOUD.updateCloudApplication) {
            window.SUSU_CLOUD.updateCloudApplication(target.reference, {
                status: target.status,
                history: target.history
            }).catch((err) => console.warn("Cloud application update failed:", err));
        }

        addActivityLog(
            `Application ${newStatus.toUpperCase()}`,
            `${target.rpName} (${target.reference})${reason ? ": " + reason : ""}`
        );

        renderAllAdmin();
        openApplicationDetail(selectedAppId);
    }


    $("approveAppBtn").addEventListener("click", () => applyApplicationDecision("approved"));
    $("correctionAppBtn").addEventListener("click", () => applyApplicationDecision("correction"));
    $("rejectAppBtn").addEventListener("click", () => applyApplicationDecision("rejected"));
    $("closeDetailBtn").addEventListener("click", () => {
        selectedAppId = null;
        $("applicationDetailCard").hidden = true;
    });
    
            const APPLICATION_FIELD_LABELS = {
        route: "Application Route",
        preferredName: "1. Preferred Name",
        countrySearch: "2a. Country & Calling Code",
        phoneNumber: "2b. WhatsApp Number",
        motivation: "3. Motivation / Connection to SUSU",
        intendedRole: "4. Current / Intended Role",
        alternativeRoles: "5. Alternative Roles",
        placement: "6. Placement",
        participation: "7. Participation",
        priorExperience: "8. Previous community experience",
        experienceDetails: "8a. Experience details"
    };


    const CONDITIONAL_FIELD_LABELS = {
        subjectOne: "Professor · Preferred Subject 1",
        subjectTwo: "Professor · Preferred Subject 2",
        assistantProfessor: "Vice-Principal · Assistant Professor Interest",
        assistantSubjectOne: "Vice-Principal · Teaching Subject 1",
        assistantSubjectTwo: "Vice-Principal · Teaching Subject 2"
    };

    function openFullApplicationModal(refId) {
        const app = getApplications().find((a) => a.reference === refId);
        if (!app) return;

        $("fullAppModalTitle").textContent = `${app.rpName} (${app.reference})`;
        const bodyEl = $("fullAppModalBody");
        bodyEl.replaceChildren();

        const entries = [];
        entries.push(["Reference ID", app.reference]);
        entries.push(["Submitted At", app.submittedAt ? new Date(app.submittedAt).toLocaleString() : "Not recorded"]);
        entries.push(["Status", app.status]);
        entries.push(["Acceptance Letter Sent", app.letterSent ? "Yes" : "No"]);

        const ans = app.answers || {};
        if (app.route || ans.route) {
            entries.push(["Application Route", app.route || ans.route]);
        }

        const codeMatch = (ans.countrySearch || "").match(/\+(\d{1,4})$/);
        if (codeMatch && ans.phoneNumber) {
            entries.push(["Full WhatsApp Number", `+${codeMatch[1]} ${ans.phoneNumber}`]);
        }

            Object.entries(APPLICATION_FIELD_LABELS).forEach(([key, label]) => {
        if (key === "route") return;
        const val = ans[key];
        entries.push([label, typeof val === "string" && val.trim() !== "" ? val : "Not provided"]);
    });


        const cond = Object.assign({}, ans.conditionalValues || {}, app.conditionalValues || {});
        Object.entries(CONDITIONAL_FIELD_LABELS).forEach(([key, label]) => {
            const val = cond[key];
            if (typeof val === "string" && val.trim() !== "") {
                entries.push([label, val]);
            }
        });

        Object.entries(cond).forEach(([key, val]) => {
            if (CONDITIONAL_FIELD_LABELS[key]) return;
            if (typeof val === "string" && val.trim() !== "") {
                entries.push([key, val]);
            }
        });

        entries.forEach(([label, val]) => {
            const box = document.createElement("div");
            box.className = "full-app-field";
            box.innerHTML = `<strong>${escapeHtml(label)}</strong><span>${escapeHtml(val)}</span>`;
            bodyEl.appendChild(box);
        });

        $("fullAppModal").hidden = false;
    }

    $("viewFullAppBtn").addEventListener("click", () => {
        if (selectedAppId) {
            openFullApplicationModal(selectedAppId);
        }
    });

    $("closeFullAppModalBtn").addEventListener("click", () => {
        $("fullAppModal").hidden = true;
    });

    $("fullAppModal").addEventListener("click", (e) => {
        if (e.target === $("fullAppModal")) {
            $("fullAppModal").hidden = true;
        }
    });


    $("appSearchInput").addEventListener("input", renderApplications);
    $("appStatusFilter").addEventListener("change", renderApplications);

    // =====================================================
    // 3. OFFICIAL INBOX CONTROLLER (ADD / EDIT / DELETE)
    // =====================================================
    function jumpToInboxForApplicant(refId, insertLetter) {
        document.querySelectorAll(".admin-tab").forEach((t) => {
            t.classList.toggle("active", t.dataset.section === "inbox");
        });
        document.querySelectorAll(".admin-section").forEach((s) => {
            s.classList.toggle("active", s.id === "sec-inbox");
        });
        renderInboxTab(refId);
        if (insertLetter) {
            fillAcceptanceLetterTemplate();
        }
    }

    function fillAcceptanceLetterTemplate() {
        const refId = $("inboxApplicantSelect").value;
        const app = getApplications().find((a) => a.reference === refId);
        const name = app ? app.rpName : "Seoulie";
        const role = app ? app.role : "your chosen role";
        $("officialMessageInput").value =
            `Dear ${name},\n\nCongratulations — your application (${refId}) for Seoul University as ${role} has been approved.\n\nWelcome to SUSUGRAM — CHAPTER III :: THE CONVERGENCE.\n\n— seoul.university.official`;
    }

    function renderInboxTab(preferredRef) {
        const apps = getApplications();
        const select = $("inboxApplicantSelect");
        const prev = preferredRef || select.value;
        select.replaceChildren();

        if (!apps.length) {
            select.innerHTML = `<option value="">No applicants yet</option>`;
            $("selectedApplicantMeta").textContent = "Submit or seed an application first.";
            $("applicantMessagesList").innerHTML = "";
            return;
        }

        apps.forEach((app) => {
            const opt = document.createElement("option");
            opt.value = app.reference;
            opt.textContent = `${app.rpName} (${app.reference}) — ${app.status}`;
            select.appendChild(opt);
        });

        if (prev && apps.some((a) => a.reference === prev)) {
            select.value = prev;
        }

        renderSelectedApplicantInbox();
    }

    
                function renderSelectedApplicantInbox() {
        const refId = $("inboxApplicantSelect").value;
        const msgMap = getInboxMessagesMap();
        const msgs = Array.isArray(msgMap[refId]) ? msgMap[refId] : [];

        if (refId && window.SUSU_CLOUD && window.SUSU_CLOUD.fetchCloudInboxByRef && !renderSelectedApplicantInbox._fetching) {

            renderSelectedApplicantInbox._fetching = true;
            window.SUSU_CLOUD.fetchCloudInboxByRef(refId)
                .then((cloudThread) => {
                    const currentMap = getInboxMessagesMap();
                    currentMap[refId] = cloudThread.messages;
                    saveInboxMessagesMap(currentMap);
                    renderSelectedApplicantInbox._fetching = false;
                    if ($("inboxApplicantSelect").value === refId) {
                        drawInboxMessagesList(refId, cloudThread.messages);
                    }
                })
                .catch(() => {
                    renderSelectedApplicantInbox._fetching = false;
                });
        }
        drawInboxMessagesList(refId, msgs);
    }

      function drawInboxMessagesList(refId, msgs) {
        const app = getApplications().find((a) => a.reference === refId);


        $("selectedApplicantMeta").textContent = app
            ? `RP Name: ${app.rpName} · Ref: ${app.reference} · Status: ${app.status.toUpperCase()} · Letter Sent: ${app.letterSent ? "Yes" : "No"}`
            : "";

        const listEl = $("applicantMessagesList");
        listEl.replaceChildren();

        if (!msgs.length) {
            listEl.innerHTML = `<div class="item-card"><span class="item-meta">No official messages sent to this applicant yet.</span></div>`;
            return;
        }

        msgs.forEach((m, index) => {
            const card = document.createElement("div");
            card.className = "item-card";
            card.innerHTML = `
                <div class="item-top">
                    <span class="item-title">seoul.university.official</span>
                    <span class="item-meta">${new Date(m.at).toLocaleString()}${m.edited ? " · edited" : ""}</span>
                </div>
                <p class="detail-row">${escapeHtml(m.text)}</p>
            `;

            const row = document.createElement("div");
            row.className = "action-row";

            const editBtn = document.createElement("button");
            editBtn.type = "button";
            editBtn.className = "btn-chip";
            editBtn.textContent = "Edit";
            editBtn.addEventListener("click", () => {
                editingMessageIndex = index;
                $("officialMessageInput").value = m.text;
                $("cancelEditMessageBtn").hidden = false;
                $("sendOfficialMessageBtn").textContent = "Save Edited Message";
            });

            const delBtn = document.createElement("button");
            delBtn.type = "button";
            delBtn.className = "btn-chip btn-danger-chip";
            delBtn.textContent = "Delete";
            
                        delBtn.addEventListener("click", () => {
                const currentMap = getInboxMessagesMap();
                const arr = currentMap[refId] || [];
                arr.splice(index, 1);
                currentMap[refId] = arr;
                saveInboxMessagesMap(currentMap);

                if (window.SUSU_CLOUD && window.SUSU_CLOUD.saveCloudInboxThread) {
                    const bellMap = readJSON(BELL_UNREAD_KEY, {});
                    window.SUSU_CLOUD.saveCloudInboxThread(refId, arr, Boolean(bellMap[refId])).catch(() => {});
                }

                addActivityLog("Inbox Message Deleted", `Deleted a message for ${refId}.`);
                drawInboxMessagesList(refId, arr);
            });


            row.append(editBtn, delBtn);
            card.appendChild(row);
            listEl.appendChild(card);
        });
    }

    $("inboxApplicantSelect").addEventListener("change", () => {
        editingMessageIndex = null;
        $("cancelEditMessageBtn").hidden = true;
        $("sendOfficialMessageBtn").textContent = 'Send & Notify ("1")';
        renderSelectedApplicantInbox();
    });

    $("insertAcceptanceTemplateBtn").addEventListener("click", fillAcceptanceLetterTemplate);

    $("cancelEditMessageBtn").addEventListener("click", () => {
        editingMessageIndex = null;
        $("officialMessageInput").value = "";
        $("cancelEditMessageBtn").hidden = true;
        $("sendOfficialMessageBtn").textContent = 'Send & Notify ("1")';
    });

    $("sendOfficialMessageBtn").addEventListener("click", () => {
        const refId = $("inboxApplicantSelect").value;
        const text = ($("officialMessageInput").value || "").trim();
        if (!refId || !text) return;

        const msgMap = getInboxMessagesMap();
        const arr = Array.isArray(msgMap[refId]) ? msgMap[refId] : [];

        if (editingMessageIndex !== null && arr[editingMessageIndex]) {
            arr[editingMessageIndex].text = text;
            arr[editingMessageIndex].edited = true;
            arr[editingMessageIndex].at = new Date().toISOString();
            addActivityLog("Inbox Message Edited", `Updated official message for ${refId}.`);
        } else {
            arr.push({
                id: "msg-" + Date.now(),
                sender: "seoul.university.official",
                text,
                at: new Date().toISOString(),
                edited: false
            });

            const apps = getApplications();
            const targetApp = apps.find((a) => a.reference === refId);
            if (targetApp) {
                targetApp.letterSent = true;
                targetApp.history = targetApp.history || [];
                targetApp.history.push({
                    text: "Sent official Inbox message & triggered notification badge",
                    at: new Date().toISOString()
                });
                saveApplications(apps);
            }

            triggerBellOneForApplicant(refId);
            addActivityLog("Inbox Message Sent", `Sent official message to ${refId} (notification badge set to 1).`);
        }

                msgMap[refId] = arr;
        saveInboxMessagesMap(msgMap);

        if (window.SUSU_CLOUD && window.SUSU_CLOUD.saveCloudInboxThread) {
            const bellMap = readJSON(BELL_UNREAD_KEY, {});
            window.SUSU_CLOUD.saveCloudInboxThread(refId, arr, Boolean(bellMap[refId])).catch(() => {});
        }
        if (window.SUSU_CLOUD && window.SUSU_CLOUD.updateCloudApplication) {
            const targetApp = getApplications().find((a) => a.reference === refId);
            if (targetApp) {
                window.SUSU_CLOUD.updateCloudApplication(refId, {
                    letterSent: Boolean(targetApp.letterSent),
                    history: targetApp.history || []
                }).catch(() => {});
            }
        }

        editingMessageIndex = null;
        $("officialMessageInput").value = "";
        $("cancelEditMessageBtn").hidden = true;
        $("sendOfficialMessageBtn").textContent = 'Send & Notify ("1")';
        renderAllAdmin();
    });


    // =====================================================
    // 4. DIRECTORY & VACANCY MANAGER
    // =====================================================
    function getDirectoryRoles() {
        return readJSON(DIRECTORY_ROLES_KEY, [
            { id: "role-1", name: "Student Council President", group: "Campus Leadership", status: "vacant" },
            { id: "role-2", name: "Literature Club Lead", group: "Clubs & Societies", status: "taken" }
        ]);
    }

    function saveDirectoryRoles(roles) {
        writeJSON(DIRECTORY_ROLES_KEY, roles);
    }

    $("addDirectoryRoleBtn").addEventListener("click", () => {
        const name = ($("newRoleName").value || "").trim();
        const group = ($("newRoleGroup").value || "").trim() || "General";
        const status = $("newRoleStatus").value;
        if (!name) return;

                const roles = getDirectoryRoles();
        const newRole = {
            id: "role-" + Date.now(),
            name,
            group,
            status
        };
        roles.unshift(newRole);
        saveDirectoryRoles(roles);
        if (window.SUSU_CLOUD && window.SUSU_CLOUD.upsertCloudDirectoryRole) {
            window.SUSU_CLOUD.upsertCloudDirectoryRole(newRole).catch(() => {});
        }
        addActivityLog("Directory Role Added", `Added "${name}" (${group}) as ${status}.`);
        $("newRoleName").value = "";
        $("newRoleGroup").value = "";
        renderDirectoryTab();
    });


    $("directoryFilterSelect").addEventListener("change", renderDirectoryTab);

    function renderDirectoryTab() {
        const filter = $("directoryFilterSelect").value;
        const roles = getDirectoryRoles().filter((r) => filter === "all" || r.status === filter);
        const listEl = $("directoryRolesList");
        listEl.replaceChildren();

        if (!roles.length) {
            listEl.innerHTML = `<div class="item-card"><span class="item-meta">No roles in this filter.</span></div>`;
            return;
        }

        roles.forEach((role) => {
            const card = document.createElement("div");
            card.className = "item-card";
            card.innerHTML = `
                <div class="item-top">
                    <span class="item-title">${escapeHtml(role.name)}</span>
                    <span class="status-pill ${role.status === "vacant" ? "status-approved" : "status-rejected"}">${role.status === "vacant" ? "Vacant" : "Non-Vacant"}</span>
                </div>
                                <span class="item-meta">From: ${escapeHtml(role.group)}</span>

            `;

            const row = document.createElement("div");
            row.className = "action-row";

            const toggleBtn = document.createElement("button");
            toggleBtn.type = "button";
            toggleBtn.className = "btn-chip";
            toggleBtn.textContent = role.status === "vacant" ? "Mark Non-Vacant" : "Mark Vacant";
                        toggleBtn.addEventListener("click", () => {
                const all = getDirectoryRoles();
                const item = all.find((x) => x.id === role.id);
                if (!item) return;
                item.status = item.status === "vacant" ? "taken" : "vacant";
                saveDirectoryRoles(all);
                if (window.SUSU_CLOUD && window.SUSU_CLOUD.upsertCloudDirectoryRole) {
                    window.SUSU_CLOUD.upsertCloudDirectoryRole(item).catch(() => {});
                }
                addActivityLog("Vacancy Updated", `"${item.name}" set to ${item.status}.`);
                renderDirectoryTab();
            });

            const delBtn = document.createElement("button");
            delBtn.type = "button";
            delBtn.className = "btn-chip btn-danger-chip";
            delBtn.textContent = "Remove";
            delBtn.addEventListener("click", () => {
                const all = getDirectoryRoles().filter((x) => x.id !== role.id);
                saveDirectoryRoles(all);
                if (window.SUSU_CLOUD && window.SUSU_CLOUD.deleteCloudDirectoryRole) {
                    window.SUSU_CLOUD.deleteCloudDirectoryRole(role.id).catch(() => {});
                }
                addActivityLog("Directory Role Removed", `Removed "${role.name}".`);
                renderDirectoryTab();
            });


            row.append(toggleBtn, delBtn);
            card.appendChild(row);
            listEl.appendChild(card);
        });
        
                renderTakenGroupsList();
    }
    
        function getTakenGroups() {
        const raw = readJSON(TAKEN_GROUPS_KEY, []);
        if (!Array.isArray(raw)) return [];
        return raw
            .map((item) => (typeof item === "string" ? { group: item } : item))
            .filter((item) => item && String(item.group || "").trim());
    }

    function saveTakenGroups(groups) {
        writeJSON(TAKEN_GROUPS_KEY, groups);
    }

    function normalizeTakenGroupKey(name) {
        return String(name || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "");
    }

    $("markGroupTakenBtn").addEventListener("click", () => {
        const input = $("takenGroupNameInput");
        const rawName = (input ? input.value : "").trim();
        if (!rawName) return;

        const targetKey = normalizeTakenGroupKey(rawName);
        const current = getTakenGroups();
        if (!current.some((g) => normalizeTakenGroupKey(g.group) === targetKey)) {
            current.unshift({
                id: "group-" + Date.now(),
                group: rawName,
                at: new Date().toISOString()
            });
            saveTakenGroups(current);
        }

        if (window.SUSU_CLOUD && window.SUSU_CLOUD.upsertCloudTakenGroup) {
            window.SUSU_CLOUD.upsertCloudTakenGroup(rawName).catch(() => {});
        }

        addActivityLog("Group Marked Taken", `Marked group "${rawName}" as taken/full.`);
        if (input) input.value = "";
        renderTakenGroupsList();
    });

    function renderTakenGroupsList() {
        const listEl = $("takenGroupsList");
        if (!listEl) return;
        const groups = getTakenGroups();
        listEl.replaceChildren();

        if (!groups.length) {
            listEl.innerHTML = `<div class="item-card"><span class="item-meta">No groups marked as taken yet.</span></div>`;
            return;
        }

        groups.forEach((item) => {
            const card = document.createElement("div");
            card.className = "item-card";
            card.innerHTML = `
                <div class="item-top">
                    <span class="item-title">${escapeHtml(item.group)}</span>
                    <span class="status-pill status-rejected">Taken / Full</span>
                </div>
            `;

            const unmarkBtn = document.createElement("button");
            unmarkBtn.type = "button";
            unmarkBtn.className = "btn-chip";
            unmarkBtn.textContent = "Reopen Group";
            unmarkBtn.addEventListener("click", () => {
                const updated = getTakenGroups().filter(
                    (g) => normalizeTakenGroupKey(g.group) !== normalizeTakenGroupKey(item.group)
                );
                saveTakenGroups(updated);
                if (window.SUSU_CLOUD && window.SUSU_CLOUD.deleteCloudTakenGroup) {
                    window.SUSU_CLOUD.deleteCloudTakenGroup(item.group).catch(() => {});
                }
                addActivityLog("Group Reopened", `Removed "${item.group}" from taken groups.`);
                renderTakenGroupsList();
            });

            card.appendChild(unmarkBtn);
            listEl.appendChild(card);
        });
    }


    // =====================================================
    // 5. LIKES & COMMENTS MODERATION
    // =====================================================
    function renderCommunityTab() {
    if (window.SUSU_CLOUD && window.SUSU_CLOUD.fetchAllCloudComments && !renderCommunityTab._fetching) {
        renderCommunityTab._fetching = true;
        window.SUSU_CLOUD.fetchAllCloudComments()
            .then(() => {
                renderCommunityTab._fetching = false;
                drawCommunityTabContent();
            })
            .catch(() => {
                renderCommunityTab._fetching = false;
            });
    }
    drawCommunityTabContent();
}

function drawCommunityTabContent() {
    const likesMap = readJSON(LIKES_KEY, {});

        const likesEl = $("likesSummaryList");
        likesEl.replaceChildren();

        const entries = Object.entries(likesMap);
        if (!entries.length) {
            likesEl.innerHTML = `<div class="item-card"><span class="item-meta">No recorded post likes yet.</span></div>`;
        } else {
            entries.forEach(([postId, info]) => {
                const count = Number(info?.count) || 0;
                const card = document.createElement("div");
                card.className = "item-card";
                card.innerHTML = `
                    <div class="item-top">
                        <span class="item-title">${escapeHtml(postId)}</span>
                        <span class="badge-soft">+${count} ${count === 1 ? "like" : "likes"}</span>
                    </div>
                `;
                likesEl.appendChild(card);
            });
        }

        const commentsMap = readJSON(COMMENTS_KEY, {});
        const commentsEl = $("adminCommentsList");
        commentsEl.replaceChildren();

        let totalComments = 0;
        Object.entries(commentsMap).forEach(([postId, arr]) => {
            if (!Array.isArray(arr)) return;
            arr.forEach((c, idx) => {
                totalComments++;
                const card = document.createElement("div");
                card.className = "item-card";
                card.innerHTML = `
                    <div class="item-top">
                        <span class="item-title">${escapeHtml(c.name || "Visitor")}</span>
                        <span class="item-meta">Post: ${escapeHtml(postId)}</span>
                    </div>
                    <p class="detail-row">${escapeHtml(c.text || "")}</p>
                `;
                const delBtn = document.createElement("button");
                delBtn.type = "button";
                delBtn.className = "btn-chip btn-danger-chip";
                delBtn.textContent = "Delete Comment (Admin)";
                                delBtn.addEventListener("click", () => {
                    const freshMap = readJSON(COMMENTS_KEY, {});
                    if (Array.isArray(freshMap[postId])) {
                        freshMap[postId].splice(idx, 1);
                        writeJSON(COMMENTS_KEY, freshMap);
                        if (window.SUSU_CLOUD && window.SUSU_CLOUD.saveCloudCommentsByPost) {
                            window.SUSU_CLOUD.saveCloudCommentsByPost(postId, freshMap[postId]).catch(() => {});
                        }
                                                addActivityLog("Comment Deleted", `Removed comment by "${c.name || "Visitor"}" on ${postId}.`);
                        drawCommunityTabContent();

                    }
                });
                card.appendChild(delBtn);
                commentsEl.appendChild(card);
            });
        });

        if (!totalComments) {
            commentsEl.innerHTML = `<div class="item-card"><span class="item-meta">No comments across Feed or Profile yet.</span></div>`;
        }
    }

    // =====================================================
    // 6. ACTIVITY LOG
    // =====================================================
    function renderActivityLogs() {
        const logs = readJSON(LOGS_KEY, []);
        const listEl = $("activityLogList");
        listEl.replaceChildren();

        if (!logs.length) {
            listEl.innerHTML = `<div class="item-card"><span class="item-meta">No activity logged yet.</span></div>`;
            return;
        }

        logs.forEach((l) => {
            const card = document.createElement("div");
            card.className = "item-card";
            card.innerHTML = `
                <div class="item-top">
                    <span class="item-title">${escapeHtml(l.action)}</span>
                    <span class="item-meta">${new Date(l.at).toLocaleString()}</span>
                </div>
                <span class="item-meta">${escapeHtml(l.details)}</span>
            `;
            listEl.appendChild(card);
        });
    }

    $("clearLogsBtn").addEventListener("click", () => {
        writeJSON(LOGS_KEY, []);
        renderActivityLogs();
    });

    // =====================================================
    // SAMPLE DATA HELPER FOR QUICK TESTING
    // =====================================================
    $("seedDemoDataBtn").addEventListener("click", () => {
        const existing = getApplications();
        const sample = [
            {
                id: "SU-2026-JIMIN1",
                reference: "SU-2026-JIMIN1",
                rpName: "Jimin (Park Jimin)",
                role: "Student Council President",
                placement: "Student",
                whatsapp: "+82 10-0000-0001",
                status: "approved",
                letterSent: false,
                submittedAt: new Date().toISOString(),
                history: [{ text: "Application submitted", at: new Date().toISOString() }]
            },
            {
                id: "SU-2026-NAMJO2",
                reference: "SU-2026-NAMJO2",
                rpName: "Namjoon (Kim Namjoon)",
                role: "Literature Club Lead",
                placement: "Student",
                whatsapp: "+82 10-0000-0002",
                status: "pending",
                letterSent: false,
                submittedAt: new Date().toISOString(),
                history: [{ text: "Application submitted", at: new Date().toISOString() }]
            }
        ];

        sample.forEach((s) => {
            if (!existing.some((e) => e.reference === s.reference)) {
                existing.push(s);
            }
        });

        saveApplications(existing);
        addActivityLog("Sample Data", "Loaded sample applicants for testing.");
        renderAllAdmin();
    });

    function escapeHtml(str) {
        return String(str ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function renderAllAdmin() {
        renderOverview();
        renderApplications();
        renderInboxTab();
        renderDirectoryTab();
        renderCommunityTab();
        renderActivityLogs();
    }

    enforceEntryGate();
})();
