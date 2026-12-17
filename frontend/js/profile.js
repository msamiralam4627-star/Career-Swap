
// =========================================
// CAREER SWAP - PROFILE JAVASCRIPT
// MYSQL + SPRING BOOT API INTEGRATION
// =========================================

const API_BASE_URL = `http://${window.location.hostname}:8080/api`;
const token = localStorage.getItem("careerSwapToken");

// =========================================
// 1. AUTHENTICATION
// =========================================

if (!token) {
    alert("Please log in to access your profile.");
    window.location.href = "login.html";
}

// =========================================
// 2. DOM ELEMENTS
// =========================================

// Sidebar
const sidebarToggle = document.getElementById("sidebarToggle");
const sidebar = document.getElementById("sidebar");

// Profile fields
const fullName = document.getElementById("fullName");
const email = document.getElementById("email");
const role = document.getElementById("role");
const education = document.getElementById("education");
const experience = document.getElementById("experience");
const locationInput = document.getElementById("location");
const bio = document.getElementById("bio");

// Save buttons
const saveProfileTop = document.getElementById("saveProfileTop");
const saveProfileBottom = document.getElementById("saveProfileBottom");

// Skill inputs
const offerSkillInput = document.getElementById("offerSkillInput");
const learnSkillInput = document.getElementById("learnSkillInput");

// Skill buttons
const addOfferSkillButton = document.getElementById("addOfferSkill");
const addLearnSkillButton = document.getElementById("addLearnSkill");

// Skill containers
const offerSkillsContainer = document.getElementById("offerSkills");
const learnSkillsContainer = document.getElementById("learnSkills");

// Skill data from MySQL
let offerSkills = [];
let learnSkills = [];

// =========================================
// 3. NOTIFICATION SYSTEM
// =========================================

function showNotice(title, message, type = "success") {

    let toast = document.getElementById("careerSwapToast");

    if (!toast) {

        toast = document.createElement("div");
        toast.id = "careerSwapToast";

        Object.assign(toast.style, {
            position: "fixed",
            top: "25px",
            right: "25px",
            zIndex: "99999",
            maxWidth: "350px",
            padding: "18px 22px",
            borderRadius: "12px",
            background: "#211b35",
            color: "#ffffff",
            border: "1px solid #7046a5",
            boxShadow: "0 8px 30px rgba(0,0,0,0.3)",
            fontFamily: "Arial, sans-serif",
            transition: "opacity 0.3s ease"
        });

        document.body.appendChild(toast);
    }

    const colors = {
        success: "#22c55e",
        error: "#ef4444",
        info: "#a855f7"
    };

    toast.innerHTML = "";

    const heading = document.createElement("div");
    heading.textContent = title;

    Object.assign(heading.style, {
        fontWeight: "bold",
        marginBottom: "6px",
        color: colors[type] || colors.info
    });

    const description = document.createElement("div");
    description.textContent = message;

    Object.assign(description.style, {
        fontSize: "13px",
        lineHeight: "1.5"
    });

    toast.appendChild(heading);
    toast.appendChild(description);

    toast.style.opacity = "1";

    if (toast.hideTimeout) {
        clearTimeout(toast.hideTimeout);
    }

    toast.hideTimeout = setTimeout(() => {
        toast.style.opacity = "0";
    }, 3500);
}

// =========================================
// 4. API HELPER
// =========================================

async function apiRequest(endpoint, options = {}) {

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,

        headers: {
            "Authorization": `Bearer ${token}`,

            ...(options.body
                ? { "Content-Type": "application/json" }
                : {}),

            ...options.headers
        }
    });

    if (response.status === 401 || response.status === 403) {

        if (response.status === 401) {
            localStorage.removeItem("careerSwapToken");
            localStorage.removeItem("careerSwapUser");

            window.location.href = "login.html";
        }

        throw new Error(
            response.status === 403
                ? "You don't have permission to perform this action."
                : "Your session has expired. Please log in again."
        );
    }

    if (response.status === 204) {
        return null;
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {

        throw new Error(
            data.message ||
            data.detail ||
            data.error ||
            `Request failed with status ${response.status}`
        );
    }

    return data;
}

// =========================================
// 5. MOBILE SIDEBAR
// =========================================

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

            sidebarToggle.setAttribute("aria-expanded", "false");
        });
    });
}

