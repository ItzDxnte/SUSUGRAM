// ============================================================
// SUSUGRAM PROFILE — COMPLETE PROFILE.JS
// ============================================================
// Handles:
// • Profile tabs
// • Post viewer
// • Newest → oldest post order
// • Opening any post at its selected position
// • Vertical scrolling between posts
// • Reel playback
// • Carousel scrolling + dots
// • Post likes + double-tap heart burst
// • Highlight viewer
// • Highlight previous / next
// • Highlight swipe
// • Highlight likes
// • Profile sharing
// • Highlight horizontal scroll indicator
// • Keyboard controls
// • Profile post comments drawer & display name
// ============================================================



// ============================================================
// PROFILE POSTS
// NEWEST → OLDEST
// ============================================================

function buildSlideList(prefix, count, ext = "jpg") {
    const list = [];
    for (let i = 1; i <= count; i++) {
        list.push(`assets/images/${prefix}-${i}.${ext}`);
    }
    return list;
}

const profilePosts = [

    // ROW 1 — TOP DIVIDER (3/3 • 2/3 • 1/3)
    {
        id: "profile-divider1-3",
        type: "image",
        media: ["assets/images/divider1-1.png"],
        caption: "Seoul University · And every chapter has its own rules. (3/3)",
        liked: false,
        likeCount: 0
    },
    {
        id: "profile-divider1-2",
        type: "image",
        media: ["assets/images/divider1-2.png"],
        caption: "Seoul University · Every beginning has its foundation. (2/3)",
        liked: false,
        likeCount: 0
    },
    {
        id: "profile-divider1-1",
        type: "image",
        media: ["assets/images/divider1-3.png"],
        caption: "Seoul University · Every story has a beginning. (1/3)",
        liked: false,
        likeCount: 0
    },

    // ROW 2 — RULEBOOK VOL. 2 • RULEBOOK VOL. 1 • INTRODUCTION
    {
        id: "profile-rulebook-vol2",
        type: "carousel",
        media: buildSlideList("vol2", 15, "png"),
        caption: "Seoul University Rulebook — <b>Volume II </b>(15/15)",
        liked: false,
        likeCount: 0
    },
    {
        id: "profile-rulebook-vol1",
        type: "carousel",
        media: buildSlideList("vol1", 11, "png"),
        caption: "Seoul University Rulebook — <b>Volume I </b> (11/11)",
        liked: false,
        likeCount: 0
    },
    {
        id: "profile-introduction",
        type: "carousel",
        media: buildSlideList("intro", 15, "png"),
        caption: "Before you step in, know what holds us together. The final piece of <b>our introduction.</b> (15/15)",
        liked: false,
        likeCount: 0
    },

    // ROW 3 — MIDDLE DIVIDER (3/3 • 2/3 • 1/3)
    {
        id: "profile-divider2-3",
        type: "image",
        media: ["assets/images/divider2-1.png"],
        caption: "Seoul University · Carried into everything that comes next. (3/3)",
        liked: false,
        likeCount: 0
    },
    {
        id: "profile-divider2-2",
        type: "image",
        media: ["assets/images/divider2-2.png"],
        caption: "Seoul University · Defined by the memories we made. (2/3)",
        liked: false,
        likeCount: 0
    },
    {
        id: "profile-divider2-1",
        type: "image",
        media: ["assets/images/divider2-3.png"],
        caption: "Seoul University · Rooted in our beginnings. (1/3)",
        liked: false,
        likeCount: 0
    },

    // ROW 4 — EXISTING POSTS (REEL • ADMIN INTRO • WELCOME)
    {
        id: "profile-reel-01",
        type: "reel",
        media: "assets/images/reel1.mp4",
        poster: "assets/images/reel-cover.jpg",
        caption: "A little glimpse of a world called Seoul University — a collection of laughter, events, shared moments and memories that will forever hold a <i>special place</i> in our story.",
        liked: false,
        likeCount: 0
    },
    {
        id: "profile-carousel-01",
        type: "carousel",
        media: [
            "assets/images/post2-slide1.png",
            "assets/images/post2.png",
            "assets/images/post2-slide2.png"
        ],
        caption: "An introduction to the administration (add-mean), the vision, and the person behind Seoul University. <b><i>@itzdxnte on WhatsApp</i></b>",
        liked: false,
        likeCount: 0
    },
    {
        id: "profile-welcome-01",
        type: "image",
        media: [
            "assets/images/post1.jpg"
        ],
        caption: "Welcome to SUSUGRAM — the official Seoul University platform. Your campus journey begins here.",
        liked: false,
        likeCount: 0
    }

];



// ============================================================
// PROFILE POST LIKES — LOCAL STORAGE
// ============================================================

const profileLikesStorageKey = "susugram_feed_likes_v1";


function getProfileStoredLikes() {

    try {

        return JSON.parse(
            localStorage.getItem(profileLikesStorageKey)
        ) || {};

    }

    catch (error) {

        return {};

    }

}


function saveProfileStoredLikes(likes) {

    localStorage.setItem(
        profileLikesStorageKey,
        JSON.stringify(likes)
    );

}


// Load saved likes when Profile opens
function initialiseProfileLikes() {

    const savedLikes =
        getProfileStoredLikes();


    profilePosts.forEach(function(post) {

        const saved =
            savedLikes[post.id];


        if (saved) {

            post.liked =
                !!saved.liked;

            post.likeCount =
                Number(saved.count) || 0;

        }

    });

}


function updateProfilePostLike(post) {

    const savedLikes =
        getProfileStoredLikes();


    savedLikes[post.id] = {

        count: post.likeCount,

        liked: post.liked

    };


    saveProfileStoredLikes(savedLikes);

    if (window.SUSU_CLOUD && window.SUSU_CLOUD.setCloudPostLikeCount) {
        window.SUSU_CLOUD.setCloudPostLikeCount(post.id, post.likeCount).catch(function() {});
    }

}



function syncLikedTabVisibility(postIndex, isLiked) {

    const likedTab =
        document.querySelector(
            '.profile-tab[data-tab="liked"]'
        );

    if (
        likedTab &&
        likedTab.classList.contains("active")
    ) {

        const gridPost =
            document.querySelector(
                `.grid-post[data-post="${postIndex}"]`
            );

        if (gridPost) {

            gridPost.style.display =
                isLiked ? "" : "none";

        }

    }

}


