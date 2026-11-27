// =========================
// ELEMENTS
// =========================

const splashCard =
    document.getElementById("splash-card");

const welcomeCard =
    document.getElementById("welcome-card");

const beginJourney =
    document.getElementById("beginJourney");
    
    const welcomeBack =
    document.getElementById("welcomeBack");

const storyBack =
    document.getElementById("storyBack");

const storyScreen =
    document.getElementById("storyScreen");

const tutorial =
    document.getElementById("tutorialOverlay");

const tutorialClose =
    document.getElementById("tutorialClose");

const nextStory =
    document.getElementById("nextStory");

const replyButton =
    document.getElementById("replyButton");
    

const storyMedia =
    document.getElementById("storyMedia");

const storySmall =
    document.getElementById("storySmall");

const storyTitle =
    document.getElementById("storyTitle");

const storyDescription =
    document.getElementById("storyDescription");

const progressFill =
    document.getElementById("progressFill");



// =========================
// STORY DATA
// =========================
//
// JPG / PNG / WEBP = IMAGE
// GIF = IMAGE
// MP4 / WEBM / OGG = VIDEO
//
// Just change the file name later.
// No other code needs to change.
//

const stories = [

    {
        media: "assets/images/story1.jpg",

        small: "Welcome to",

        title: "SUSUGRAM",

        description:
        "Discover Seoul University one Story at a time."
    },


    {
        media: "assets/images/story2.jpg",

        small: "More than",

        title: "A University",

        description:
        "A roleplay campus built around stories, events and shared experiences."
    },


    {
        media: "assets/images/story3.mp4",

        small: "Find your",

        title: "Place",

        description:
        "Meet Seoulies, take part in campus life and create your own story."
    },


    {
        media: "assets/images/story4.jpg",

        small: "Step into",

        title: "Campus Life",

        description:
        "Classes, events, friendships and unexpected moments are waiting for you."
    },


    {
        media: "assets/images/story5.mp4",

        small: "Your story",

        title: "Starts Here",

        description:
        "Welcome to Seoul University. Your journey begins now."
    }

];



// =========================
// CURRENT STORY
// =========================

let currentStory = 0;



// =========================
// SPLASH → WELCOME
// =========================

let splashTimer;


function startSplashTimer() {

    clearTimeout(splashTimer);


    splashTimer = setTimeout(() => {

        splashCard.classList.add("hide");

        welcomeCard.classList.add("show");

    }, 6000);

}


startSplashTimer();


// =========================
// WELCOME → SPLASH
// =========================

welcomeBack.addEventListener(
    "click",
    function () {

        // Stop any existing timer

        clearTimeout(splashTimer);


        // Hide Welcome

        welcomeCard.classList.remove("show");


        // Show Splash

        splashCard.classList.remove("hide");


        // Restart splash animations

        restartSplashAnimations();


        // Start the 6 second transition again

        startSplashTimer();

    }
);




// =========================
// WELCOME → STORY
// =========================

beginJourney.addEventListener("click", function () {

    welcomeCard.classList.remove("show");


    setTimeout(() => {

        storyScreen.classList.add("show");

        currentStory = 0;

        loadStory(currentStory);


        // Restart animations

        restartStoryAnimations();


        // Show tutorial

        setTimeout(() => {

            tutorial.classList.add("show");

        }, 1200);


    }, 350);

});


// =========================
// RESTART SPLASH ANIMATIONS
// =========================

function restartSplashAnimations() {

    const animatedElements =
        splashCard.querySelectorAll(
            ".draw, .letter, h1, .line, p, .loader"
        );


    animatedElements.forEach(el => {

        el.style.animation = "none";

        el.offsetHeight;

        el.style.animation = "";

    });

}


// =========================
// LOAD STORY
// =========================

function loadStory(index) {

    const story = stories[index];

    if (!story) {
        return;
    }


    // =========================
    // MEDIA
    // =========================

    storyMedia.innerHTML = "";


    const file =
        story.media.toLowerCase();


    const isVideo =
    file.endsWith(".mp4") ||
    file.endsWith(".webm") ||
    file.endsWith(".ogg");

const isGif =
    file.endsWith(".gif");


        if (isVideo) {

        const video =
            document.createElement("video");

        video.className =
            "story-image";

        video.autoplay = true;

        video.loop = true;

        video.muted = false;

        video.playsInline = true;

        video.setAttribute(
            "playsinline",
            ""
        );

        video.setAttribute(
            "webkit-playsinline",
            ""
        );

        video.src =
            story.media;

        storyMedia.appendChild(video);

        // Try unmuted playback first; fall back to muted + tap-to-unmute if blocked
        video.play().catch(() => {
            video.muted = true;
            video.play().catch(() => {});

            video.addEventListener(
                "click",
                (event) => {
                    if (video.muted) {
                        event.stopPropagation();
                        video.muted = false;
                        video.play().catch(() => {});
                    }
                }
            );
        });

    }


    else {

        const image =
            document.createElement("img");

        image.className =
            "story-image";

        image.src =
    story.media + "?v=" + Date.now();

image.alt =
    "Story";

storyMedia.appendChild(image);

    }





    // =========================
    // TEXT
    // =========================

    storySmall.textContent =
        story.small;

    storyTitle.textContent =
        story.title;

    storyDescription.textContent =
        story.description;



    // =========================
    // PROGRESS
    // =========================

    const progress =
        ((index + 1) / stories.length) * 100;

    progressFill.style.width =
        progress + "%";



    // =========================
    // RESET HEART
    // =========================

    nextStory.classList.remove("liked");
    
    
    // =========================
// BACK BUTTON
// =========================

if (index === 0) {

    storyBack.classList.add("hidden");

} else {

    storyBack.classList.remove("hidden");

}



    // =========================
    // RESTART TEXT ANIMATIONS
    // =========================

    restartStoryAnimations();

}