// =========================================
// 6. LOAD PROFILE FROM MYSQL
// =========================================

async function loadProfile() {

    try {

        const profile = await apiRequest("/users/me");

        fullName.value = profile.fullName || "";
        email.value = profile.email || "";
        role.value = profile.role || "";
        education.value = profile.education || "";
        experience.value = profile.experience || "";
        locationInput.value = profile.location || "";
        bio.value = profile.bio || "";

        // Email is read-only.
        email.readOnly = true;

        updateProfileHeader();
        updateCompletion();
        await renderProfileJourney(profile);

        // Update sidebar information.
        const sidebarName = document.querySelector(".sidebar-user h4");
        const sidebarRole = document.querySelector(".sidebar-user p");

        if (sidebarName) {
            sidebarName.textContent = profile.fullName || "User";
        }

        if (sidebarRole) {
            sidebarRole.textContent = profile.role || "Career Swap Member";
        }

        // Update hero location.
        const profileLocation = document.querySelector(".profile-location");

        if (profileLocation) {
            profileLocation.textContent =
                profile.location
                    ? `📍 ${profile.location}`
                    : "📍 Add your location";
        }

    } catch (error) {

        console.error("Unable to load profile:", error);

        showNotice(
            "Profile Loading Failed",
            error.message,
            "error"
        );
    }
}

// =========================================
// LOAD PERSONAL EDUCATION, EXPERIENCE & PROJECTS
// =========================================

async function renderProfileJourney(profile) {

    const container = document.getElementById("profileJourney");

    if (!container) return;

    container.innerHTML = "";

    // Education card
    if (profile.education) {
        container.appendChild(
            createJourneyCard(
                "🎓",
                profile.education,
                "Education",
                "Your educational background"
            )
        );
    }

    // Experience card
    if (profile.experience) {
        container.appendChild(
            createJourneyCard(
                "💼",
                profile.experience,
                "Experience Level",
                "Your current experience level"
            )
        );
    }

    // Fetch projects belonging to the logged-in user
    try {

        const projects = await apiRequest("/projects/mine");

        if (Array.isArray(projects)) {

            projects.forEach(project => {

                container.appendChild(
                    createJourneyCard(
                        "💻",
                        project.title,
                        project.category || "Project",
                        project.status || "Created by you"
                    )
                );

            });

        }

    } catch (error) {

        console.error("Unable to load personal projects:", error);

    }

    if (container.children.length === 0) {
        container.innerHTML = "<p>No education, experience or projects added yet.</p>";
    }
}


// =========================================
// CREATE JOURNEY CARD
// =========================================

function createJourneyCard(icon, title, description, status) {

    const card = document.createElement("div");
    card.className = "experience-card";

    const iconElement = document.createElement("div");
    iconElement.className = "experience-icon";
    iconElement.textContent = icon;

    const content = document.createElement("div");

    const heading = document.createElement("h3");
    heading.textContent = title;

    const descriptionElement = document.createElement("p");
    descriptionElement.textContent = description;

    const statusElement = document.createElement("span");
    statusElement.textContent = status;

    content.append(heading, descriptionElement, statusElement);
    card.append(iconElement, content);

    return card;
}

// =========================================
// 7. LOAD SKILLS FROM MYSQL
// =========================================

async function loadSkills() {

    try {

        const skills = await apiRequest("/skills/me");

        offerSkills = skills.filter(
            skill => skill.skillType === "OFFER"
        );

        learnSkills = skills.filter(
            skill => skill.skillType === "LEARN"
        );

        renderAllSkills();

        updateCompletion();

    } catch (error) {

        console.error("Unable to load skills:", error);

        showNotice(
            "Skills Loading Failed",
            error.message,
            "error"
        );
    }
}

// =========================================
// 8. RENDER SKILLS
// =========================================

function renderSkills(container, skills) {

    if (!container) {
        console.error("Skill container not found.");
        return;
    }

    container.innerHTML = "";

    if (skills.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.textContent = "No skills added yet.";

        emptyMessage.className = "empty-skills-message";

        emptyMessage.style.color = "#999";
        emptyMessage.style.fontSize = "13px";
        emptyMessage.style.marginTop = "12px";

        container.appendChild(emptyMessage);

        return;
    }

    skills.forEach(skill => {

        const tag = document.createElement("span");

        tag.className = "profile-skill";

        const name = document.createTextNode(skill.skillName);

        const removeButton = document.createElement("button");

        removeButton.type = "button";
        removeButton.textContent = "×";

        removeButton.setAttribute(
            "aria-label",
            `Remove ${skill.skillName}`
        );

        removeButton.addEventListener("click", () => {
            deleteSkill(skill.id);
        });

        tag.appendChild(name);
        tag.appendChild(removeButton);

        container.appendChild(tag);
    });
}

