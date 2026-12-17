
// =========================================
// CAREER SWAP - DASHBOARD JAVASCRIPT
// =========================================

const API_BASE_URL = `http://${window.location.hostname}:8080/api`;

// =========================================
// DISCOVER SKILL DISPLAY STYLES
// =========================================

(function addDiscoverSkillStyles() {

    if (document.getElementById("discover-skill-styles")) return;

    const style = document.createElement("style");

    style.id = "discover-skill-styles";

    style.textContent = `
        .discover-skill-section {
            margin: 12px 0;
            text-align: left;
        }

        .discover-skill-heading {
            display: block;
            margin-bottom: 7px;
            color: #c9c3d8;
            font-size: 12px;
            font-weight: 700;
        }

        .discover-skill-list {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
        }

        .discover-skill-chip {
            display: inline-block;
            padding: 5px 9px;
            border: 1px solid rgba(168, 85, 247, .28);
            border-radius: 999px;
            background: rgba(124, 58, 237, .13);
            color: #e7ddff;
            font-size: 11px;
            line-height: 1.3;
            overflow-wrap: anywhere;
        }

        .discover-skill-empty {
            color: #918ba2;
            font-size: 11px;
            font-style: italic;
        }
    `;

    document.head.appendChild(style);

})();


// CREATE SKILL SECTION

function createDiscoverSkillSection(title, skills) {

    const section = document.createElement("div");
    section.className = "discover-skill-section";

    const heading = document.createElement("span");
    heading.className = "discover-skill-heading";
    heading.textContent = title;

    const list = document.createElement("div");
    list.className = "discover-skill-list";

    const validSkills = Array.isArray(skills)
        ? skills.filter(skill =>
            typeof skill === "string" && skill.trim()
        )
        : [];

    if (validSkills.length === 0) {

        const empty = document.createElement("span");

        empty.className = "discover-skill-empty";

        empty.textContent = "No skills added yet";

        list.appendChild(empty);

    } else {

        validSkills.forEach(skill => {

            const chip = document.createElement("span");

            chip.className = "discover-skill-chip";

            chip.textContent = skill;

            list.appendChild(chip);

        });

    }

    section.append(heading, list);

    return section;
}


// =========================================
// 1. CAREERSWAP CUSTOM POPUP
// =========================================

