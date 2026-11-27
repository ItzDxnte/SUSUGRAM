// ============================================================
// SUSUGRAM INBOX — FINAL JAVASCRIPT
// ============================================================
// Two contacts:
// 1. Seoul University Official — one-way official inbox
// 2. Admin Jungkook of SUSU — guided assistance
//
// Built specifically for the current inbox.html structure.
// ============================================================


document.addEventListener("DOMContentLoaded", function () {


    // ========================================================
    // ELEMENTS
    // ========================================================

    const contactList =
        document.querySelector(".contact-list");

    const conversation =
        document.getElementById("conversation");

    const messageArea =
        document.getElementById("messageArea");

    const conversationBack =
        document.getElementById("conversationBack");

    const conversationAvatar =
        document.getElementById("conversationAvatar");

    const conversationName =
        document.getElementById("conversationName");

    const conversationStatus =
        document.getElementById("conversationStatus");

    const conversationOnline =
        document.getElementById("conversationOnline");

    const conversationFooter =
        document.getElementById("conversationFooter");
        
            const headerMore =
        document.getElementById("headerMore");

    const conversationMore =
        document.getElementById("conversationMore");


    // ========================================================
    // CONTACT DATA
    // ========================================================

    const contacts = {

        official: {

            name:
                "Seoul University Official",

            username:
                "seoul.university.official",

            image:
                "assets/images/profile.png",

            status:
                "Official Account"

        },


        admin: {

            name:
                "Admin Jungkook of SUSU",

            username:
                "susu.admin",

            image:
                "assets/images/admin.png",

            status:
                "SUSUGRAM Assistance"

        }

    };


    let currentContact = null;


    // ========================================================
    // OPEN CONTACT
    // ========================================================

    function openContact(type) {

        const contact =
            contacts[type];

        if (!contact) {
            return;
        }


        currentContact =
            contact;


        // ----------------------------------------------------
        // Update conversation header
        // ----------------------------------------------------

        if (conversationAvatar) {

            conversationAvatar.src =
                contact.image;

            conversationAvatar.alt =
                contact.name;

        }


        if (conversationName) {

            conversationName.textContent =
                contact.name;

        }


        if (conversationStatus) {

            conversationStatus.textContent =
                contact.status;

        }


        // ----------------------------------------------------
        // Online indicator
        // ----------------------------------------------------

        if (conversationOnline) {

            if (type === "official") {

                conversationOnline.style.display =
                    "none";

            } else {

                conversationOnline.style.display =
                    "block";

            }

        }


        // ----------------------------------------------------
        // Clear old messages
        // ----------------------------------------------------

        if (messageArea) {

            messageArea.innerHTML =
                "";

        }


        if (conversationFooter) {

            conversationFooter.innerHTML =
                "";

        }


        // ----------------------------------------------------
        // Show conversation
        // ----------------------------------------------------

        if (conversation) {

            conversation.classList.add(
                "show"
            );

            conversation.setAttribute(
                "aria-hidden",
                "false"
            );

        }


        // ----------------------------------------------------
        // Load appropriate conversation
        // ----------------------------------------------------

        if (type === "official") {

            loadOfficialInbox();

        }


        if (type === "admin") {

            loadAdminWelcome();

        }

    }


    // ========================================================
    // CLOSE CONVERSATION
    // ========================================================

    function closeConversation() {

        if (conversation) {

            conversation.classList.remove(
                "show"
            );

            conversation.setAttribute(
                "aria-hidden",
                "true"
            );

        }


        currentContact =
            null;

    }
    
        // ========================================================
    // QUICK ACCESS MENU
    // ========================================================

    let quickAccessOverlay = null;


    function createQuickAccessMenu() {

        if (quickAccessOverlay) {
            return;
        }


        // ----------------------------------------------------
        // OVERLAY
        // ----------------------------------------------------

        quickAccessOverlay =
            document.createElement("div");

        quickAccessOverlay.className =
            "quick-access-overlay";

        quickAccessOverlay.setAttribute(
            "aria-hidden",
            "true"
        );


        // ----------------------------------------------------
        // PANEL
        // ----------------------------------------------------

        const panel =
            document.createElement("div");

        panel.className =
            "quick-access-panel";

        panel.setAttribute(
            "role",
            "dialog"
        );

        panel.setAttribute(
            "aria-label",
            "Quick Access"
        );


        // ----------------------------------------------------
        // HEADER
        // ----------------------------------------------------

        const panelHeader =
            document.createElement("div");

        panelHeader.className =
            "quick-access-header";


        const title =
            document.createElement("h2");

        title.className =
            "quick-access-title";

        title.textContent =
            "Quick Access";


        const closeButton =
            document.createElement("button");

        closeButton.type =
            "button";

        closeButton.className =
            "quick-access-close";

        closeButton.setAttribute(
            "aria-label",
            "Close Quick Access"
        );

        closeButton.textContent =
            "×";


        panelHeader.appendChild(
            title
        );

        panelHeader.appendChild(
            closeButton
        );


        // ----------------------------------------------------
        // INTRO
        // ----------------------------------------------------

        const intro =
            document.createElement("p");

        intro.className =
            "quick-access-intro";

        intro.textContent =
            "A few useful shortcuts for your SUSUGRAM experience.";


        // ----------------------------------------------------
        // OPTIONS
        // ----------------------------------------------------

        const options =
            document.createElement("div");

        options.className =
            "quick-access-options";


        // ----------------------------------------------------
        // ASSISTANCE OPTION
        // ----------------------------------------------------

        const assistance =
            document.createElement("button");

        assistance.type =
            "button";

        assistance.className =
            "quick-access-option";


        assistance.innerHTML =
            `
                <span class="quick-access-option-text">

                    <span class="quick-access-option-title">
                        Need assistance?
                    </span>

                    <span class="quick-access-option-description">
                        Clear your SUSUGRAM doubts with guided help.
                    </span>

                </span>

                <span class="quick-access-option-arrow">
                    →
                </span>
            `;


        assistance.addEventListener(
            "click",
            function () {

                closeQuickAccess();


                // ------------------------------------------------
                // If already inside Admin assistance,
                // bring the assistant menu back WITHOUT
                // deleting the existing conversation.
                // ------------------------------------------------

                if (
                    currentContact &&
                    currentContact.name ===
                    "Admin Jungkook of SUSU"
                ) {

                    addAdminWelcomeAgain();

                    return;

                }


                // ------------------------------------------------
                // If inside Official inbox, switch to Admin.
                // ------------------------------------------------

                openContact(
                    "admin"
                );

            }
        );


        // ----------------------------------------------------
        // MEET ADMIN OPTION
        // ----------------------------------------------------

        const meetAdmin =
            document.createElement("button");

        meetAdmin.type =
            "button";

        meetAdmin.className =
            "quick-access-option";


        meetAdmin.innerHTML =
            `
                <span class="quick-access-option-text">

                    <span class="quick-access-option-title">
                        Meet Admin
                    </span>

                    <span class="quick-access-option-description">
                        Need something beyond guided assistance?
                    </span>

                </span>

                <span class="quick-access-option-arrow">
                    →
                </span>
            `;


        meetAdmin.addEventListener(
            "click",
            function () {

                closeQuickAccess();


                // ------------------------------------------------
                // If an existing Meet Admin button is already
                // present, use it.
                // ------------------------------------------------

                const existingButton =
                    messageArea
                        ? messageArea.querySelector(
                            ".admin-contact"
                        )
                        : null;


                if (existingButton) {

                    existingButton.click();

                    return;

                }


                // ------------------------------------------------
                // Otherwise create the normal Meet Admin
                // button using the existing system.
                // ------------------------------------------------

                if (messageArea) {

                    addMeetAdminButton();

                }

            }
        );


        options.appendChild(
            assistance
        );

        options.appendChild(
            meetAdmin
        );



    /* ID CARD PORTAL — COMING LATER */

    const portalSection = document.createElement("div");
    portalSection.className = "quick-access-portal";

    const portalTitle = document.createElement("h3");
    portalTitle.className = "quick-access-portal-title";
    portalTitle.textContent = "ID CARD PORTAL";

    const portalOption = document.createElement("div");
    portalOption.className =
        "quick-access-option quick-access-portal-option";

    portalOption.setAttribute("aria-disabled", "true");

    portalOption.innerHTML = `
        <span class="quick-access-option-text">
            <span class="quick-access-option-title">
                University ID Card
            </span>
            <span class="quick-access-option-description">
                Currently under construction
            </span>
        </span>
        <span class="quick-access-option-arrow" aria-hidden="true">→</span>
    `;

    portalSection.appendChild(portalTitle);
    portalSection.appendChild(portalOption);



        // ----------------------------------------------------
        // BOTTOM CREDIT
        // ----------------------------------------------------

        const bottom =
            document.createElement("div");

        bottom.className =
            "quick-access-bottom";


        const divider =
            document.createElement("div");

        divider.className =
            "quick-access-divider";


        const credit =
            document.createElement("div");

        credit.className =
            "quick-access-credit";

        credit.textContent =
            "A Dante Moretti Creation";


        bottom.appendChild(
            divider
        );

        bottom.appendChild(
            credit
        );


        // ----------------------------------------------------
        // BUILD MENU
        // ----------------------------------------------------

        panel.appendChild(
            panelHeader
        );

        panel.appendChild(
            intro
        );

        panel.appendChild(
            options
        );
        
        panel.appendChild(
            portalSection
        );

        panel.appendChild(
            bottom
        );


        quickAccessOverlay.appendChild(
            panel
        );


        document.body.appendChild(
            quickAccessOverlay
        );


        // ----------------------------------------------------
        // CLOSE BUTTON
        // ----------------------------------------------------

        closeButton.addEventListener(
            "click",
            function () {

                closeQuickAccess();

            }
        );


        // ----------------------------------------------------
        // CLICK OUTSIDE PANEL
        // ----------------------------------------------------

        quickAccessOverlay.addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    quickAccessOverlay
                ) {

                    closeQuickAccess();

                }

            }
        );

    }


    // ========================================================
    // OPEN QUICK ACCESS
    // ========================================================

    function openQuickAccess() {

        createQuickAccessMenu();


        if (!quickAccessOverlay) {
            return;
        }


        quickAccessOverlay.classList.add(
            "show"
        );

        quickAccessOverlay.setAttribute(
            "aria-hidden",
            "false"
        );

    }


    // ========================================================
    // CLOSE QUICK ACCESS
    // ========================================================

    function closeQuickAccess() {

        if (!quickAccessOverlay) {
            return;
        }


        quickAccessOverlay.classList.remove(
            "show"
        );

        quickAccessOverlay.setAttribute(
            "aria-hidden",
            "true"
        );

    }


    // ========================================================
    // ASSISTANT — RETURN TO MENU WITHOUT RESETTING CHAT
    // ========================================================

    function addAdminWelcomeAgain() {

        if (!messageArea) {
            return;
        }


        addMessage(
            "Let's start another round. What would you like help with?",
            "assistant",
            {
                bold: true
            }
        );


        addChoiceMessage(

            [

                {
                    label:
                        "Trouble with Navigation",

                    value:
                        "navigation"

                },


                {
                    label:
                        "Role/Category Selection",

                    value:
                        "role"

                },


                {
                    label:
                        "Submitted Application — No Response",

                    value:
                        "application"

                },


                {
                    label:
                        "Confusion With Rule",

                    value:
                        "rules"

                },


                {
                    label:
                        "Others",

                    value:
                        "others"

                }

            ],


            function (value) {

                if (
                    value ===
                    "navigation"
                ) {

                    navigationHelp();

                }


                if (
                    value ===
                    "role"
                ) {

                    roleHelp();

                }


                if (
                    value ===
                    "application"
                ) {

                    applicationHelp();

                }


                if (
                    value ===
                    "rules"
                ) {

                    rulesHelp();

                }


                if (
                    value ===
                    "others"
                ) {

                    othersHelp();

                }

            }

        );

    }


    // ========================================================
    // QUICK ACCESS BUTTON EVENTS
    // ========================================================

    if (headerMore) {

        headerMore.addEventListener(
            "click",
            function () {

                openQuickAccess();

            }
        );

    }


    if (conversationMore) {

        conversationMore.addEventListener(
            "click",
            function () {

                openQuickAccess();

            }
        );

    }


    // ========================================================
    // CONTACT CLICK EVENTS
    // ========================================================

    document
        .querySelectorAll("[data-contact]")
        .forEach(function (card) {

            card.addEventListener(
                "click",
                function () {

                    const type =
                        this.getAttribute(
                            "data-contact"
                        );

                    openContact(type);

                }
            );

        });


    // ========================================================
    // BACK BUTTON
    // ========================================================

    if (conversationBack) {

        conversationBack.addEventListener(
            "click",
            function () {

                closeConversation();

            }
        );

    }


    // ========================================================
    // ADD MESSAGE
    // ========================================================

    function addMessage(
        text,
        direction = "assistant",
        options = {}
    ) {

        if (!messageArea) {
            return;
        }


        const row =
            document.createElement("div");

        row.className =
            "message-row " +
            direction;


        const bubble =
            document.createElement("div");

        bubble.className =
            "message-bubble";


        if (options.bold) {

            bubble.innerHTML =
                "<strong>" +
                escapeHTML(text) +
                "</strong>";

        } else {

            bubble.textContent =
                text;

        }


        row.appendChild(
            bubble
        );


        messageArea.appendChild(
            row
        );


        scrollMessages();


        return row;

    }


    // ========================================================
    // ADD MESSAGE WITH HTML
    // ========================================================
    //
    // Only used for controlled interface elements.
    //

    function addMessageHTML(
        html,
        direction = "assistant"
    ) {

        if (!messageArea) {
            return;
        }


        const row =
            document.createElement("div");

        row.className =
            "message-row " +
            direction;


        const bubble =
            document.createElement("div");

        bubble.className =
            "message-bubble";


        bubble.innerHTML =
            html;


        row.appendChild(
            bubble
        );


        messageArea.appendChild(
            row
        );


        scrollMessages();


        return row;

    }


    // ========================================================
    // ESCAPE HTML
    // ========================================================

    function escapeHTML(text) {

        const div =
            document.createElement("div");

        div.textContent =
            text;

        return div.innerHTML;

    }


    // ========================================================
    // SCROLL TO BOTTOM
    // ========================================================

    function scrollMessages() {

        if (!messageArea) {
            return;
        }


        requestAnimationFrame(
            function () {

                messageArea.scrollTop =
                    messageArea.scrollHeight;

            }
        );

    }


    // ========================================================
    // CREATE OPTION BUTTON
    // ========================================================

    function createOptionButton(
        text,
        callback
    ) {

        const button =
            document.createElement("button");


        button.type =
            "button";

        button.className =
            "option-button";

        button.textContent =
            text;


        button.addEventListener(
            "click",
            function () {

                // Prevent accidental second activation
                if (button.disabled) {
                    return;
                }


                callback();

            }
        );


        return button;

    }


    // ========================================================
    // ADD OPTION LIST
    // ========================================================

    function addChoiceMessage(
        options,
        callback
    ) {

        if (!messageArea) {
            return;
        }


        const block =
            document.createElement("div");

        block.className =
            "option-block";


        const list =
            document.createElement("div");

        list.className =
            "option-list";


        let selectionMade =
            false;


        options.forEach(
            function (option) {

                const button =
                    createOptionButton(
                        option.label,
                        function () {

                            // --------------------------------
                            // Stop if another option was
                            // already selected.
                            // --------------------------------

                            if (selectionMade) {
                                return;
                            }


                            selectionMade =
                                true;


                            // --------------------------------
                            // Simulated user's reply
                            // --------------------------------

                            addMessage(
                                option.userText ||
                                option.label,
                                "user"
                            );


                            // --------------------------------
                            // Disable every option
                            // --------------------------------

                            list
                                .querySelectorAll(
                                    "button"
                                )
                                .forEach(
                                    function (item) {

                                        item.disabled =
                                            true;

                                        item.setAttribute(
                                            "aria-disabled",
                                            "true"
                                        );

                                    }
                                );


                            // --------------------------------
                            // Continue conversation
                            // --------------------------------

                            callback(
                                option.value
                            );

                        }
                    );


                list.appendChild(
                    button
                );

            }
        );


        block.appendChild(
            list
        );


        messageArea.appendChild(
            block
        );


        scrollMessages();

    }


    // ========================================================
    // DROPDOWN
    // ========================================================

    function addDropdownMessage(
        label,
        options,
        callback
    ) {

        if (!messageArea) {
            return;
        }


        const block =
            document.createElement("div");

        block.className =
            "dropdown-block";


        const labelElement =
            document.createElement("label");

        labelElement.className =
            "dropdown-label";

        labelElement.textContent =
            label;


        const select =
            document.createElement("select");

        select.className =
            "navigation-select";


        const placeholder =
            document.createElement("option");

        placeholder.value =
            "";

        placeholder.textContent =
            label;

        placeholder.disabled =
            true;

        placeholder.selected =
            true;


        select.appendChild(
            placeholder
        );


        options.forEach(
            function (option) {

                const item =
                    document.createElement("option");

                item.value =
                    option.value;

                item.textContent =
                    option.label;


                select.appendChild(
                    item
                );

            }
        );


        select.addEventListener(
            "change",
            function () {

                if (select.disabled) {
                    return;
                }


                const selected =
                    options.find(
                        function (option) {

                            return (
                                option.value ===
                                select.value
                            );

                        }
                    );


                if (!selected) {
                    return;
                }


                addMessage(
                    selected.userText ||
                    selected.label,
                    "user"
                );


                select.disabled =
                    true;


                callback(
                    selected.value
                );

            }
        );


        block.appendChild(
            labelElement
        );

        block.appendChild(
            select
        );


        messageArea.appendChild(
            block
        );


        scrollMessages();

    }


    // ========================================================
    // MEET ADMIN
    // ========================================================

    function addMeetAdminButton() {

        if (!messageArea) {
            return;
        }


        const block =
            document.createElement("div");

        block.className =
            "option-block";


        const button =
            document.createElement("a");

        button.className =
            "admin-contact";

        button.href =
            "https://wa.me/918591200509";

        button.target =
            "_blank";

        button.rel =
            "noopener noreferrer";


        button.innerHTML =
            `
                <span>Meet Admin →</span>
            `;


        block.appendChild(
            button
        );


        messageArea.appendChild(
            block
        );


        scrollMessages();

    }


    // ========================================================
    // CONVERSATION END
    // ========================================================

    function showConversationEnd() {

        if (!messageArea) {
            return;
        }


        const end =
            document.createElement("div");

        end.className =
            "conversation-end";


        const question =
            document.createElement("p");

        question.textContent =
            "Are all your queries/doubts finally cleared, buddy?";


        const actions =
            document.createElement("div");

        actions.className =
            "end-actions";


        const yesButton =
            document.createElement("button");

        yesButton.type =
            "button";

        yesButton.className =
            "end-button primary";

        yesButton.textContent =
            "Yes boss";


        const redirectButton =
            document.createElement("button");

        redirectButton.type =
            "button";

        redirectButton.className =
            "end-button secondary";

        redirectButton.textContent =
            "Redirect to start";


        // ----------------------------------------------------
        // YES BOSS
        // ----------------------------------------------------

        yesButton.addEventListener(
            "click",
            function () {

                addMessage(
                    "Yes boss",
                    "user"
                );


                addMessage(
                    "Glad I could help! Have a great day, buddy. See you around SUSUGRAM.",
                    "assistant"
                );


                end.remove();


                addMessage(
                    "If you need anything else later, you can always return to the assistance menu.",
                    "assistant"
                );

            }
        );


        // ----------------------------------------------------
        // REDIRECT TO START
        // ----------------------------------------------------

        redirectButton.addEventListener(
            "click",
            function () {

                addMessage(
                    "Redirect to start",
                    "user"
                );


                end.remove();


                // IMPORTANT:
                // Do NOT clear messageArea here.
                // The previous conversation remains visible.
                // A fresh assistance menu is added underneath.

                loadAdminWelcome(true);

            }
        );


        actions.appendChild(
            yesButton
        );

        actions.appendChild(
            redirectButton
        );


        end.appendChild(
            question
        );

        end.appendChild(
            actions
        );


        messageArea.appendChild(
            end
        );


        scrollMessages();

    }


    // ========================================================
    // OFFICIAL UNIVERSITY INBOX
    // ========================================================

    function loadOfficialInbox() {

        addMessage(
            "Welcome to SUSUGRAM, Seoulie.",
            "assistant",
            {
                bold: true
            }
        );


        addMessage(
            "This inbox is used only for official communication from Seoul University. If your application is approved, your invitation to join SUSU will appear here.",
            "assistant"
        );


        addMessage(
            "This is an official one-way inbox. Replies are disabled.",
            "assistant"
        );


                addMessage(
            "You will never need to send a message here.",
            "assistant"
        );

        let savedRef = "";
        try {
            const rec = JSON.parse(localStorage.getItem("susuApplicationRecordV1") || "null");
            if (rec && rec.reference) {
                savedRef = rec.reference;
            }
        } catch (e) {}

        const lookupWrap = document.createElement("div");
        lookupWrap.className = "option-block";
        lookupWrap.innerHTML = `
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                <input
                    type="text"
                    id="inboxRefLookupInput"
                    value="${escapeHTML(savedRef)}"
                    placeholder="Enter Reference ID (e.g. SU-2026-...)"
                    style="flex:1;min-width:170px;padding:9px 12px;border-radius:10px;border:1px solid var(--border, #D8C7A5);background:var(--white, #FFFDF8);font-size:12px;">
                <button
                    type="button"
                    id="inboxRefLookupBtn"
                    class="option-button">
                    Check Messages
                </button>
            </div>
        `;
        messageArea.appendChild(lookupWrap);

        const officialMessagesContainer = document.createElement("div");
        officialMessagesContainer.id = "officialCloudMessagesList";
        messageArea.appendChild(officialMessagesContainer);

        async function loadMessagesForRef(refCode) {
            const cleanRef = (refCode || "").trim().toUpperCase();
            officialMessagesContainer.innerHTML = "";

            if (!cleanRef) {
                addMessage(
                    "No application reference found on this device. Enter your Reference ID above if you have one.",
                    "assistant"
                );
                return;
            }

            let messages = [];
            try {
                const localMap = JSON.parse(localStorage.getItem("susu_official_inbox_by_ref_v1") || "{}");
                if (Array.isArray(localMap[cleanRef])) {
                    messages = localMap[cleanRef];
                }
            } catch (e) {}

            if (window.SUSU_CLOUD && window.SUSU_CLOUD.fetchCloudInboxByRef) {
                try {
                    const cloudThread = await window.SUSU_CLOUD.fetchCloudInboxByRef(cleanRef);
                    if (cloudThread && Array.isArray(cloudThread.messages)) {
                        messages = cloudThread.messages;
                    }
                    if (window.SUSU_CLOUD.markCloudInboxRead) {
                        await window.SUSU_CLOUD.markCloudInboxRead(cleanRef);
                    }
                } catch (e) {}
            }

            localStorage.setItem("susugram_home_notification", "read");

            if (!messages.length) {
                const emptyRow = document.createElement("div");
                emptyRow.className = "message-row assistant";
                const bubble = document.createElement("div");
                bubble.className = "message-bubble";
                bubble.textContent = "No official messages for reference " + cleanRef + " yet.";
                emptyRow.appendChild(bubble);
                officialMessagesContainer.appendChild(emptyRow);
                scrollMessages();
                return;
            }

            messages.forEach(function (m) {
                const row = document.createElement("div");
                row.className = "message-row assistant";
                const bubble = document.createElement("div");
                bubble.className = "message-bubble";
                bubble.style.whiteSpace = "pre-wrap";
                bubble.textContent = m.text || "";
                row.appendChild(bubble);
                officialMessagesContainer.appendChild(row);
            });

            scrollMessages();
        }

        const lookupInput = lookupWrap.querySelector("#inboxRefLookupInput");
        const lookupBtn = lookupWrap.querySelector("#inboxRefLookupBtn");
        if (lookupBtn && lookupInput) {
            lookupBtn.addEventListener("click", function () {
                loadMessagesForRef(lookupInput.value);
            });
        }

        if (savedRef) {
            loadMessagesForRef(savedRef);
        }


        // Official footer

        if (conversationFooter) {

            conversationFooter.innerHTML =
                `
                    <p>
                        <strong>Official Account</strong><br>
                        This inbox does not accept replies.
                    </p>
                `;

        }

    }



    // ========================================================
    // ADMIN WELCOME
    // ========================================================

    function loadAdminWelcome(
        preserveConversation = false
    ) {

        if (!messageArea) {
            return;
        }


        // ----------------------------------------------------
        // IMPORTANT:
        //
        // Only clear the conversation when opening the Admin
        // account for the first time.
        //
        // Redirect to start passes true, so old messages stay.
        // ----------------------------------------------------

        if (!preserveConversation) {

            messageArea.innerHTML =
                "";

        }


        if (conversationFooter) {

            conversationFooter.innerHTML =
                `
                    <p>
                        Guided assistance by SUSUGRAM
                    </p>
                `;

        }


        addMessage(
            "Welcome to SUSUGRAM once again. Is there anything troubling you with the University Platform? Feel free to get your doubts cleared.",
            "assistant",
            {
                bold: true
            }
        );


        addChoiceMessage(

            [

                {
                    label:
                        "Trouble with Navigation",

                    value:
                        "navigation"

                },


                {
                    label:
                        "Role/Category Selection",

                    value:
                        "role"

                },


                {
                    label:
                        "Submitted Application — No Response",

                    value:
                        "application"

                },


                {
                    label:
                        "Confusion With Rule",

                    value:
                        "rules"

                },


                {
                    label:
                        "Others",

                    value:
                        "others"

                }

            ],


            function (value) {

                if (
                    value ===
                    "navigation"
                ) {

                    navigationHelp();

                }


                if (
                    value ===
                    "role"
                ) {

                    roleHelp();

                }


                if (
                    value ===
                    "application"
                ) {

                    applicationHelp();

                }


                if (
                    value ===
                    "rules"
                ) {

                    rulesHelp();

                }


                if (
                    value ===
                    "others"
                ) {

                    othersHelp();

                }

            }

        );

    }


    // ========================================================
    // 1 — NAVIGATION
    // ========================================================

    function navigationHelp() {

        // IMPORTANT:
        // Do NOT add the user's message here.
        // addChoiceMessage() already did that.

        addMessage(
            "Sure, let's sort that out. What seems to be troubling you?",
            "assistant"
        );


        addChoiceMessage(

            [

                {
                    label:
                        "A button isn't clickable.",

                    value:
                        "button"

                },


                {
                    label:
                        "What's the use of a particular section?",

                    value:
                        "section"

                },


                {
                    label:
                        "The correct flow to apply",

                    value:
                        "flow"

                }

            ],


            function (value) {

                if (
                    value ===
                    "button"
                ) {

                    navigationButtonIssue();

                }


                if (
                    value ===
                    "section"
                ) {

                    navigationSectionIssue();

                }


                if (
                    value ===
                    "flow"
                ) {

                    navigationFlowIssue();

                }

            }

        );

    }


    // ========================================================
    // NAVIGATION — BUTTON
    // ========================================================

    function navigationButtonIssue() {

        // User message already added by addChoiceMessage().

        addMessage(
            "Try refreshing the website and then retry the button. If it still doesn't work, contact the admin for an alternate way to continue.",
            "assistant"
        );


        addMeetAdminButton();


        showConversationEnd();

    }


    // ========================================================
    // NAVIGATION — SECTION
    // ========================================================

    function navigationSectionIssue() {

        // User message already added by addChoiceMessage().

        addDropdownMessage(

            "Choose",

            [

                {
                    label:
                        "Home",

                    value:
                        "home",

                    userText:
                        "What's the use of Home in Navigation?"

                },


                {
                    label:
                        "Directory",

                    value:
                        "directory",

                    userText:
                        "What's the use of Directory in Navigation?"

                },


                {
                    label:
                        "Application",

                    value:
                        "application",

                    userText:
                        "What's the use of Application in Navigation?"

                },


                {
                    label:
                        "Profile",

                    value:
                        "profile",

                    userText:
                        "What's the use of Profile in Navigation?"

                }

            ],


            function (value) {

                if (
                    value ===
                    "home"
                ) {

                    addMessage(
                        "Home is your welcome space, where you can check the stories and keep up with the main SUSUGRAM experience.",
                        "assistant"
                    );

                }


                if (
                    value ===
                    "directory"
                ) {

                    addMessage(
                        "Directory is where you can explore the available roles and categories.",
                        "assistant"
                    );

                }


                if (
                    value ===
                    "application"
                ) {

                    addMessage(
                        "Application is where you submit your application to join Seoul University.",
                        "assistant"
                    );

                }


                if (
                    value ===
                    "profile"
                ) {

                    addMessage(
                        "Profile is where you can check the SUSU rules and other official profile information.",
                        "assistant"
                    );

                }


                showConversationEnd();

            }

        );

    }


    // ========================================================
    // NAVIGATION — APPLICATION FLOW
    // ========================================================

    function navigationFlowIssue() {

        // User message already added by addChoiceMessage().

        addMessage(
            "You can either go to Profile, check the rules, and apply from the final slide. Or, even better, go to Directory first, check whether your desired role is available, and then go through the rules before applying.",
            "assistant"
        );


        addMessage(
            "The second route is suggested because you won't have to spend time reading everything first if the role you want is already unavailable.",
            "assistant"
        );


        addMessage(
            "That said, if your desired role isn't available, we'd genuinely be pleased if you considered joining us with another available role and experienced SUSU with us.",
            "assistant"
        );


        showConversationEnd();

    }


    // ========================================================
    // 2 — ROLE / CATEGORY
    // ========================================================

    function roleHelp() {

        // User message already added by addChoiceMessage().

        addMessage(
            "No worries. Let's figure out what you're looking for.",
            "assistant"
        );


        addChoiceMessage(

            [

                {
                    label:
                        "Signature/Desired role is unavailable.",

                    value:
                        "unavailable"

                },


                {
                    label:
                        "Can't find a particular role.",

                    value:
                        "notfound"

                },


                {
                    label:
                        "Confused about Professor & Student category.",

                    value:
                        "category"

                }

            ],


            function (value) {

                if (
                    value ===
                    "unavailable"
                ) {

                    roleUnavailable();

                }


                if (
                    value ===
                    "notfound"
                ) {

                    roleNotFound();

                }


                if (
                    value ===
                    "category"
                ) {

                    roleCategory();

                }

            }

        );

    }


    // ========================================================
    // ROLE — UNAVAILABLE
    // ========================================================

    function roleUnavailable() {

        // User message already added by addChoiceMessage().

        addMessage(
            "We're really sorry to hear that :(. It would've been great to have you join us with another role, but if that isn't within your comfort zone, you can contact the admin directly in case your desired role becomes available in the future.",
            "assistant"
        );


        addMeetAdminButton();


        showConversationEnd();

    }


    // ========================================================
    // ROLE — NOT FOUND
    // ========================================================

    function roleNotFound() {

        // User message already added by addChoiceMessage().

        addMessage(
            "If a role isn't marked as taken, doesn't appear in the vacancy list, or a K-Pop group isn't marked as completed, there's a chance it is fully vacant. Contact the admin directly for confirmation.",
            "assistant"
        );


        addMeetAdminButton();


        showConversationEnd();

    }


    // ========================================================
    // ROLE — CATEGORY
    // ========================================================

    function roleCategory() {

        // User message already added by addChoiceMessage().

        addMessage(
            "Don't worry, I'm here, haha. Here's a quick breakdown of the categories.",
            "assistant"
        );


        addMessage(
            "At SUSU, both Professors and Students get equal opportunities to participate in events, games, trips and activities. The difference is simply the hierarchy: a Professor takes a lecture, while a Student attends it.",
            "assistant"
        );


        addMessage(
            "As a Student, you don't have to actually note down answers or remember everything from a class. You may simply have to complete mini-assignments if any are given.",
            "assistant"
        );


        addMessage(
            "As a Professor, you don't have to conduct huge lectures or write long paragraphs either. Minimal, interactive classes using things like flashcards and polls are actually better for both sides.",
            "assistant"
        );


        showConversationEnd();

    }


    // ========================================================
    // 3 — APPLICATION
    // ========================================================

    function applicationHelp() {

        // User message already added by addChoiceMessage().

        addMessage(
            "Here's a quick breakdown.",
            "assistant"
        );


        addMessage(
            "If you submitted your application only a few minutes to 4 hours ago, or submitted it late at night, there's a high chance you'll receive your approval later. It doesn't mean you weren't selected.",
            "assistant"
        );


        addMessage(
            "However, if you submitted it during the daytime and it has already been around 5 hours, you can contact the admin regarding your application.",
            "assistant"
        );


        addMeetAdminButton();


        showConversationEnd();

    }


    // ========================================================
    // 4 — RULES
    // ========================================================

    function rulesHelp() {

        // User message already added by addChoiceMessage().

        addChoiceMessage(

            [

                {
                    label:
                        "Doubt with a rule",

                    value:
                        "doubt"

                },


                {
                    label:
                        "Doesn't agree to a rule",

                    value:
                        "disagree"

                }

            ],


            function (value) {

                if (
                    value ===
                    "doubt"
                ) {

                    ruleDoubt();

                }


                if (
                    value ===
                    "disagree"
                ) {

                    ruleDisagreement();

                }

            }

        );

    }


    // ========================================================
    // RULE — DOUBT
    // ========================================================

    function ruleDoubt() {

        // User message already added by addChoiceMessage().

        addMessage(
            "You can contact the admin and mention the slide number of the rule you didn't understand. They'll be able to clear it up for you.",
            "assistant"
        );


        addMeetAdminButton();


        showConversationEnd();

    }


    // ========================================================
    // RULE — DISAGREEMENT
    // ========================================================

    function ruleDisagreement() {

        // User message already added by addChoiceMessage().

        addMessage(
            "The rules are mandatory for everyone who wants to be part of Seoul University. They're created with people's busy schedules, real life and the betterment of our community in mind.",
            "assistant"
        );


        addMessage(
            "There's very little chance of bypassing a rule, but you can still contact the admin with your query in case the situation is negotiable.",
            "assistant"
        );


        addMeetAdminButton();


        showConversationEnd();

    }


    // ========================================================
    // 5 — OTHERS
    // ========================================================

    function othersHelp() {

        // User message already added by addChoiceMessage().

        addMessage(
            "Oh, so your doubt isn't listed here? Don't worry. You can contact the admin personally and get your query cleared!",
            "assistant"
        );


        addMeetAdminButton();


        showConversationEnd();

    }


    // ========================================================
    // ESCAPE KEY
    // ========================================================

    document.addEventListener(
        "keydown",
        function (event) {

            if (
                event.key ===
                "Escape"
            ) {

                if (
                    conversation &&
                    conversation.classList.contains(
                        "show"
                    )
                ) {

                    closeConversation();

                }

            }

        }
    );


    // ========================================================
    // INITIAL STATE
    // ========================================================

    if (conversation) {

        conversation.classList.remove(
            "show"
        );

        conversation.setAttribute(
            "aria-hidden",
            "true"
        );

    }


});