// =========================================
// 9. RENDER BOTH SKILL CATEGORIES
// =========================================

function renderAllSkills() {

    renderSkills(offerSkillsContainer, offerSkills);

    renderSkills(learnSkillsContainer, learnSkills);
}

// =========================================
// 10. ADD SKILL TO MYSQL
// =========================================

async function addSkill(skillType) {

    const input = skillType === "OFFER"
        ? offerSkillInput
        : learnSkillInput;

    const button = skillType === "OFFER"
        ? addOfferSkillButton
        : addLearnSkillButton;

    const skillName = input.value.trim();

    if (!skillName) {

        showNotice(
            "Skill Required",
            "Please enter a skill name.",
            "error"
        );

        input.focus();

        return;
    }

    const currentSkills = skillType === "OFFER"
        ? offerSkills
        : learnSkills;

    const alreadyExists = currentSkills.some(
        skill =>
            skill.skillName.toLowerCase() === skillName.toLowerCase()
    );

    if (alreadyExists) {

        showNotice(
            "Skill Already Exists",
            `${skillName} is already in your skill list.`,
            "error"
        );

        input.focus();

        return;
    }

    try {

        button.disabled = true;

        // Correct backend endpoint and request body.
        const savedSkill = await apiRequest("/skills", {

            method: "POST",

            body: JSON.stringify({
                skillName: skillName,
                skillType: skillType
            })
        });

        // Update local display immediately.
        if (skillType === "OFFER") {
            offerSkills.unshift(savedSkill);
        } else {
            learnSkills.unshift(savedSkill);
        }

        renderAllSkills();

        updateCompletion();

        input.value = "";

        showNotice(
            "Skill Added Successfully!",
            `${skillName} has been added to your profile.`,
            "success"
        );

    } catch (error) {

        console.error("Unable to add skill:", error);

        showNotice(
            "Unable to Add Skill",
            error.message,
            "error"
        );

    } finally {

        button.disabled = false;
    }
}

// =========================================
// 11. ADD SKILL BUTTON EVENTS
// =========================================

if (addOfferSkillButton) {

    addOfferSkillButton.addEventListener("click", () => {
        addSkill("OFFER");
    });
}

if (addLearnSkillButton) {

    addLearnSkillButton.addEventListener("click", () => {
        addSkill("LEARN");
    });
}

// Allow Enter key to add skills.
if (offerSkillInput) {

    offerSkillInput.addEventListener("keydown", event => {

        if (event.key === "Enter") {

            event.preventDefault();

            addSkill("OFFER");
        }
    });
}

if (learnSkillInput) {

    learnSkillInput.addEventListener("keydown", event => {

        if (event.key === "Enter") {

            event.preventDefault();

            addSkill("LEARN");
        }
    });
}

// =========================================
// 12. DELETE SKILL FROM MYSQL
// =========================================

async function deleteSkill(skillId) {

    const confirmed = window.confirm(
        "Are you sure you want to remove this skill from your profile?"
    );

    if (!confirmed) {
        return;
    }

    try {

        await apiRequest(`/skills/${skillId}`, {
            method: "DELETE"
        });

        offerSkills = offerSkills.filter(
            skill => skill.id !== skillId
        );

        learnSkills = learnSkills.filter(
            skill => skill.id !== skillId
        );

        renderAllSkills();

        updateCompletion();

        showNotice(
            "Skill Removed",
            "The skill has been removed from your profile.",
            "success"
        );

    } catch (error) {

        console.error("Unable to delete skill:", error);

        showNotice(
            "Unable to Remove Skill",
            error.message,
            "error"
        );
    }
}

// =========================================
// 13. PROFILE COMPLETION
// =========================================