function initializeCareerSwapPopup() {

    if (document.getElementById("cs-popup-overlay")) return;

    const style = document.createElement("style");

    style.textContent = `
        #cs-popup-overlay {
            position: fixed;
            inset: 0;
            z-index: 99999;
            display: none;
            align-items: center;
            justify-content: center;
            padding: 20px;
            background: rgba(3, 2, 12, 0.78);
            backdrop-filter: blur(9px);
        }

        #cs-popup-overlay.active {
            display: flex;
        }

        .cs-popup-card {
            width: 100%;
            max-width: 500px;
            padding: 25px 26px 26px;
            border: 1px solid rgba(168, 85, 247, 0.35);
            border-radius: 25px;
            background: #100d1c;
            color: #fff;
            box-shadow: 0 25px 80px rgba(0,0,0,.55);
            animation: csPopupEnter .25s ease;
        }

        @keyframes csPopupEnter {
            from {
                opacity: 0;
                transform: translateY(15px) scale(.97);
            }
            to {
                opacity: 1;
                transform: translateY(0) scale(1);
            }
        }

        .cs-popup-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding-bottom: 20px;
            border-bottom: 1px solid rgba(255,255,255,.10);
        }

        .cs-popup-brand {
            display: flex;
            align-items: center;
            gap: 12px;
            font-size: 17px;
            font-weight: 700;
        }

        .cs-popup-brand-icon {
            width: 41px;
            height: 41px;
            border-radius: 12px;
            background: linear-gradient(135deg,#7c3aed,#4c1d95);
        }

        .cs-popup-close {
            border: none;
            background: transparent;
            color: #aaa5ba;
            font-size: 25px;
            cursor: pointer;
        }

        .cs-popup-body {
            text-align: center;
            padding-top: 29px;
        }

        .cs-popup-icon {
            width: 62px;
            height: 62px;
            margin: 0 auto 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            background: linear-gradient(135deg,#6d28d9,#4c1d95);
            color: white;
            font-size: 30px;
            font-weight: 700;
        }

        .cs-popup-title {
            margin: 0 0 16px;
            color: #fff;
            font-size: 23px;
            font-weight: 700;
            line-height: 1.35;
        }

        .cs-popup-message {
            margin: 0 auto 35px;
            max-width: 390px;
            color: #b9b4c8;
            font-size: 15px;
            line-height: 1.7;
            overflow-wrap: anywhere;
        }

        .cs-popup-button {
            width: 100%;
            min-height: 51px;
            border: none;
            border-radius: 11px;
            background: linear-gradient(100deg,#9333ea,#6b21a8);
            color: #fff;
            font-size: 15px;
            font-weight: 700;
            cursor: pointer;
            transition: opacity .2s, transform .2s;
        }

        .cs-popup-button:hover {
            opacity: .9;
            transform: translateY(-1px);
        }

        @media(max-width: 480px) {
            .cs-popup-card {
                padding: 20px;
            }

            .cs-popup-title {
                font-size: 20px;
            }
        }
    `;

    document.head.appendChild(style);

    const overlay = document.createElement("div");
    overlay.id = "cs-popup-overlay";
    overlay.setAttribute("role", "presentation");

    overlay.innerHTML = `
        <div class="cs-popup-card"
             role="dialog"
             aria-modal="true"
             aria-labelledby="cs-popup-title"
             aria-describedby="cs-popup-message">

            <div class="cs-popup-header">

                <div class="cs-popup-brand">
                    <div class="cs-popup-brand-icon"></div>
                    <span>CareerSwap</span>
                </div>

                <button class="cs-popup-close"
                        type="button"
                        aria-label="Close popup">
                    &times;
                </button>

            </div>

            <div class="cs-popup-body">

                <div class="cs-popup-icon" id="cs-popup-icon">✓</div>

                <h2 class="cs-popup-title" id="cs-popup-title">
                    Success!
                </h2>

                <p class="cs-popup-message" id="cs-popup-message"></p>

                <button class="cs-popup-button" type="button">
                    Got it
                </button>

            </div>

        </div>
    `;

    document.body.appendChild(overlay);

    const closePopup = () => {
        overlay.classList.remove("active");
        document.body.style.overflow = "";
    };

    overlay.querySelector(".cs-popup-close")
        .addEventListener("click", closePopup);

    overlay.querySelector(".cs-popup-button")
        .addEventListener("click", closePopup);

    overlay.addEventListener("click", event => {
        if (event.target === overlay) {
            closePopup();
        }
    });

    document.addEventListener("keydown", event => {
        if (
            event.key === "Escape" &&
            overlay.classList.contains("active")
        ) {
            closePopup();
        }
    });
}


// DISPLAY POPUP
function showRequestPopup(title, message, type = "success") {

    initializeCareerSwapPopup();

    const overlay = document.getElementById("cs-popup-overlay");

    if (!overlay) return;

    const popupTitle = document.getElementById("cs-popup-title");
    const popupMessage = document.getElementById("cs-popup-message");
    const popupIcon = document.getElementById("cs-popup-icon");

    popupTitle.textContent = title;
    popupMessage.textContent = message;

    popupIcon.textContent = type === "success" ? "✓" : "!";

    overlay.classList.add("active");
    document.body.style.overflow = "hidden";
}


// Initialize popup before using it
initializeCareerSwapPopup();


// =========================================
// 2. AUTHENTICATION & CURRENT USER
// =========================================

async function loadCurrentUser() {

    const token = localStorage.getItem("careerSwapToken");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    try {

        const response = await fetch(`${API_BASE_URL}/users/me`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        });

        if (response.status === 401 || response.status === 403) {

            localStorage.removeItem("careerSwapToken");
            localStorage.removeItem("careerSwapUser");

            window.location.href = "login.html";
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to load user profile.");
        }

        const user = await response.json();

        const sidebarUser = document.querySelector(".sidebar-user");

        if (sidebarUser) {

            const nameElement = sidebarUser.querySelector("h4");
            const roleElement = sidebarUser.querySelector("p");

            if (nameElement) {
                nameElement.textContent = `Welcome, ${user.fullName}`;
            }

            if (roleElement) {
                roleElement.textContent =
                    [user.role, user.location].filter(Boolean).join(" • ");
            }
        }

        localStorage.setItem("careerSwapUser", JSON.stringify(user));

        console.log("Logged-in user loaded:", user);

    } catch (error) {

        console.error("Dashboard user loading error:", error);

        showRequestPopup(
            "Server Connection Failed",
            "Could not connect to CareerSwap. Please check whether the backend is running.",
            "error"
        );
    }
}

// =========================================
// LOAD LOGGED-IN USER'S SKILLS
// =========================================