function spawnProfileDoubleTapHeart(container, clientX, clientY) {

    if (!container) {
        return;
    }

    const computedPos =
        window.getComputedStyle(container).position;

    if (computedPos === "static") {
        container.style.position = "relative";
    }

    const rect =
        container.getBoundingClientRect();

    const x =
        typeof clientX === "number" && clientX > 0
            ? clientX - rect.left
            : rect.width / 2;

    const y =
        typeof clientY === "number" && clientY > 0
            ? clientY - rect.top
            : rect.height / 2;

    const heart =
        document.createElement("span");

    heart.className =
        "double-tap-heart";

    heart.setAttribute(
        "aria-hidden",
        "true"
    );

    heart.style.left = x + "px";
    heart.style.top = y + "px";

    heart.innerHTML = `
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
        </svg>
    `;

    const wink =
        document.createElement("span");

    wink.className =
        "double-tap-wink";

    wink.setAttribute(
        "aria-hidden",
        "true"
    );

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



// Initialise saved states
initialiseProfileLikes();


// ============================================================
// PROFILE TABS
// ============================================================

const profileTabs =
    document.querySelectorAll(".profile-tab");

const gridPosts =
    document.querySelectorAll(".grid-post");


profileTabs.forEach(function(tab) {

    tab.addEventListener("click", function() {

        const selectedTab =
            this.dataset.tab;


        // Remove active state
        profileTabs.forEach(function(item) {

            item.classList.remove("active");

        });


        // Add active state
        this.classList.add("active");


        // Show / hide grid posts
        gridPosts.forEach(function(post) {

            const index =
                Number(post.dataset.post);

            const postData =
                profilePosts[index];


            if (!postData) {
                return;
            }


            // POSTS
            if (selectedTab === "posts") {

                post.style.display = "";

            }


            // REELS
            else if (selectedTab === "reels") {

                if (postData.type === "reel") {

                    post.style.display = "";

                } else {

                    post.style.display = "none";

                }

            }


            // LIKED
            else if (selectedTab === "liked") {

                if (postData.liked) {

                    post.style.display = "";

                } else {

                    post.style.display = "none";

                }

            }

        });

    });

});



// ============================================================
// POST VIEWER ELEMENTS
// ============================================================

const postViewer =
    document.getElementById("postViewer");

const postFeed =
    document.getElementById("postFeed");

const postViewerClose =
    document.getElementById("postViewerClose");



// ============================================================
// OPEN POST FROM GRID
// ============================================================

gridPosts.forEach(function(post) {

    post.addEventListener("click", function() {

        const index =
            Number(this.dataset.post);


        openPostViewer(index);

    });

});



// ============================================================
// OPEN POST VIEWER
// ============================================================

function openPostViewer(startIndex) {

    if (!postViewer || !postFeed) {
        return;
    }


    // Clear old viewer
    postFeed.innerHTML = "";


    // Render ALL posts
    profilePosts.forEach(function(post, index) {

        createViewerPost(
            post,
            index
        );

    });


    // Show viewer
    postViewer.classList.add("show");


    // Prevent background scrolling
    document.body.style.overflow = "hidden";


    // Position at selected post
    requestAnimationFrame(function() {

        const selectedPost =
            postFeed.querySelector(
                `[data-viewer-index="${startIndex}"]`
            );


        if (selectedPost) {

            postViewer.scrollTop =
                selectedPost.offsetTop;

        }

    });

}



// ============================================================
// CREATE VIEWER POST
// ============================================================

function createViewerPost(post, postIndex) {

    // --------------------------------------------------------
    // ARTICLE
    // --------------------------------------------------------

    const article =
        document.createElement("article");

    article.className =
        "viewer-post";

    article.dataset.viewerIndex =
        postIndex;

    article.dataset.postId = post.id;



    // --------------------------------------------------------
    // POST HEADER
    // --------------------------------------------------------

    const header =
        document.createElement("div");

    header.className =
        "viewer-post-header";


    const avatar =
        document.createElement("img");

    avatar.src =
        "assets/images/profile.png";

    avatar.alt =
        "Seoul University";


    const username =
        document.createElement("strong");

    username.textContent =
        "seoul.university.official";


    header.appendChild(avatar);
    header.appendChild(username);



    // --------------------------------------------------------
    // MEDIA CONTAINER
    // --------------------------------------------------------

    const mediaWrap =
        document.createElement("div");

    mediaWrap.className =
        "viewer-post-media-wrap";

    const media =
        document.createElement("div");

    media.className =
        "viewer-post-media";

    mediaWrap.appendChild(media);


    let carouselDots = null;
    let slideCounter = null;




    // ========================================================
    // REEL
    // ========================================================

    if (post.type === "reel") {

        const video =
            document.createElement("video");


        video.src =
            post.media;

        video.poster =
            post.poster;

        video.controls =
            true;

        video.playsInline =
            true;

        video.preload =
            "metadata";


        media.appendChild(video);

    }



    // ========================================================
    // CAROUSEL
    // ========================================================

    else if (post.type === "carousel") {

        // Create slides
        post.media.forEach(function(imageSrc) {

            const image =
                document.createElement("img");


            image.src =
                imageSrc;

            image.loading =
                "lazy";

            image.alt =
                "Seoul University post";


            media.appendChild(image);

        });


        // Create dots
        carouselDots =
            document.createElement("div");

        carouselDots.className =
            "carousel-dots";


        post.media.forEach(function(_, index) {

            const dot =
                document.createElement("span");


            dot.className =
                "carousel-dot";


            if (index === 0) {

                dot.classList.add("active");

            }


            carouselDots.appendChild(dot);

        });


        // Live slide counter (e.g. 1/15 -> 15/15)
        slideCounter =
            document.createElement("span");

        slideCounter.className =
            "viewer-slide-counter";

        slideCounter.textContent =
            `1/${post.media.length}`;

        mediaWrap.appendChild(slideCounter);

        // Update dots and slide counter when carousel moves
        media.addEventListener(
            "scroll",
            function() {

                const slideWidth =
                    media.clientWidth;


                if (!slideWidth) {
                    return;
                }


                const currentSlide = Math.min(
                    post.media.length - 1,
                    Math.max(
                        0,
                        Math.round(
                            media.scrollLeft /
                            slideWidth
                        )
                    )
                );


                if (slideCounter) {

                    slideCounter.textContent =
                        `${currentSlide + 1}/${post.media.length}`;

                }


                const dots =
                    carouselDots.querySelectorAll(
                        ".carousel-dot"
                    );


                dots.forEach(function(dot, index) {

                    dot.classList.toggle(
                        "active",
                        index === currentSlide
                    );

                });

            },
            { passive: true }
        );


    }



    // ========================================================
    // NORMAL IMAGE
    // ========================================================

    else {

        const image =
            document.createElement("img");


        image.src =
            post.media[0];

        image.loading =
            "lazy";

        image.alt =
            "Seoul University post";


        media.appendChild(image);

    }



    // ========================================================
    // ACTION BAR
    // ========================================================

    const actions =
        document.createElement("div");

    actions.className =
        "viewer-post-actions";


    const left =
        document.createElement("div");

    left.className =
        "viewer-left";



    // ========================================================
    // LIKE BUTTON
    // ========================================================

    const likeButton =
        document.createElement("button");

    likeButton.className =
        "viewer-action like-action";

    likeButton.type =
        "button";

    likeButton.setAttribute(
        "aria-label",
        "Like post"
    );


    likeButton.innerHTML = `

        <svg viewBox="0 0 24 24">

            <path
                d="M20.84 4.61
                A5.5 5.5 0 0 0 13.06 4.6
                L12 5.67
                L10.94 4.61
                A5.5 5.5 0 0 0 3.16 12.39
                L12 21.23
                L20.84 12.39
                A5.5 5.5 0 0 0 20.84 4.61Z"/>

        </svg>

    `;


    const likeSvg =
        likeButton.querySelector("svg");


    // Apply existing state
    if (post.liked) {

        setPostLiked(
            likeButton,
            likeSvg,
            true
        );

    }


    function applyViewerLikeState(nextLiked) {

        if (nextLiked && !post.liked) {

            post.liked = true;
            post.likeCount++;
            updateProfilePostLike(post);

        } else if (!nextLiked && post.liked) {

            post.liked = false;
            post.likeCount = Math.max(0, post.likeCount - 1);
            updateProfilePostLike(post);

        }

        setPostLiked(
            likeButton,
            likeSvg,
            post.liked
        );

        syncLikedTabVisibility(
            postIndex,
            post.liked
        );

    }


    // Like click
    likeButton.addEventListener(
        "click",
        function(event) {

            event.stopPropagation();

            applyViewerLikeState(!post.liked);

        }
    );


    // Double-tap on post media -> heart burst + like
    let lastMediaTapTime = 0;

    mediaWrap.addEventListener(
        "click",
        function(event) {

            const now = Date.now();
            const delta = now - lastMediaTapTime;

            if (delta > 0 && delta < 320) {

                lastMediaTapTime = 0;
                applyViewerLikeState(true);
                spawnProfileDoubleTapHeart(
                    mediaWrap,
                    event.clientX,
                    event.clientY
                );

            } else {

                lastMediaTapTime = now;

            }

        }
    );



    // ========================================================
    // COMMENT BUTTON
    // ========================================================

    const commentButton =
        document.createElement("button");

    commentButton.className =
        "viewer-action";

    commentButton.type =
        "button";

    commentButton.setAttribute(
        "aria-label",
        "Comment"
    );


    commentButton.innerHTML = `

        <svg viewBox="0 0 24 24">

            <path
                d="M21 11.5
                A8.38 8.38 0 0 1
                12 20
                A8.5 8.5 0 0 1
                7.8 18.9
                L3 21
                L4.5 16.5
                A8 8 0 1 1
                21 11.5Z"/>

        </svg>

    `;


    // Open comments for this Profile post
    commentButton.addEventListener(
        "click",
        function(event) {

            event.stopPropagation();

            openProfilePostComments(post);

        }
    );




    // ========================================================
    // SHARE BUTTON
    // ========================================================

    const shareButton =
        document.createElement("button");

    shareButton.className =
        "viewer-action";

    shareButton.type =
        "button";

    shareButton.setAttribute(
        "aria-label",
        "Share post"
    );


    shareButton.innerHTML = `

        <svg viewBox="0 0 24 24">

            <path d="M22 2L11 13"/>

            <path
                d="M22 2
                L15 22
                L11 13
                L2 9Z"/>

        </svg>

    `;


        shareButton.addEventListener(
        "click",
        async function(event) {

            event.stopPropagation();

            const shareUrl = post.id === "profile-welcome-01"
                ? new URL("feed.html?post=welcome#post-welcome", window.location.href).href
                : new URL("profile.html?post=" + encodeURIComponent(post.id), window.location.href).href;

            const shareData = {

                title:
                    "Seoul University — SUSUGRAM",

                text:
                    post.caption,

                url:
                    shareUrl

            };



            if (navigator.share) {

                try {

                    await navigator.share(
                        shareData
                    );

                }

                catch (error) {

                    // User cancelled share.
                    console.log(
                        "Share cancelled."
                    );

                }

            }

            else {

                try {

                    await navigator.clipboard.writeText(
                        rootSiteUrl
                    );

                    alert(
                        "Profile link copied."
                    );

                }

                catch (error) {

                    alert(
                        "Sharing is not available on this browser."
                    );

                }

            }

        }
    );



    // Add action buttons
    left.appendChild(likeButton);
    left.appendChild(commentButton);
    left.appendChild(shareButton);


    actions.appendChild(left);



    // ========================================================
    // CAPTION
    // ========================================================

    const caption =
        document.createElement("div");

    caption.className =
        "viewer-caption";


    const captionUsername =
        document.createElement("strong");

    captionUsername.textContent =
        "seoul.university.official";


    caption.appendChild(
        captionUsername
    );


      const captionTextWrap = document.createElement("span");
  captionTextWrap.innerHTML = " " + post.caption;
  caption.appendChild(captionTextWrap);




    // ========================================================
    // BUILD ARTICLE
    // ========================================================

    article.appendChild(header);

    article.appendChild(mediaWrap);


    if (carouselDots) {

        article.appendChild(
            carouselDots
        );

    }


    article.appendChild(actions);

    article.appendChild(caption);


    postFeed.appendChild(article);

}



// ============================================================
// POST LIKE VISUAL STATE
// ============================================================

function setPostLiked(
    button,
    svg,
    liked
) {

    if (!button || !svg) {
        return;
    }


    if (liked) {

        button.classList.add("liked");

        svg.style.fill =
            "#C65C63";

        svg.style.stroke =
            "#C65C63";

    }

    else {

        button.classList.remove("liked");

        svg.style.fill =
            "none";

        svg.style.stroke =
            "var(--text)";

    }

}



// ============================================================
// CLOSE POST VIEWER
// ============================================================

if (postViewerClose) {

    postViewerClose.addEventListener(
        "click",
        closePostViewer
    );

}


function closePostViewer() {

    if (!postViewer) {
        return;
    }


    postViewer.classList.remove("show");


    postFeed.innerHTML =
        "";


    document.body.style.overflow =
        "";

}



// ============================================================
// HIGHLIGHTS DATA
// ============================================================

const highlights = {

    rules: [

        {
            image:
                "assets/images/rules1.jpg",

            title:
                "Rules",

            text:
                "Everything you need to know before becoming part of SUSU."
        }

    ],


    updates: [

        {
            image:
                "assets/images/updates1.jpg",

            title:
                "Updates",

            text:
                "SUSU Reboot Era — ongoing."
        }

    ],


    events: [

        {
            image:
                "assets/images/events1.jpg",

            title:
                "Orientation",

            text:
                "Phase One — your first step into campus life."
        },

        {
            image:
                "assets/images/events2.jpg",

            title:
                "Tasks",

            text:
                "Phase Two — participate, interact and earn your place."
        },

        {
            image:
                "assets/images/events3.jpg",

            title:
                "Billboard",

            text:
                "An exclusive opportunity for those joining before the deadline."
        }

    ],


    about: [

        {
            image:
                "assets/images/about1.jpg",

            title:
                "Our Beginning",

            text:
                "The story of Seoul University."
        },

        {
            image:
                "assets/images/about2.jpg",

            title:
                "Our Legacy",

            text:
                "The people, moments and memories that shaped SUSU."
        }

    ],


    clan: [

        {
            image:
                "assets/images/clan.jpg",

            title:
                "Seoulie's Clan",

            text:
                "A memory from the Seoul University family that remains unforgettable."
        }

    ]

};



// ============================================================
// HIGHLIGHT VIEWER ELEMENTS
// ============================================================

const highlightViewer =
    document.getElementById(
        "highlightViewer"
    );

const highlightMedia =
    document.getElementById(
        "highlightMedia"
    );

const highlightTitle =
    document.getElementById(
        "highlightTitle"
    );

const highlightText =
    document.getElementById(
        "highlightText"
    );

const highlightProgress =
    document.getElementById(
        "highlightProgress"
    );

const highlightClose =
    document.getElementById(
        "highlightClose"
    );

const highlightHeart =
    document.querySelector(
        ".highlight-heart"
    );


const highlightMessageButton =
    document.getElementById(
        "highlightMessage"
    );

if (highlightMessageButton) {

    highlightMessageButton.addEventListener(
        "click",
        function(event) {

            event.stopPropagation();

            window.location.href = "inbox.html";

        }
    );

}




// ============================================================
// HIGHLIGHT STATE
// ============================================================

let activeHighlight = [];

let activeHighlightName = "";

let currentHighlight = 0;


const likedHighlights = {};



// ============================================================
// OPEN HIGHLIGHT FROM PROFILE
// ============================================================

document
    .querySelectorAll(".highlight")
    .forEach(function(button) {

        button.addEventListener(
            "click",
            function() {

                const name =
                    this.dataset.highlight;


                if (!highlights[name]) {
                    return;
                }


                activeHighlight =
                    highlights[name];

                activeHighlightName =
                    name;

                currentHighlight =
                    0;


                openHighlight();

            }
        );

    });



// ============================================================
// OPEN HIGHLIGHT
// ============================================================

function openHighlight() {

    if (!highlightViewer) {
        return;
    }


    highlightViewer.classList.add("show");


    document.body.style.overflow =
        "hidden";


    loadHighlight();

}



// ============================================================
// LOAD HIGHLIGHT
// ============================================================

function loadHighlight() {

    const item =
        activeHighlight[currentHighlight];


    if (!item) {
        return;
    }


    highlightMedia.innerHTML =
        "";


    // --------------------------------------------------------
    // IMAGE
    // --------------------------------------------------------

    const image =
        document.createElement("img");


    image.src =
        item.image;

    image.alt =
        item.title;


    highlightMedia.appendChild(image);



    // --------------------------------------------------------
    // TEXT
    // --------------------------------------------------------

    highlightTitle.textContent =
        item.title;

    highlightText.textContent =
        item.text;



    // --------------------------------------------------------
    // PROGRESS
    // --------------------------------------------------------

    const progress =
        (
            (currentHighlight + 1) /
            activeHighlight.length
        ) * 100;


    highlightProgress.style.width =
        progress + "%";



    // --------------------------------------------------------
    // HEART
    // --------------------------------------------------------

    updateHighlightHeart();

}



// ============================================================
// HIGHLIGHT ORDER (ACROSS ALL 5 HIGHLIGHTS)
// ============================================================

const highlightOrder = [
    "rules",
    "updates",
    "events",
    "about",
    "clan"
];


// ============================================================
// HIGHLIGHT NEXT
// ============================================================

function nextHighlight() {

    if (
        currentHighlight <
        activeHighlight.length - 1
    ) {

        currentHighlight++;

        loadHighlight();

        return;

    }

    const currentGroupIndex =
        highlightOrder.indexOf(activeHighlightName);

    if (
        currentGroupIndex !== -1 &&
        currentGroupIndex < highlightOrder.length - 1
    ) {

        const nextGroupName =
            highlightOrder[currentGroupIndex + 1];

        if (highlights[nextGroupName]) {

            activeHighlightName = nextGroupName;
            activeHighlight = highlights[nextGroupName];
            currentHighlight = 0;

            loadHighlight();

        }

    }

}



// ============================================================
// HIGHLIGHT PREVIOUS
// ============================================================

function previousHighlight() {

    if (
        currentHighlight > 0
    ) {

        currentHighlight--;

        loadHighlight();

        return;

    }

    const currentGroupIndex =
        highlightOrder.indexOf(activeHighlightName);

    if (currentGroupIndex > 0) {

        const prevGroupName =
            highlightOrder[currentGroupIndex - 1];

        if (highlights[prevGroupName]) {

            activeHighlightName = prevGroupName;
            activeHighlight = highlights[prevGroupName];
            currentHighlight = activeHighlight.length - 1;

            loadHighlight();

        }

    }

}




// ============================================================
// HIGHLIGHT CLICK NAVIGATION
// ============================================================

if (highlightMedia) {

    highlightMedia.addEventListener(
        "click",
        function(event) {

            const rect =
                highlightMedia.getBoundingClientRect();


            const clickX =
                event.clientX - rect.left;


            const width =
                rect.width;


            if (clickX < width / 2) {

                previousHighlight();

            }

            else {

                nextHighlight();

            }

        }
    );

}



// ============================================================
// HIGHLIGHT SWIPE
// ============================================================

let highlightTouchStartX = 0;

let highlightTouchEndX = 0;


if (highlightMedia) {

    highlightMedia.addEventListener(
        "touchstart",
        function(event) {

            highlightTouchStartX =
                event.changedTouches[0].screenX;

        },
        {
            passive: true
        }
    );


    highlightMedia.addEventListener(
        "touchend",
        function(event) {

            highlightTouchEndX =
                event.changedTouches[0].screenX;


            handleHighlightSwipe();

        },
        {
            passive: true
        }
    );

}


function handleHighlightSwipe() {

    const distance =
        highlightTouchEndX -
        highlightTouchStartX;


    if (distance > 50) {

        previousHighlight();

    }

    else if (distance < -50) {

        nextHighlight();

    }

}



// ============================================================
// HIGHLIGHT LIKE
// ============================================================

if (highlightHeart) {

    highlightHeart.addEventListener(
        "click",
        function(event) {

            event.stopPropagation();


            const key =
                activeHighlightName +
                "-" +
                currentHighlight;


            likedHighlights[key] =
                !likedHighlights[key];


            updateHighlightHeart();

        }
    );

}



// ============================================================
// UPDATE HIGHLIGHT HEART
// ============================================================

function updateHighlightHeart() {

    if (!highlightHeart) {
        return;
    }


    const key =
        activeHighlightName +
        "-" +
        currentHighlight;


    const liked =
        !!likedHighlights[key];


    const svg =
        highlightHeart.querySelector("svg");


    if (!svg) {
        return;
    }


    if (liked) {

        highlightHeart.classList.add("liked");

        svg.style.fill =
            "#C65C63";

        svg.style.stroke =
            "#C65C63";

    }

    else {

        highlightHeart.classList.remove("liked");

        svg.style.fill =
            "none";

        svg.style.stroke =
            "white";

    }

}



// ============================================================
// CLOSE HIGHLIGHT
// ============================================================

if (highlightClose) {

    highlightClose.addEventListener(
        "click",
        closeHighlight
    );

}


function closeHighlight() {

    if (!highlightViewer) {
        return;
    }


    highlightViewer.classList.remove(
        "show"
    );


    highlightMedia.innerHTML =
        "";


    document.body.style.overflow =
        "";

}



// ============================================================
// KEYBOARD NAVIGATION
// ============================================================

document.addEventListener(
    "keydown",
    function(event) {

        // Escape
        if (event.key === "Escape") {

            closeHighlight();

            closePostViewer();

            return;

        }


        // Highlight navigation
        if (
            highlightViewer &&
            highlightViewer.classList.contains("show")
        ) {

            if (event.key === "ArrowLeft") {

                previousHighlight();

            }

            else if (event.key === "ArrowRight") {

                nextHighlight();

            }

        }

    }
);



// ============================================================
// SHARE PROFILE
// ============================================================

const shareProfile =
    document.getElementById(
        "shareProfile"
    );


if (shareProfile) {

    shareProfile.addEventListener(
        "click",
        async function() {

                       const rootSiteUrl = new URL("index.html", window.location.href).href.replace(/index\.html$/, "");

            const shareData = {

                title:
                    "Seoul University — SUSUGRAM",

                text:
                    "Visit Seoul University on SUSUGRAM.",

                url:
                    rootSiteUrl

            };



            // Native share
            if (navigator.share) {

                try {

                    await navigator.share(
                        shareData
                    );

                }

                catch (error) {

                    console.log(
                        "Share cancelled."
                    );

                }

            }


            // Clipboard fallback
            else {

                                try {

                    await navigator.clipboard.writeText(
                        shareUrl
                    );

                    alert(
                        "Post link copied."
                    );

                }

                catch (error) {

                    alert(
                        "Unable to copy the profile link."
                    );

                }

            }

        }
    );

}



// ============================================================
// HIGHLIGHT HORIZONTAL SCROLL INDICATOR
// ============================================================

const highlightsContainer =
    document.querySelector(".highlights");

const highlightScrollThumb =
    document.getElementById(
        "highlightScrollThumb"
    );


function updateHighlightScroll() {

    if (
        !highlightsContainer ||
        !highlightScrollThumb
    ) {

        return;

    }


    const scrollWidth =
        highlightsContainer.scrollWidth;


    const visibleWidth =
        highlightsContainer.clientWidth;


    const maxScroll =
        scrollWidth -
        visibleWidth;


    // Everything fits
    if (maxScroll <= 0) {

        highlightScrollThumb.style.width =
            "100%";

        highlightScrollThumb.style.left =
            "0";

        return;

    }


    const visibleRatio =
        visibleWidth /
        scrollWidth;


    const thumbWidth =
        Math.max(
            visibleRatio * 100,
            18
        );


    const scrollRatio =
        highlightsContainer.scrollLeft /
        maxScroll;


    const maxThumbLeft =
        100 -
        thumbWidth;


    highlightScrollThumb.style.width =
        thumbWidth + "%";


    highlightScrollThumb.style.left =
        (
            scrollRatio *
            maxThumbLeft
        ) + "%";

}


if (highlightsContainer) {

    highlightsContainer.addEventListener(
        "scroll",
        updateHighlightScroll,
        {
            passive: true
        }
    );

}


window.addEventListener(
    "resize",
    updateHighlightScroll
);


window.addEventListener(
    "load",
    updateHighlightScroll
);


// Initial calculation
updateHighlightScroll();



// ============================================================
// BACK BUTTON
// ============================================================
// The HTML already contains:
// <a href="feed.html" class="back-btn">
// Therefore no JS is required.
// ============================================================




/* ============================================================
   PROFILE QUICK ACCESS PANEL
============================================================ */

const moreButton = document.querySelector(".more-btn");

let profileQuickAccessOverlay = null;


/* CREATE PANEL */

function createProfileQuickAccess() {

    if (profileQuickAccessOverlay) {
        return;
    }

    profileQuickAccessOverlay = document.createElement("div");
    profileQuickAccessOverlay.className = "quick-access-overlay";
    profileQuickAccessOverlay.setAttribute("aria-hidden", "true");

    const panel = document.createElement("div");
    panel.className = "quick-access-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Quick Access");

    /* HEADER */

    const header = document.createElement("div");
    header.className = "quick-access-header";

    const title = document.createElement("h2");
    title.className = "quick-access-title";
    title.textContent = "Quick Access";

    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "quick-access-close";
    closeButton.setAttribute("aria-label", "Close Quick Access");
    closeButton.textContent = "×";

    header.appendChild(title);
    header.appendChild(closeButton);

    /* INTRODUCTION */

    const intro = document.createElement("p");
    intro.className = "quick-access-intro";
    intro.textContent =
        "A few useful shortcuts for your SUSUGRAM experience.";

    /* OPTIONS */

    const options = document.createElement("div");
    options.className = "quick-access-options";

    function createOption(titleText, descriptionText, destination) {

        const option = document.createElement("button");
        option.type = "button";
        option.className = "quick-access-option";

        option.innerHTML = `
            <span class="quick-access-option-text">
                <span class="quick-access-option-title"></span>
                <span class="quick-access-option-description"></span>
            </span>
            <span class="quick-access-option-arrow">→</span>
        `;

        option.querySelector(".quick-access-option-title").textContent =
            titleText;

        option.querySelector(".quick-access-option-description").textContent =
            descriptionText;


        option.addEventListener("click", function () {

            if (destination.startsWith("https://wa.me/")) {

                window.open(
                    destination,
                    "_blank",
                    "noopener,noreferrer"
                );

            } else {

                window.location.href = destination;

            }

        });


        return option;
    }

    options.appendChild(
        createOption(
            "Need assistance?",
            "Clear your SUSUGRAM doubts with guided help.",
            "inbox.html"
        )
    );

    options.appendChild(
        createOption(
            "Meet Admin",
            "Need something beyond guided assistance?",
            "https://wa.me/918591200509"
        )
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


    /* BOTTOM CREDIT */

    const bottom = document.createElement("div");
    bottom.className = "quick-access-bottom";

    const divider = document.createElement("div");
    divider.className = "quick-access-divider";

    const credit = document.createElement("div");
    credit.className = "quick-access-credit";
    credit.textContent = "A Dante Moretti Creation";

    bottom.appendChild(divider);
    bottom.appendChild(credit);

    /* ASSEMBLE PANEL */

    panel.appendChild(header);
    panel.appendChild(intro);
    panel.appendChild(options);
    panel.appendChild(portalSection);
    panel.appendChild(bottom);

    profileQuickAccessOverlay.appendChild(panel);
    document.body.appendChild(profileQuickAccessOverlay);

    /* CLOSE BUTTON */

    closeButton.addEventListener("click", closeProfileQuickAccess);

    /* CLOSE WHEN TAPPING OUTSIDE */

    profileQuickAccessOverlay.addEventListener("click", function (event) {
        if (event.target === profileQuickAccessOverlay) {
            closeProfileQuickAccess();
        }
    });
}


/* OPEN PANEL */

function openProfileQuickAccess() {

    createProfileQuickAccess();

    profileQuickAccessOverlay.classList.add("show");
    profileQuickAccessOverlay.setAttribute("aria-hidden", "false");
}


/* CLOSE PANEL */

function closeProfileQuickAccess() {

    if (!profileQuickAccessOverlay) {
        return;
    }

    profileQuickAccessOverlay.classList.remove("show");
    profileQuickAccessOverlay.setAttribute("aria-hidden", "true");
}


/* HAMBURGER BUTTON */

if (moreButton) {

    moreButton.addEventListener("click", function () {

        if (
            profileQuickAccessOverlay &&
            profileQuickAccessOverlay.classList.contains("show")
        ) {
            closeProfileQuickAccess();
        } else {
            openProfileQuickAccess();
        }

    });

}


/* CLOSE WITH ESCAPE KEY */

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {
        closeProfileQuickAccess();
    }

});




