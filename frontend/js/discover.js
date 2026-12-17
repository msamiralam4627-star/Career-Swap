
// =============================================
// CAREER SWAP - DATABASE DRIVEN DISCOVER PAGE
// =============================================

const API_BASE_URL = `http://${window.location.hostname}:8080/api`;

const token = localStorage.getItem("careerSwapToken");

// =============================================
// 1. ELEMENTS
// =============================================

const peopleSearch = document.getElementById("peopleSearch");
const categoryFilter = document.getElementById("categoryFilter");
const resetFilters = document.getElementById("resetFilters");
const clearSearch = document.getElementById("clearSearch");

const peopleGrid = document.getElementById("peopleGrid");
const resultsCount = document.getElementById("resultsCount");
const noPeople = document.getElementById("noPeople");
const loadingPeople = document.getElementById("loadingPeople");

const sidebarToggle = document.getElementById("sidebarToggle");
const sidebar = document.getElementById("sidebar");

let allUsers = [];

// =============================================
// 2. NOTIFICATION
// =============================================

function showDiscoverToast(message, type = "success") {

    let toast = document.getElementById("discoverToast");

    if (!toast) {

        toast = document.createElement("div");
        toast.id = "discoverToast";

        Object.assign(toast.style, {
            position: "fixed",
            bottom: "25px",
            right: "25px",
            zIndex: "99999",
            padding: "14px 20px",
            borderRadius: "12px",
            background: "#211a3d",
            color: "#ffffff",
            border: "1px solid rgba(168,85,247,.5)",
            boxShadow: "0 8px 30px rgba(0,0,0,.3)",
            maxWidth: "320px",
            fontSize: "14px"
        });

        document.body.appendChild(toast);
    }

    toast.textContent = message;

    toast.style.borderColor =
        type === "error" ? "#ef4444" : "#a855f7";

    toast.style.display = "block";

    clearTimeout(toast.hideTimer);

    toast.hideTimer = setTimeout(() => {
        toast.style.display = "none";
    }, 3500);
}

// =============================================
// 3. TEXT NORMALIZATION
// =============================================

function normalizeSearchText(value) {

    return String(value || "")
        .toLowerCase()
        .trim()
        .replace(/\s+/g, " ");
}

// =============================================
// 4. API REQUEST
// =============================================

async function apiRequest(endpoint, options = {}) {

    if (!token) {
        throw new Error("Please log in to continue.");
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
            ...(options.headers || {})
        }
    });

    const responseText = await response.text();

    let data = null;

    try {
        data = responseText ? JSON.parse(responseText) : null;
    } catch {
        data = responseText;
    }

    if (!response.ok) {

        if (response.status === 401 || response.status === 403) {

            localStorage.removeItem("careerSwapToken");
            localStorage.removeItem("careerSwapUser");

            window.location.href = "login.html";
            return;
        }

        throw new Error(
            data?.message ||
            data?.error ||
            `Request failed (${response.status})`
        );
    }

    return data;
}

// =============================================
// 5. MOBILE SIDEBAR
// =============================================

if (sidebarToggle && sidebar) {

    sidebarToggle.addEventListener("click", () => {

        sidebar.classList.toggle("open");

        sidebarToggle.textContent =
            sidebar.classList.contains("open") ? "✕" : "☰";
    });

}

// =============================================
// 6. LOAD CURRENT USER
// =============================================

async function loadCurrentUser() {

    try {

        const user = await apiRequest("/users/me");

        if (!user) return;

        const sidebarName =
            document.querySelector(".sidebar-user h4");

        const sidebarRole =
            document.querySelector(".sidebar-user p");

        if (sidebarName) {
            sidebarName.textContent = user.fullName || "User";
        }

        if (sidebarRole) {
            sidebarRole.textContent =
                user.role || "Career Swap Member";
        }

        localStorage.setItem(
            "careerSwapUser",
            JSON.stringify(user)
        );

    } catch (error) {

        console.error("Could not load current user:", error.message);
    }
}

// =============================================
// 7. CATEGORY DETECTION
// =============================================

function getUserCategory(user) {

    const details = [
        user.role || "",
        ...(user.offerSkills || []),
        ...(user.learnSkills || [])
    ].join(" ").toLowerCase();

    if (
        details.includes("machine learning") ||
        details.includes("artificial intelligence") ||
        details.includes("deep learning") ||
        details.includes("tensorflow") ||
        details.includes("ai/ml")
    ) {
        return "ai";
    }

    if (
        details.includes("design") ||
        details.includes("figma") ||
        details.includes("photoshop") ||
        details.includes("ui/ux")
    ) {
        return "design";
    }

    if (
        details.includes("data science") ||
        details.includes("data analyst") ||
        details.includes("pandas") ||
        details.includes("statistics")
    ) {
        return "data";
    }

    if (
        details.includes("cloud") ||
        details.includes("aws") ||
        details.includes("azure") ||
        details.includes("docker") ||
        details.includes("devops")
    ) {
        return "cloud";
    }

    return "programming";
}