async function loadMySkills() {

    const token = localStorage.getItem("careerSwapToken");

    const offerContainer =
        document.getElementById("dashboardOfferSkills");

    const learnContainer =
        document.getElementById("dashboardLearnSkills");

    if (!token || !offerContainer || !learnContainer) {
        return;
    }

    try {

        const response = await fetch(
            `${API_BASE_URL}/skills/me`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );

        if (response.status === 401 || response.status === 403) {

            localStorage.removeItem("careerSwapToken");
            localStorage.removeItem("careerSwapUser");

            window.location.href = "login.html";
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to load your skills.");
        }

        const skills = await response.json();

        // Separate OFFER and LEARN skills
        const offerSkills = skills.filter(
            skill => skill.skillType === "OFFER"
        );

        const learnSkills = skills.filter(
            skill => skill.skillType === "LEARN"
        );

        // Display skills in the dashboard
        renderDashboardSkills(offerContainer, offerSkills);

        renderDashboardSkills(learnContainer, learnSkills);

        console.log("Dashboard skills loaded:", skills);

    } catch (error) {

        console.error("Dashboard skills error:", error);

        offerContainer.textContent = "Unable to load skills.";

        learnContainer.textContent = "Unable to load skills.";
    }
}


// =========================================
// RENDER SKILLS
// =========================================

function renderDashboardSkills(container, skills) {

    container.innerHTML = "";

    if (!skills || skills.length === 0) {

        const message = document.createElement("span");

        message.textContent = "No skills added yet.";

        container.appendChild(message);

        return;
    }

    skills.forEach(skill => {

        const skillTag = document.createElement("span");

        skillTag.textContent = skill.skillName;

        container.appendChild(skillTag);

    });
}


// =========================================
// 3. LOGOUT
// =========================================

const logoutButton = document.querySelector(".logout-link");

if (logoutButton) {

    logoutButton.addEventListener("click", event => {

        event.preventDefault();

        localStorage.removeItem("careerSwapToken");
        localStorage.removeItem("careerSwapUser");

        window.location.href = "login.html";

    });
}


// =========================================
// 4. MOBILE SIDEBAR
// =========================================

const sidebarToggle = document.getElementById("sidebarToggle");
const sidebar = document.getElementById("sidebar");

if (sidebarToggle && sidebar) {

    sidebarToggle.addEventListener("click", () => {

        const isOpen = sidebar.classList.toggle("open");

        sidebarToggle.textContent = isOpen ? "✕" : "☰";

        sidebarToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

    });

    sidebar.querySelectorAll(".side-link").forEach(link => {

        link.addEventListener("click", () => {

            sidebar.classList.remove("open");

            sidebarToggle.textContent = "☰";

            sidebarToggle.setAttribute(
                "aria-expanded",
                "false"
            );

        });

    });

}


// =========================================
// 5. SEARCH AND FILTER
// =========================================

const globalSearch = document.getElementById("globalSearch");

const filterButtons = document.querySelectorAll(".filter-btn");

const emptyResults = document.getElementById("emptyResults");

const talentGrid = document.getElementById("talentGrid");

let talentCards = [];

let activeFilter = "all";


function filterTalents() {

    const searchValue = globalSearch
        ? globalSearch.value.toLowerCase().trim()
        : "";

    let visibleCount = 0;

    talentCards.forEach(card => {

        const name = (card.dataset.name || "").toLowerCase();

        const skills = (card.dataset.skills || "").toLowerCase();

        const category = card.dataset.category;

        const matchesSearch =
            name.includes(searchValue) ||
            skills.includes(searchValue);

        const matchesCategory =
            activeFilter === "all" ||
            category === activeFilter;

        if (matchesSearch && matchesCategory) {

            card.style.display = "block";
            visibleCount++;

        } else {

            card.style.display = "none";

        }

    });

    if (emptyResults) {

        emptyResults.style.display =
            visibleCount === 0 ? "block" : "none";

    }
}


// SEARCH INPUT
if (globalSearch) {
    globalSearch.addEventListener("input", filterTalents);
}


// FILTER BUTTONS
filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        activeFilter = button.dataset.filter;

        filterTalents();

    });

});


// =========================================
// 6. USER CATEGORY
// =========================================

function getUserCategory(role) {

    const value = (role || "").toLowerCase();

    if (
        value.includes("machine learning") ||
        value.includes("ai") ||
        value.includes("data scientist")
    ) {
        return "ai";
    }

    if (
        value.includes("designer") ||
        value.includes("design") ||
        value.includes("ui") ||
        value.includes("ux")
    ) {
        return "design";
    }

    if (
        value.includes("developer") ||
        value.includes("programmer") ||
        value.includes("engineer") ||
        value.includes("software")
    ) {
        return "programming";
    }

    return "other";
}


// =========================================
// 7. LOAD USERS FROM MYSQL
// =========================================

