
(() => {
    "use strict";

    const $ = (id) => document.getElementById(id);

    const ROUTE_KEY = "susuApplicationRoute";
    const STORAGE_KEY = "susuApplicationRecordV1";

    let route = sessionStorage.getItem(ROUTE_KEY) === "existing"
        ? "existing"
        : "new";

    sessionStorage.removeItem(ROUTE_KEY);

    let sectionIndex = 0;
    let placementConfirmed = false;
    let confirmedPlacement = "";
    let conditionalValues = {};
    let currentAnswers = {};
    let draft = {};
    let readOnlyMode = false;
const MAX_VICE_PRINCIPALS = 2;

function getApprovedVicePrincipalCount() {
    try {
        const list = JSON.parse(localStorage.getItem("susu_admin_applications_v1") || "[]");
        if (!Array.isArray(list)) return 0;
        return list.filter((app) => {
            const status = String(app?.status || "").toLowerCase();
            const placement = app?.placement || app?.answers?.placement || "";
            return status === "approved" && placement === "Vice-Principal";
        }).length;
    } catch {
        return 0;
    }
}

function syncVicePrincipalAvailability() {
    const select = $("placement");
    const noteEl = $("vicePrincipalCapNote");
    if (!select) return;

    const vpOption = [...select.options].find((opt) => opt.value === "Vice-Principal");
    if (!vpOption) return;

    const approvedCount = getApprovedVicePrincipalCount();
    const isFull = approvedCount >= MAX_VICE_PRINCIPALS;

    vpOption.disabled = isFull;
    vpOption.hidden = isFull;

    if (isFull && select.value === "Vice-Principal") {
        select.value = "";
        clearConditional();
    }

    if (noteEl) {
        if (isFull) {
            noteEl.textContent = "Vice-Principal positions are currently filled (2/2 selected).";
            noteEl.classList.remove("hidden");
        } else {
            noteEl.textContent = "";
            noteEl.classList.add("hidden");
        }
    }
}


    const guidancePanel = $("guidancePanel");
    const applicationWelcome = $("applicationWelcome");
    const formPanel = $("formPanel");
    const reviewPanel = $("reviewPanel");
    const statusPanel = $("statusPanel");
    const form = $("applicationForm");
    const sections = [...document.querySelectorAll(".form-section")];

    function readRecord() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
        } catch {
            return null;
        }
    }

    function saveDraft() {
        draft = collectAnswers();
        try {
            sessionStorage.setItem(
                "susuApplicationDraft",
                JSON.stringify(draft)
            );
        } catch {
            // The form remains usable if browser storage is unavailable.
        }
    }

    function loadDraft() {
        try {
            return JSON.parse(
                sessionStorage.getItem("susuApplicationDraft") || "null"
            ) || {};
        } catch {
            return {};
        }
    }

      function collectAnswers() {
      const answers = {};
      const fields = form.querySelectorAll("input, textarea, select");

      fields.forEach((field) => {
          if (!field.name || field.type === "checkbox") return;
          if (field.disabled) return;
          // Skip fields inside a hidden conditional box (e.g., unused branch questions),
          // while still collecting answers from inactive form sections.
          if (field.closest(".conditional-box.hidden") || field.closest(".field.hidden")) return;

          answers[field.name] = field.value.trim();
      });

      answers.route = route;
      answers.placement = $("placement").value;
      answers.conditionalValues = { ...conditionalValues };

      return answers;
  }


    function showOnly(panel) {
        [
            guidancePanel,
            applicationWelcome,
            formPanel,
            reviewPanel,
            statusPanel
        ].forEach((item) => item.classList.add("hidden"));

        panel.classList.remove("hidden");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function setText(id, value) {
        $(id).textContent = value;
    }

    function setupGuidance() {
        if (route === "existing") {
            setText("guideTitle", "Welcome back to Seoul University.");
            setText(
                "guideCopy",
                "This is a shorter application for current Seoulies. Your existing connection matters, and we'd like to hear how things are going."
            );

            $("guideList").innerHTML = `
                <article class="guide-item">
                    <strong>01 · Check the updated rules</strong>
                    <p>Please visit our Profile and review the current university rules before continuing.</p>
                </article>
                <article class="guide-item">
                    <strong>02 · Share your current details</strong>
                    <p>Confirm your contact details, current role, availability and any thoughts you'd like Administration to know.</p>
                </article>
                <article class="guide-item">
                    <strong>03 · Review before submitting</strong>
                    <p>Your application cannot be edited or withdrawn through this website after submission.</p>
                </article>
            `;

            setText(
                "guideAckText",
                "I've read the guidance and will review the updated university rules."
            );

            setText("welcomeHeading", "Your place at Seoul University.");
            setText(
                "welcomeCopy",
                "Let's update your details and make room for what comes next. Thank you for continuing your journey with SUSU."
            );

            setText("formHeading", "Member application");
            setText("roleSectionHeading", "Your Role at Seoul University");
            setText("availabilityHeading", "Availability & Thoughts");
            setText(
                "availabilitySubheading",
                "Tell us what has changed and what you'd like us to know."
            );

            $("motivationLabel").textContent =
                "3. What has kept you connected to Seoul University? *";
            $("intendedRole").placeholder = "Your current role / character";
            $("intendedRole").removeAttribute("required");
            $("currentRoleField").querySelector("label").textContent =
                "4. What is your current role at Seoul University? *";

            $("alternativeRoleField").querySelector("label").textContent =
                "5. Would you like to be considered for another role? If so, list 2–3 alternatives.";
            $("alternativeRoles").placeholder =
                "Optional — list alternatives if you'd like a change.";

            $("newAvailabilityField").classList.add("hidden");
            $("existingAvailabilityField").classList.remove("hidden");
            $("experienceField").classList.add("hidden");
            $("existingThoughtsField").classList.remove("hidden");

            $("participation").required = false;
            $("availabilityChange").required = true;
            $("priorExperience").required = false;
        } else {
            setText("guideTitle", "Your journey begins here.");
            setText(
                "guideCopy",
                "Before you apply, take a moment to explore the university and understand what joining involves."
            );

            $("guideList").innerHTML = `
                <article class="guide-item">
                    <strong>01 · Explore available roles</strong>
                    <p>Visit the Directory to check current vacancies and decide which role suits you.</p>
                </article>
                <article class="guide-item">
                    <strong>02 · Get familiar with the rules</strong>
                    <p>Visit our Profile page and read the university rules before submitting an application.</p>
                </article>
                <article class="guide-item">
                    <strong>03 · Please read carefully</strong>
                    <p>Submission is final. You cannot edit or withdraw your application through the website once it has been submitted.</p>
                </article>
            `;

            setText(
                "guideAckText",
                "I have read and understood the information above."
            );

            setText("welcomeHeading", "A place for your story.");
            setText(
                "welcomeCopy",
                "Every Seoulie brings something different to the community. Tell us a little about yourself and the role you'd like to take on."
            );
        }
    }

    function validateGuide() {
        const accepted = $("guideAcknowledged").checked;
        $("guideProceed").disabled = !accepted;
        $("guideError").textContent = "";
    }

    $("guideAcknowledged").addEventListener("change", validateGuide);

    $("guideProceed").addEventListener("click", () => {
        if (!$("guideAcknowledged").checked) {
            setText("guideError", "Please confirm that you've read the guidance.");
            return;
        }

        showOnly(applicationWelcome);
    });

    $("backToGuidance").addEventListener("click", () => {
        showOnly(guidancePanel);
    });

    $("beginApplication").addEventListener("click", () => {
        showOnly(formPanel);
        updateSection();
    });

    function setRequired(id, required) {
        const element = $(id);
        if (element) element.required = required;
    }

    function clearConditional() {
        conditionalValues = {};
        $("conditionalQuestions").replaceChildren();
        $("conditionalBox").classList.add("hidden");
        placementConfirmed = false;
        confirmedPlacement = "";
        $("placementStatus").textContent =
            "Confirm your placement to continue.";
    }

    function addConditionalField(labelText, id, placeholder, required = true) {
        const wrapper = document.createElement("div");
        wrapper.className = "field";

        const label = document.createElement("label");
        label.htmlFor = id;
        label.textContent = labelText;

        const input = document.createElement("input");
        input.id = id;
        input.type = "text";
        input.placeholder = placeholder;
        input.maxLength = 120;
        input.required = required;

        input.addEventListener("input", () => {
            conditionalValues[id] = input.value.trim();
        });

        wrapper.append(label, input);
        $("conditionalQuestions").appendChild(wrapper);

        return input;
    }

    function buildConditionalQuestions(placement) {
        const container = $("conditionalQuestions");
        container.replaceChildren();
        conditionalValues = {};

        if (placement === "Professor") {
            const note = document.createElement("p");
            note.className = "field-note";
            note.textContent =
                "Which subject or subjects would you like to teach? Enter one or two subjects.";
            container.appendChild(note);

            addConditionalField(
                "Preferred subject 1 *",
                "subjectOne",
                "Enter your first subject"
            );

            addConditionalField(
                "Preferred subject 2 (optional)",
                "subjectTwo",
                "Enter a second subject if applicable",
                false
            );
        }

        if (placement === "Vice-Principal") {
            const wrapper = document.createElement("div");
            wrapper.className = "field";

            const label = document.createElement("label");
            label.htmlFor = "assistantProfessor";
            label.textContent =
                "Would you also be interested in serving as an Assistant Professor?";

            const select = document.createElement("select");
            select.id = "assistantProfessor";
            select.innerHTML = `
                <option value="">Choose an option</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
            `;

            const subjectWrap = document.createElement("div");
            subjectWrap.className = "field hidden";
            subjectWrap.id = "assistantSubjects";

            const subjectLabel = document.createElement("label");
            subjectLabel.textContent =
                "Which subject or subjects would you like to teach? Enter one or two.";
            subjectWrap.appendChild(subjectLabel);

            const first = document.createElement("input");
            first.id = "assistantSubjectOne";
            first.placeholder = "Preferred subject 1";
            first.maxLength = 120;

            const second = document.createElement("input");
            second.id = "assistantSubjectTwo";
            second.placeholder = "Preferred subject 2 (optional)";
            second.maxLength = 120;
            second.style.marginTop = "10px";

            subjectLabel.htmlFor = first.id;
            subjectWrap.append(first, second);
            wrapper.append(label, select);
            container.append(wrapper, subjectWrap);

            select.addEventListener("change", () => {
                conditionalValues.assistantProfessor = select.value;

                const yes = select.value === "Yes";
                subjectWrap.classList.toggle("hidden", !yes);
                first.required = yes;
                second.required = false;

                conditionalValues.assistantSubjectOne = "";
                conditionalValues.assistantSubjectTwo = "";

                if (!yes) {
                    first.value = "";
                    second.value = "";
                }
            });

            first.addEventListener("input", () => {
                conditionalValues.assistantSubjectOne = first.value.trim();
            });

            second.addEventListener("input", () => {
                conditionalValues.assistantSubjectTwo = second.value.trim();
            });
        }

        $("conditionalBox").classList.toggle(
            "hidden",
            placement === "Student"
        );

        if (placement === "Student") {
            container.innerHTML =
                '<p class="field-note">No additional placement questions are needed. You can continue to the next section.</p>';
        }
    }

    $("placement").addEventListener("change", () => {
        clearConditional();
        $("placementStatus").textContent =
            "Press Confirm Placement to load the relevant questions.";
    });

    $("confirmPlacement").addEventListener("click", () => {
        const placement = $("placement").value;

        if (!placement) {
            $("placementStatus").textContent =
                "Please select a placement first.";
            return;
        }

        confirmedPlacement = placement;
        placementConfirmed = true;
        buildConditionalQuestions(placement);

        $("placementStatus").textContent =
            "Placement confirmed: " + placement + ".";

        saveDraft();
    });

    $("priorExperience").addEventListener("change", () => {
        $("experienceDetailsBox").classList.toggle(
            "hidden",
            $("priorExperience").value !== "Yes"
        );
    });

    function validatePhoneCountry() {
        const value = $("countrySearch").value.trim();
        const match = value.match(/^(.+?)\s+\+(\d{1,4})$/);

        if (!match) {
            $("countrySearch").setCustomValidity(
                "Choose a country from the suggestions, including its calling code."
            );
            return false;
        }

        $("countrySearch").setCustomValidity("");
        return true;
    }

    $("countrySearch").addEventListener("input", validatePhoneCountry);

    function validateCurrentSection() {
        const section = sections[sectionIndex];
        const controls = [...section.querySelectorAll(
            "input, textarea, select"
        )].filter((control) => {
            if (control.type === "checkbox") return false;
            if (control.closest(".hidden")) return false;
            if (control.disabled) return false;
            return control.required;
        });

        if (sectionIndex === 1) {
            if (!placementConfirmed ||
                confirmedPlacement !== $("placement").value) {
                $("formError").textContent =
                    "Please confirm your selected placement before continuing.";
                return false;
            }

            if (route === "new" && !$("intendedRole").value.trim()) {
                $("intendedRole").classList.add("invalid");
                $("formError").textContent =
                    "Please enter the role or character you're applying for.";
                $("intendedRole").focus();
                return false;
            }

            if (confirmedPlacement === "Professor") {
                if (!conditionalValues.subjectOne?.trim()) {
                    $("formError").textContent =
                        "Please enter at least one preferred subject.";
                    return false;
                }
            }

            if (confirmedPlacement === "Vice-Principal") {
                if (!conditionalValues.assistantProfessor) {
                    $("formError").textContent =
                        "Please answer the Assistant Professor question.";
                    return false;
                }

                if (
                    conditionalValues.assistantProfessor === "Yes" &&
                    !conditionalValues.assistantSubjectOne?.trim()
                ) {
                    $("formError").textContent =
                        "Please enter at least one teaching subject.";
                    return false;
                }
            }
        }

        if (sectionIndex === 0 && !validatePhoneCountry()) {
            $("countrySearch").classList.add("invalid");
            $("formError").textContent =
                "Please select a country with a valid calling code.";
            $("countrySearch").focus();
            return false;
        }

        for (const control of controls) {
            control.classList.remove("invalid");

            if (!control.checkValidity()) {
                control.classList.add("invalid");
                control.reportValidity();
                control.focus();
                $("formError").textContent =
                    "Please complete the required fields before continuing.";
                return false;
            }
        }

        $("formError").textContent = "";
        return true;
    }

    function updateSection() {
        sections.forEach((section, index) => {
            section.classList.toggle("hidden", index !== sectionIndex);
        });

        setText("stepCounter", `Section ${sectionIndex + 1} of 4`);
        $("formProgress").style.width =
            ((sectionIndex + 1) / sections.length * 100) + "%";

        $("previousSection").disabled = sectionIndex === 0;
        $("nextSection").classList.toggle(
            "hidden",
            sectionIndex === sections.length - 1
        );
        $("reviewApplication").classList.toggle(
            "hidden",
            sectionIndex !== sections.length - 1
        );

        $("formError").textContent = "";
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    $("previousSection").addEventListener("click", () => {
        if (sectionIndex === 0) {
            saveDraft();
            showOnly(applicationWelcome);
            return;
        }

        saveDraft();
        sectionIndex--;
        updateSection();
    });

    $("nextSection").addEventListener("click", () => {
        if (!validateCurrentSection()) return;

        saveDraft();
        sectionIndex++;
        updateSection();
    });

    
        $("confirmAccuracy").addEventListener("change", updateReviewButtonState);
    $("confirmFinality").addEventListener("change", updateReviewButtonState);
    $("confirmRolePolicy").addEventListener("change", updateReviewButtonState);

    function updateReviewButtonState() {
        const ready =
            $("confirmAccuracy").checked &&
            $("confirmFinality").checked &&
            $("confirmRolePolicy").checked;

        $("reviewApplication").disabled = !ready;
        $("nextSection").disabled = false;
    }

    $("reviewApplication").addEventListener("click", () => {
        if (
            !$("confirmAccuracy").checked ||
            !$("confirmFinality").checked ||
            !$("confirmRolePolicy").checked
        ) {
            $("formError").textContent =
                "Please check all three confirmation statements before reviewing.";
            return;
        }


        if (!validateCurrentSection()) return;

        currentAnswers = collectAnswers();
        showReview();
    });

    const questionLabels = {
    preferredName: "1. Preferred name",
    countrySearch: "2a. Country and calling code",
    phoneNumber: "2b. WhatsApp number",
    motivation: route === "existing"
        ? "3. What has kept you connected to Seoul University?"
        : "3. What made you interested in applying to Seoul University?",
    intendedRole: route === "existing"
        ? "4. Current role at Seoul University"
        : "4. Intended role",
    alternativeRoles: "5. Alternative roles",
    placement: "6. Placement",
    participation: "7. Participation",
    availabilityChange: "7. Availability change",
    priorExperience: "8. Previous community experience",
    experienceDetails: "8a. Experience details",
    adminThoughts: "8. Thoughts / suggestions for Administration"
};

const conditionalLabels = {
    subjectOne: "Preferred teaching subject 1",
    subjectTwo: "Preferred teaching subject 2",
    assistantProfessor: "Assistant Professor interest",
    assistantSubjectOne: "Assistant teaching subject 1",
    assistantSubjectTwo: "Assistant teaching subject 2"
};

function addReviewItem(container, label, value) {
    const item = document.createElement("dl");
    item.className = "review-item";

    const dt = document.createElement("dt");
    dt.textContent = label;

    const dd = document.createElement("dd");
    dd.textContent = value || "Not provided";

    item.append(dt, dd);
    container.appendChild(item);
}

function showReview() {
    currentAnswers = collectAnswers();
    const container = $("reviewAnswers");
    container.replaceChildren();

    Object.entries(questionLabels).forEach(([key, label]) => {
        if (key === "participation" && route === "existing") return;
        if (key === "availabilityChange" && route === "new") return;
        if (key === "priorExperience" && route === "existing") return;
        if (key === "experienceDetails" && route === "existing") return;
        if (key === "adminThoughts" && route === "new") return;

        addReviewItem(container, label, currentAnswers[key]);
    });

    const code = (currentAnswers.countrySearch || "").match(/\+(\d{1,4})$/);
    const fullPhone = code && currentAnswers.phoneNumber
        ? `+${code[1]} ${currentAnswers.phoneNumber}`
        : currentAnswers.phoneNumber || "";

    addReviewItem(container, "Full WhatsApp number", fullPhone);

    Object.entries(conditionalValues).forEach(([key, value]) => {
        if (value) {
            addReviewItem(container, conditionalLabels[key] || key, value);
        }
    });

    showOnly(reviewPanel);
}


    $("editApplication").addEventListener("click", () => {
        sectionIndex = 0;
        showOnly(formPanel);
        updateSection();
    });

    $("openSubmitConfirmation").addEventListener("click", () => {
        $("submitModal").classList.remove("hidden");
    });

    $("cancelSubmission").addEventListener("click", () => {
        $("submitModal").classList.add("hidden");
    });

    $("confirmSubmission").addEventListener("click", () => {
    syncVicePrincipalAvailability();
    const chosenPlacement = collectAnswers().placement;
    if (chosenPlacement === "Vice-Principal" && getApprovedVicePrincipalCount() >= MAX_VICE_PRINCIPALS) {
        $("submitModal").classList.add("hidden");
        showOnly(formPanel);
        sectionIndex = 1;
        updateSection();
        $("formError").textContent = "Vice-Principal positions are already filled (2/2 approved). Please choose another placement.";
        return;
    }

    const record = {
            reference: "SU-" + new Date().getFullYear() + "-" +
                Math.random().toString(36).slice(2, 8).toUpperCase(),
            submittedAt: new Date().toISOString(),
            route,
            answers: collectAnswers(),
            conditionalValues: { ...conditionalValues }
        };

                try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
            sessionStorage.removeItem("susuApplicationDraft");

            const adminAppsKey = "susu_admin_applications_v1";
            const existingApps = JSON.parse(localStorage.getItem(adminAppsKey) || "[]");
            const summaryEntry = {
                id: record.reference,
                reference: record.reference,
                rpName: record.answers?.preferredName || "Applicant",
                role: record.answers?.intendedRole || "Not specified",
                placement: record.answers?.placement || "Student",
                whatsapp: record.answers?.phoneNumber || "",
                status: "pending",
                letterSent: false,
                submittedAt: record.submittedAt,
                route: record.route,
                answers: record.answers || {},
                conditionalValues: record.conditionalValues || {},
                history: [{ text: "Submitted application", at: record.submittedAt }]
            };
            const filtered = existingApps.filter((a) => a.reference !== record.reference);
            filtered.unshift(summaryEntry);
            localStorage.setItem(adminAppsKey, JSON.stringify(filtered));
        } catch {
            $("submitModal").classList.add("hidden");
            $("formError").textContent =
                "This browser could not save the demo application. Please check browser storage settings.";
            return;
        }

                if (window.SUSU_CLOUD && typeof window.SUSU_CLOUD.submitCloudApplication === "function") {
            window.SUSU_CLOUD.submitCloudApplication(record).catch((err) => {
                console.warn("Cloud application sync failed (saved locally):", err);
            });
        }

        $("submitModal").classList.add("hidden");
        showSubmittedStatus(record);
    });


    function addStatusButton(label, callback, secondary = false) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "button " +
            (secondary ? "button-quiet" : "button-primary");
        button.textContent = label;
        button.addEventListener("click", callback);
        $("statusActions").appendChild(button);
    }

    function showSubmittedStatus(record) {
        showOnly(statusPanel);
        setText("statusEyebrow", "APPLICATION RECEIVED");
        setText("statusHeading", "Your application has been recorded.");
                setText(
            "statusCopy",
            "Your application has been recorded and sent to Seoul University Administration. Save your reference number in case you need to follow up."
        );
        setText("applicationReference", record.reference);
        $("referenceCard").classList.remove("hidden");
        $("statusActions").replaceChildren();

        addStatusButton("View Submitted Application", () => {
            showReadOnlyApplication(record);
        });

                addStatusButton("Contact Administration", () => {
            window.open(
                "https://wa.me/918591200509",
                "_blank",
                "noopener,noreferrer"
            );
        }, true);

    }

    function showReadOnlyApplication(record) {
    showOnly(reviewPanel);
    setText("statusHeading", "Your submitted application");

    const container = $("reviewAnswers");
    container.replaceChildren();

    const ans = record.answers || {};
    Object.entries(questionLabels).forEach(([key, label]) => {
        if (key === "participation" && record.route === "existing") return;
        if (key === "availabilityChange" && record.route === "new") return;
        if (key === "priorExperience" && record.route === "existing") return;
        if (key === "experienceDetails" && record.route === "existing") return;
        if (key === "adminThoughts" && record.route === "new") return;

        addReviewItem(container, label, ans[key]);
    });

    const code = (ans.countrySearch || "").match(/\+(\d{1,4})$/);
    const fullPhone = code && ans.phoneNumber
        ? `+${code[1]} ${ans.phoneNumber}`
        : ans.phoneNumber || "";
    addReviewItem(container, "Full WhatsApp number", fullPhone);

    const cond = Object.assign({}, ans.conditionalValues || {}, record.conditionalValues || {});
    Object.entries(cond).forEach(([key, value]) => {
        if (!value) return;
        addReviewItem(container, conditionalLabels[key] || key, value);
    });

    addReviewItem(container, "Application reference", record.reference);


        $("openSubmitConfirmation").classList.add("hidden");
        $("editApplication").textContent = "Return to application status";
        $("editApplication").onclick = () => showSubmittedStatus(record);
    }

    function showAlreadySubmitted(record) {
        showOnly(statusPanel);
        setText("statusEyebrow", "APPLICATION STATUS");
        setText("statusHeading", "You've already submitted.");
        setText(
            "statusCopy",
            "A submission record already exists in this browser. Applications cannot be edited or deleted through this page."
        );
        setText("applicationReference", record.reference);
        $("referenceCard").classList.remove("hidden");
        $("statusActions").replaceChildren();

        addStatusButton("View Submitted Application", () => {
            showReadOnlyApplication(record);
        });

                addStatusButton("Contact Administration", () => {
            window.open(
                "https://wa.me/918591200509",
                "_blank",
                "noopener,noreferrer"
            );
        }, true);

    }

    function restoreDraftValues() {
        const saved = loadDraft();

        Object.entries(saved).forEach(([key, value]) => {
            if (key === "route" || key === "conditionalValues") return;
            const element = form.elements.namedItem(key);
            if (element && typeof value === "string") {
                element.value = value;
            }
        });
    }

    function initialize() {
            setupGuidance();
    syncVicePrincipalAvailability();

    if (window.SUSU_CLOUD && typeof window.SUSU_CLOUD.fetchCloudApplications === "function") {
        window.SUSU_CLOUD.fetchCloudApplications()
            .then(() => syncVicePrincipalAvailability())
            .catch(() => {});
    }

    const existingRecord = readRecord();


        if (existingRecord) {
            showAlreadySubmitted(existingRecord);
            return;
        }

        restoreDraftValues();

        // If the applicant arrived from the Directory, prefill their chosen character.
        // This is a front-end handoff only; availability will need backend validation later.
        try {
            const selectedRole = JSON.parse(
                sessionStorage.getItem("susuSelectedDirectoryRole") || "null"
            );

            if (selectedRole && selectedRole.role && route !== "existing") {
                const roleField = $("intendedRole");
                const roleHelp = $("currentRoleField").querySelector("small");

                if (roleField && !roleField.value.trim()) {
                    roleField.value = selectedRole.role;
                }

                if (roleHelp) {
                    const groupLabel = selectedRole.group
                        ? ` · ${selectedRole.group}`
                        : "";
                    roleHelp.textContent =
                        `Selected from the Directory${groupLabel}. You can review or edit this field before submitting.`;
                }

                saveDraft();
                sessionStorage.removeItem("susuSelectedDirectoryRole");
            }
        } catch (error) {
            // If storage is unavailable, applicants can still enter the role manually.
        }

        showOnly(guidancePanel);
        updateReviewButtonState();
    }

    initialize();
})();
