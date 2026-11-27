// =========================
// ELEMENTS
// =========================

const susuStory =
    document.getElementById("susuStory");

const adminStory =
    document.getElementById("adminStory");

const storyViewer =
    document.getElementById("storyViewer");

const storyClose =
    document.getElementById("storyClose");

const storyViewerMedia =
    document.getElementById("storyViewerMedia");

const viewerSmall =
    document.getElementById("viewerSmall");

const viewerTitle =
    document.getElementById("viewerTitle");

const viewerDescription =
    document.getElementById("viewerDescription");

const storyProgress =
    document.getElementById("storyProgress");

const viewerNext =
    document.getElementById("viewerNext");



// =========================
// SUSU INTRODUCTION STORIES
// =========================

const susuStories = [

    {
        media:
        "assets/images/story1.jpg",

        small:
        "Welcome to",

        title:
        "SUSUGRAM",

        description:
        "Discover Seoul University one Story at a time."
    },


    {
        media:
        "assets/images/story2.jpg",

        small:
        "More than",

        title:
        "A University",

        description:
        "A roleplay campus built around stories, events and shared experiences."
    },


    {
        media:
        "assets/images/story3.mp4",

        small:
        "Find your",

        title:
        "Place",

        description:
        "Meet Seoulies, take part in campus life and create your own story."
    },


    {
        media:
        "assets/images/story4.jpg",

        small:
        "Step into",

        title:
        "Campus Life",

        description:
        "Classes, events, friendships and unexpected moments are waiting for you."
    },


    {
        media:
        "assets/images/story5.mp4",

        small:
        "Your story",

        title:
        "Starts Here",

        description:
        "Welcome to Seoul University. Your journey begins now."
    }

];



// =========================
// ADMIN STORY
// =========================

const adminStories = [

    {
        media:
        "assets/images/admin-story.jpg",

        small:
        "A message from",

        title:
        "Admin",

        description:
        "Welcome to Seoul University. We're glad you made it here."
    }

];



// =========================
// CURRENT STORY
// =========================

let activeStories = [];

let currentStory = 0;



// =========================
// OPEN SUSU STORIES
// =========================

susuStory.addEventListener(
    "click",
    function(){

        activeStories =
            susuStories;

        currentStory = 0;

        openStoryViewer();

    }
);



// =========================
// OPEN ADMIN STORY
// =========================

adminStory.addEventListener(
    "click",
    function(){

        activeStories =
            adminStories;

        currentStory = 0;

        openStoryViewer();

    }
);



// =========================
// OPEN STORY VIEWER
// =========================

function openStoryViewer(){

    storyViewer.classList.add("show");

    loadViewerStory();

}



// =========================
// LOAD STORY
// =========================

function loadViewerStory(){

    const story =
        activeStories[currentStory];

    if(!story){
        return;
    }


    // =========================
    // MEDIA
    // =========================

    storyViewerMedia.innerHTML = "";


    const file =
        story.media.toLowerCase();


    const isVideo =
        file.endsWith(".mp4") ||
        file.endsWith(".webm") ||
        file.endsWith(".ogg");


        if(isVideo){

        const video =
            document.createElement("video");

        video.src =
            story.media;

        video.autoplay = true;

        video.loop = true;

        video.muted = false;

        video.playsInline = true;

        storyViewerMedia.appendChild(video);

        video.play().catch(function(){

            // Fallback if browser blocks unmuted autoplay:
            // keep playing silently and unmute on tap
            video.muted = true;
            video.play().catch(function(){});

            video.addEventListener(
                "click",
                function(event){

                    if(video.muted){
                        event.stopPropagation();
                        video.muted = false;
                        video.play().catch(function(){});
                    }

                }
            );

        });

    }


    else{

        const image =
            document.createElement("img");

        image.src =
            story.media +
            "?v=" +
            Date.now();

        image.alt =
            "Story";

        storyViewerMedia.appendChild(image);

    }



    // =========================
    // TEXT
    // =========================

    viewerSmall.textContent =
        story.small;

    viewerTitle.textContent =
        story.title;

    viewerDescription.textContent =
        story.description;



    // =========================
    // PROGRESS
    // =========================

    const progress =
        ((currentStory + 1) /
        activeStories.length) * 100;

    storyProgress.style.width =
        progress + "%";

}



// =========================
// PREVIOUS & NEXT STORY
// =========================

function nextViewerStory(){

    if(
        currentStory >=
        activeStories.length - 1
    ){

        closeStoryViewer();

        return;

    }


    currentStory++;

    loadViewerStory();

}

function previousViewerStory(){

    if(currentStory > 0){

        currentStory--;

        loadViewerStory();

    }

}

viewerNext.addEventListener(
    "click",
    nextViewerStory
);

if(storyViewerMedia){

    storyViewerMedia.style.cursor = "pointer";

    storyViewerMedia.addEventListener(
        "click",
        function(event){

            const rect =
                storyViewerMedia.getBoundingClientRect();

            const clickX =
                event.clientX - rect.left;

            if(clickX < rect.width / 2){

                previousViewerStory();

            } else {

                nextViewerStory();

            }

        }
    );

}




// =========================
// CLOSE STORY
// =========================

storyClose.addEventListener(
    "click",
    function(){

        closeStoryViewer();

    }
);



// =========================
// CLOSE FUNCTION
// =========================

function closeStoryViewer(){

    storyViewer.classList.remove("show");

    storyViewerMedia.innerHTML = "";

}

const storyMessageButton =
    document.querySelector(".viewer-message");

if(storyMessageButton){

    storyMessageButton.addEventListener(
        "click",
        function(event){

            event.stopPropagation();

            window.location.href = "inbox.html";

        }
    );

}





/* =========================
   ESC KEY — CLOSE ACTIVE UI
========================= */