async function loadDiscoverUsers() {

    const token = localStorage.getItem("careerSwapToken");

    if (!token || !talentGrid) return;

    talentGrid.innerHTML = "<p>Loading registered users...</p>";

    try {

        const response = await fetch(
            `${API_BASE_URL}/users/discover`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );

        if (response.status === 401 || response.status === 403) {

            localStorage.removeItem("careerSwapToken");
            localStorage.removeItem("careerSwapUser");

            window.location.href = "login.html";
            return;
        }

        if (!response.ok) {
            throw new Error("Could not load discover users.");
        }

        const users = await response.json();

        talentGrid.innerHTML = "";

        if (!Array.isArray(users) || users.length === 0) {

            talentGrid.innerHTML =
                "<p>No other registered users found yet.</p>";

            talentCards = [];

            if (emptyResults) {
                emptyResults.style.display = "none";
            }

            return;
        }

        users.forEach(user => {

            const category = getUserCategory(user.role);

            // CREATE CARD
            const card = document.createElement("article");

            card.className = "talent-card";

            card.dataset.id = user.id;

            card.dataset.name =
                (user.fullName || "").toLowerCase();

            const offerSkills = Array.isArray(user.offerSkills)
                ? user.offerSkills
                : [];

            const learnSkills = Array.isArray(user.learnSkills)
                ? user.learnSkills
                : [];

            card.dataset.skills = [
                user.role || "",
                ...offerSkills,
                ...learnSkills
            ].join(" ").toLowerCase();

            card.dataset.category = category;


            // BOOKMARK BUTTON
            const bookmark = document.createElement("button");

            bookmark.className = "bookmark-btn";

            bookmark.type = "button";

            bookmark.textContent = "♡";

            bookmark.setAttribute(
                "aria-label",
                "Bookmark user"
            );


            // AVATAR
            const avatar = document.createElement("div");

            avatar.className = "talent-avatar avatar-one";

            avatar.textContent = "👨🏻‍💻";


            // USER NAME
            const name = document.createElement("h3");

            name.textContent = user.fullName || "Unnamed User";


            // USER ROLE
            const role = document.createElement("p");

            role.className = "talent-role";

            role.textContent =
                user.role || "Role not specified";


            // CATEGORY
            const categoryTag = document.createElement("span");

            categoryTag.className =
                `talent-category ${category}-tag`;

            categoryTag.textContent =
                category === "ai" ? "AI / ML" :
                category === "design" ? "Design" :
                category === "programming" ? "Programming" :
                "Other";
            
            // =========================================
            // DISPLAY REAL OFFER AND LEARN SKILLS
            // =========================================

            const offerSkillSection = createDiscoverSkillSection(
                "Skills I Can Offer",
                offerSkills
            );

            const learnSkillSection = createDiscoverSkillSection(
                "Skills I Want to Learn",
                learnSkills
            );


            // LOCATION
            const location = document.createElement("div");

            location.className = "talent-status";

            location.textContent =
                `📍 ${user.location || "Location not specified"}`;


            // MEMBERSHIP STATUS
            const status = document.createElement("div");

            status.className = "talent-status";

            status.textContent = "Career Swap Member";


            // CONNECT BUTTON
            const connect = document.createElement("button");

            connect.className = "connect-button";

            connect.type = "button";

            connect.textContent = "Connect →";


            // ADD ELEMENTS TO CARD
            card.append(
                bookmark,
                avatar,
                name,
                role,
                categoryTag,
                offerSkillSection,
                learnSkillSection,
                location,
                status,
                connect
            );


            // ADD CARD TO GRID
            talentGrid.appendChild(card);

        });


        // UPDATE CARD COLLECTION
        talentCards = Array.from(
            talentGrid.querySelectorAll(".talent-card")
        );


        // APPLY SEARCH AND FILTERS
        filterTalents();

        console.log("Discover users loaded from MySQL:", users);


    } catch (error) {

        console.error("Discover API error:", error);

        talentGrid.innerHTML =
            "<p>Unable to load users. Please refresh the page.</p>";

        talentCards = [];

        showRequestPopup(
            "Users Loading Failed",
            error.message || "Unable to load registered users. Please try again.",
            "error"
        );

    }

}


// =========================================
// 8. BOOKMARK FUNCTIONALITY
// =========================================

if (talentGrid) {

    talentGrid.addEventListener("click", event => {

        const bookmark = event.target.closest(".bookmark-btn");

        if (!bookmark) return;

        bookmark.classList.toggle("saved");

        bookmark.textContent =
            bookmark.classList.contains("saved") ? "♥" : "♡";

    });

}