// ============================================================
// PROFILE ACTION — SEOULIE'S CLAN
// ============================================================

const profileActions =
    document.querySelectorAll(".profile-action");


if (profileActions.length > 0) {

    profileActions[0].addEventListener(
        "click",
        function() {

            const clanHighlight =
                document.querySelector(
                    '[data-highlight="clan"]'
                );


            if (clanHighlight) {

                clanHighlight.click();

            }

        }
    );

}



// ============================================================
// PREVENT ACCIDENTAL PAGE SCROLL WHILE VIEWER IS OPEN
// ============================================================

if (postViewer) {

    postViewer.addEventListener(
        "click",
        function(event) {

            // Clicking the viewer background itself
            // does nothing. Posts remain interactive.

            if (
                event.target === postViewer
            ) {

                closePostViewer();

            }

        }
    );

}



// ============================================================
// FINISHED
// ============================================================

console.log(
    "SUSUGRAM profile.js loaded successfully."
);



/* ==========================================
   PROFILE COMMENTS SYSTEM
   Shared comments and display name with Home
========================================== */

const profileCommentsStorageKey = "susugram_feed_comments_v1";
const profileDisplayNameKey = "susugram_display_name_v1";
const profileVisitorIdKey = "susugram_visitor_id_v1";

const profileCommentEditLimit = 15 * 60 * 1000; // 15 minutes
const profileCommentDeleteLimit = 4 * 60 * 60 * 1000; // 4 hours