document.addEventListener("keydown", function(event) {
    if (event.key !== "Escape") return;

    if (
        confirmDisplayNameModal &&
        !confirmDisplayNameModal.hidden
    ) {
        closeModal(confirmDisplayNameModal);
        return;
    }

    if (displayNameModal && !displayNameModal.hidden) {
        cancelDisplayNameFlow();
        return;
    }

    if (deleteCommentModal && !deleteCommentModal.hidden) {
        pendingDeleteComment = null;
        closeModal(deleteCommentModal);
        return;
    }

    if (downloadModal && !downloadModal.hidden) {
        closeModal(downloadModal);
        pendingDownloadUrl = null;
        return;
    }

    if (commentsOverlay && !commentsOverlay.hidden) {
        closeCommentsOverlay(commentsOverlay);
        return;
    }

    if (notificationPanel && !notificationPanel.hidden) {
        closeNotificationPanel();
        return;
    }

    closeStoryViewer();
});





/* ==========================================
   LIKES & DOUBLE-TAP HEART — LOCAL STORAGE DEMO
========================================== */

const likesStorageKey = "susugram_feed_likes_v1";

function getStoredLikes() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(likesStorageKey) || "{}"
        );

        return saved && typeof saved === "object" ? saved : {};
    } catch (error) {
        return {};
    }
}

function saveStoredLikes(data) {
    try {
        localStorage.setItem(
            likesStorageKey,
            JSON.stringify(data)
        );
    } catch (error) {
        console.warn("Could not save likes locally.", error);
    }
}

function syncPostLikeUI(post, state) {
    const likeButton = post.querySelector(".like-btn");
    const countElement = post.querySelector('[id^="likes"]');

    if (countElement) {
        countElement.textContent = state.count;
    }

    if (likeButton) {
        likeButton.classList.toggle("liked", state.liked);
        likeButton.setAttribute(
            "aria-pressed",
            String(state.liked)
        );
    }
}

function setPostLikedByDoubleTap(post) {
    const postId = post ? post.dataset.postId : "";
    if (!postId) return;

    const countElement = post.querySelector('[id^="likes"]');
    const storedLikes = getStoredLikes();

    if (!storedLikes[postId]) {
        storedLikes[postId] = {
            count: countElement ? (Number(countElement.textContent) || 0) : 0,
            liked: false
        };
    }

    const state = storedLikes[postId];

        // Double-tap always ensures the post is liked (matches Instagram UX)
    if (!state.liked) {
        state.liked = true;
        state.count += 1;
        saveStoredLikes(storedLikes);
        if (window.SUSU_CLOUD && window.SUSU_CLOUD.setCloudPostLikeCount) {
            window.SUSU_CLOUD.setCloudPostLikeCount(postId, state.count).catch(() => {});
        }
    }

    syncPostLikeUI(post, state);
}


function spawnDoubleTapHeart(container, clientX, clientY) {
    if (!container) return;

    const computedPos = window.getComputedStyle(container).position;
    if (computedPos === "static") {
        container.style.position = "relative";
    }

    const rect = container.getBoundingClientRect();
    const x = typeof clientX === "number" && clientX > 0
        ? clientX - rect.left
        : rect.width / 2;
    const y = typeof clientY === "number" && clientY > 0
        ? clientY - rect.top
        : rect.height / 2;

    const heart = document.createElement("span");
    heart.className = "double-tap-heart";
    heart.setAttribute("aria-hidden", "true");
    heart.style.left = x + "px";
    heart.style.top = y + "px";
    heart.innerHTML = `
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
        </svg>
    `;

    const wink = document.createElement("span");
    wink.className = "double-tap-wink";
    wink.setAttribute("aria-hidden", "true");
    wink.style.left = x + "px";
    wink.style.top = y + "px";
    wink.innerHTML = `
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
            <!-- Left dot eye (•) -->
            <circle cx="11.5" cy="13.5" r="2.2" fill="var(--gold, #B8924A)" stroke="#6E5966" stroke-width="1"/>
            <!-- Right wink eye (<) -->
            <path d="M26.5 10.8L21.2 13.5L26.5 16.2" stroke="var(--gold, #B8924A)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
            <!-- Curled smile -->
            <path d="M12.5 21.5C15 24.8 21 24.8 23.5 21.5" stroke="var(--gold, #B8924A)" stroke-width="2.5" stroke-linecap="round"/>
        </svg>
    `;

    container.appendChild(heart);
    container.appendChild(wink);

    requestAnimationFrame(function() {
        heart.classList.add("is-popping");
        wink.classList.add("is-popping");
    });

    window.setTimeout(function() {
        heart.remove();
        wink.remove();
    }, 820);
}


    function spawnDoubleTapHeart(container, clientX, clientY) {
    if (!container) return;

    const computedPos = window.getComputedStyle(container).position;
    if (computedPos === "static") {
        container.style.position = "relative";
    }

    const rect = container.getBoundingClientRect();
    const x = typeof clientX === "number" && clientX > 0
        ? clientX - rect.left
        : rect.width / 2;
    const y = typeof clientY === "number" && clientY > 0
        ? clientY - rect.top
        : rect.height / 2;

    const heart = document.createElement("span");
    heart.className = "double-tap-heart";
    heart.setAttribute("aria-hidden", "true");
    heart.style.left = x + "px";
    heart.style.top = y + "px";
    heart.innerHTML = `
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
        </svg>
    `;

    const wink = document.createElement("span");
    wink.className = "double-tap-wink";
    wink.setAttribute("aria-hidden", "true");
    wink.style.left = x + "px";
    wink.style.top = y + "px";
    wink.innerHTML = `
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
            <!-- Left dot eye (•) -->
            <circle cx="11.5" cy="13.5" r="2.2" fill="var(--gold, #B8924A)" stroke="#6E5966" stroke-width="1"/>
            <!-- Right wink eye (<) -->
            <path d="M26.5 10.8L21.2 13.5L26.5 16.2" stroke="var(--gold, #B8924A)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
            <!-- Curled smile -->
            <path d="M12.5 21.5C15 24.8 21 24.8 23.5 21.5" stroke="var(--gold, #B8924A)" stroke-width="2.5" stroke-linecap="round"/>
        </svg>
    `;

    container.appendChild(heart);
    container.appendChild(wink);

    requestAnimationFrame(function() {
        heart.classList.add("is-popping");
        wink.classList.add("is-popping");
    });

    window.setTimeout(function() {
        heart.remove();
        wink.remove();
    }, 820);
}