// =========================
// RESTART STORY ANIMATIONS
// =========================

function restartStoryAnimations() {

    const animatedElements =
        document.querySelectorAll(
            ".welcome-small, " +
            ".welcome-big, " +
            ".story-divider, " +
            ".story-desc"
        );


    animatedElements.forEach(el => {

        el.style.animation = "none";

        el.offsetHeight;

        el.style.animation = "";

    });

}



// =========================
// CLOSE TUTORIAL
// =========================

tutorialClose.addEventListener(
    "click",
    function () {

        tutorial.classList.remove("show");

    }
);



// =========================
// LIKE → NEXT STORY
// =========================

nextStory.addEventListener(
    "click",
    function () {


        // Prevent double clicking

        if (
            this.classList.contains("liked")
        ) {

            return;

        }


        // Fill heart

        this.classList.add("liked");


        // Wait for heart animation

        setTimeout(() => {


            // =========================
            // LAST STORY
            // =========================

            if (
                currentStory >=
                stories.length - 1
            ) {

                openFeed();

                return;

            }


            // =========================
            // NEXT STORY
            // =========================

            currentStory++;

            loadStory(currentStory);


        }, 500);

    }
);



// =========================
// SEND MESSAGE → FEED
// =========================

replyButton.addEventListener(
    "click",
    function () {

        tutorial.classList.remove("show");

        openFeed();

    }
);



// =========================
// OPEN FEED
// =========================

function openFeed() {

    tutorial.classList.remove("show");

    storyScreen.classList.remove("show");


    setTimeout(() => {

        window.location.href =
            "feed.html";

    }, 400);

}


// =========================
// BACK BUTTON
// =========================

storyBack.addEventListener(
    "click",
    function () {

        // Story 1 → go back to Welcome page

        if (currentStory === 0) {

            storyScreen.classList.remove("show");

            setTimeout(() => {

                welcomeCard.classList.add("show");

            }, 350);

            return;

        }


        // Story 2+ → previous story

        currentStory--;

        loadStory(currentStory);

    }
);


// =========================
// EXISTING SEOULIE INVITATION
// =========================

const continueInvitation =
    document.getElementById("continueInvitation");

const invitationPanel =
    document.getElementById("invitationPanel");

const invitationCode =
    document.getElementById("invitationCode");

const verifyInvitation =
    document.getElementById("verifyInvitation");

const invitationMessage =
    document.getElementById("invitationMessage");

if (
    continueInvitation &&
    invitationPanel &&
    invitationCode &&
    verifyInvitation &&
    invitationMessage
) {
    continueInvitation.addEventListener("click", function (event) {
        event.preventDefault();

        invitationPanel.hidden = !invitationPanel.hidden;

        if (!invitationPanel.hidden) {
            invitationCode.focus();
        }

        invitationMessage.textContent = "";
    });

    function checkInvitationCode() {
        const enteredCode = invitationCode.value.trim();

        if (enteredCode === "SlayerSeoulies") {
            sessionStorage.setItem(
                "susuApplicationRoute",
                "existing"
            );

            window.location.href = "application.html";
        } else {
            invitationMessage.textContent =
                "That code doesn't match. Please check it and try again.";
        }
    }
    
    const toggleInvitationVisibility =
    document.getElementById("toggleInvitationVisibility");

if (toggleInvitationVisibility) {
    toggleInvitationVisibility.addEventListener("click", function () {
        const isHidden = invitationCode.type === "password";

        invitationCode.type = isHidden ? "text" : "password";

        this.setAttribute(
            "aria-label",
            isHidden ? "Hide invitation code" : "Show invitation code"
        );

        this.setAttribute("aria-pressed", String(isHidden));

        this.querySelector("svg").innerHTML = isHidden
            ? '<path d="M3 3l18 18"/><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a16 16 0 0 1-3.1 3.8"/><path d="M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10 10 0 0 0 4-.8"/>'
            : '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>';
    });
}

    verifyInvitation.addEventListener(
        "click",
        checkInvitationCode
    );

    invitationCode.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            checkInvitationCode();
        }
    });
}