// =========================================
// 9. CONNECTION REQUEST MODAL
// =========================================

const connectionModal =
    document.getElementById("connectionModal");

const connectionUserName =
    document.getElementById("connectionUserName");

const connectionMessage =
    document.getElementById("connectionMessage");

const closeConnectionButton =
    document.getElementById("closeConnectionModal");

const cancelConnectionButton =
    document.getElementById("cancelConnection");

const confirmConnectionButton =
    document.getElementById("confirmConnection");

let selectedConnectionUser = "";

let selectedConnectionUserId = null;


// OPEN MODAL
function openConnectionModal(userName, userId) {

    if (!connectionModal) return;

    selectedConnectionUser = userName;

    selectedConnectionUserId = userId;

    if (connectionUserName) {

        connectionUserName.textContent =
            `Would you like to send a connection request to ${userName}?`;

    }

    if (connectionMessage) {
        connectionMessage.textContent = "";
    }

    if (confirmConnectionButton) {

        confirmConnectionButton.disabled = false;

        confirmConnectionButton.textContent = "Send Request";

    }

    connectionModal.classList.add("active");

    document.body.style.overflow = "hidden";

}


// CLOSE MODAL
function closeConnectionModal() {

    if (!connectionModal) return;

    connectionModal.classList.remove("active");

    document.body.style.overflow = "";

    selectedConnectionUser = "";

    selectedConnectionUserId = null;

}


// =========================================
// 10. SEND CONNECTION REQUEST TO MYSQL
// =========================================

if (confirmConnectionButton) {

    confirmConnectionButton.addEventListener("click", async () => {

        if (!selectedConnectionUserId) return;

        const token = localStorage.getItem("careerSwapToken");

        if (!token) {

            window.location.href = "login.html";

            return;
        }

        const receiverName = selectedConnectionUser;

        const receiverId = selectedConnectionUserId;

        confirmConnectionButton.disabled = true;

        confirmConnectionButton.textContent = "Sending...";

        try {

            const response = await fetch(
                `${API_BASE_URL}/connections/${receiverId}`,
                {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                }
            );

            const data = await response.json().catch(() => ({}));

            if (response.status === 401 || response.status === 403) {

                localStorage.removeItem("careerSwapToken");
                localStorage.removeItem("careerSwapUser");

                window.location.href = "login.html";

                return;
            }

            if (!response.ok) {

                throw new Error(
                    data.message ||
                    data.error ||
                    (response.status === 409
                        ? "A connection request already exists."
                        : "Unable to send connection request.")
                );

            }

            closeConnectionModal();

            showRequestPopup(
                "Request Sent Successfully!",
                `Your connection request has been sent to ${receiverName}.`,
                "success"
            );

        } catch (error) {

            console.error("Connection request error:", error);

            closeConnectionModal();

            showRequestPopup(
                "Connection Request Failed",
                error.message || "Something went wrong. Please try again.",
                "error"
            );

        } finally {

            if (confirmConnectionButton) {

                confirmConnectionButton.disabled = false;

                confirmConnectionButton.textContent = "Send Request";

            }

        }

    });

}


// =========================================
// 11. CONNECT BUTTON EVENT DELEGATION
// =========================================

if (talentGrid) {

    talentGrid.addEventListener("click", event => {

        const connectButton =
            event.target.closest(".connect-button");

        if (!connectButton) return;

        const card = connectButton.closest(".talent-card");

        if (!card) return;

        const userName =
            card.querySelector("h3")?.textContent.trim();

        const userId = card.dataset.id;

        if (userName && userId) {

            openConnectionModal(userName, userId);

        }

    });

}


// =========================================
// 12. CLOSE AND CANCEL MODAL
// =========================================

if (closeConnectionButton) {

    closeConnectionButton.addEventListener(
        "click",
        closeConnectionModal
    );

}

if (cancelConnectionButton) {

    cancelConnectionButton.addEventListener(
        "click",
        closeConnectionModal
    );

}


// CLICK OUTSIDE MODAL
if (connectionModal) {

    connectionModal.addEventListener("click", event => {

        if (event.target === connectionModal) {

            closeConnectionModal();

        }

    });

}


// ESCAPE KEY
document.addEventListener("keydown", event => {

    if (
        event.key === "Escape" &&
        connectionModal?.classList.contains("active")
    ) {

        closeConnectionModal();

    }

});


// =========================================
// 13. INITIALIZE DASHBOARD
// =========================================

filterTalents();

loadCurrentUser();

loadDiscoverUsers();

loadMySkills();

console.log("Career Swap Dashboard Loaded Successfully!");