function initialiseLikes() {
    const storedLikes = getStoredLikes();

    document.querySelectorAll(".post").forEach(function(post) {
        const postId = post.dataset.postId;
        const likeButton = post.querySelector(".like-btn");
        const countElement = post.querySelector(
            '[id^="likes"]'
        );

        if (!postId || !likeButton || !countElement) {
            return;
        }

        if (!storedLikes[postId]) {
            storedLikes[postId] = {
                count: Number(countElement.textContent) || 0,
                liked: false
            };
        }

        syncPostLikeUI(post, storedLikes[postId]);
    });

    saveStoredLikes(storedLikes);
}

initialiseLikes();

document.querySelectorAll(".post .like-btn").forEach(
    function(button) {
        button.addEventListener("click", function() {
            const post = button.closest(".post");
            if (!post) return;

            const postId = post.dataset.postId;
            const countElement = post.querySelector(
                '[id^="likes"]'
            );

            if (!postId || !countElement) return;

            const storedLikes = getStoredLikes();

            if (!storedLikes[postId]) {
                storedLikes[postId] = {
                    count: Number(countElement.textContent) || 0,
                    liked: false
                };
            }

            const state = storedLikes[postId];

            if (state.liked) {
                state.liked = false;
                state.count = Math.max(0, state.count - 1);
            } else {
                state.liked = true;
                state.count += 1;
            }

                        saveStoredLikes(storedLikes);
            if (window.SUSU_CLOUD && window.SUSU_CLOUD.setCloudPostLikeCount) {
                window.SUSU_CLOUD.setCloudPostLikeCount(postId, state.count).catch(() => {});
            }
            syncPostLikeUI(post, state);
        });
    }
);


document.querySelectorAll(".post").forEach(function(post) {
    const mediaTarget =
        post.querySelector(".post-media") ||
        post.querySelector("img.post-image");

    if (!mediaTarget) return;

    let lastTapTime = 0;

    mediaTarget.addEventListener("click", function(event) {
        const now = Date.now();
        const delta = now - lastTapTime;

        if (delta > 0 && delta < 320) {
            lastTapTime = 0;
            setPostLikedByDoubleTap(post);
            spawnDoubleTapHeart(mediaTarget, event.clientX, event.clientY);
        } else {
            lastTapTime = now;
        }
    });
});


/* ==========================================
   SAVE / DOWNLOAD POST IMAGE (GOLDEN BOOKMARK)
========================================== */

const downloadModal =
    document.getElementById("downloadModal");

const confirmDownloadButton =
    document.getElementById("confirmDownloadButton");

const cancelDownloadButton =
    document.getElementById("cancelDownloadButton");

const savedBookmarksStorageKey =
    "susugram_feed_bookmarks_v1";

let pendingDownloadUrl = null;
let pendingDownloadName = "susugram-post.jpg";

function getStoredBookmarks() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(savedBookmarksStorageKey) || "{}"
        );
        return saved && typeof saved === "object" ? saved : {};
    } catch (error) {
        return {};
    }
}

function saveStoredBookmarks(data) {
    try {
        localStorage.setItem(
            savedBookmarksStorageKey,
            JSON.stringify(data)
        );
    } catch (error) {
        console.warn("Could not save bookmark state.", error);
    }
}

function initialiseBookmarks() {
    const bookmarks = getStoredBookmarks();

    document.querySelectorAll(".post").forEach(function(post) {
        const postId = post.dataset.postId;
        const saveBtn = post.querySelector(".save-btn");
        if (!postId || !saveBtn) return;

        const isGold = Boolean(bookmarks[postId]);
        saveBtn.classList.toggle("bookmarked", isGold);
        saveBtn.setAttribute("aria-pressed", String(isGold));
    });
}

initialiseBookmarks();

document.querySelectorAll(".post .save-btn").forEach(
    function(button) {
        button.addEventListener("click", function() {
            const post = button.closest(".post");
            const image = post
                ? post.querySelector(".post-media img.post-image")
                : null;

            if (!post || !image || !image.src) {
                alert("This post image could not be found.");
                return;
            }

            const postId = post.dataset.postId;

            // Fill bookmark in Golden and ask if they want to save/download the image
            if (postId) {
                const bookmarks = getStoredBookmarks();
                bookmarks[postId] = true;
                saveStoredBookmarks(bookmarks);
            }

            button.classList.add("bookmarked");
            button.setAttribute("aria-pressed", "true");

            pendingDownloadUrl = new URL(
                image.getAttribute("src"),
                document.baseURI
            ).href;

            pendingDownloadName =
                (postId || "susugram-post") + ".jpg";

            openModal(downloadModal);
        });
    }
);

if (cancelDownloadButton) {
    cancelDownloadButton.addEventListener("click", function() {
        closeModal(downloadModal);
        pendingDownloadUrl = null;
    });
}


if (confirmDownloadButton) {
    confirmDownloadButton.addEventListener("click", function() {
        if (!pendingDownloadUrl) return;

        const imageUrl = pendingDownloadUrl;
        const fileName = pendingDownloadName;

        const link = document.createElement("a");
        link.href = imageUrl;
        link.download = fileName;
        link.target = "_blank";
        link.rel = "noopener";

        document.body.appendChild(link);
        link.click();
        link.remove();

        closeModal(downloadModal);
        pendingDownloadUrl = null;
    });
}



/* ==========================================
   SHARED MODAL HELPERS
========================================== */

function openModal(modal) {
    if (!modal) return;

    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    requestAnimationFrame(function() {
        modal.classList.add("is-open");
    });
}

function closeModal(modal) {
    if (!modal) return;

    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");

    window.setTimeout(function() {
        if (!modal.classList.contains("is-open")) {
            modal.hidden = true;
        }

        if (
            !document.querySelector(
                ".modal-overlay.is-open, .interaction-overlay.is-open"
            )
        ) {
            document.body.classList.remove("modal-open");
        }
    }, 230);
}

function openCommentsOverlay(overlay) {
    if (!overlay) return;

    overlay.hidden = false;
    overlay.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    requestAnimationFrame(function() {
        overlay.classList.add("is-open");
    });
}