// =============================================
// 8. CREATE SKILL SECTION
// =============================================

function createSkillSection(title, skills, type) {

    const section = document.createElement("div");
    section.className = "person-skill-section";

    const heading = document.createElement("strong");
    heading.className = "person-skill-heading";
    heading.textContent = title;

    const list = document.createElement("div");
    list.className = "person-skill-list";

    const validSkills = Array.isArray(skills)
        ? skills.filter(skill =>
            typeof skill === "string" && skill.trim()
        )
        : [];

    if (validSkills.length === 0) {

        const empty = document.createElement("span");

        empty.className = "person-no-skills";
        empty.textContent = "No skills added yet";

        list.appendChild(empty);

    } else {

        validSkills.forEach(skill => {

            const tag = document.createElement("span");

            tag.textContent = skill;
            tag.className = `person-skill-tag ${type}`;

            list.appendChild(tag);
        });
    }

    section.append(heading, list);

    return section;
}

// =============================================
// 9. CREATE USER CARD
// =============================================

function createUserCard(user) {

    const card = document.createElement("article");

    card.className = "person-profile-card";
    card.dataset.id = user.id;

    const offerSkills = Array.isArray(user.offerSkills)
        ? user.offerSkills
        : [];

    const learnSkills = Array.isArray(user.learnSkills)
        ? user.learnSkills
        : [];

    const category = getUserCategory(user);

    card.dataset.category = category;

    // Store all searchable information on the card.

    card.dataset.search = normalizeSearchText([
        user.fullName,
        user.role,
        user.location,
        ...offerSkills,
        ...learnSkills
    ].join(" "));

    // Bookmark

    const bookmark = document.createElement("button");

    bookmark.className = "person-bookmark";
    bookmark.type = "button";
    bookmark.textContent = "♡";
    bookmark.setAttribute("aria-label", "Bookmark user");

    // Avatar

    const cardTop = document.createElement("div");

    cardTop.className = "person-card-top";

    const avatar = document.createElement("div");

    avatar.className = "person-photo photo-purple";

    const initials = (user.fullName || "U")
        .trim()
        .split(/\s+/)
        .map(part => part.charAt(0))
        .slice(0, 2)
        .join("")
        .toUpperCase();

    avatar.textContent = initials;

    cardTop.appendChild(avatar);

    // Name

    const name = document.createElement("h3");

    name.textContent = user.fullName || "Career Swap Member";

    // Role

    const designation = document.createElement("p");

    designation.className = "person-designation";
    designation.textContent = user.role || "Member";

    // Skills

    const offerSection = createSkillSection(
        "Skills I Can Offer",
        offerSkills,
        "offer"
    );

    const learnSection = createSkillSection(
        "Skills I Want to Learn",
        learnSkills,
        "learn"
    );

    // Location and category

    const meta = document.createElement("div");

    meta.className = "person-meta";

    const location = document.createElement("span");

    location.textContent =
        user.location || "Location not provided";

    const categoryLabel = document.createElement("span");

    const categoryNames = {
        programming: "Programming",
        ai: "AI / ML",
        design: "Design",
        data: "Data Science",
        cloud: "Cloud"
    };

    categoryLabel.textContent = categoryNames[category];

    meta.append(location, categoryLabel);

    // Connect button

    const connectButton = document.createElement("button");

    connectButton.className = "person-connect";
    connectButton.type = "button";
    connectButton.textContent = "Connect →";

    card.append(
        bookmark,
        cardTop,
        name,
        designation,
        offerSection,
        learnSection,
        meta,
        connectButton
    );

    return card;
}

// =============================================
// 10. LOAD DISCOVER USERS
// =============================================

async function loadDiscoverUsers() {

    if (!token) {

        if (loadingPeople) {
            loadingPeople.textContent =
                "Please log in to discover teammates.";
        }

        return;
    }

    try {

        if (loadingPeople) {
            loadingPeople.style.display = "block";
            loadingPeople.textContent =
                "Loading registered teammates...";
        }

        const users = await apiRequest("/users/discover");

        if (!users) return;

        allUsers = Array.isArray(users) ? users : [];

        if (loadingPeople) {
            loadingPeople.style.display = "none";
        }

        renderPeople();

    } catch (error) {

        console.error("Discover loading error:", error);

        if (loadingPeople) {
            loadingPeople.style.display = "block";
            loadingPeople.textContent =
                "Unable to load teammates. Please refresh the page.";
        }

        showDiscoverToast(error.message, "error");
    }
}

