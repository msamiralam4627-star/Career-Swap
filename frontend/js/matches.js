
document.addEventListener("DOMContentLoaded", () => {

    // =========================================
    // 1. CONFIGURATION
    // =========================================

    const API_BASE_URL = `http://${window.location.hostname}:8080/api`;

    const matchesGrid = document.getElementById("matchesGrid");
    const emptyMatches = document.getElementById("emptyMatches");

    const totalMatches = document.getElementById("totalMatches");
    const requestsSent = document.getElementById("requestsSent");
    const connectedCount = document.getElementById("connectedCount");

    const matchSearch = document.getElementById("matchSearch");
    const matchSort = document.getElementById("matchSort");

    const token = localStorage.getItem("careerSwapToken");

    let receivedRequests = [];
    let sentRequests = [];

    if (!token) {
        window.location.href = "login.html";
        return;
    }


    // =========================================
    // 2. CAREERSWAP CUSTOM POPUP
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
                background: rgba(3,2,12,.78);
                backdrop-filter: blur(9px);
            }

            #cs-popup-overlay.active {
                display: flex;
            }

            .cs-popup-card {
                width: 100%;
                max-width: 500px;
                padding: 25px 26px 26px;
                border: 1px solid rgba(168,85,247,.35);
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
                padding-top: 29px;
                text-align: center;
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
                max-width: 390px;
                margin: 0 auto 35px;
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
            }

            @media(max-width:480px) {
                .cs-popup-card { padding: 20px; }
                .cs-popup-title { font-size: 20px; }
            }
        `;

        document.head.appendChild(style);

        const overlay = document.createElement("div");

        overlay.id = "cs-popup-overlay";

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

        function closePopup() {
            overlay.classList.remove("active");
            document.body.style.overflow = "";
        }

        overlay.querySelector(".cs-popup-close")
            .addEventListener("click", closePopup);

        overlay.querySelector(".cs-popup-button")
            .addEventListener("click", closePopup);

        overlay.addEventListener("click", event => {
            if (event.target === overlay) closePopup();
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


    function showMatchPopup(title, message, type = "success") {

        initializeCareerSwapPopup();

        const overlay = document.getElementById("cs-popup-overlay");

        document.getElementById("cs-popup-title").textContent = title;

        document.getElementById("cs-popup-message").textContent = message;

        document.getElementById("cs-popup-icon").textContent =
            type === "success" ? "✓" : "!";

        overlay.classList.add("active");

        document.body.style.overflow = "hidden";
    }

    initializeCareerSwapPopup();


    // =========================================
    // 3. HELPER FUNCTIONS
    // =========================================

    function normalizeStatus(status) {
        return (status || "").toUpperCase();
    }


    function formatDate(date) {

        if (!date) return "Date unavailable";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Date unavailable";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }


    // =========================================
    // 4. LOAD CURRENT USER
    // =========================================

    async function loadCurrentUser() {

        try {

            const response = await fetch(`${API_BASE_URL}/users/me`, {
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
                throw new Error("Unable to load your profile.");
            }

            const user = await response.json();

            localStorage.setItem("careerSwapUser", JSON.stringify(user));

            const sidebarUser = document.querySelector(".sidebar-user");

            if (sidebarUser) {

                const name = sidebarUser.querySelector("h4");
                const role = sidebarUser.querySelector("p");

                if (name) {
                    name.textContent = `Welcome, ${user.fullName}`;
                }

                if (role) {
                    role.textContent =
                        [user.role, user.location]
                        .filter(Boolean)
                        .join(" • ");
                }
            }

        } catch (error) {

            console.error("Current user loading error:", error);

            showMatchPopup(
                "Profile Loading Failed",
                error.message,
                "error"
            );
        }
    }


    // =========================================
    // 5. FETCH CONNECTIONS FROM MYSQL
    // =========================================

    async function fetchConnections() {

        if (!matchesGrid) return;

        matchesGrid.innerHTML = "<p>Loading your connections...</p>";

        try {

            const headers = {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            };

            const [receivedResponse, sentResponse] = await Promise.all([

                fetch(`${API_BASE_URL}/connections/received`, {
                    headers
                }),

                fetch(`${API_BASE_URL}/connections/sent`, {
                    headers
                })

            ]);

            if (
                receivedResponse.status === 401 ||
                receivedResponse.status === 403 ||
                sentResponse.status === 401 ||
                sentResponse.status === 403
            ) {

                localStorage.removeItem("careerSwapToken");
                localStorage.removeItem("careerSwapUser");

                window.location.href = "login.html";
                return;
            }

            if (!receivedResponse.ok || !sentResponse.ok) {
                throw new Error("Unable to retrieve your connections.");
            }

            receivedRequests = await receivedResponse.json();
            sentRequests = await sentResponse.json();

            renderMatches();

        } catch (error) {

            console.error("Matches loading error:", error);

            matchesGrid.innerHTML =
                "<p>Unable to load your connections. Please refresh.</p>";

            showMatchPopup(
                "Connections Loading Failed",
                error.message || "Please try again.",
                "error"
            );
        }
    }


    // =========================================
    // 6. GET ACCEPTED CONNECTIONS
    // =========================================

    function getAcceptedConnections() {

        const receivedAccepted = receivedRequests.filter(request =>
            normalizeStatus(request.status) === "ACCEPTED"
        );

        const sentAccepted = sentRequests.filter(request =>
            normalizeStatus(request.status) === "ACCEPTED"
        );

        return [
            ...receivedAccepted.map(request => ({
                ...request,
                isIncoming: true,
                personName: request.senderName
            })),

            ...sentAccepted.map(request => ({
                ...request,
                isIncoming: false,
                personName: request.receiverName
            }))
        ];
    }


    // =========================================
    // 7. UPDATE STATISTICS
    // =========================================

    function updateStats() {

        const accepted = getAcceptedConnections();

        const pendingSent = sentRequests.filter(request =>
            normalizeStatus(request.status) === "PENDING"
        );

        if (totalMatches) {
            totalMatches.textContent = accepted.length;
        }

        if (requestsSent) {
            requestsSent.textContent = pendingSent.length;
        }

        if (connectedCount) {
            connectedCount.textContent = accepted.length;
        }
    }


    // =========================================
    // 8. CREATE CONNECTION CARD
    // =========================================

    function createMatchCard(connection) {

        const card = document.createElement("article");

        card.className = "match-card";


        // CARD HEADER

        const header = document.createElement("div");

        header.className = "match-card-header";


        const avatar = document.createElement("div");

        avatar.className = "match-avatar";

        avatar.textContent =
            (connection.personName || "?").charAt(0).toUpperCase();


        const personInfo = document.createElement("div");

        personInfo.className = "match-person-info";


        const name = document.createElement("h3");

        name.textContent =
            connection.personName || "CareerSwap Member";


        const role = document.createElement("p");

        role.textContent = "Connected CareerSwap Member";


        personInfo.append(name, role);

        header.append(avatar, personInfo);


        // CONNECTION STATUS

        const status = document.createElement("span");

        status.className = "match-status connected";

        status.textContent = "✓ Connected";


        // CONNECTION DETAILS

        const details = document.createElement("div");

        details.className = "match-details";


        const connectionDate = document.createElement("p");

        connectionDate.textContent =
            `Connected on: ${formatDate(connection.createdAt)}`;


        const description = document.createElement("p");

        description.textContent =
            "You can now collaborate and exchange knowledge with this member.";


        details.append(connectionDate, description);


        // CARD ACTIONS

        const actions = document.createElement("div");

        actions.className = "match-actions";


        const profileLink = document.createElement("a");

        profileLink.href = "discover.html";

        profileLink.className = "match-action-btn";

        profileLink.textContent = "Discover More";


        actions.appendChild(profileLink);

        card.append(header, status, details, actions);

        return card;
    }


    // =========================================
    // 9. SEARCH AND SORT
    // =========================================

    function renderMatches() {

        if (!matchesGrid) return;

        const searchValue = matchSearch
            ? matchSearch.value.toLowerCase().trim()
            : "";

        const sortValue = matchSort
            ? matchSort.value
            : "name";

        let connections = getAcceptedConnections();


        // SEARCH
        connections = connections.filter(connection => {

            const searchableText = [
                connection.personName,
                connection.senderName,
                connection.receiverName
            ].join(" ").toLowerCase();

            return searchableText.includes(searchValue);
        });


        // SORT
        if (sortValue === "name" || sortValue === "az") {

            connections.sort((a, b) =>
                (a.personName || "").localeCompare(b.personName || "")
            );

        } else if (sortValue === "newest" || sortValue === "recent") {

            connections.sort((a, b) =>
                new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
            );

        } else if (sortValue === "oldest") {

            connections.sort((a, b) =>
                new Date(a.createdAt || 0) - new Date(b.createdAt || 0)
            );

        } else if (sortValue === "za") {

            connections.sort((a, b) =>
                (b.personName || "").localeCompare(a.personName || "")
            );

        }


        matchesGrid.innerHTML = "";


        if (emptyMatches) {
            emptyMatches.hidden = connections.length !== 0;
        }


        connections.forEach(connection => {

            matchesGrid.appendChild(
                createMatchCard(connection)
            );

        });


        updateStats();
    }


    // =========================================
    // 10. SEARCH EVENT
    // =========================================

    if (matchSearch) {

        matchSearch.addEventListener("input", renderMatches);

    }


    // =========================================
    // 11. SORT EVENT
    // =========================================

    if (matchSort) {

        matchSort.addEventListener("change", renderMatches);

    }


    // =========================================
    // 12. MOBILE SIDEBAR
    // =========================================

    const sidebarToggle = document.getElementById("sidebarToggle");

    const sidebar = document.getElementById("sidebar");

    if (sidebarToggle && sidebar) {

        sidebarToggle.addEventListener("click", () => {

            const isOpen = sidebar.classList.toggle("open");

            sidebarToggle.textContent = isOpen ? "×" : "☰";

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
    // 13. LOGOUT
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
    // 14. INITIALIZE
    // =========================================

    loadCurrentUser();

    fetchConnections();

    console.log("CareerSwap Matches Page Loaded Successfully!");

});