function closeCommentsOverlay(overlay) {
    if (!overlay) return;

    overlay.classList.remove("is-open");
    overlay.setAttribute("aria-hidden", "true");

    window.setTimeout(function() {
        if (!overlay.classList.contains("is-open")) {
            overlay.hidden = true;
        }

        if (
            !document.querySelector(
                ".modal-overlay.is-open, .interaction-overlay.is-open"
            )
        ) {
            document.body.classList.remove("modal-open");
        }
    }, 300);
}


/* ==========================================
   COMMENTS — LOCAL STORAGE DEMO
========================================== */

const commentsStorageKey = "susugram_feed_comments_v1";
const displayNameStorageKey = "susugram_display_name_v1";
const visitorIdStorageKey = "susugram_visitor_id_v1";

function createLocalId() {
    if (
        window.crypto &&
        typeof window.crypto.randomUUID === "function"
    ) {
        return window.crypto.randomUUID();
    }

    return (
        Date.now().toString(36) +
        Math.random().toString(36).slice(2)
    );
}

function getVisitorId() {
    try {
        let visitorId = localStorage.getItem(visitorIdStorageKey);

        if (!visitorId) {
            visitorId = createLocalId();

            localStorage.setItem(
                visitorIdStorageKey,
                visitorId
            );
        }

        return visitorId;
    } catch (error) {
        return "";
    }
}

const currentVisitorId = getVisitorId();

const commentsOverlay =
    document.getElementById("commentsOverlay");

const closeCommentsButton =
    document.getElementById("closeCommentsButton");

const commentsTitle =
    document.getElementById("commentsTitle");

const commentsCount =
    document.getElementById("commentsCount");

const commentsList =
    document.getElementById("commentsList");

const commentsEmpty =
    document.getElementById("commentsEmpty");

const addCommentButton =
    document.getElementById("addCommentButton");

const commentComposer =
    document.getElementById("commentComposer");

const commentInput =
    document.getElementById("commentInput");

const submitCommentButton =
    document.getElementById("submitCommentButton");

const commentIdentity =
    document.getElementById("commentIdentity");

const commentIdentityAvatar =
    document.getElementById("commentIdentityAvatar");

const commentIdentityName =
    document.getElementById("commentIdentityName");

const changeDisplayNameButton =
    document.getElementById("changeDisplayNameButton");

const displayNameModal =
    document.getElementById("displayNameModal");

const displayNameInput =
    document.getElementById("displayNameInput");

const displayNameError =
    document.getElementById("displayNameError");

const continueNameButton =
    document.getElementById("continueNameButton");

const cancelNameButton =
    document.getElementById("cancelNameButton");

const cancelNameTextButton =
    document.getElementById("cancelNameTextButton");

const confirmDisplayNameModal =
    document.getElementById("confirmDisplayNameModal");

const displayNamePreview =
    document.getElementById("displayNamePreview");

const displayNamePreviewAvatar =
    document.getElementById("displayNamePreviewAvatar");

const acceptNameButton =
    document.getElementById("acceptNameButton");

const changeNameButton =
    document.getElementById("changeNameButton");

let activeCommentPost = null;
let pendingDisplayName = "";
let changingSavedName = false;

function getStoredComments() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(commentsStorageKey) || "{}"
        );

        return saved && typeof saved === "object" ? saved : {};
    } catch (error) {
        return {};
    }
}

function saveStoredComments(data) {
    try {
        localStorage.setItem(
            commentsStorageKey,
            JSON.stringify(data)
        );
    } catch (error) {
        console.warn("Could not save comments locally.", error);
        alert("Your comment couldn't be saved in this browser.");
    }
}

function getSavedDisplayName() {
    try {
        return (
            localStorage.getItem(displayNameStorageKey) || ""
        ).trim();
    } catch (error) {
        return "";
    }
}

function saveDisplayName(name) {
    try {
        localStorage.setItem(displayNameStorageKey, name);
        return true;
    } catch (error) {
        alert("Your display name couldn't be saved in this browser.");
        return false;
    }
}

function getInitial(name) {
    const cleanName = (name || "").trim();
    return cleanName ? cleanName.charAt(0).toUpperCase() : "S";
}

function updateCommentIdentity() {
    const name = getSavedDisplayName();

    if (commentIdentity) {
        commentIdentity.hidden = !name;
    }

    if (commentIdentityAvatar) {
        commentIdentityAvatar.textContent = getInitial(name);
    }

    if (commentIdentityName) {
        commentIdentityName.textContent = name || "";
    }
}

function formatCommentDate(timestamp) {
    const date = new Date(timestamp);

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    return date.toLocaleString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit"
    });
}


