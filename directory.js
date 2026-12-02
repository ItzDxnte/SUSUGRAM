(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const cardsHost = $("directoryCards");
  const searchInput = $("directorySearch");
  const filterMenu = $("filterMenu");
  const filterToggle = $("filterToggle");
  const takenNote = $("takenNote");
  const emptyState = $("emptyState");

  const availableGroups = [
    ["BTS", ["Jimin"]],
    ["BLACKPINK", ["Rosé", "Jennie"]],
    ["TWICE", ["Jihyo", "Sana", "Tzuyu"]],
    ["SEVENTEEN", ["Jeonghan", "Junhui", "Woozi", "Minghao", "Mingyu", "Seungkwan", "Vernon"]],
    ["ITZY", ["Yeji", "Ryujin", "Chaeryeong", "Yuna"]],
    ["STRAYKIDS", ["Bangchan", "Lee Know", "Han", "Felix"]],
    ["LE SSERAFIM", ["Sakura", "Yunjin", "Eunchae"]],
    ["NEW JEANS", ["Haerin", "Hanni"]],
    ["BABY MONSTER", ["Ruka", "Pharita", "Asa", "Ahyeon", "Chiquita"]],
    ["T×T", ["Taehyun"]],
    ["KATSEYE", ["Daniela", "Megan", "Yoonchae"]],
    ["AESPA", ["Ning Ning", "Giselle"]],
    ["ENHYPEN", ["Jake", "Ni-ki"]],
    ["ATEEZ", ["Hongjoong", "Jongho"]],
    ["IVE", ["Liz"]],
    ["RED VELVET", ["Seulgi", "Yeri", "Wendy"]],
    ["EXO", ["Xiumin", "Lay", "Baekhyun", "Chen", "Chanyeol", "D.O."]],
    ["ALPHA DRIVE ONE", ["Sangwon", "Xinlong", "Geonwoo", "Sanghyeon", "Junseo"]],
    ["ZEROBASEONE", ["Sung Hanbin", "Kim Jiwoong", "Seok Matthew", "Kim Taerae", "Ricky", "Kim Gyuvin", "Park Gunwook"]],
    ["ILLIT", ["Yunah", "Minju", "Moka", "Wonhee", "Iroha"]],
    ["BOYNEXTDOOR", ["Jaehyun", "Riwoo", "Taesan", "Leehan", "Woonhak"]]
  ];

  const partialGroups = [
    ["MOMOLAND", ["Nancy"]],
    ["NCT", ["Jisung", "Jaemin"]],
    ["I-DLE", ["Minnie"]],
    ["P1HARMONY", ["Intak"]],
    ["EVERGLOW", ["Sihyeon"]],
    ["MEOVV", ["Gawon Lee"]],
    ["XLOV", ["Wumuti"]],
    ["RIIZE", ["Wonbin"]]
  ];

  const fictionalTaken = ["Jeon Y/N (Male)", "Jules Ambrose", "Adam Carlsen", "Ava Chen", "Lucifer Morningstar", "Stella Alonso"];
  const soloistsTaken = ["Somi"];
  const thaiTaken = ["William", "Phuwin", "Win Metawin"];
  const worldwideTaken = ["Wang Yibo", "Song Kang", "Lee Jong Suk", "Bai Jing Ting", "Kim Sejeong", "Kelly Kim", "Cheng Yu", "Kim Soo Hyun", "Gabriel Guevara", "Wan Peng", "Kim You-Jung", "Park Hyung-Sik", "Engfa Waraha", "Zhang Jingyi", "Zhao Lusi", "Kim Jiwon", "Han So-Hee", "Park Hyun-Wook", "Esther Yu", "Bao Shang"];
  const categories = [
    ["Actor", "Actress", "Model", "Anime", "Musician", "Influencer", "YouTuber", "Sports Star", "Podcaster", "Streamer", "Aristocrat", "Novelist / Author", "Broadcaster / TV Host", "Others"]
  ];

  let activeFilter = "all";
  let pendingSelection = null;
  let lastFocused = null;

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[char]));
  }

  function slugify(value) {
    return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  function cardShell({id, title, subtitle, count, kind, classes = ""}, inner) {
    return `<article class="role-card ${classes}" data-card-id="${escapeHTML(id)}" data-kind="${escapeHTML(kind)}" data-title="${escapeHTML(title)}">
      <header class="card-heading">
        <div><h2>${escapeHTML(title)}</h2><p class="card-subtitle">${escapeHTML(subtitle)}</p></div>
        ${count ? `<span class="card-count">${escapeHTML(count)}</span>` : ""}
      </header>
      <div class="card-divider"></div>${inner}</article>`;
  }

  function availableGroupCard(group, names) {
    const id = "available-" + slugify(group);
    const roles = names.map((name) => `<button class="role-option" type="button" data-role="${escapeHTML(name)}" data-group="${escapeHTML(group)}" aria-pressed="false">
      <span class="role-marker" aria-hidden="true"></span><span>${escapeHTML(name)}</span></button>`).join("");
    return cardShell({id, title:group, subtitle:"Available roles", count:`${names.length} ${names.length === 1 ? "role" : "roles"}`, kind:"kpop"}, `<div class="role-list">${roles}</div><p class="card-footnote">Select a character to reveal the application option.</p><button class="card-apply" type="button" data-apply-card="${id}">Apply <span aria-hidden="true">→</span></button>`);
  }

  function occupiedCard({id, title, subtitle, kind, taken, inputLabel, placeholder, note, groupValue}) {
    const list = taken.map((name) => `<div class="role-option taken" aria-disabled="true"><span class="role-marker" aria-hidden="true"></span><span>${escapeHTML(name)}</span><span class="taken-label">Taken</span></div>`).join("");
    return cardShell({id, title, subtitle, count:`${taken.length} taken`, kind}, `<div class="role-list">${list}</div>
      <div class="card-note"><span aria-hidden="true">i</span><span><strong>A note from Administration</strong><br>${escapeHTML(note || "The names above are already occupied. You may enter another character from this category that isn't listed as taken.")}</span></div>
      <div class="custom-fields">
        <div class="field"><label for="${id}-entry">${escapeHTML(inputLabel || "Enter another character's name")}</label><input id="${id}-entry" data-custom-name="${id}" type="text" maxlength="100" placeholder="${escapeHTML(placeholder || "Type character name...")}" autocomplete="off"></div>
      </div>
      <button class="card-apply" type="button" data-apply-card="${id}" data-custom-apply="${id}">Apply <span aria-hidden="true">→</span></button>`);
  }

  function customGroupCard() {
    const id = "custom-group";
    return cardShell({id, title:"An Unlisted Group or Character", subtitle:"Custom application · 01", kind:"custom", classes:"custom-card"}, `<p class="custom-intro">If a group isn't listed, it isn't automatically occupied. Enter any kind of group—music, dance, performance or otherwise—and the character you'd like to apply for.</p>
      <div class="card-note"><span aria-hidden="true">i</span><span><strong>A note from Administration</strong><br>Include the group name and character name. The role will be checked for availability during review.</span></div>
      <div class="custom-fields">
        <div class="field"><label for="customGroupName">Band / Group Name</label><input id="customGroupName" type="text" maxlength="100" placeholder="Enter band or group name..." autocomplete="off"></div>
        <div class="field"><label for="customGroupRole">Character Name</label><input id="customGroupRole" type="text" maxlength="100" placeholder="Enter character name..." autocomplete="off"></div>
      </div><button class="card-apply" type="button" data-apply-card="${id}" data-custom-apply="${id}">Apply <span aria-hidden="true">→</span></button>`);
  }

  function customWorldwideCard() {
    const id = "custom-worldwide";
    const options = categories[0].map((category) => `<option value="${escapeHTML(category)}">${escapeHTML(category)}</option>`).join("");
    return cardShell({id, title:"A Worldwide Personality", subtitle:"Custom application · 02", kind:"custom", classes:"custom-card"}, `<p class="custom-intro">For a personality not listed in the directory: an actor, creator, athlete or another known public figure from anywhere in the world.</p>
      <div class="card-note"><span aria-hidden="true">i</span><span><strong>A note from Administration</strong><br>Choose the category that best describes the person. Select “Others” if their field isn't listed.</span></div>
      <div class="custom-fields">
        <div class="field"><label for="worldwideCategory">Category</label><select id="worldwideCategory"><option value="">Select a category</option>${options}</select></div>
        <div class="field other-category-field hidden" id="otherCategoryWrap"><label for="otherCategory">Specify category</label><input id="otherCategory" type="text" maxlength="80" placeholder="What are they known for?"></div>
        <div class="field"><label for="worldwideName">Personality Name</label><input id="worldwideName" type="text" maxlength="100" placeholder="Enter personality name..." autocomplete="off"></div>
      </div><button class="card-apply" type="button" data-apply-card="${id}" data-custom-apply="${id}">Apply <span aria-hidden="true">→</span></button>`);
  }

  function fullyOccupiedCard() {
    return cardShell({id:"cortis-full", title:"CORTIS", subtitle:"Group record", count:"Fully occupied", kind:"kpop", classes:"full-occupied"}, `<div class="occupied-banner">All listed roles are currently occupied.<br>This record is not selectable.</div>`);
  }

  function buildCards() {
    const pieces = [];
    pieces.push(fullyOccupiedCard());
    availableGroups.forEach(([group,names]) => pieces.push(availableGroupCard(group,names)));
    partialGroups.forEach(([group,taken]) => pieces.push(occupiedCard({
      id:"partial-"+slugify(group), title:group, subtitle:"Some roles occupied", kind:"kpop", taken,
      inputLabel:"Enter another character's name", placeholder:"Character name...",
      note:"The characters listed above are already occupied. You may enter another character from this group that isn't marked as taken."
    })));
    pieces.push(occupiedCard({id:"fictional-taken", title:"FICTIONAL CHARACTERS", subtitle:"Some roles occupied", kind:"fictional", taken:fictionalTaken, inputLabel:"Enter another fictional character", placeholder:"Character name...", note:"The characters listed above are already occupied. You may enter another fictional character that isn't marked as taken."}));
    pieces.push(occupiedCard({id:"soloists-taken", title:"K-SOLOISTS", subtitle:"Some roles occupied", kind:"soloists", taken:soloistsTaken, inputLabel:"Enter another soloist", placeholder:"Soloist name...", note:"The artist listed above is already occupied. You may enter another K-soloist who isn't marked as taken."}));
    pieces.push(occupiedCard({id:"thai-taken", title:"THAI CELEBRITIES", subtitle:"Some roles occupied", kind:"thai", taken:thaiTaken, inputLabel:"Enter another Thai celebrity", placeholder:"Celebrity name...", note:"The names listed above are already occupied. You may enter another Thai celebrity who isn't marked as taken."}));
    pieces.push(occupiedCard({id:"worldwide-taken", title:"WORLDWIDE CELEBRITIES", subtitle:"Some roles occupied", kind:"worldwide", taken:worldwideTaken, inputLabel:"Enter another worldwide personality", placeholder:"Personality name...", note:"The names listed above are already occupied. You may enter another worldwide personality who isn't marked as taken."}));
    pieces.push(customGroupCard());
    pieces.push(customWorldwideCard());
    cardsHost.innerHTML = pieces.join("");
  }

  function cardSearchText(card) {
    const fieldText = [...card.querySelectorAll("input, select")].map((field) => field.value || "").join(" ");
    return `${card.dataset.title} ${card.innerText} ${fieldText}`.toLowerCase();
  }

  function updateResults() {
    const query = searchInput.value.trim().toLowerCase();
    $("clearSearch").classList.toggle("hidden", !query);
    let shown = 0;
    [...cardsHost.querySelectorAll(".role-card")].forEach((card) => {
      const matchesFilter = activeFilter === "all" || card.dataset.kind === activeFilter;
      const matchesSearch = !query || cardSearchText(card).includes(query);
      const visible = matchesFilter && matchesSearch;
      card.classList.toggle("hidden", !visible);
      if (visible) shown++;
    });
    const filterNames = {
      all:"All directory records", kpop:"K-Pop Groups", fictional:"Fictional Characters",
      soloists:"K-Soloists", thai:"Thai Celebrities", worldwide:"Worldwide Celebrities", custom:"Custom character options"
    };
    $("resultsLabel").textContent = query ? `${shown} result${shown === 1 ? "" : "s"} for “${searchInput.value.trim()}”` : filterNames[activeFilter];
    emptyState.classList.toggle("hidden", shown !== 0);
    cardsHost.classList.toggle("hidden", shown === 0);
    takenNote.classList.toggle("hidden", shown === 0 || activeFilter === "custom");
  }

  function setFilter(filter) {
    activeFilter = filter;
    filterMenu.querySelectorAll(".filter-option").forEach((button) => {
      const active = button.dataset.filter === filter;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    filterToggle.setAttribute("aria-expanded", "false");
    filterMenu.classList.add("hidden");
    updateResults();
  }

  function fieldHasValue(id) {
    return Boolean($(id) && $(id).value.trim());
  }

  function customSelection(cardId) {
    if (cardId === "custom-group") {
      const group = $("customGroupName").value.trim();
      const role = $("customGroupRole").value.trim();
      if (!group || !role) return null;
      return {role, group, category:"Custom group"};
    }
    if (cardId === "custom-worldwide") {
      const category = $("worldwideCategory").value;
      const name = $("worldwideName").value.trim();
      const other = $("otherCategory").value.trim();
      if (!category || !name || (category === "Others" && !other)) return null;
      return {role:name, group:category === "Others" ? other : category, category:"Worldwide personality"};
    }
    const input = cardsHost.querySelector(`[data-custom-name="${cardId}"]`);
    if (!input || !input.value.trim()) return null;
    const card = cardsHost.querySelector(`[data-card-id="${cardId}"]`);
    return {role:input.value.trim(), group:card.dataset.title, category:card.dataset.kind};
  }

  function validateCustomButtons() {
    cardsHost.querySelectorAll("[data-custom-apply]").forEach((button) => {
      const selection = customSelection(button.dataset.customApply);
      button.classList.toggle("visible", Boolean(selection));
      button.disabled = !selection;
    });
  }

  function openModal(selection) {
    pendingSelection = selection;
    lastFocused = document.activeElement;
    $("selectedRoleName").textContent = selection.role;
    const groupText = selection.category === "Custom group"
      ? `${selection.group} · Custom group`
      : selection.category === "Worldwide personality"
        ? `${selection.group} · Worldwide personality`
        : `${selection.group} · ${selection.category === "kpop" ? "K-Pop Group" : selection.category === "fictional" ? "Fictional Characters" : selection.category === "soloists" ? "K-Soloists" : selection.category === "thai" ? "Thai Celebrities" : "Worldwide Celebrities"}`;
    $("selectedRoleGroup").textContent = groupText;
    $("roleModal").classList.remove("hidden");
    document.body.style.overflow = "hidden";
    $("continueApplication").focus();
  }

  function closeModal() {
    $("roleModal").classList.add("hidden");
    document.body.style.overflow = "";
    pendingSelection = null;
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  function continueToApplication() {
    if (!pendingSelection) return;
    const payload = {
      role: pendingSelection.role,
      group: pendingSelection.group,
      category: pendingSelection.category,
      selectedAt: new Date().toISOString()
    };
    try {
      sessionStorage.setItem("susuSelectedDirectoryRole", JSON.stringify(payload));
      sessionStorage.removeItem("susuApplicationDraft");
    } catch (error) {
      // Navigation can still proceed; the application page will allow manual entry.
    }
    window.location.href = "application.html";
  }

  
  // One active selection across the entire Directory
  function clearRoleSelections() {
    cardsHost.querySelectorAll(".role-option[data-role]").forEach((button) => {
      button.classList.remove("selected");
      button.setAttribute("aria-pressed", "false");
    });

    cardsHost.querySelectorAll(".role-card").forEach((card) => {
      delete card.dataset.selectedRole;
      delete card.dataset.selectedGroup;

      const apply = card.querySelector(".card-apply:not([data-custom-apply])");
      if (apply) apply.classList.remove("visible");
    });
  }

  cardsHost.addEventListener("click", (event) => {
    const roleButton = event.target.closest(".role-option[data-role]");

    if (roleButton) {
      // Clear the previous selection, even if it was in another card.
      clearRoleSelections();

      const card = roleButton.closest(".role-card");

      roleButton.classList.add("selected");
      roleButton.setAttribute("aria-pressed", "true");

      card.dataset.selectedRole = roleButton.dataset.role;
      card.dataset.selectedGroup = roleButton.dataset.group;

      const apply = card.querySelector(".card-apply:not([data-custom-apply])");
      if (apply) apply.classList.add("visible");

      return;
    }

    const applyButton = event.target.closest(".card-apply");
    if (!applyButton || applyButton.disabled) return;

    const cardId = applyButton.dataset.applyCard;
    let selection;

    if (applyButton.dataset.customApply) {
      selection = customSelection(cardId);
    } else {
      const card = cardsHost.querySelector(`[data-card-id="${cardId}"]`);

      if (!card || card.classList.contains("full-occupied")) return;
      if (!card.dataset.selectedRole) return;

      selection = {
        role: card.dataset.selectedRole,
        group: card.dataset.selectedGroup,
        category: card.dataset.kind
      };
    }

    if (selection) openModal(selection);
  });


  cardsHost.addEventListener("input", validateCustomButtons);
  cardsHost.addEventListener("change", (event) => {
    if (event.target.id === "worldwideCategory") {
      const showOther = event.target.value === "Others";
      $("otherCategoryWrap").classList.toggle("hidden", !showOther);
      if (!showOther) $("otherCategory").value = "";
    }
    validateCustomButtons();
  });

  filterToggle.addEventListener("click", () => {
    const open = filterMenu.classList.contains("hidden");
    filterMenu.classList.toggle("hidden", !open);
    filterToggle.setAttribute("aria-expanded", String(open));
  });

  filterMenu.addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter]");
    if (button) setFilter(button.dataset.filter);
  });

  searchInput.addEventListener("input", updateResults);
  $("clearSearch").addEventListener("click", () => { searchInput.value = ""; updateResults(); searchInput.focus(); });
  $("resetFilters").addEventListener("click", () => { searchInput.value = ""; setFilter("all"); });
  $("emptyReset").addEventListener("click", () => { searchInput.value = ""; setFilter("all"); });
  $("modalClose").addEventListener("click", closeModal);
  $("cancelApplication").addEventListener("click", closeModal);
  $("roleModal").addEventListener("click", (event) => { if (event.target === $("roleModal")) closeModal(); });
  $("continueApplication").addEventListener("click", continueToApplication);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !$("roleModal").classList.contains("hidden")) closeModal();
    if (event.key === "Escape" && !filterMenu.classList.contains("hidden")) {
      filterMenu.classList.add("hidden");
      filterToggle.setAttribute("aria-expanded", "false");
    }
  });

      function normalizeGroupKey(str) {
    return String(str || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "");
  }
  
    function markCardAsFullyOccupied(card) {
    if (!card) return;
    const cardTitle = card.dataset.title || "Group";
    card.classList.add("full-occupied");
    delete card.dataset.selectedRole;
    delete card.dataset.selectedGroup;
    card.innerHTML = `
      <header class="card-heading">
        <div><h2>${escapeHTML(cardTitle)}</h2><p class="card-subtitle">Group record</p></div>
        <span class="card-count">Fully occupied</span>
      </header>
      <div class="card-divider"></div>
      <div class="occupied-banner">All listed roles are currently occupied.<br>This record is not selectable.</div>
    `;
  }

  function getTakenGroupKeys() {
    const keys = new Set();
    try {
      const raw = JSON.parse(localStorage.getItem("susu_directory_taken_groups_v1") || "[]");
      if (Array.isArray(raw)) {
        raw.forEach((item) => {
          const name = typeof item === "string" ? item : item?.group;
          const k = normalizeGroupKey(name);
          if (k) keys.add(k);
        });
      }
    } catch {}
    return keys;
  }

  function applyTakenGroupsToDirectory() {
    if (!cardsHost) return;
    const takenKeys = getTakenGroupKeys();
    if (!takenKeys.size) return;

    [...cardsHost.querySelectorAll(".role-card")].forEach((card) => {
      if (takenKeys.has(normalizeGroupKey(card.dataset.title))) {
        markCardAsFullyOccupied(card);
      }
    });
  }


  function applyCloudDirectoryRoles(cloudRoles) {
    if (!Array.isArray(cloudRoles) || !cardsHost) return;

    // Rebuild base cards first so live toggles/removals stay completely clean
    buildCards();

    const newSectionsMap = new Map();

    cloudRoles.forEach((roleObj) => {
      const roleName = String(roleObj.name || "").trim();
      const rawFrom = String(roleObj.group || "").trim() || "General";
      const isTaken = roleObj.status === "taken";
      if (!roleName) return;

      const targetKey = normalizeGroupKey(rawFrom);
      const allCards = [...cardsHost.querySelectorAll(".role-card")];
      const matchedCard = allCards.find(
        (card) => normalizeGroupKey(card.dataset.title) === targetKey
      );

      if (matchedCard) {
        const cardTitle = matchedCard.dataset.title;
        const cardId = matchedCard.dataset.cardId;

        // Special case: CORTIS starts as "Fully occupied" banner
        if (matchedCard.classList.contains("full-occupied")) {
          if (!isTaken) {
            matchedCard.classList.remove("full-occupied");
            matchedCard.innerHTML = `
              <header class="card-heading">
                <div><h2>${escapeHTML(cardTitle)}</h2><p class="card-subtitle">Available roles</p></div>
                <span class="card-count">1 role</span>
              </header>
              <div class="card-divider"></div>
              <div class="role-list">
                <button class="role-option" type="button" data-role="${escapeHTML(roleName)}" data-group="${escapeHTML(cardTitle)}" aria-pressed="false">
                  <span class="role-marker" aria-hidden="true"></span><span>${escapeHTML(roleName)}</span>
                </button>
              </div>
              <p class="card-footnote">Select a character to reveal the application option.</p>
              <button class="card-apply" type="button" data-apply-card="${escapeHTML(cardId)}">Apply <span aria-hidden="true">→</span></button>
            `;
          }
          return;
        }

        const roleList = matchedCard.querySelector(".role-list");
        if (!roleList) return;

        // Remove any existing item with the same character name so status updates cleanly
        [...roleList.querySelectorAll(".role-option")].forEach((el) => {
          const labelSpan = el.querySelector("span:nth-child(2)");
          if (labelSpan && labelSpan.textContent.trim().toLowerCase() === roleName.toLowerCase()) {
            el.remove();
          }
        });

        if (isTaken) {
          roleList.insertAdjacentHTML(
            "beforeend",
            `<div class="role-option taken" aria-disabled="true"><span class="role-marker" aria-hidden="true"></span><span>${escapeHTML(roleName)}</span><span class="taken-label">Taken</span></div>`
          );
        } else {
          roleList.insertAdjacentHTML(
            "beforeend",
            `<button class="role-option" type="button" data-role="${escapeHTML(roleName)}" data-group="${escapeHTML(cardTitle)}" aria-pressed="false"><span class="role-marker" aria-hidden="true"></span><span>${escapeHTML(roleName)}</span></button>`
          );
        }

        // Update badge count on the card
        const countBadge = matchedCard.querySelector(".card-count");
        if (countBadge) {
          const selectableCount = roleList.querySelectorAll(".role-option[data-role]").length;
          const takenCount = roleList.querySelectorAll(".role-option.taken").length;
          if (selectableCount > 0 && takenCount === 0) {
            countBadge.textContent = `${selectableCount} ${selectableCount === 1 ? "role" : "roles"}`;
          } else if (takenCount > 0 && selectableCount === 0) {
            countBadge.textContent = `${takenCount} taken`;
          } else {
            countBadge.textContent = `${selectableCount} open · ${takenCount} taken`;
          }
        }
      } else {
        // Group / "From" does not exist yet -> group into a new section card
        if (!newSectionsMap.has(targetKey)) {
          newSectionsMap.set(targetKey, {
            title: rawFrom.toUpperCase(),
            rawGroup: rawFrom,
            items: []
          });
        }
        newSectionsMap.get(targetKey).items.push({ name: roleName, isTaken });
      }
    });

    // Render any brand-new "From" sections created from Admin
    newSectionsMap.forEach((section, key) => {
      const cardId = "custom-section-" + key;
      const itemsHtml = section.items
        .map((item) => {
          if (item.isTaken) {
            return `<div class="role-option taken" aria-disabled="true"><span class="role-marker" aria-hidden="true"></span><span>${escapeHTML(item.name)}</span><span class="taken-label">Taken</span></div>`;
          }
          return `<button class="role-option" type="button" data-role="${escapeHTML(item.name)}" data-group="${escapeHTML(section.rawGroup)}" aria-pressed="false"><span class="role-marker" aria-hidden="true"></span><span>${escapeHTML(item.name)}</span></button>`;
        })
        .join("");

      const openCount = section.items.filter((i) => !i.isTaken).length;
      const newCardHtml = cardShell(
        {
          id: cardId,
          title: section.title,
          subtitle: openCount > 0 ? "Available roles" : "Occupied records",
          count: `${section.items.length} ${section.items.length === 1 ? "role" : "roles"}`,
          kind: "kpop"
        },
        `<div class="role-list">${itemsHtml}</div><p class="card-footnote">Select an available character to reveal the application option.</p><button class="card-apply" type="button" data-apply-card="${escapeHTML(cardId)}">Apply <span aria-hidden="true">→</span></button>`
      );

      cardsHost.insertAdjacentHTML("afterbegin", newCardHtml);
    });

    updateResults();
        applyTakenGroupsToDirectory();

  }


  buildCards();
  updateResults();

  try {
    const cachedRoles = JSON.parse(localStorage.getItem("susu_directory_roles_v1") || "null");
    if (Array.isArray(cachedRoles) && cachedRoles.length) {
      applyCloudDirectoryRoles(cachedRoles);
    }
  } catch (e) {}

  if (window.SUSU_CLOUD && window.SUSU_CLOUD.fetchCloudDirectoryRoles) {
    window.SUSU_CLOUD.fetchCloudDirectoryRoles()
      .then((roles) => {
        if (Array.isArray(roles) && roles.length) {
          applyCloudDirectoryRoles(roles);
        }
      })
      .catch(() => {});
  }
  
    try {
    const cachedTaken = JSON.parse(localStorage.getItem("susu_directory_taken_groups_v1") || "null");
    if (Array.isArray(cachedTaken) && cachedTaken.length) {
      applyTakenGroupsToDirectory();
      updateResults();
    }
  } catch (e) {}

  if (window.SUSU_CLOUD && window.SUSU_CLOUD.fetchCloudTakenGroups) {
    window.SUSU_CLOUD.fetchCloudTakenGroups()
      .then((groups) => {
        if (Array.isArray(groups) && groups.length) {
          applyTakenGroupsToDirectory();
          updateResults();
        }
      })
      .catch(() => {});
  }

})();