let activeProfileCommentPost = null;
let editingProfileCommentId = null;
let pendingProfileDeleteComment = null;
let profileNameChangeMode = false;


/* ---------- STORAGE ---------- */

function getProfileComments() {
    try {
        return JSON.parse(
            localStorage.getItem(profileCommentsStorageKey)
        ) || {};
    } catch (error) {
        return {};
    }
}

function saveProfileComments(comments) {
    localStorage.setItem(
        profileCommentsStorageKey,
        JSON.stringify(comments)
    );
}

function getProfileDisplayName() {
    return localStorage.getItem(profileDisplayNameKey) || "";
}

function getProfileVisitorId() {
    let visitorId = localStorage.getItem(profileVisitorIdKey);

    if (!visitorId) {
        visitorId = window.crypto?.randomUUID
            ? window.crypto.randomUUID()
            : "visitor-" + Date.now() + "-" +
              Math.random().toString(36).slice(2);

        localStorage.setItem(profileVisitorIdKey, visitorId);
    }

    return visitorId;
}

const currentProfileVisitorId = getProfileVisitorId();


/* ---------- MODAL HELPERS ---------- */

function openProfileModal(modal) {
    if (!modal) return;

    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");

    requestAnimationFrame(function() {
        modal.classList.add("is-open");
    });
}