function renderComments(postId) {
    if (!commentsList) return;

    const allComments = getStoredComments();

    const list = Array.isArray(allComments[postId])
        ? allComments[postId]
        : [];

    commentsList.replaceChildren();

    if (commentsEmpty) {
        commentsEmpty.hidden = list.length > 0;
        commentsList.appendChild(commentsEmpty);
    }

    const now = Date.now();
    let needsSaving = false;

    list.forEach(function(comment) {
        // Give older comments an ID without changing
        // their original text, author or timestamp.
        if (!comment.id) {
            comment.id = createLocalId();
            needsSaving = true;
        }

        const item = document.createElement("article");
        item.className = "comment-item";
        item.dataset.commentId = comment.id;

        const avatar = document.createElement("span");
        avatar.className = "comment-avatar";
        avatar.textContent = getInitial(comment.name);
        avatar.setAttribute("aria-hidden", "true");

        const content = document.createElement("div");
        content.className = "comment-content";

        const author = document.createElement("strong");
        author.className = "comment-author";
        author.textContent = comment.name;

        const message = document.createElement("p");
        message.className = "comment-message";
        message.textContent = comment.text;

        const time = document.createElement("time");
        time.className = "comment-time";
        time.textContent = formatCommentDate(comment.createdAt);

        content.appendChild(author);
        content.appendChild(message);
        content.appendChild(time);

        // Show whether a comment has been edited.
        if (comment.editedAt) {
            const editedLabel = document.createElement("span");
            editedLabel.className = "comment-edited-label";
            editedLabel.textContent = " · edited";

            time.appendChild(editedLabel);
        }

        item.appendChild(avatar);
        item.appendChild(content);

        // Only the browser that created a comment
        // gets its edit/delete controls in this demo.
        const isOwner =
            Boolean(currentVisitorId) &&
            comment.authorId === currentVisitorId;

        const age = now - Number(comment.createdAt);

        const canEdit =
            isOwner &&
            Number.isFinite(age) &&
            age >= 0 &&
            age <= 15 * 60 * 1000;

        const canDelete =
            isOwner &&
            Number.isFinite(age) &&
            age >= 0 &&
            age <= 4 * 60 * 60 * 1000;

        if (canEdit || canDelete) {
            const actions = document.createElement("div");
            actions.className = "comment-actions";

            if (canEdit) {
                const editButton = document.createElement("button");
                editButton.type = "button";
                editButton.className = "comment-edit-btn";
                editButton.setAttribute(
                    "aria-label",
                    "Edit your comment"
                );
                editButton.title = "Edit comment";

                editButton.innerHTML = `
                    <svg viewBox="0 0 24 24"
                         aria-hidden="true">
                        <path d="M12 20h9"/>
                        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>
                    </svg>
                `;

                editButton.addEventListener("click", function() {
                    beginCommentEdit(postId, comment.id);
                });

                actions.appendChild(editButton);
            }

            if (canDelete) {
                const deleteButton = document.createElement("button");
                deleteButton.type = "button";
                deleteButton.className = "comment-delete-btn";
                deleteButton.setAttribute(
                    "aria-label",
                    "Delete your comment"
                );
                deleteButton.title = "Delete comment";

                deleteButton.innerHTML = `
                    <svg viewBox="0 0 24 24"
                         aria-hidden="true">
                        <path d="M3 6h18"/>
                        <path d="M8 6V4h8v2"/>
                        <path d="m19 6-1 14H6L5 6"/>
                        <path d="M10 11v5"/>
                        <path d="M14 11v5"/>
                    </svg>
                `;

                deleteButton.addEventListener("click", function() {
                    deleteComment(postId, comment.id);
                });

                actions.appendChild(deleteButton);
            }

            item.appendChild(actions);
        }

        commentsList.appendChild(item);
    });

    if (needsSaving) {
        saveStoredComments(allComments);
    }

    if (commentsCount) {
        commentsCount.textContent =
            list.length +
            (list.length === 1 ? " comment" : " comments");
    }

    document.querySelectorAll(".post").forEach(function(post) {
        if (post.dataset.postId !== postId) return;

        const link = post.querySelector(".comments-link");

        if (link) {
            link.textContent = list.length
                ? "View all " + list.length +
                  (list.length === 1 ? " comment" : " comments")
                : "View all comments";
        }
    });
}



/* ==========================================
   EDIT / DELETE COMMENTS
========================================== */


const deleteCommentModal =
    document.getElementById("deleteCommentModal");

const keepCommentButton =
    document.getElementById("keepCommentButton");

const confirmDeleteCommentButton =
    document.getElementById("confirmDeleteCommentButton");

let pendingDeleteComment = null;


let editingCommentId = null;
let editingCommentPostId = null;
let originalComposerPlaceholder = "";

const commentComposerFooter =
    commentComposer
        ? commentComposer.querySelector(".composer-footer")
        : null;

const cancelEditButton = document.createElement("button");

cancelEditButton.type = "button";
cancelEditButton.className = "composer-cancel-edit";
cancelEditButton.textContent = "Cancel edit";
cancelEditButton.hidden = true;

if (commentComposerFooter && submitCommentButton) {
    commentComposerFooter.insertBefore(
        cancelEditButton,
        submitCommentButton
    );
}

if (commentInput) {
    originalComposerPlaceholder = commentInput.placeholder;
}

function getCommentById(postId, commentId) {
    const allComments = getStoredComments();
    const list = Array.isArray(allComments[postId])
        ? allComments[postId]
        : [];

    return list.find(function(comment) {
        return comment.id === commentId;
    }) || null;
}

function resetCommentEditor() {
    editingCommentId = null;
    editingCommentPostId = null;

    if (commentInput) {
        commentInput.value = "";
        commentInput.placeholder =
            originalComposerPlaceholder;
    }

    if (submitCommentButton) {
        submitCommentButton.textContent = "Post comment";
        submitCommentButton.disabled = true;
    }

    cancelEditButton.hidden = true;
}

function beginCommentEdit(postId, commentId) {
    const comment = getCommentById(postId, commentId);

    if (!comment) return;

    const age = Date.now() - Number(comment.createdAt);

    if (
        comment.authorId !== currentVisitorId ||
        !Number.isFinite(age) ||
        age < 0 ||
        age > 15 * 60 * 1000
    ) {
        alert("Comments can only be edited by their author within 15 minutes of posting.");
        renderComments(postId);
        return;
    }

    editingCommentId = commentId;
    editingCommentPostId = postId;

    if (addCommentButton) {
        addCommentButton.hidden = true;
    }

    if (commentComposer) {
        commentComposer.hidden = false;
    }

    if (commentInput) {
        commentInput.value = comment.text;
        commentInput.placeholder = "Edit your comment...";
        commentInput.focus();
    }

    if (submitCommentButton) {
        submitCommentButton.textContent = "Save changes";
        submitCommentButton.disabled = !comment.text.trim();
    }

    cancelEditButton.hidden = false;

    if (commentsList) {
        commentsList.scrollTop = commentsList.scrollHeight;
    }
}

function deleteComment(postId, commentId) {
    const comment = getCommentById(postId, commentId);

    if (!comment) return;

    const age = Date.now() - Number(comment.createdAt);

    if (
        comment.authorId !== currentVisitorId ||
        !Number.isFinite(age) ||
        age < 0 ||
        age > 4 * 60 * 60 * 1000
    ) {
        alert("Comments can only be deleted by their author within 4 hours of posting.");
        renderComments(postId);
        return;
    }

    pendingDeleteComment = {
        postId: postId,
        commentId: commentId
    };

    openModal(deleteCommentModal);
}


