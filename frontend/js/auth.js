
const API_BASE_URL = `http://${window.location.hostname}:8080/api/auth`;

// REGISTRATION
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const button = document.getElementById("registerButton");
        const message = document.getElementById("registerMessage");

        const userData = {
            fullName: document.getElementById("fullName").value.trim(),
            email: document.getElementById("registerEmail").value.trim(),
            password: document.getElementById("registerPassword").value,
            role: document.getElementById("role").value.trim(),
            location: document.getElementById("location").value.trim()
        };

        message.textContent = "";
        message.className = "message";
        button.disabled = true;
        button.textContent = "Creating account...";

        try {
            const response = await fetch(`${API_BASE_URL}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(userData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || data.message ||
                    "Registration failed. Please check your details.");
            }

            message.textContent = "Account created successfully! Redirecting...";
            message.className = "message success";

            setTimeout(() => {
                window.location.href = "login.html";
            }, 1000);

        } catch (error) {
            message.textContent = error.message ||
                "Cannot connect to the server.";
            message.className = "message error";

        } finally {
            button.disabled = false;
            button.textContent = "Create Account";
        }
    });
}


// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const button = document.getElementById("loginButton");
        const message = document.getElementById("loginMessage");

        const loginData = {
            email: document.getElementById("loginEmail").value.trim(),
            password: document.getElementById("loginPassword").value
        };

        message.textContent = "";
        message.className = "message";
        button.disabled = true;
        button.textContent = "Logging in...";

        try {
            const response = await fetch(`${API_BASE_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(loginData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || data.message ||
                    "Invalid email or password.");
            }

            if (!data.token) {
                throw new Error("Login succeeded but no token was returned.");
            }

            // Save authentication information
            localStorage.setItem("careerSwapToken", data.token);
            localStorage.setItem(
                "careerSwapUser",
                JSON.stringify(data.user)
            );

            message.textContent = "Login successful! Redirecting...";
            message.className = "message success";

            setTimeout(() => {
                // Update this path if your dashboard has a different filename.
                window.location.href = "dashboard.html";
            }, 700);

        } catch (error) {
            message.textContent = error.message ||
                "Cannot connect to the server.";
            message.className = "message error";

        } finally {
            button.disabled = false;
            button.textContent = "Login";
        }
    });
}