// =============================================
// 11. FILTER PEOPLE - IMPROVED SEARCH
// =============================================

function filterPeople() {

    const searchValue = normalizeSearchText(
        peopleSearch?.value || ""
    );

    const selectedCategory =
        categoryFilter?.value || "all";

    // Split the search into individual words.
    // Every word must be present in the user's information.

    const searchWords = searchValue
        .split(" ")
        .filter(Boolean);

    return allUsers.filter(user => {

        const offerSkills = Array.isArray(user.offerSkills)
            ? user.offerSkills
            : [];

        const learnSkills = Array.isArray(user.learnSkills)
            ? user.learnSkills
            : [];

        // Search across all user information.

        const searchableText = normalizeSearchText([
            user.fullName,
            user.role,
            user.location,
            ...offerSkills,
            ...learnSkills
        ].join(" "));

        // Supports partial and multiple-word searches.

        const matchesSearch = searchWords.every(word =>
            searchableText.includes(word)
        );

        // Category filtering.

        const matchesCategory =
            selectedCategory === "all" ||
            getUserCategory(user) === selectedCategory;

        return matchesSearch && matchesCategory;
    });
}

// =============================================
// 12. RENDER PEOPLE
// =============================================

function renderPeople() {

    if (!peopleGrid) return;

    const filteredUsers = filterPeople();

    peopleGrid.innerHTML = "";

    filteredUsers.forEach(user => {

        const card = createUserCard(user);

        peopleGrid.appendChild(card);
    });

    if (resultsCount) {

        resultsCount.textContent =
            `${filteredUsers.length} ${
                filteredUsers.length === 1
                    ? "Person Found"
                    : "People Found"
            }`;
    }

    if (noPeople) {

        noPeople.style.display =
            filteredUsers.length === 0 ? "block" : "none";
    }
}

// =============================================
// 13. SEARCH AND FILTER EVENTS
// =============================================

if (peopleSearch) {

    peopleSearch.addEventListener("input", renderPeople);
}

if (categoryFilter) {

    categoryFilter.addEventListener("change", renderPeople);
}

// Clear search

if (clearSearch) {

    clearSearch.addEventListener("click", () => {

        if (peopleSearch) {
            peopleSearch.value = "";
        }

        renderPeople();

        peopleSearch?.focus();
    });
}

// Reset all filters

if (resetFilters) {

    resetFilters.addEventListener("click", () => {

        if (peopleSearch) {
            peopleSearch.value = "";
        }

        if (categoryFilter) {
            categoryFilter.value = "all";
        }

        renderPeople();
    });
}

// =============================================
// 14. BOOKMARK AND CONNECT EVENTS
// =============================================

if (peopleGrid) {

    peopleGrid.addEventListener("click", async event => {

        // BOOKMARK

        const bookmark = event.target.closest(".person-bookmark");

        if (bookmark) {

            bookmark.classList.toggle("saved");

            bookmark.textContent =
                bookmark.classList.contains("saved") ? "♥" : "♡";

            return;
        }

        // CONNECT

        const connectButton =
            event.target.closest(".person-connect");

        if (!connectButton) return;

        const card = connectButton.closest(".person-profile-card");

        if (!card) return;

        const receiverId = card.dataset.id;

        const personName =
            card.querySelector("h3")?.textContent || "this user";

        if (!receiverId) return;

        connectButton.disabled = true;
        connectButton.textContent = "Sending...";

        try {

            await apiRequest(`/connections/${receiverId}`, {
                method: "POST"
            });

            connectButton.textContent = "Request Sent ✓";

            showDiscoverToast(
                `Connection request sent to ${personName}!`
            );

        } catch (error) {

            connectButton.textContent = "Connect →";

            showDiscoverToast(error.message, "error");

        } finally {

            connectButton.disabled =
                connectButton.textContent === "Request Sent ✓";
        }
    });
}

// =============================================
// 15. LOGOUT
// =============================================

document.querySelectorAll(".logout-link").forEach(link => {

    link.addEventListener("click", () => {

        localStorage.removeItem("careerSwapToken");
        localStorage.removeItem("careerSwapUser");
    });
});

// =============================================
// 16. INITIALIZE DISCOVER PAGE
// =============================================

async function initializeDiscoverPage() {

    await loadCurrentUser();

    await loadDiscoverUsers();
}

initializeDiscoverPage();

console.log("Career Swap Database Discover Page Loaded!");