function finishCommentDeletion() {
    if (!pendingDeleteComment) return;

    const postId = pendingDeleteComment.postId;
    const commentId = pendingDeleteComment.commentId;

    pendingDeleteComment = null;

    const comment = getCommentById(postId, commentId);

    if (!comment) {
        closeModal(deleteCommentModal);
        renderComments(postId);
        return;
    }

    const age = Date.now() - Number(comment.createdAt);

    if (
        comment.authorId !== currentVisitorId ||
        !Number.isFinite(age) ||
        age < 0 ||
        age > 4 * 60 * 60 * 1000
    ) {
        closeModal(deleteCommentModal);
        alert("Your comment can no longer be deleted.");
        renderComments(postId);
        return;
    }

    const allComments = getStoredComments();

    if (!Array.isArray(allComments[postId])) {
        closeModal(deleteCommentModal);
        return;
    }

        allComments[postId] = allComments[postId].filter(
        function(item) {
            return item.id !== commentId;
        }
    );

    saveStoredComments(allComments);
    if (window.SUSU_CLOUD && window.SUSU_CLOUD.saveCloudCommentsByPost) {
        window.SUSU_CLOUD.saveCloudCommentsByPost(postId, allComments[postId]).catch(() => {});
    }


    if (
        editingCommentId === commentId &&
        editingCommentPostId === postId
    ) {
        resetCommentEditor();

        if (commentComposer) {
            commentComposer.hidden = true;
        }

        if (addCommentButton) {
            addCommentButton.hidden = false;
        }
    }

    closeModal(deleteCommentModal);
    renderComments(postId);
}

if (keepCommentButton) {
    keepCommentButton.addEventListener("click", function() {
        pendingDeleteComment = null;
        closeModal(deleteCommentModal);
    });
}

if (confirmDeleteCommentButton) {
    confirmDeleteCommentButton.addEventListener(
        "click",
        finishCommentDeletion
    );
}

if (deleteCommentModal) {
    deleteCommentModal.addEventListener("click", function(event) {
        if (event.target === deleteCommentModal) {
            pendingDeleteComment = null;
            closeModal(deleteCommentModal);
        }
    });
}


cancelEditButton.addEventListener("click", function() {
    resetCommentEditor();

    if (commentComposer) {
        commentComposer.hidden = true;
    }

    if (addCommentButton) {
        addCommentButton.hidden = false;
    }
});


function openPostComments(post) {
    if (!post || !commentsOverlay) return;

    activeCommentPost = post;
    const postId = post.dataset.postId;

    if (!postId) return;

    if (commentsTitle) {
        commentsTitle.textContent = "Comments";
    }

        renderComments(postId);
    updateCommentIdentity();

    if (window.SUSU_CLOUD && window.SUSU_CLOUD.fetchCloudCommentsByPost) {
        window.SUSU_CLOUD.fetchCloudCommentsByPost(postId)
            .then(function() {
                if (activeCommentPost && activeCommentPost.dataset.postId === postId) {
                    renderComments(postId);
                }
            })
            .catch(function() {});
    }


    if (commentComposer) {
        commentComposer.hidden = true;
    }

    if (addCommentButton) {
        addCommentButton.hidden = false;
    }

    if (commentInput) {
        commentInput.value = "";
    }

    if (submitCommentButton) {
        submitCommentButton.disabled = true;
    }

    openCommentsOverlay(commentsOverlay);
}

document.querySelectorAll(".post").forEach(function(post) {
    const commentButton = post.querySelector(".comment-btn");
    const commentsLink = post.querySelector(".comments-link");

    if (commentButton) {
        commentButton.addEventListener("click", function() {
            openPostComments(post);
        });
    }

    if (commentsLink) {
        commentsLink.addEventListener("click", function() {
            openPostComments(post);
        });
    }
});

if (closeCommentsButton) {
    closeCommentsButton.addEventListener("click", function() {
        closeCommentsOverlay(commentsOverlay);
    });
}

if (commentsOverlay) {
    commentsOverlay.addEventListener("click", function(event) {
        if (event.target === commentsOverlay) {
            closeCommentsOverlay(commentsOverlay);
        }
    });
}


/* ==========================================
   DISPLAY NAME ENTRY + CONFIRMATION
========================================== */

function showDisplayNameModal(changeExisting) {
    changingSavedName = Boolean(changeExisting);

    if (displayNameError) {
        displayNameError.hidden = true;
    }

    if (displayNameInput) {
        displayNameInput.value = changingSavedName
            ? getSavedDisplayName()
            : "";

        openModal(displayNameModal);

        window.setTimeout(function() {
            displayNameInput.focus();
        }, 50);
    }
}

function showNameConfirmation(name) {
    pendingDisplayName = name.trim();

    if (displayNamePreview) {
        displayNamePreview.textContent = pendingDisplayName;
    }

    if (displayNamePreviewAvatar) {
        displayNamePreviewAvatar.textContent =
            getInitial(pendingDisplayName);
    }

    closeModal(displayNameModal);
    openModal(confirmDisplayNameModal);
}

if (addCommentButton) {
    addCommentButton.addEventListener("click", function() {
        const savedName = getSavedDisplayName();

        if (!savedName) {
            showDisplayNameModal(false);
            return;
        }

        updateCommentIdentity();

        if (commentComposer) {
            commentComposer.hidden = false;
        }

        addCommentButton.hidden = true;

        if (commentInput) {
            commentInput.focus();
        }
    });
}

if (continueNameButton) {
    continueNameButton.addEventListener("click", function() {
        const name = displayNameInput
            ? displayNameInput.value.trim()
            : "";

        if (!name) {
            if (displayNameError) {
                displayNameError.hidden = false;
            }

            if (displayNameInput) {
                displayNameInput.focus();
            }

            return;
        }

        if (displayNameError) {
            displayNameError.hidden = true;
        }

        showNameConfirmation(name);
    });
}

if (displayNameInput) {
    displayNameInput.addEventListener("input", function() {
        if (displayNameError && displayNameInput.value.trim()) {
            displayNameError.hidden = true;
        }
    });

    displayNameInput.addEventListener("keydown", function(event) {
        if (event.key === "Enter") {
            event.preventDefault();
            continueNameButton.click();
        }
    });
}

function cancelDisplayNameFlow() {
    closeModal(displayNameModal);
    closeModal(confirmDisplayNameModal);

    pendingDisplayName = "";
    changingSavedName = false;
}

if (cancelNameButton) {
    cancelNameButton.addEventListener("click", cancelDisplayNameFlow);
}

if (cancelNameTextButton) {
    cancelNameTextButton.addEventListener("click", cancelDisplayNameFlow);
}