function closeProfileModal(modal) {
    if (!modal) return;

    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");

    setTimeout(function() {
        modal.hidden = true;
    }, 230);
}


/* ---------- ELEMENTS ---------- */

const profileCommentsOverlay =
    document.getElementById("commentsOverlay");

const profileCloseCommentsButton =
    document.getElementById("closeCommentsButton");

const profileCommentsTitle =
    document.getElementById("commentsTitle");

const profileCommentsCount =
    document.getElementById("commentsCount");

const profileCommentsList =
    document.getElementById("commentsList");

const profileCommentsEmpty =
    document.getElementById("commentsEmpty");

const profileAddCommentButton =
    document.getElementById("addCommentButton");

const profileCommentComposer =
    document.getElementById("commentComposer");

const profileCommentInput =
    document.getElementById("commentInput");

const profileSubmitCommentButton =
    document.getElementById("submitCommentButton");

const profileCommentIdentity =
    document.getElementById("commentIdentity");

const profileCommentIdentityAvatar =
    document.getElementById("commentIdentityAvatar");

const profileCommentIdentityName =
    document.getElementById("commentIdentityName");

const profileChangeDisplayNameButton =
    document.getElementById("changeDisplayNameButton");


/* ---------- DISPLAY NAME MODALS ---------- */

