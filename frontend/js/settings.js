
document.addEventListener("DOMContentLoaded", () => {

    const API_BASE_URL = `http://${window.location.hostname}:8080/api`;
    const token = localStorage.getItem("careerSwapToken");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    const passwordForm = document.getElementById("passwordForm");
    const passwordMessage = document.getElementById("passwordMessage");
    const changeButton = document.getElementById("changePasswordButton");


    // =====================================
    // API HELPER
    // =====================================

    async function apiRequest(url, options = {}) {

        const response = await fetch(url, {
            ...options,
            headers: {
                "Authorization": `Bearer ${token}`,
                ...(options.body ? { "Content-Type": "application/json" } : {}),
                ...options.headers
            }
        });

        const data = await response.json().catch(() => ({}));

        if (response.status === 401 || response.status === 403) {
            localStorage.removeItem("careerSwapToken");
            localStorage.removeItem("careerSwapUser");
            window.location.href = "login.html";
            throw new Error("Your session has expired. Please log in again.");
        }

        if (!response.ok) {
            throw new Error(
                data.detail ||
                data.message ||
                "Something went wrong. Please try again."
            );
        }

        return data;
    }


    // =====================================
    // LOAD ACCOUNT INFORMATION
    // =====================================

    async function loadAccountInformation() {

        try {

            const user = await apiRequest(`${API_BASE_URL}/users/me`);

            document.getElementById("settingsName").value =
                user.fullName || "";

            document.getElementById("settingsEmail").value =
                user.email || "";

            document.getElementById("settingsRole").value =
                user.role || "";

            document.getElementById("settingsLocation").value =
                user.location || "";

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
            console.error("Account information error:", error);
        }
    }


    // =====================================
    // CHANGE PASSWORD
    // =====================================

    if (passwordForm) {

        passwordForm.addEventListener("submit", async (event) => {

            event.preventDefault();

            const currentPassword =
                document.getElementById("currentPassword").value;

            const newPassword =
                document.getElementById("newPassword").value;

            const confirmPassword =
                document.getElementById("confirmPassword").value;

            passwordMessage.textContent = "";
            passwordMessage.className = "settings-message";


            if (newPassword.length < 8) {

                passwordMessage.textContent =
                    "New password must contain at least 8 characters.";

                passwordMessage.classList.add("error");
                return;
            }

            if (newPassword !== confirmPassword) {

                passwordMessage.textContent =
                    "New password and confirmation do not match.";

                passwordMessage.classList.add("error");
                return;
            }

            if (currentPassword === newPassword) {

                passwordMessage.textContent =
                    "Your new password must be different from your current password.";

                passwordMessage.classList.add("error");
                return;
            }


            changeButton.disabled = true;
            changeButton.textContent = "Updating Password...";

            try {

                const result = await apiRequest(
                    `${API_BASE_URL}/auth/change-password`,
                    {
                        method: "PUT",
                        body: JSON.stringify({
                            currentPassword,
                            newPassword
                        })
                    }
                );

                passwordMessage.textContent =
                    result.message || "Password changed successfully!";

                passwordMessage.classList.add("success");

                passwordForm.reset();

            } catch (error) {

                passwordMessage.textContent = error.message;
                passwordMessage.classList.add("error");

            } finally {

                changeButton.disabled = false;
                changeButton.textContent = "Update Password";
            }

        });
    }


    // =====================================
    // MOBILE SIDEBAR
    // =====================================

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

                sidebarToggle.setAttribute("aria-expanded", "false");
            });
        });
    }


    // =====================================
    // LOGOUT
    // =====================================

    function logout() {

        localStorage.removeItem("careerSwapToken");
        localStorage.removeItem("careerSwapUser");

        window.location.href = "login.html";
    }

    const logoutButton = document.querySelector(".logout-link");
    const settingsLogout = document.getElementById("settingsLogout");

    if (logoutButton) {
        logoutButton.addEventListener("click", event => {
            event.preventDefault();
            logout();
        });
    }

    if (settingsLogout) {
        settingsLogout.addEventListener("click", logout);
    }


    // =====================================
    // INITIALIZE
    // =====================================

    loadAccountInformation();

    console.log("CareerSwap Settings Page Loaded Successfully!");

});