if (changeNameButton) {
    changeNameButton.addEventListener("click", function() {
        closeModal(confirmDisplayNameModal);
        showDisplayNameModal(true);
    });
}

if (acceptNameButton) {
    acceptNameButton.addEventListener("click", function() {
        if (!pendingDisplayName) return;

        const saved = saveDisplayName(pendingDisplayName);

        if (!saved) return;

        pendingDisplayName = "";
        changingSavedName = false;

        closeModal(confirmDisplayNameModal);
        updateCommentIdentity();

        if (commentComposer) {
            commentComposer.hidden = false;
        }

        if (addCommentButton) {
            addCommentButton.hidden = true;
        }

        if (commentInput) {
            commentInput.focus();
        }
    });
}

if (changeDisplayNameButton) {
    changeDisplayNameButton.addEventListener("click", function() {
        showDisplayNameModal(true);
    });
}



/* ==========================================
   SUBMIT / EDIT COMMENT
========================================== */

if (commentInput && submitCommentButton) {
    commentInput.addEventListener("input", function() {
        submitCommentButton.disabled =
            !commentInput.value.trim();
    });

    commentInput.addEventListener("keydown", function(event) {
        if (
            event.key === "Enter" &&
            !event.shiftKey &&
            !event.isComposing
        ) {
            event.preventDefault();

            if (!submitCommentButton.disabled) {
                submitCommentButton.click();
            }
        }
    });
}

if (submitCommentButton) {
    submitCommentButton.addEventListener("click", function() {
        const postId = activeCommentPost
            ? activeCommentPost.dataset.postId
            : "";

        const name = getSavedDisplayName();
        const text = commentInput
            ? commentInput.value.trim()
            : "";

        if (!postId || !name || !text) return;

        const allComments = getStoredComments();

        if (!Array.isArray(allComments[postId])) {
            allComments[postId] = [];
        }

        // EDIT EXISTING COMMENT
        if (editingCommentId) {
            if (editingCommentPostId !== postId) {
                resetCommentEditor();
                return;
            }

            const comment = allComments[postId].find(
                function(item) {
                    return item.id === editingCommentId;
                }
            );

            if (!comment) {
                resetCommentEditor();
                renderComments(postId);
                return;
            }

            const age = Date.now() - Number(comment.createdAt);

            if (
                comment.authorId !== currentVisitorId ||
                !Number.isFinite(age) ||
                age < 0 ||
                age > 15 * 60 * 1000
            ) {
                alert("The 15-minute editing window has expired.");
                resetCommentEditor();
                renderComments(postId);
                return;
            }

                        comment.text = text;
            comment.editedAt = Date.now();

            saveStoredComments(allComments);
            if (window.SUSU_CLOUD && window.SUSU_CLOUD.saveCloudCommentsByPost) {
                window.SUSU_CLOUD.saveCloudCommentsByPost(postId, allComments[postId]).catch(() => {});
            }
            resetCommentEditor();
            renderComments(postId);

            if (commentInput) {
                commentInput.value = "";
            }

            if (submitCommentButton) {
                submitCommentButton.disabled = true;
            }

            if (commentComposer) {
                commentComposer.hidden = true;
            }

            if (addCommentButton) {
                addCommentButton.hidden = false;
            }

            return;
        }

                // CREATE NEW COMMENT
        allComments[postId].push({
            id: createLocalId(),
            authorId: currentVisitorId,
            name: name,
            text: text,
            createdAt: Date.now()
        });

        saveStoredComments(allComments);
        if (window.SUSU_CLOUD && window.SUSU_CLOUD.saveCloudCommentsByPost) {
            window.SUSU_CLOUD.saveCloudCommentsByPost(postId, allComments[postId]).catch(() => {});
        }
        renderComments(postId);


        commentInput.value = "";
        submitCommentButton.disabled = true;

        if (commentComposer) {
            commentComposer.hidden = true;
        }

        if (addCommentButton) {
            addCommentButton.hidden = false;
        }

        if (commentsList) {
            commentsList.scrollTop = commentsList.scrollHeight;
        }
    });
}





/* ==========================================
   SHARE POST — DIRECT POST LINK
========================================== */

document.querySelectorAll(".post").forEach(function(post) {
    const shareButton =
        post.querySelector('[aria-label="Share"]');

    if (!shareButton) return;

    shareButton.addEventListener("click", async function() {
        const postId = post.dataset.postId;

        if (!postId) {
            alert("This post link could not be created.");
            return;
        }

        const postUrl = new URL(window.location.href);

        postUrl.searchParams.set("post", postId);
        postUrl.hash = post.id;

        const shareData = {
            title: "SUSUGRAM — Seoul University",
            text:
                postId === "welcome"
                    ? "Look at the Seoul University moodboard on SUSUGRAM."
                    : "A message from Seoul University Administration on SUSUGRAM.",
            url: postUrl.href
        };

        if (navigator.share) {
            try {
                await navigator.share(shareData);
            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error("Sharing failed:", error);
                }
            }
        } else {
            try {
                await navigator.clipboard.writeText(shareData.url);
                alert("Post link copied. You can now share it anywhere.");
            } catch (error) {
                window.prompt("Copy this post link:", shareData.url);
            }
        }
    });
});





/* =========================
   HOME HEADER NAVIGATION
========================= */

const notificationButton =
    document.getElementById("notificationButton");

const messagesButton =
    document.getElementById("messagesButton");

const notificationStorageKey =
    "susugram_home_notification";


/* =========================
   NOTIFICATION PANEL
========================= */

const notificationPanel =
    document.createElement("section");

notificationPanel.className =
    "notification-panel";

notificationPanel.hidden = true;

notificationPanel.setAttribute(
    "aria-label",
    "Notifications"
);

notificationPanel.innerHTML = `
    <h2>Notifications</h2>

    <button
        type="button"
        class="notification-item">

        <strong>Seoul University Official</strong>

        <span>
            You have a message from Seoul University Administration.
            Tap to view your Inbox.
        </span>

    </button>
`;

document.body.appendChild(notificationPanel);


/* =========================
   NOTIFICATION STATE (PER-APPLICANT CLOUD CHECK)
========================= */