const profileDisplayNameModal =
    document.getElementById("displayNameModal");

const profileDisplayNameInput =
    document.getElementById("displayNameInput");

const profileDisplayNameError =
    document.getElementById("displayNameError");

const profileContinueNameButton =
    document.getElementById("continueNameButton");

const profileCancelNameButton =
    document.getElementById("cancelNameButton");

const profileCancelNameTextButton =
    document.getElementById("cancelNameTextButton");

const profileConfirmDisplayNameModal =
    document.getElementById("confirmDisplayNameModal");

const profileDisplayNamePreview =
    document.getElementById("displayNamePreview");

const profileDisplayNamePreviewAvatar =
    document.getElementById("displayNamePreviewAvatar");

const profileAcceptNameButton =
    document.getElementById("acceptNameButton");

const profileChangeNameButton =
    document.getElementById("changeNameButton");


/* ---------- DELETE MODAL ---------- */

const profileDeleteCommentModal =
    document.getElementById("deleteCommentModal");

const profileKeepCommentButton =
    document.getElementById("keepCommentButton");

const profileConfirmDeleteButton =
    document.getElementById("confirmDeleteCommentButton");


/* ---------- HELPERS ---------- */

function getProfileInitial(name) {
    return (name || "?").trim().charAt(0).toUpperCase();
}

function getProfileTimeAgo(timestamp) {
    const difference = Date.now() - timestamp;

    if (difference < 60000) return "Just now";

    const minutes = Math.floor(difference / 60000);

    if (minutes < 60) return minutes + "m ago";

    const hours = Math.floor(minutes / 60);

    if (hours < 24) return hours + "h ago";

    const days = Math.floor(hours / 24);

    return days + "d ago";
}

function createProfileCommentId() {
    return window.crypto?.randomUUID
        ? window.crypto.randomUUID()
        : "comment-" + Date.now() + "-" +
          Math.random().toString(36).slice(2);
}

function updateProfileCommentIdentity() {
    const name = getProfileDisplayName();

    if (!name) return;

    if (profileCommentIdentityName) {
        profileCommentIdentityName.textContent = name;
    }

    if (profileCommentIdentityAvatar) {
        profileCommentIdentityAvatar.textContent =
            getProfileInitial(name);
    }

    if (profileCommentIdentity) {
        profileCommentIdentity.hidden = false;
    }
}


/* ---------- OPEN COMMENTS ---------- */

function openProfilePostComments(post) {
    if (!post || !post.id) return;

    activeProfileCommentPost = post;
    editingProfileCommentId = null;
    pendingProfileDeleteComment = null;

    if (profileCommentsTitle) {
        profileCommentsTitle.textContent = "Comments";
    }

        renderProfileComments(post.id);
    updateProfileCommentIdentity();

    if (window.SUSU_CLOUD && window.SUSU_CLOUD.fetchCloudCommentsByPost) {
        window.SUSU_CLOUD.fetchCloudCommentsByPost(post.id)
            .then(function() {
                if (activeProfileCommentPost && activeProfileCommentPost.id === post.id) {
                    renderProfileComments(post.id);
                }
            })
            .catch(function() {});
    }


    if (profileCommentComposer) {
        profileCommentComposer.hidden = true;
    }

    if (profileAddCommentButton) {
        profileAddCommentButton.hidden = false;
    }

    if (profileCommentInput) {
        profileCommentInput.value = "";
    }

    if (profileSubmitCommentButton) {
        profileSubmitCommentButton.textContent = "Post comment";
        profileSubmitCommentButton.disabled = true;
    }

    if (profileCommentsOverlay) {
        profileCommentsOverlay.hidden = false;
        profileCommentsOverlay.setAttribute(
            "aria-hidden",
            "false"
        );

        requestAnimationFrame(function() {
            profileCommentsOverlay.classList.add("is-open");
        });
    }

    document.body.classList.add("modal-open");
}

function closeProfilePostComments() {
    if (!profileCommentsOverlay) return;

    profileCommentsOverlay.classList.remove("is-open");
    profileCommentsOverlay.setAttribute(
        "aria-hidden",
        "true"
    );

    setTimeout(function() {
        profileCommentsOverlay.hidden = true;
    }, 230);

    document.body.classList.remove("modal-open");

    if (profileCommentComposer) {
        profileCommentComposer.hidden = true;
    }

    if (profileAddCommentButton) {
        profileAddCommentButton.hidden = false;
    }

    if (profileCommentInput) {
        profileCommentInput.value = "";
    }

    if (profileSubmitCommentButton) {
        profileSubmitCommentButton.textContent = "Post comment";
        profileSubmitCommentButton.disabled = true;
    }

    editingProfileCommentId = null;
    pendingProfileDeleteComment = null;
}


