
document.addEventListener("DOMContentLoaded", () => {

    // =========================================
    // 1. CONFIGURATION AND HTML ELEMENTS
    // =========================================

    const API_BASE_URL = `http://${window.location.hostname}:8080/api`;
    const requestsGrid = document.getElementById("requestsGrid");
    const emptyRequests = document.getElementById("emptyRequests");

    const incomingCount = document.getElementById("incomingCount");
    const sentCount = document.getElementById("sentCount");
    const acceptedCount = document.getElementById("acceptedCount");

    const tabs = document.querySelectorAll(".request-tab");

    const sectionTitle = document.getElementById("requestSectionTitle");
    const sectionDescription =
        document.getElementById("requestSectionDescription");

    let activeTab = "incoming";

    let receivedRequests = [];
    let sentRequests = [];

    const token = localStorage.getItem("careerSwapToken");

    if (!token) {
        window.location.href = "login.html";
        return;
    }


    // =========================================
    // 2. CAREERSWAP CUSTOM POPUP
    // =========================================

    function initializeCareerSwapPopup() {

        if (document.getElementById("cs-popup-overlay")) return;

        // Popup styling is maintained in requests.css.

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

                    <div class="cs-popup-icon" id="cs-popup-icon">
                        ✓
                    </div>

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


    function showRequestPopup(title, message, type = "success") {

        initializeCareerSwapPopup();

        const overlay = document.getElementById("cs-popup-overlay");

        const popupTitle = document.getElementById("cs-popup-title");
        const popupMessage = document.getElementById("cs-popup-message");
        const popupIcon = document.getElementById("cs-popup-icon");

        if (!overlay || !popupTitle || !popupMessage || !popupIcon) {
            console.error("CareerSwap popup elements could not be created.");
            return;
        }

        popupTitle.textContent = title;
        popupMessage.textContent = message;

        popupIcon.textContent =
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


    function getCurrentUserId() {

        try {

            const user = JSON.parse(
                localStorage.getItem("careerSwapUser") || "{}"
            );

            return Number(user.id);

        } catch (error) {

            console.error("Could not read current user:", error);

            return null;
        }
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
                throw new Error("Unable to load your account information.");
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

            console.error("User loading error:", error);

        }
    }


    // =========================================
    // 5. FETCH REQUESTS FROM BACKEND
    // =========================================

    async function fetchRequests() {

        if (!requestsGrid) return;

        requestsGrid.innerHTML = "<p>Loading requests...</p>";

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
                throw new Error("Unable to load connection requests.");
            }

            receivedRequests = await receivedResponse.json();

            sentRequests = await sentResponse.json();

            renderRequests();

        } catch (error) {

            console.error("Requests loading error:", error);

            requestsGrid.innerHTML =
                "<p>Unable to load requests. Please refresh the page.</p>";

            showRequestPopup(
                "Requests Loading Failed",
                error.message || "Unable to retrieve your requests.",
                "error"
            );
        }
    }


    // =========================================
    // 6. FILTER REQUESTS
    // =========================================

    function getIncomingRequests() {

        return receivedRequests.filter(request =>
            normalizeStatus(request.status) === "PENDING"
        );
    }


    function getSentRequests() {

        return sentRequests;
    }


    function getAcceptedRequests() {

        const receivedAccepted = receivedRequests.filter(request =>
            normalizeStatus(request.status) === "ACCEPTED"
        );

        const sentAccepted = sentRequests.filter(request =>
            normalizeStatus(request.status) === "ACCEPTED"
        );

        return [...receivedAccepted, ...sentAccepted];
    }


    // =========================================
    // 7. UPDATE STATISTICS
    // =========================================

    function updateStats() {

        if (incomingCount) {
            incomingCount.textContent = getIncomingRequests().length;
        }

        if (sentCount) {

            sentCount.textContent = sentRequests.filter(request =>
                normalizeStatus(request.status) === "PENDING"
            ).length;

        }

        if (acceptedCount) {
            acceptedCount.textContent = getAcceptedRequests().length;
        }
    }


    // =========================================
    // 8. CREATE REQUEST CARD
    // =========================================

    function createRequestCard(request, isIncoming) {

        const otherPerson = isIncoming
            ? request.senderName
            : request.receiverName;

        const statusValue = normalizeStatus(request.status);

        const card = document.createElement("article");

        card.className = "request-card";


        // CARD HEADER

        const top = document.createElement("div");

        top.className = "request-card-top";


        const avatar = document.createElement("div");

        avatar.className = "request-avatar";

        avatar.textContent =
            (otherPerson || "?").charAt(0).toUpperCase();


        const personInfo = document.createElement("div");

        personInfo.className = "request-person-info";


        const name = document.createElement("h3");

        name.textContent = otherPerson || "Unknown User";


        const role = document.createElement("p");

        role.textContent = "Career Swap Member";


        personInfo.append(name, role);

        top.append(avatar, personInfo);


        // REQUEST MESSAGE

        const message = document.createElement("p");

        message.className = "request-message";

        message.textContent = isIncoming
            ? `${otherPerson} wants to connect with you.`
            : `You sent a connection request to ${otherPerson}.`;


        // REQUEST DATE

        const date = document.createElement("p");

        date.className = "request-message";

        date.textContent =
            `Request date: ${formatDate(request.createdAt)}`;


        // STATUS

        const status = document.createElement("span");

        status.className = "request-status";

        status.textContent = statusValue;

        status.classList.add(`status-${statusValue.toLowerCase()}`);


        // ACTION BUTTONS

        const actions = document.createElement("div");

        actions.className = "request-actions";


        if (isIncoming && statusValue === "PENDING") {

            const acceptButton = document.createElement("button");

            acceptButton.className = "accept-request";

            acceptButton.type = "button";

            acceptButton.textContent = "Accept ✓";


            const rejectButton = document.createElement("button");

            rejectButton.className = "reject-request";

            rejectButton.type = "button";

            rejectButton.textContent = "Reject";


            acceptButton.addEventListener("click", () => {

                updateRequest(
                    request.id,
                    "accept",
                    acceptButton,
                    rejectButton
                );

            });


            rejectButton.addEventListener("click", () => {

                updateRequest(
                    request.id,
                    "reject",
                    rejectButton,
                    acceptButton
                );

            });


            actions.append(acceptButton, rejectButton);

        } else {

            actions.appendChild(status);

        }


        card.append(top, message, date, actions);

        return card;
    }


    // =========================================
    // 9. RENDER REQUESTS
    // =========================================

    function renderRequests() {

        if (!requestsGrid) return;

        requestsGrid.innerHTML = "";

        let displayedRequests = [];


        if (activeTab === "incoming") {

            displayedRequests = getIncomingRequests();

            if (sectionTitle) {
                sectionTitle.textContent = "Incoming Requests";
            }

            if (sectionDescription) {
                sectionDescription.textContent =
                    "People who want to connect and collaborate with you.";
            }

        } else if (activeTab === "sent") {

            displayedRequests = getSentRequests();

            if (sectionTitle) {
                sectionTitle.textContent = "Sent Requests";
            }

            if (sectionDescription) {
                sectionDescription.textContent =
                    "Track the connection requests you have sent.";
            }

        } else if (activeTab === "accepted") {

            displayedRequests = getAcceptedRequests();

            if (sectionTitle) {
                sectionTitle.textContent = "Accepted Connections";
            }

            if (sectionDescription) {
                sectionDescription.textContent =
                    "People you are now connected with.";
            }
        }


        if (emptyRequests) {

            emptyRequests.hidden = displayedRequests.length !== 0;

        }


        const currentUserId = getCurrentUserId();

        displayedRequests.forEach(request => {

            const isIncoming =
                Number(request.receiverId) === currentUserId;

            requestsGrid.appendChild(
                createRequestCard(request, isIncoming)
            );

        });


        updateStats();
    }


    // =========================================
    // 10. ACCEPT OR REJECT REQUEST
    // =========================================

    async function updateRequest(requestId, action, clickedButton, otherButton) {

        if (clickedButton) {

            clickedButton.disabled = true;

            clickedButton.textContent =
                action === "accept" ? "Accepting..." : "Rejecting...";
        }

        if (otherButton) {
            otherButton.disabled = true;
        }

        try {

            const response = await fetch(
                `${API_BASE_URL}/connections/${requestId}/${action}`,
                {
                    method: "PATCH",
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
                    `Unable to ${action} connection request.`
                );
            }


            // REFRESH DATA FROM DATABASE

            await fetchRequests();


            // SHOW SUCCESS POPUP

            if (action === "accept") {

                showRequestPopup(
                    "Connection Accepted!",
                    "You are now connected. Start collaborating and learning together!",
                    "success"
                );

            } else {

                showRequestPopup(
                    "Request Rejected",
                    "The connection request has been rejected successfully.",
                    "success"
                );

            }

        } catch (error) {

            console.error("Request update error:", error);

            if (clickedButton) {
                clickedButton.disabled = false;

                clickedButton.textContent =
                    action === "accept" ? "Accept ✓" : "Reject";
            }

            if (otherButton) {
                otherButton.disabled = false;
            }

            showRequestPopup(
                "Action Failed",
                error.message || "Something went wrong. Please try again.",
                "error"
            );
        }
    }


    // =========================================
    // 11. TAB EVENTS
    // =========================================

    tabs.forEach(tab => {

        tab.addEventListener("click", () => {

            tabs.forEach(item => {
                item.classList.remove("active");
            });

            tab.classList.add("active");

            activeTab = tab.dataset.tab;

            renderRequests();

        });

    });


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
    // 14. INITIALIZE REQUESTS PAGE
    // =========================================

    loadCurrentUser();

    fetchRequests();

    console.log("CareerSwap Requests Page Loaded Successfully!");

});