function getMyApplicationRef() {
    try {
        const rec = JSON.parse(localStorage.getItem("susuApplicationRecordV1") || "null");
        return rec && rec.reference ? rec.reference : "";
    } catch {
        return "";
    }
}

let homeNotificationUnread = false;



/* =========================
   UPDATE BADGE
========================= */

function updateNotificationBadge() {
    if (!notificationButton) return;

    let badge =
        notificationButton.querySelector(
            ".notification-badge"
        );

    if (homeNotificationUnread) {

        if (!badge) {

            badge =
                document.createElement("span");

            badge.className =
                "notification-badge";

            badge.textContent = "1";

            badge.setAttribute(
                "aria-label",
                "1 unread notification"
            );

            notificationButton.appendChild(badge);

        }

    } else if (badge) {

        badge.remove();

    }

}

function openNotificationPanel() {
    if (!notificationPanel) return;
    notificationPanel.hidden = false;
    requestAnimationFrame(function() {
        notificationPanel.classList.add("is-open");
    });
}

function closeNotificationPanel() {
    if (!notificationPanel) return;
    notificationPanel.classList.remove("is-open");
    window.setTimeout(function() {
        if (!notificationPanel.classList.contains("is-open")) {
            notificationPanel.hidden = true;
        }
    }, 200);
}


/* =========================
   OPEN / CLOSE NOTIFICATIONS
========================= */

if (notificationButton) {
    notificationButton.addEventListener(
        "click",
        function() {

            if (notificationPanel.hidden) {
                openNotificationPanel();
            } else {
                closeNotificationPanel();
            }

        }
    );
}


/* =========================
   OPEN INBOX
========================= */

if (messagesButton) {
    messagesButton.addEventListener(
        "click",
        function() {

            window.location.href = "inbox.html";

        }
    );
}


/* =========================
   OPEN NOTIFICATION MESSAGE
========================= */

const notificationItem =
    notificationPanel.querySelector(
        ".notification-item"
    );

if (notificationItem) {
    notificationItem.addEventListener(
        "click",
        function() {

            homeNotificationUnread = false;

            localStorage.setItem(
                notificationStorageKey,
                "read"
            );

            const myRef = getMyApplicationRef();
            if (myRef && window.SUSU_CLOUD && window.SUSU_CLOUD.markCloudInboxRead) {
                window.SUSU_CLOUD.markCloudInboxRead(myRef).catch(function() {});
            }

            updateNotificationBadge();

            window.location.href = "inbox.html";

        }
    );
}



/* =========================
   CLOSE PANEL WHEN TAPPING OUTSIDE
========================= */

document.addEventListener(
    "click",
    function(event) {

        if (
            notificationPanel &&
            !notificationPanel.hidden &&
            !notificationPanel.contains(event.target) &&
            notificationButton &&
            !notificationButton.contains(event.target)
        ) {

            closeNotificationPanel();

        }

    }
);


/* =========================
   INITIALISE NOTIFICATIONS & CLOUD SYNC
========================= */

updateNotificationBadge();

(async function syncFeedWithCloud() {
    const cloud = window.SUSU_CLOUD;
    if (!cloud) return;

    try {
        await cloud.recordCloudVisit();
    } catch (e) {}

    try {
        await cloud.fetchCloudLikes();
        initialiseLikes();
    } catch (e) {}

    try {
        document.querySelectorAll(".post").forEach(async function(post) {
            const postId = post.dataset.postId;
            if (!postId) return;
            await cloud.fetchCloudCommentsByPost(postId);
            const allComments = getStoredComments();
            const list = Array.isArray(allComments[postId]) ? allComments[postId] : [];
            const link = post.querySelector(".comments-link");
            if (link) {
                link.textContent = list.length
                    ? "View all " + list.length + (list.length === 1 ? " comment" : " comments")
                    : "View all comments";
            }
        });
    } catch (e) {}

    try {
        const myRef = getMyApplicationRef();
        if (myRef) {
            const thread = await cloud.fetchCloudInboxByRef(myRef);
            homeNotificationUnread = Boolean(thread && thread.unread);
            updateNotificationBadge();
        }
    } catch (e) {}
})();



/* =========================
   SECRET ADMIN GATE TRIGGER
   5 taps on SU -> 3s glow on SUSUGRAM -> admin.html
========================= */

(function initSecretAdminGateTrigger() {
    const suLogo = document.getElementById("suLogoTrigger");
    const susugramTitle = document.getElementById("susugramGateTrigger");
    const GATE_KEY = "susu_admin_gate_pass_v1";

    if (!suLogo || !susugramTitle) return;

    let tapCount = 0;
    let glowWindowActive = false;
    let glowTimer = null;

    function resetGateSequence() {
        tapCount = 0;
        glowWindowActive = false;
        if (glowTimer) {
            clearTimeout(glowTimer);
            glowTimer = null;
        }
        susugramTitle.classList.remove("susugram-gate-glow");
    }

    function activateGlowWindow() {
        glowWindowActive = true;
        susugramTitle.classList.add("susugram-gate-glow");

        if (glowTimer) {
            clearTimeout(glowTimer);
        }

        glowTimer = setTimeout(function () {
            resetGateSequence();
        }, 3000);
    }

    suLogo.addEventListener("click", function () {
        if (glowWindowActive) {
            return;
        }

        tapCount += 1;

        if (tapCount >= 5) {
            tapCount = 0;
            activateGlowWindow();
        }
    });

    susugramTitle.addEventListener("click", function () {
        if (!glowWindowActive) return;

        resetGateSequence();

        try {
            sessionStorage.setItem(
                GATE_KEY,
                JSON.stringify({
                    passedAt: Date.now(),
                    expiresAt: Date.now() + 60 * 1000
                })
            );
        } catch (error) {
            // Ignore storage errors
        }

        window.location.href = "admin.html";
    });
})();

(function scrollToSharedFeedPost() {
    const params = new URLSearchParams(window.location.search);
    const sharedPostId = params.get("post");
    if (!sharedPostId) return;

    const targetPost = document.querySelector(`.post[data-post-id="${sharedPostId}"]`);
    if (targetPost) {
        targetPost.scrollIntoView({ behavior: "smooth", block: "center" });
    }
})();
