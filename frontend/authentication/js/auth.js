
// =============================================
// AUTHENTICATION JAVASCRIPT
// =============================================

const API_BASE_URL = "http://localhost:8080/api/users";


// =============================================
// 1. SHOW / HIDE PASSWORD
// =============================================

document.querySelectorAll(".password-toggle").forEach(button => {

    button.addEventListener("click", function () {

        const targetId = this.dataset.target;
        const passwordInput = document.getElementById(targetId);
        const icon = this.querySelector("i");

        if (!passwordInput || !icon) return;

        if (passwordInput.type === "password") {
            passwordInput.type = "text";
            icon.classList.replace("bi-eye", "bi-eye-slash");
        } else {
            passwordInput.type = "password";
            icon.classList.replace("bi-eye-slash", "bi-eye");
        }

    });

});


// =============================================
// 2. REGISTRATION FORM
// =============================================

const registerForm = document.getElementById("register-form");

if (registerForm) {

    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const name = document.getElementById("register-name").value.trim();
        const email = document.getElementById("register-email").value.trim();
        const phone = document.getElementById("register-phone").value.trim();
        const password = document.getElementById("register-password").value;
        const confirmPassword = document.getElementById("confirm-password").value;
        const message = document.getElementById("register-message");

        message.textContent = "";
        message.style.color = "#dc3545";

        if (!name || !email || !phone || !password || !confirmPassword) {
            message.textContent = "Please fill in all required fields.";
            return;
        }

        if (!/^[0-9]{10}$/.test(phone)) {
            message.textContent = "Enter a valid 10-digit phone number.";
            return;
        }

        if (password.length < 8) {
            message.textContent = "Password must contain at least 8 characters.";
            return;
        }

        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match.";
            return;
        }

        const submitButton = registerForm.querySelector('[type="submit"]');

        try {

            if (submitButton) submitButton.disabled = true;

            const response = await fetch(`${API_BASE_URL}/register`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    fullName: name,
                    email: email,
                    phone: phone,
                    password: password
                })

            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || data.detail || data.title ||
                    (typeof data === "string" ? data : "Registration failed.")
                );
            }

            message.style.color = "#198754";
            message.textContent = "Registration successful! Redirecting to login...";

            registerForm.reset();

            setTimeout(() => {
                window.location.href = "login.html";
            }, 1500);

        } catch (error) {

            message.style.color = "#dc3545";

            if (error instanceof TypeError) {
                message.textContent =
                    "Unable to connect to the server. Please check whether the backend is running.";
            } else {
                message.textContent = error.message;
            }

        } finally {

            if (submitButton) submitButton.disabled = false;

        }

    });

}


// =============================================
// 3. LOGIN FORM
// =============================================

const loginForm = document.getElementById("login-form");

if (loginForm) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email = document.getElementById("login-email").value.trim();
        const password = document.getElementById("login-password").value;
        const message = document.getElementById("login-message");

        message.textContent = "";
        message.style.color = "#dc3545";

        if (!email || !password) {
            message.textContent = "Please enter your email and password.";
            return;
        }

        const submitButton = loginForm.querySelector('[type="submit"]');

        try {

            if (submitButton) submitButton.disabled = true;

            const response = await fetch(`${API_BASE_URL}/login`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email: email,
                    password: password
                })

            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || data.detail || data.title ||
                    (typeof data === "string" ? data : "Invalid email or password.")
                );
            }

            message.style.color = "#198754";
            message.textContent = "Login successful! Redirecting...";

            // Store basic user information for frontend display.
            // This is not an authentication token.
            sessionStorage.setItem("loggedInUser", JSON.stringify({
                userId: data.userId,
                fullName: data.fullName,
                email: data.email
            }));

            setTimeout(() => {
                window.location.href = "../index.html";
            }, 1000);

        } catch (error) {

            message.style.color = "#dc3545";

            if (error instanceof TypeError) {
                message.textContent =
                    "Unable to connect to the server. Please check whether the backend is running.";
            } else {
                message.textContent = error.message;
            }

        } finally {

            if (submitButton) submitButton.disabled = false;

        }

    });

}


// =============================================
// 4. FORGOT PASSWORD FORM
// =============================================

const forgotForm = document.getElementById("forgot-password-form");

if (forgotForm) {

    forgotForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const email = document.getElementById("forgot-email").value.trim();
        const message = document.getElementById("forgot-message");

        message.textContent = "";
        message.style.color = "#dc3545";

        if (!email) {
            message.textContent = "Please enter your registered email.";
            return;
        }

        message.style.color = "#198754";
        message.textContent =
            "Email entered successfully. Password reset service is not connected yet.";

    });

}