/* ---------- RENDER COMMENTS ---------- */

function renderProfileComments(postId) {
    if (!profileCommentsList) return;

    const allComments = getProfileComments();
    const comments = Array.isArray(allComments[postId])
        ? allComments[postId]
        : [];

    profileCommentsList.innerHTML = "";

    if (profileCommentsCount) {
        profileCommentsCount.textContent =
            comments.length +
            (comments.length === 1 ? " comment" : " comments");
    }

    if (profileCommentsEmpty) {
        profileCommentsEmpty.hidden = comments.length > 0;
    }

    comments.forEach(function(comment) {
        const item = document.createElement("div");
        item.className = "comment-item";

        const avatar = document.createElement("div");
        avatar.className = "comment-avatar";
        avatar.textContent = getProfileInitial(comment.name);

        const content = document.createElement("div");
        content.className = "comment-content";

        const author = document.createElement("span");
        author.className = "comment-author";
        author.textContent = comment.name;

        const message = document.createElement("p");
        message.className = "comment-message";
        message.textContent = comment.text;

        const time = document.createElement("span");
        time.className = "comment-time";
        time.textContent = comment.editedAt
            ? "Edited · " + getProfileTimeAgo(comment.editedAt)
            : getProfileTimeAgo(comment.createdAt);

        content.append(author, message, time);
        item.append(avatar, content);

        const isOwner =
            comment.authorId === currentProfileVisitorId;

        const canEdit =
            isOwner &&
            Date.now() - comment.createdAt <=
            profileCommentEditLimit;

        const canDelete =
            isOwner &&
            Date.now() - comment.createdAt <=
            profileCommentDeleteLimit;

        if (canEdit || canDelete) {
            const actions = document.createElement("div");
            actions.className = "comment-actions";

            if (canEdit) {
                const editButton = document.createElement("button");
                editButton.type = "button";
                editButton.className = "comment-edit-btn";
                editButton.setAttribute("aria-label", "Edit your comment");
                editButton.title = "Edit comment";
                editButton.dataset.commentAction = "edit";
                editButton.dataset.commentId = comment.id;
                editButton.innerHTML = `
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 20h9"/>
                        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>
                    </svg>
                `;
                actions.appendChild(editButton);
            }

            if (canDelete) {
                const deleteButton = document.createElement("button");
                deleteButton.type = "button";
                deleteButton.className = "comment-delete-btn";
                deleteButton.setAttribute("aria-label", "Delete your comment");
                deleteButton.title = "Delete comment";
                deleteButton.dataset.commentAction = "delete";
                deleteButton.dataset.commentId = comment.id;
                deleteButton.innerHTML = `
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M3 6h18"/>
                        <path d="M8 6V4h8v2"/>
                        <path d="m19 6-1 14H6L5 6"/>
                        <path d="M10 11v5"/>
                        <path d="M14 11v5"/>
                    </svg>
                `;
                actions.appendChild(deleteButton);
            }

            item.appendChild(actions);
        }

        profileCommentsList.appendChild(item);
    });

}


/* ---------- NAME ENTRY ---------- */

function showProfileDisplayNameModal(changeExisting) {
    profileNameChangeMode = !!changeExisting;

    if (profileDisplayNameInput) {
        profileDisplayNameInput.value =
            getProfileDisplayName();
    }

    if (profileDisplayNameError) {
        profileDisplayNameError.textContent = "";
        profileDisplayNameError.hidden = true;
    }

    openProfileModal(profileDisplayNameModal);
}

function showProfileNameConfirmation(name) {
    if (profileDisplayNamePreview) {
        profileDisplayNamePreview.textContent = name;
    }

    if (profileDisplayNamePreviewAvatar) {
        profileDisplayNamePreviewAvatar.textContent =
            getProfileInitial(name);
    }

    closeProfileModal(profileDisplayNameModal);
    openProfileModal(profileConfirmDisplayNameModal);
}

function submitProfileDisplayName() {
    const name = profileDisplayNameInput
        ? profileDisplayNameInput.value.trim()
        : "";

    if (!name) {
        if (profileDisplayNameError) {
            profileDisplayNameError.textContent =
                "Please enter a display name.";
            profileDisplayNameError.hidden = false;
        }
        return;
    }

    if (name.length > 24) {
        if (profileDisplayNameError) {
            profileDisplayNameError.textContent =
                "Your display name must be 24 characters or fewer.";
            profileDisplayNameError.hidden = false;
        }
        return;
    }

    showProfileNameConfirmation(name);
}

function acceptProfileDisplayName() {
    const name = profileDisplayNamePreview
        ? profileDisplayNamePreview.textContent.trim()
        : "";

    if (!name) return;

    localStorage.setItem(profileDisplayNameKey, name);

    updateProfileCommentIdentity();

    closeProfileModal(profileConfirmDisplayNameModal);

    if (profileCommentComposer) {
        profileCommentComposer.hidden = false;
    }

    if (profileAddCommentButton) {
        profileAddCommentButton.hidden = true;
    }

    if (profileSubmitCommentButton && profileCommentInput) {
        profileSubmitCommentButton.disabled =
            !profileCommentInput.value.trim();
    }

    if (profileCommentInput) {
        profileCommentInput.focus();
    }
}


/* ---------- ADD / EDIT COMMENT ---------- */

function submitProfileComment() {
    if (!activeProfileCommentPost) return;

    const text = profileCommentInput
        ? profileCommentInput.value.trim()
        : "";

    if (!text) return;

    const name = getProfileDisplayName();

    if (!name) {
        showProfileDisplayNameModal(false);
        return;
    }

    const allComments = getProfileComments();
    const postId = activeProfileCommentPost.id;

    if (!Array.isArray(allComments[postId])) {
        allComments[postId] = [];
    }

    if (editingProfileCommentId) {
        const comment = allComments[postId].find(function(item) {
            return item.id === editingProfileCommentId;
        });

        if (
            !comment ||
            comment.authorId !== currentProfileVisitorId ||
            Date.now() - comment.createdAt > profileCommentEditLimit
        ) {
            editingProfileCommentId = null;
            renderProfileComments(postId);
            return;
        }

        comment.text = text;
        comment.editedAt = Date.now();

        editingProfileCommentId = null;
    } else {
        allComments[postId].push({
            id: createProfileCommentId(),
            authorId: currentProfileVisitorId,
            name: name,
            text: text,
            createdAt: Date.now()
        });
    }

        saveProfileComments(allComments);

    if (window.SUSU_CLOUD && window.SUSU_CLOUD.saveCloudCommentsByPost) {
        window.SUSU_CLOUD.saveCloudCommentsByPost(postId, allComments[postId]).catch(function() {});
    }

    if (profileCommentInput) {
        profileCommentInput.value = "";
    }

    if (profileSubmitCommentButton) {
        profileSubmitCommentButton.textContent = "Post comment";
        profileSubmitCommentButton.disabled = true;
    }

    if (profileCommentComposer) {
        profileCommentComposer.hidden = true;
    }

    if (profileAddCommentButton) {
        profileAddCommentButton.hidden = false;
    }

    renderProfileComments(postId);
}