function updateCompletion() {

    if (
        !fullName ||
        !email ||
        !role ||
        !education ||
        !experience ||
        !locationInput ||
        !bio
    ) {
        return;
    }

    const fields = [
        fullName.value.trim(),
        email.value.trim(),
        role.value.trim(),
        education.value.trim(),
        experience.value,
        locationInput.value.trim(),
        bio.value.trim()
    ];

    const completedFields = fields.filter(Boolean).length;

    const skillScore =
        (offerSkills.length > 0 ? 1 : 0) +
        (learnSkills.length > 0 ? 1 : 0);

    const percentage = Math.round(
        ((completedFields + skillScore) / 9) * 100
    );

    const completionNumber =
        document.getElementById("completionNumber");

    const completionCircle =
        document.getElementById("completionCircle");

    if (completionNumber) {
        completionNumber.textContent = percentage + "%";
    }

    if (completionCircle) {

        completionCircle.style.background =
            `conic-gradient(#a855f7 ${percentage * 3.6}deg, #39334d 0deg)`;
    }
}

// =========================================
// 14. UPDATE PROFILE HEADER
// =========================================

function updateProfileHeader() {

    const displayName = document.getElementById("displayName");

    const displayRole = document.getElementById("displayRole");

    if (displayName) {

        displayName.textContent =
            fullName.value.trim() || "Your Name";
    }

    if (displayRole) {

        displayRole.textContent =
            role.value.trim() || "Add your professional role";
    }
}

// =========================================
// 15. SAVE PROFILE TO MYSQL
// =========================================

async function saveProfile() {

    if (!fullName.value.trim()) {

        showNotice(
            "Name Required",
            "Full name is required.",
            "error"
        );

        fullName.focus();

        return;
    }

    const profile = {

        fullName: fullName.value.trim(),

        role: role.value.trim(),

        education: education.value.trim(),

        experience: experience.value,

        location: locationInput.value.trim(),

        bio: bio.value.trim()
    };

    try {

        if (saveProfileTop) {
            saveProfileTop.disabled = true;
        }

        if (saveProfileBottom) {
            saveProfileBottom.disabled = true;
        }

        const updatedProfile = await apiRequest("/users/me", {

            method: "PUT",

            body: JSON.stringify(profile)
        });

        fullName.value = updatedProfile.fullName || "";

        role.value = updatedProfile.role || "";

        education.value = updatedProfile.education || "";

        experience.value = updatedProfile.experience || "";

        locationInput.value = updatedProfile.location || "";

        bio.value = updatedProfile.bio || "";

        updateProfileHeader();

        updateCompletion();

        const profileLocation =
            document.querySelector(".profile-location");

        if (profileLocation) {

            profileLocation.textContent =
                updatedProfile.location
                    ? `📍 ${updatedProfile.location}`
                    : "📍 Add your location";
        }

        showNotice(
            "Profile Saved!",
            "Your Career Swap profile has been updated successfully.",
            "success"
        );

    } catch (error) {

        console.error("Unable to save profile:", error);

        showNotice(
            "Profile Update Failed",
            error.message,
            "error"
        );

    } finally {

        if (saveProfileTop) {
            saveProfileTop.disabled = false;
        }

        if (saveProfileBottom) {
            saveProfileBottom.disabled = false;
        }
    }
}

// =========================================
// 16. SAVE BUTTON EVENTS
// =========================================

if (saveProfileTop) {

    saveProfileTop.addEventListener("click", saveProfile);
}

if (saveProfileBottom) {

    saveProfileBottom.addEventListener("click", saveProfile);
}

// =========================================
// 17. LIVE PROFILE COMPLETION
// =========================================

[
    fullName,
    role,
    education,
    experience,
    locationInput,
    bio
].forEach(field => {

    if (!field) {
        return;
    }

    field.addEventListener("input", () => {

        updateCompletion();

        updateProfileHeader();
    });

    field.addEventListener("change", updateCompletion);
});

// =========================================
// 18. LOGOUT
// =========================================

document.querySelectorAll(".logout-link").forEach(link => {

    link.addEventListener("click", event => {

        event.preventDefault();

        localStorage.removeItem("careerSwapToken");
        localStorage.removeItem("careerSwapUser");

        window.location.href = "../index.html";
    });
});

// =========================================
// 19. INITIALIZE PROFILE PAGE
// =========================================

async function initializeProfile() {

    if (!token) {
        return;
    }

    console.log("Loading Career Swap profile...");

    await Promise.all([
        loadProfile(),
        loadSkills()
    ]);

    console.log("Career Swap Profile Loaded Successfully!");
}

initializeProfile();
