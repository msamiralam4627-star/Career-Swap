document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    // =========================================================
    // CONFIGURATION AND PAGE ELEMENTS
    // =========================================================

    const API_BASE_URL = `http://${window.location.hostname}:8080/api`;
    const token = localStorage.getItem("careerSwapToken");

    const elements = {
        projectsGrid: document.getElementById("projectsGrid"),
        emptyProjects: document.getElementById("emptyProjects"),
        totalProjects: document.getElementById("totalProjects"),
        openProjects: document.getElementById("openProjects"),
        myApplicationsCount: document.getElementById("myApplications"),
        projectSearch: document.getElementById("projectSearch"),
        categoryFilter: document.getElementById("categoryFilter"),
        statusFilter: document.getElementById("statusFilter"),
        projectModal: document.getElementById("projectModal"),
        openProjectForm: document.getElementById("openProjectForm"),
        closeProjectForm: document.getElementById("closeProjectForm"),
        createProjectForm: document.getElementById("createProjectForm"),
        sidebar: document.getElementById("sidebar"),
        sidebarToggle: document.getElementById("sidebarToggle"),
        logoutLink: document.querySelector(".logout-link")
    };

    let projects = [];
    let currentUser = null;
    let myApplicationsList = [];
    let receivedApplicationsList = [];
    let selectedProjectId = null;

    // =========================================================
    // NOTIFICATIONS
    // =========================================================

    function showPopup(message, type = "success") {
        let popup = document.getElementById("careerSwapPopup");

        if (!popup) {
            popup = document.createElement("div");
            popup.id = "careerSwapPopup";

            Object.assign(popup.style, {
                position: "fixed",
                top: "24px",
                right: "24px",
                zIndex: "100000",
                padding: "14px 20px",
                borderRadius: "12px",
                color: "#fff",
                fontWeight: "600",
                maxWidth: "min(350px, calc(100vw - 48px))",
                boxShadow: "0 8px 30px rgba(0,0,0,.3)",
                opacity: "0",
                transition: "opacity .25s ease",
                display: "none"
            });

            document.body.appendChild(popup);
        }

        clearTimeout(popup.hideTimer);
        popup.textContent = message;
        popup.style.background =
            type === "error" ? "#dc2626" : "#6d28d9";
        popup.style.display = "block";

        requestAnimationFrame(() => {
            popup.style.opacity = "1";
        });

        popup.hideTimer = setTimeout(() => {
            popup.style.opacity = "0";

            setTimeout(() => {
                if (popup.style.opacity === "0") {
                    popup.style.display = "none";
                }
            }, 250);
        }, 3200);
    }

    // =========================================================
    // API HELPER
    // =========================================================

    async function apiRequest(endpoint, options = {}) {
        const headers = {
            ...(options.body
                ? { "Content-Type": "application/json" }
                : {}),
            ...(token
                ? { Authorization: `Bearer ${token}` }
                : {}),
            ...options.headers
        };

        const response = await fetch(
            `${API_BASE_URL}${endpoint}`,
            {
                ...options,
                headers
            }
        );

        if (response.status === 401) {
            localStorage.removeItem("careerSwapToken");
            localStorage.removeItem("careerSwapUser");

            window.location.href = "../index.html";

            throw new Error(
                "Your session has expired. Please log in again."
            );
        }

        const responseText = await response.text();
        let data = null;

        if (responseText) {
            try {
                data = JSON.parse(responseText);
            } catch {
                data = responseText;
            }
        }

        if (!response.ok) {
            const message =
                typeof data === "string"
                    ? data
                    : data?.message ||
                      data?.detail ||
                      data?.error ||
                      `Request failed (${response.status}).`;

            throw new Error(message);
        }

        return data;
    }

    // =========================================================
    // CURRENT USER AND SIDEBAR
    // =========================================================

    async function loadCurrentUser() {
        currentUser = await apiRequest("/users/me");

        localStorage.setItem(
            "careerSwapUser",
            JSON.stringify(currentUser)
        );

        const sidebarUser =
            document.querySelector(".sidebar-user");

        if (sidebarUser) {
            const heading = sidebarUser.querySelector("h4");
            const role = sidebarUser.querySelector("p");

            if (heading) {
                heading.textContent =
                    `Welcome, ${currentUser.fullName}`;
            }

            if (role) {
                role.textContent =
                    currentUser.role || "CareerSwap Member";
            }
        }
    }

    // =========================================================
    // PROJECT STATISTICS
    // =========================================================

    function updateStats() {
        if (elements.totalProjects) {
            elements.totalProjects.textContent = projects.length;
        }

        if (elements.openProjects) {
            elements.openProjects.textContent =
                projects.filter(
                    project =>
                        String(project.status).toLowerCase() === "open"
                ).length;
        }

        if (elements.myApplicationsCount) {
            elements.myApplicationsCount.textContent =
                myApplicationsList.length;
        }
    }

    // =========================================================
    // APPLICATION MODAL AND APPLICATION HUB
    // =========================================================

    function createApplicationInterface() {
        if (document.getElementById("applicationModal")) {
            return;
        }

        const modal = document.createElement("div");
        modal.id = "applicationModal";

        modal.setAttribute("role", "dialog");
        modal.setAttribute("aria-modal", "true");
        modal.setAttribute(
            "aria-labelledby",
            "applicationModalHeading"
        );

        Object.assign(modal.style, {
            display: "none",
            position: "fixed",
            inset: "0",
            background: "rgba(0,0,0,.75)",
            zIndex: "9999",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px"
        });

        modal.innerHTML = `
            <div style="
                background:#1e1833;
                color:white;
                width:100%;
                max-width:480px;
                padding:28px;
                border-radius:16px;
                border:1px solid #493879;
                box-sizing:border-box;
            ">

                <h2 id="applicationModalHeading"
                    style="margin:0 0 10px;">
                    Apply to Project
                </h2>

                <p id="applicationProjectTitle"
                   style="color:#c4b5fd;margin:0 0 18px;">
                </p>

                <form id="applicationForm">

                    <label for="applicationMessage"
                           style="display:block;margin-bottom:8px;">
                        Why do you want to join this project?
                    </label>

                    <textarea
                        id="applicationMessage"
                        required
                        maxlength="500"
                        placeholder="Tell the project owner how you can contribute..."
                        style="
                            width:100%;
                            min-height:130px;
                            padding:12px;
                            border-radius:9px;
                            border:1px solid #59468b;
                            background:#120e20;
                            color:white;
                            resize:vertical;
                            box-sizing:border-box;
                        "
                    ></textarea>

                    <div style="
                        display:flex;
                        gap:12px;
                        margin-top:20px;
                        flex-wrap:wrap;
                    ">

                        <button
                            type="submit"
                            id="submitApplicationButton"
                            class="apply-project-btn">
                            Submit Application
                        </button>

                        <button
                            type="button"
                            id="cancelApplicationButton"
                            class="apply-project-btn">
                            Cancel
                        </button>

                    </div>
                </form>
            </div>
        `;

        document.body.appendChild(modal);

        // APPLICATION MANAGEMENT SECTION

        const hub = document.createElement("section");
        hub.id = "applicationHub";

        hub.style.cssText = `
            margin-top:35px;
            padding:24px;
            border-radius:16px;
            background:rgba(255,255,255,.03);
        `;

        hub.innerHTML = `
            <h2 style="margin:0 0 20px;">
                Project Applications
            </h2>

            <div style="
                display:grid;
                grid-template-columns:repeat(
                    auto-fit,
                    minmax(min(260px,100%),1fr)
                );
                gap:24px;
            ">

                <div>
                    <h3 style="margin:0 0 14px;">
                        My Applications
                    </h3>

                    <div
                        id="myApplicationsList"
                        aria-live="polite">
                    </div>
                </div>

                <div>
                    <h3 style="margin:0 0 14px;">
                        Applications Received
                    </h3>

                    <div
                        id="receivedApplicationsList"
                        aria-live="polite">
                    </div>
                </div>

            </div>
        `;

        elements.projectsGrid.insertAdjacentElement(
            "afterend",
            hub
        );

        document.getElementById("cancelApplicationButton")
            .addEventListener(
                "click",
                closeApplicationModal
            );

        modal.addEventListener("click", event => {
            if (event.target === modal) {
                closeApplicationModal();
            }
        });

        document.getElementById("applicationForm")
            .addEventListener(
                "submit",
                submitApplication
            );
    }

    // OPEN APPLICATION MODAL

    function openApplicationModal(project) {
        selectedProjectId = project.id;

        document.getElementById(
            "applicationProjectTitle"
        ).textContent = project.title;

        document.getElementById(
            "applicationMessage"
        ).value = "";

        document.getElementById(
            "applicationModal"
        ).style.display = "flex";

        document.getElementById(
            "applicationMessage"
        ).focus();
    }

    // CLOSE APPLICATION MODAL

    function closeApplicationModal() {
        const modal =
            document.getElementById("applicationModal");

        if (modal) {
            modal.style.display = "none";
        }

        selectedProjectId = null;
    }

    // =========================================================
    // SUBMIT APPLICATION
    // =========================================================

    async function submitApplication(event) {
        event.preventDefault();

        if (!selectedProjectId) {
            showPopup(
                "Please select a project first.",
                "error"
            );
            return;
        }

        const message = document.getElementById(
            "applicationMessage"
        ).value.trim();

        if (!message) {
            showPopup(
                "Please enter an application message.",
                "error"
            );
            return;
        }

        const button = document.getElementById(
            "submitApplicationButton"
        );

        button.disabled = true;
        button.textContent = "Submitting...";

        try {
            await apiRequest(
                `/projects/${selectedProjectId}/applications`,
                {
                    method: "POST",
                    body: JSON.stringify({ message })
                }
            );

            closeApplicationModal();

            showPopup(
                "Application submitted successfully! 🚀"
            );

            await loadApplicationData();
            renderProjects();

        } catch (error) {
            showPopup(error.message, "error");

        } finally {
            button.disabled = false;
            button.textContent = "Submit Application";
        }
    }

    // =========================================================
    // LOAD APPLICATIONS
    // =========================================================

    async function loadApplicationData() {
        const [mine, received] = await Promise.all([
            apiRequest("/applications/mine"),
            apiRequest("/applications/received")
        ]);

        myApplicationsList =
            Array.isArray(mine) ? mine : [];

        receivedApplicationsList =
            Array.isArray(received) ? received : [];

        updateStats();
        renderApplicationLists();

        // Refresh project buttons after loading applications.
        renderProjects();
    }

    // =========================================================
    // APPLICATION CARD HELPERS
    // =========================================================

    function createApplicationCard(
        application,
        isReceived = false
    ) {
        const card = document.createElement("article");

        card.style.cssText = `
            padding:15px;
            margin-bottom:12px;
            border-radius:10px;
            background:rgba(255,255,255,.05);
            overflow-wrap:anywhere;
        `;

        const title = document.createElement("h4");
        title.textContent =
            application.projectTitle || "Project";

        const status = document.createElement("p");
        status.textContent =
            `Status: ${application.status}`;

        card.append(title);

        if (isReceived) {
            const applicant = document.createElement("p");

            applicant.textContent =
                `Applicant: ${
                    application.applicantName ||
                    "CareerSwap member"
                }`;

            card.appendChild(applicant);
        }

        const message = document.createElement("p");

        message.textContent =
            application.message || "No message provided.";

        card.append(status, message);

        if (
            isReceived &&
            application.status === "PENDING"
        ) {
            const actions = document.createElement("div");

            actions.style.cssText = `
                display:flex;
                gap:8px;
                flex-wrap:wrap;
                margin-top:12px;
            `;

            const acceptButton =
                document.createElement("button");

            acceptButton.type = "button";
            acceptButton.textContent = "Accept";
            acceptButton.className = "apply-project-btn";

            const rejectButton =
                document.createElement("button");

            rejectButton.type = "button";
            rejectButton.textContent = "Reject";
            rejectButton.className = "apply-project-btn";

            acceptButton.addEventListener("click", () => {
                updateApplicationStatus(
                    application.id,
                    "accept",
                    acceptButton,
                    rejectButton
                );
            });

            rejectButton.addEventListener("click", () => {
                updateApplicationStatus(
                    application.id,
                    "reject",
                    acceptButton,
                    rejectButton
                );
            });

            actions.append(
                acceptButton,
                rejectButton
            );

            card.appendChild(actions);
        }

        return card;
    }

    // =========================================================
    // RENDER APPLICATION LISTS
    // =========================================================

    function renderApplicationLists() {
        const mineContainer =
            document.getElementById("myApplicationsList");

        const receivedContainer =
            document.getElementById("receivedApplicationsList");

        if (!mineContainer || !receivedContainer) {
            return;
        }

        mineContainer.replaceChildren();
        receivedContainer.replaceChildren();

        if (myApplicationsList.length === 0) {
            mineContainer.textContent =
                "You haven't applied to any projects yet.";
        } else {
            myApplicationsList.forEach(application => {
                mineContainer.appendChild(
                    createApplicationCard(application)
                );
            });
        }

        if (receivedApplicationsList.length === 0) {
            receivedContainer.textContent =
                "No applications received yet.";
        } else {
            receivedApplicationsList.forEach(application => {
                receivedContainer.appendChild(
                    createApplicationCard(application, true)
                );
            });
        }
    }

    // =========================================================
    // ACCEPT OR REJECT APPLICATION
    // =========================================================

    async function updateApplicationStatus(
        applicationId,
        action,
        acceptButton,
        rejectButton
    ) {
        acceptButton.disabled = true;
        rejectButton.disabled = true;

        try {
            await apiRequest(
                `/applications/${applicationId}/${action}`,
                {
                    method: "PATCH"
                }
            );

            showPopup(
                action === "accept"
                    ? "Application accepted successfully! 🎉"
                    : "Application rejected."
            );

            await loadApplicationData();

        } catch (error) {
            showPopup(error.message, "error");

            acceptButton.disabled = false;
            rejectButton.disabled = false;
        }
    }

        // =========================================================
    // LOAD PROJECTS
    // =========================================================

    async function loadProjects() {
        elements.projectsGrid.innerHTML =
            "<p>Loading projects...</p>";

        try {
            const result = await apiRequest("/projects");

            projects = Array.isArray(result) ? result : [];

            renderProjects();

        } catch (error) {
            projects = [];
            elements.projectsGrid.replaceChildren();

            if (elements.emptyProjects) {
                elements.emptyProjects.hidden = false;

                const heading =
                    elements.emptyProjects.querySelector("h3");

                const description =
                    elements.emptyProjects.querySelector("p");

                if (heading) {
                    heading.textContent = "Unable to load projects";
                }

                if (description) {
                    description.textContent = error.message;
                }
            }

            updateStats();
            showPopup(error.message, "error");
        }
    }

    // =========================================================
    // RENDER PROJECTS
    // =========================================================

    function renderProjects() {
        const searchValue =
            (elements.projectSearch?.value || "")
                .toLowerCase()
                .trim();

        const selectedCategory =
            elements.categoryFilter?.value || "all";

        const selectedStatus =
            elements.statusFilter?.value || "all";

        const appliedProjectIds = new Set(
            myApplicationsList.map(
                application => Number(application.projectId)
            )
        );

        const filteredProjects = projects.filter(project => {
            const skills = Array.isArray(project.skills)
                ? project.skills
                : [];

            const searchableText = [
                project.title,
                project.description,
                project.category,
                ...skills
            ]
                .join(" ")
                .toLowerCase();

            const matchesSearch =
                searchableText.includes(searchValue);

            const matchesCategory =
                selectedCategory === "all" ||
                project.category === selectedCategory;

            const matchesStatus =
                selectedStatus === "all" ||
                project.status === selectedStatus;

            return (
                matchesSearch &&
                matchesCategory &&
                matchesStatus
            );
        });

        elements.projectsGrid.replaceChildren();

        if (elements.emptyProjects) {
            elements.emptyProjects.hidden =
                filteredProjects.length !== 0;

            if (filteredProjects.length === 0) {
                const heading =
                    elements.emptyProjects.querySelector("h3");

                const description =
                    elements.emptyProjects.querySelector("p");

                if (heading) {
                    heading.textContent =
                        projects.length === 0
                            ? "No projects available yet"
                            : "No matching projects found";
                }

                if (description) {
                    description.textContent =
                        projects.length === 0
                            ? "Be the first to create a project!"
                            : "Try changing your search or filters.";
                }
            }
        }

        filteredProjects.forEach(project => {
            const card = document.createElement("article");
            card.className = "project-card";

            // PROJECT CATEGORY AND STATUS

            const top = document.createElement("div");
            top.className = "project-card-top";

            const category = document.createElement("span");
            category.className = "project-category";
            category.textContent = project.category || "Other";

            const status = document.createElement("span");
            status.className = "project-status";

            if (project.status === "In Progress") {
                status.classList.add("progress");
            }

            status.textContent = project.status || "Open";

            top.append(category, status);

            // PROJECT TITLE

            const title = document.createElement("h3");
            title.textContent =
                project.title || "Untitled project";

            // PROJECT DESCRIPTION

            const description = document.createElement("p");
            description.className = "project-description";
            description.textContent = project.description || "";

            // PROJECT SKILLS

            const skillsContainer =
                document.createElement("div");

            skillsContainer.className = "project-skills";

            (
                Array.isArray(project.skills)
                    ? project.skills
                    : []
            ).forEach(skill => {
                const skillTag =
                    document.createElement("span");

                skillTag.className = "project-skill";
                skillTag.textContent = skill;

                skillsContainer.appendChild(skillTag);
            });

            // PROJECT FOOTER

            const footer = document.createElement("div");
            footer.className = "project-card-footer";

            const details = document.createElement("div");

            const owner = document.createElement("p");
            owner.className = "project-owner";

            owner.textContent =
                `Created by ${
                    project.ownerName || "CareerSwap member"
                }`;

            const team = document.createElement("p");
            team.className = "project-team";

            team.textContent =
                `Team size: ${project.teamSize} members`;

            details.append(owner, team);

            // APPLY BUTTON

            const button = document.createElement("button");

            button.type = "button";
            button.className = "apply-project-btn";

            const isOwner =
                currentUser &&
                Number(project.ownerId) ===
                    Number(currentUser.id);

            if (isOwner) {
                button.textContent = "Your Project";
                button.disabled = true;

            } else if (project.status !== "Open") {
                button.textContent = "Not Available";
                button.disabled = true;

            } else if (
                appliedProjectIds.has(Number(project.id))
            ) {
                button.textContent = "Applied";
                button.disabled = true;

                button.setAttribute(
                    "aria-label",
                    `Already applied to ${project.title}`
                );

            } else {
                button.textContent = "Apply Now";

                button.addEventListener("click", () => {
                    openApplicationModal(project);
                });
            }

            footer.append(details, button);

            card.append(
                top,
                title,
                description,
                skillsContainer,
                footer
            );

            elements.projectsGrid.appendChild(card);
        });

        updateStats();
    }

    // =========================================================
    // CREATE PROJECT MODAL
    // =========================================================

    function openProjectModal() {
        elements.projectModal.classList.add("active");

        elements.projectModal.setAttribute(
            "aria-hidden",
            "false"
        );
    }

    function closeProjectModal() {
        elements.projectModal.classList.remove("active");

        elements.projectModal.setAttribute(
            "aria-hidden",
            "true"
        );
    }

    // =========================================================
    // CREATE PROJECT
    // =========================================================

    async function handleCreateProject(event) {
        event.preventDefault();

        const title =
            document.getElementById("projectTitle")
                .value.trim();

        const description =
            document.getElementById("projectDescription")
                .value.trim();

        const category =
            document.getElementById("projectCategory").value;

        const skillsInput =
            document.getElementById("projectSkills").value;

        const teamSize =
            Number(document.getElementById("teamSize").value);

        const skills = [...new Set(
            skillsInput
                .split(",")
                .map(skill => skill.trim())
                .filter(Boolean)
        )];

        // REQUIRED FIELD VALIDATION

        if (
            !title ||
            !description ||
            !category ||
            skills.length === 0
        ) {
            showPopup(
                "Please complete all project details.",
                "error"
            );
            return;
        }

        // BACKEND LENGTH VALIDATION

        if (
            title.length > 80 ||
            description.length > 600 ||
            skills.join(", ").length > 500
        ) {
            showPopup(
                "Some project details exceed the allowed length.",
                "error"
            );
            return;
        }

        // TEAM SIZE VALIDATION

        if (
            !Number.isInteger(teamSize) ||
            teamSize < 2 ||
            teamSize > 20
        ) {
            showPopup(
                "Team size must be between 2 and 20.",
                "error"
            );
            return;
        }

        const submitButton =
            elements.createProjectForm.querySelector(
                'button[type="submit"]'
            );

        submitButton.disabled = true;
        submitButton.textContent = "Creating...";

        try {
            const projectData = {
                title,
                description,
                category,
                skills: skills.join(", "),
                teamSize
            };

            await apiRequest("/projects", {
                method: "POST",
                body: JSON.stringify(projectData)
            });

            elements.createProjectForm.reset();

            document.getElementById("teamSize").value = 4;

            closeProjectModal();

            if (elements.projectSearch) {
                elements.projectSearch.value = "";
            }

            if (elements.categoryFilter) {
                elements.categoryFilter.value = "all";
            }

            if (elements.statusFilter) {
                elements.statusFilter.value = "all";
            }

            await loadProjects();

            showPopup(
                "Your project was created successfully! 🚀"
            );

        } catch (error) {
            showPopup(error.message, "error");

        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Create Project";
        }
    }

    // =========================================================
    // EVENT LISTENERS
    // =========================================================

    function attachEventListeners() {

        // CREATE PROJECT MODAL

        elements.openProjectForm?.addEventListener(
            "click",
            openProjectModal
        );

        elements.closeProjectForm?.addEventListener(
            "click",
            closeProjectModal
        );

        elements.projectModal?.addEventListener(
            "click",
            event => {
                if (event.target === elements.projectModal) {
                    closeProjectModal();
                }
            }
        );

        // CREATE PROJECT FORM

        elements.createProjectForm?.addEventListener(
            "submit",
            handleCreateProject
        );

        // SEARCH AND FILTERS

        elements.projectSearch?.addEventListener(
            "input",
            renderProjects
        );

        elements.categoryFilter?.addEventListener(
            "change",
            renderProjects
        );

        elements.statusFilter?.addEventListener(
            "change",
            renderProjects
        );

        // ESCAPE KEY

        document.addEventListener("keydown", event => {
            if (event.key === "Escape") {
                closeProjectModal();
                closeApplicationModal();
            }
        });

        // MOBILE SIDEBAR

        if (
            elements.sidebarToggle &&
            elements.sidebar
        ) {
            elements.sidebarToggle.addEventListener(
                "click",
                () => {
                    const isOpen =
                        elements.sidebar.classList.toggle("open");

                    elements.sidebarToggle.textContent =
                        isOpen ? "×" : "☰";

                    elements.sidebarToggle.setAttribute(
                        "aria-expanded",
                        String(isOpen)
                    );
                }
            );

            elements.sidebar
                .querySelectorAll(".side-link")
                .forEach(link => {
                    link.addEventListener("click", () => {
                        elements.sidebar.classList.remove("open");

                        elements.sidebarToggle.textContent = "☰";

                        elements.sidebarToggle.setAttribute(
                            "aria-expanded",
                            "false"
                        );
                    });
                });
        }

        // LOGOUT

        elements.logoutLink?.addEventListener(
            "click",
            () => {
                localStorage.removeItem("careerSwapToken");
                localStorage.removeItem("careerSwapUser");
            }
        );
    }

    // =========================================================
    // INITIALIZE PAGE
    // =========================================================

    async function initialize() {

        if (!token) {
            window.location.href = "../index.html";
            return;
        }

        if (
            !elements.projectsGrid ||
            !elements.projectModal ||
            !elements.createProjectForm
        ) {
            console.error(
                "Projects page is missing required HTML elements."
            );

            showPopup(
                "The Projects page could not be initialized. Please check its HTML IDs.",
                "error"
            );

            return;
        }

        attachEventListeners();

        try {
            await loadCurrentUser();

            createApplicationInterface();

            // Load projects and applications for this user.

            await Promise.all([
                loadProjects(),
                loadApplicationData()
            ]);

        } catch (error) {
            showPopup(error.message, "error");
        }
    }

    // START THE PAGE

    initialize();

});