function startProfileCommentEdit(commentId) {
    if (!activeProfileCommentPost) return;

    const allComments = getProfileComments();
    const comments = allComments[activeProfileCommentPost.id] || [];

    const comment = comments.find(function(item) {
        return item.id === commentId;
    });

    if (
        !comment ||
        comment.authorId !== currentProfileVisitorId ||
        Date.now() - comment.createdAt > profileCommentEditLimit
    ) {
        return;
    }

    editingProfileCommentId = commentId;

    if (profileCommentComposer) {
        profileCommentComposer.hidden = false;
    }

    if (profileAddCommentButton) {
        profileAddCommentButton.hidden = true;
    }

    if (profileCommentInput) {
        profileCommentInput.value = comment.text;
        profileCommentInput.focus();
    }

    if (profileSubmitCommentButton) {
        profileSubmitCommentButton.textContent = "Save changes";
        profileSubmitCommentButton.disabled = !comment.text.trim();
    }
}


/* ---------- DELETE COMMENT ---------- */

function askProfileDeleteComment(commentId) {
    if (!activeProfileCommentPost) return;

    const allComments = getProfileComments();
    const comments = allComments[activeProfileCommentPost.id] || [];

    const comment = comments.find(function(item) {
        return item.id === commentId;
    });

    if (
        !comment ||
        comment.authorId !== currentProfileVisitorId ||
        Date.now() - comment.createdAt > profileCommentDeleteLimit
    ) {
        return;
    }

    pendingProfileDeleteComment = {
        postId: activeProfileCommentPost.id,
        commentId: commentId
    };

    openProfileModal(profileDeleteCommentModal);
}

function finishProfileCommentDeletion() {
    if (!pendingProfileDeleteComment) return;

    const allComments = getProfileComments();
    const postId = pendingProfileDeleteComment.postId;
    const commentId = pendingProfileDeleteComment.commentId;

    const comments = Array.isArray(allComments[postId])
        ? allComments[postId]
        : [];

    const comment = comments.find(function(item) {
        return item.id === commentId;
    });

    if (
        comment &&
        comment.authorId === currentProfileVisitorId &&
        Date.now() - comment.createdAt <= profileCommentDeleteLimit
    ) {
        allComments[postId] = comments.filter(function(item) {
            return item.id !== commentId;
        });

                saveProfileComments(allComments);
        if (window.SUSU_CLOUD && window.SUSU_CLOUD.saveCloudCommentsByPost) {
            window.SUSU_CLOUD.saveCloudCommentsByPost(postId, allComments[postId]).catch(function() {});
        }
        renderProfileComments(postId);
    }


    pendingProfileDeleteComment = null;
    closeProfileModal(profileDeleteCommentModal);
}


/* ---------- BUTTON EVENTS ---------- */

// Close comments
if (profileCloseCommentsButton) {
    profileCloseCommentsButton.addEventListener(
        "click",
        closeProfilePostComments
    );
}

// Close when clicking the overlay background
if (profileCommentsOverlay) {
    profileCommentsOverlay.addEventListener("click", function(event) {
        if (event.target === profileCommentsOverlay) {
            closeProfilePostComments();
        }
    });
}

// Add comment
if (profileAddCommentButton) {
    profileAddCommentButton.addEventListener("click", function() {
        if (!getProfileDisplayName()) {
            showProfileDisplayNameModal(false);
            return;
        }

        updateProfileCommentIdentity();

        if (profileCommentComposer) {
            profileCommentComposer.hidden = false;
        }

        profileAddCommentButton.hidden = true;

        if (profileSubmitCommentButton && profileCommentInput) {
            profileSubmitCommentButton.disabled =
                !profileCommentInput.value.trim();
        }

        if (profileCommentInput) {
            profileCommentInput.focus();
        }
    });
}

// Change display name
if (profileChangeDisplayNameButton) {
    profileChangeDisplayNameButton.addEventListener("click", function() {
        showProfileDisplayNameModal(true);
    });
}

// Continue to name confirmation
if (profileContinueNameButton) {
    profileContinueNameButton.addEventListener(
        "click",
        submitProfileDisplayName
    );
}

// Cancel name entry
[profileCancelNameButton, profileCancelNameTextButton].forEach(
    function(button) {
        if (button) {
            button.addEventListener("click", function() {
                closeProfileModal(profileDisplayNameModal);
            });
        }
    }
);

// Confirm display name
if (profileAcceptNameButton) {
    profileAcceptNameButton.addEventListener(
        "click",
        acceptProfileDisplayName
    );
}

// Go back and change name
if (profileChangeNameButton) {
    profileChangeNameButton.addEventListener("click", function() {
        closeProfileModal(profileConfirmDisplayNameModal);
        showProfileDisplayNameModal(profileNameChangeMode);
    });
}

// Enable Post button only when input has non-whitespace text
if (profileCommentInput && profileSubmitCommentButton) {
    profileCommentInput.addEventListener("input", function() {
        profileSubmitCommentButton.disabled =
            !profileCommentInput.value.trim();
    });
}

// Submit comment
if (profileSubmitCommentButton) {
    profileSubmitCommentButton.addEventListener(
        "click",
        submitProfileComment
    );
}

// Enter submits; Shift + Enter creates a new line
if (profileCommentInput) {
    profileCommentInput.addEventListener("keydown", function(event) {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            if (profileSubmitCommentButton && !profileSubmitCommentButton.disabled) {
                submitProfileComment();
            }
        }
    });
}

// Edit and delete using event delegation
if (profileCommentsList) {
    profileCommentsList.addEventListener("click", function(event) {
        const button = event.target.closest("[data-comment-action]");

        if (!button) return;

        const action = button.dataset.commentAction;
        const commentId = button.dataset.commentId;

        if (action === "edit") {
            startProfileCommentEdit(commentId);
        }

        if (action === "delete") {
            askProfileDeleteComment(commentId);
        }
    });
}

// Keep comment
if (profileKeepCommentButton) {
    profileKeepCommentButton.addEventListener("click", function() {
        pendingProfileDeleteComment = null;
        closeProfileModal(profileDeleteCommentModal);
    });
}

// Confirm deletion
if (profileConfirmDeleteButton) {
    profileConfirmDeleteButton.addEventListener(
        "click",
        finishProfileCommentDeletion
    );
}

// Initialise stored display name
updateProfileCommentIdentity();

function applyProfileStatsUI(stats) {
    if (!stats) return;
    const followersEl = document.getElementById("profileFollowersCount");
    const followingEl = document.getElementById("profileFollowingCount");
    if (followersEl && typeof stats.followers !== "undefined") {
        followersEl.textContent = String(stats.followers);
    }
    if (followingEl && typeof stats.following !== "undefined") {
        followingEl.textContent = String(stats.following);
    }
}

(function initCachedProfileStats() {
    try {
        const cached = JSON.parse(localStorage.getItem("susu_profile_stats_v1") || "null");
        if (cached) applyProfileStatsUI(cached);
    } catch (e) {}
})();

(async function syncProfileWithCloud() {
    const cloud = window.SUSU_CLOUD;
    if (!cloud) return;

    try {
        const stats = await cloud.fetchGlobalStats();
        applyProfileStatsUI(stats);
    } catch (e) {}

    try {
        await cloud.fetchCloudLikes();
        initialiseProfileLikes();
    } catch (e) {}
})();


(function openSharedPostFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const sharedPostId = params.get("post");
    if (!sharedPostId) return;

    const targetIndex = profilePosts.findIndex(function(p) {
        return p.id === sharedPostId;
    });
    if (targetIndex !== -1) {
        openPostViewer(targetIndex);
    }
})();

